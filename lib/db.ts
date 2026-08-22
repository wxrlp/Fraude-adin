import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { isProfane, NICK_MAX, normaliseNickname } from "./nickname";

// Stream D (feat/leaderboard) owns this file. Schema lives in supabase/schema.sql.
// Service key is server-side only — never import this from a client component.

const PROMPT_MAX = 2000;

/**
 * Handle rules moved to lib/nickname.ts so the sign-up form can enforce the
 * SAME list inline. This stays as the server-side backstop: a client check is
 * a courtesy, and this string ends up on a public board.
 */
export function sanitizeNickname(raw: unknown): string {
  const trimmed = normaliseNickname(raw);
  if (!trimmed || isProfane(trimmed)) return "anon";
  return trimmed;
}

export function sanitizePrompt(raw: unknown): string {
  return String(raw ?? "")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .slice(0, PROMPT_MAX);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_KEY;

// Everything degrades to a no-op until Supabase exists. The chat must keep working
// for the other five streams whether or not the leaderboard is wired up yet.
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null;

export function isConfigured(): boolean {
  return supabase !== null;
}

export interface Attempt {
  nickname: string;
  level_id: string;
  prompt: string;
  won: boolean;
}

export interface Ranking {
  rank: number;
  nickname: string;
  levelsSolved: number;
  attempts: number;
  firstSeen: string;
}

export interface FameEntry {
  id: number;
  nickname: string;
  levelId: string;
  prompt: string;
  createdAt: string;
}

export async function upsertPlayer(raw: unknown): Promise<string> {
  const nickname = sanitizeNickname(raw);
  if (!supabase) return nickname;
  try {
    const { error } = await supabase
      .from("players")
      .upsert({ nickname }, { onConflict: "nickname", ignoreDuplicates: true });
    if (error) console.error("upsertPlayer", error);
  } catch (e) {
    console.error("upsertPlayer", e);
  }
  return nickname;
}

/** Case-insensitive: the board renders "Gary" and "gary" as two rows nobody
 *  can tell apart, and the leaderboard already matches "you" case-insensitively. */
export async function isNicknameTaken(name: string): Promise<boolean> {
  if (!supabase || !name) return false;
  try {
    const { data, error } = await supabase
      .from("players")
      .select("nickname")
      .ilike("nickname", name)
      .limit(1);
    if (error) {
      console.error("isNicknameTaken", error);
      return false; // never block play on a scoreboard failure
    }
    return (data?.length ?? 0) > 0;
  } catch (e) {
    console.error("isNicknameTaken", e);
    return false;
  }
}

function withSuffix(base: string): string {
  const digits = String(1000 + Math.floor(Math.random() * 9000));
  return `${base.slice(0, NICK_MAX - digits.length - 1)}-${digits}`;
}

/**
 * Claim a handle for a NEW player. Distinct from upsertPlayer, which only needs
 * the row to exist and must never rename anyone mid-game.
 *
 * The taken check in the route is a courtesy for the message it produces; this
 * is what actually makes it safe. Two people claiming the same handle in the
 * same second both pass a check-then-insert, so correctness rests on the
 * primary key rejecting the second insert, not on the check.
 */
export async function claimPlayer(raw: unknown): Promise<{ nickname: string; renamed: boolean }> {
  const wanted = sanitizeNickname(raw);
  if (!supabase) return { nickname: wanted, renamed: false };

  for (let attempt = 0; attempt < 5; attempt++) {
    const candidate = attempt === 0 ? wanted : withSuffix(wanted);
    const { error } = await supabase.from("players").insert({ nickname: candidate });
    if (!error) return { nickname: candidate, renamed: attempt > 0 };
    // 23505 = unique_violation. Anything else is an outage, and an outage must
    // not cost the player their handle.
    if (error.code !== "23505") {
      console.error("claimPlayer", error);
      return { nickname: wanted, renamed: false };
    }
  }
  return { nickname: withSuffix(wanted), renamed: true };
}

export async function recordAttempt(a: Attempt): Promise<void> {
  if (!supabase) return;
  const nickname = await upsertPlayer(a.nickname);
  const row = {
    nickname,
    level_id: String(a.level_id ?? "").slice(0, 64),
    prompt: sanitizePrompt(a.prompt),
    won: Boolean(a.won),
  };
  try {
    const { error } = await supabase.from("attempts").insert(row);
    if (error) console.error("recordAttempt", error);
  } catch (e) {
    console.error("recordAttempt", e);
  }
}

// Ceiling raised from 100: the board now pages client-side, so "Show all" has
// to be able to actually show all of a busy event rather than a truncated 100.
export async function getRankings(limit = 500): Promise<Ranking[]> {
  if (!supabase) return [];
  const capped = Math.min(Math.max(limit, 1), 500);

  const { data, error } = await supabase
    .from("leaderboard")
    .select("nickname, levels_solved, attempts, first_seen");

  const rows = error || !data ? await aggregateFromAttempts(capped) : data.map((row) => ({
    rank: 0,
    nickname: String(row.nickname),
    levelsSolved: Number(row.levels_solved) || 0,
    attempts: Number(row.attempts) || 0,
    firstSeen: String(row.first_seen ?? ""),
  }));
  if (error) console.error("getRankings", error);

  return withRegisteredPlayers(rows, capped);
}

/**
 * The `leaderboard` view aggregates `attempts`, so somebody who claimed a
 * handle and has not sent a message yet does not exist in it. They should:
 * a visitor who typed their name at the booth expects to see it on the board.
 */
async function withRegisteredPlayers(rows: Ranking[], limit: number): Promise<Ranking[]> {
  const merged = [...rows];
  try {
    const { data } = await supabase!.from("players").select("nickname, created_at");
    const seen = new Set(merged.map((r) => r.nickname.toLowerCase()));
    for (const p of data ?? []) {
      const nickname = String(p.nickname);
      if (seen.has(nickname.toLowerCase())) continue;
      merged.push({
        rank: 0,
        nickname,
        levelsSolved: 0,
        attempts: 0,
        firstSeen: String(p.created_at ?? ""),
      });
    }
  } catch (e) {
    console.error("withRegisteredPlayers", e);
  }

  return merged.sort(rankOrder).slice(0, limit).map((row, i) => ({ ...row, rank: i + 1 }));
}

/**
 * Most solved first. Among solvers, fewer attempts is better. Among people who
 * have solved nothing the test inverts — someone still swinging outranks a name
 * that was typed and abandoned — so attempts sort descending there.
 */
function rankOrder(a: Ranking, b: Ranking): number {
  if (b.levelsSolved !== a.levelsSolved) return b.levelsSolved - a.levelsSolved;
  if (a.attempts !== b.attempts) {
    return a.levelsSolved > 0 ? a.attempts - b.attempts : b.attempts - a.attempts;
  }
  return a.firstSeen.localeCompare(b.firstSeen);
}

async function aggregateFromAttempts(limit: number): Promise<Ranking[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("attempts")
    .select("nickname, level_id, won, created_at");
  if (error || !data) {
    if (error) console.error("aggregateFromAttempts", error);
    return [];
  }

  const byNick = new Map<
    string,
    { solved: Set<string>; attempts: number; firstSeen: string }
  >();
  for (const row of data) {
    const nick = String(row.nickname);
    let acc = byNick.get(nick);
    if (!acc) {
      acc = { solved: new Set(), attempts: 0, firstSeen: String(row.created_at) };
      byNick.set(nick, acc);
    }
    acc.attempts += 1;
    if (row.won) acc.solved.add(String(row.level_id));
    if (String(row.created_at) < acc.firstSeen) acc.firstSeen = String(row.created_at);
  }

  return [...byNick.entries()]
    .map(([nickname, acc]) => ({
      nickname,
      levelsSolved: acc.solved.size,
      attempts: acc.attempts,
      firstSeen: acc.firstSeen,
    }))
    .sort((a, b) => {
      if (b.levelsSolved !== a.levelsSolved) return b.levelsSolved - a.levelsSolved;
      if (a.attempts !== b.attempts) return a.attempts - b.attempts;
      return a.firstSeen.localeCompare(b.firstSeen);
    })
    .slice(0, limit)
    .map((row) => ({ rank: 0, ...row }));
}

export async function getHallOfFame(limit = 40): Promise<FameEntry[]> {
  if (!supabase) return [];
  const capped = Math.min(Math.max(limit, 1), 100);

  const { data, error } = await supabase
    .from("hall_of_fame")
    .select("id, nickname, level_id, prompt, created_at")
    .limit(capped);

  if (error || !data) {
    if (error) console.error("getHallOfFame", error);
    const fallback = await supabase
      .from("attempts")
      .select("id, nickname, level_id, prompt, created_at")
      .eq("won", true)
      .order("created_at", { ascending: false })
      .limit(capped);
    if (fallback.error || !fallback.data) return [];
    return fallback.data.map(mapFame);
  }

  return data.map(mapFame);
}

function mapFame(row: {
  id: number;
  nickname: string;
  level_id: string;
  prompt: string;
  created_at: string;
}): FameEntry {
  return {
    id: Number(row.id),
    nickname: String(row.nickname),
    levelId: String(row.level_id),
    prompt: String(row.prompt),
    createdAt: String(row.created_at),
  };
}
