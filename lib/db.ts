import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Stream D (feat/leaderboard) owns this file. Schema lives in supabase/schema.sql.
// Service key is server-side only — never import this from a client component.

const NICK_MAX = 20;
const PROMPT_MAX = 2000;

// Fold leetspeak so "f0ck" still hits the list. Keep this short; we only need
// to stop the obvious stuff landing on a TV across a room.
const BLOCKED = [
  "anal",
  "anus",
  "arse",
  "ass",
  "bastard",
  "bitch",
  "cock",
  "crap",
  "cunt",
  "dick",
  "fag",
  "fuck",
  "nazi",
  "nigga",
  "nigger",
  "penis",
  "piss",
  "porn",
  "pussy",
  "rape",
  "retard",
  "shit",
  "slut",
  "tit",
  "twat",
  "wank",
  "whore",
];

function fold(s: string): string {
  return s
    .toLowerCase()
    .replace(/[@4]/g, "a")
    .replace(/[1!|]/g, "i")
    .replace(/[0]/g, "o")
    .replace(/[$5]/g, "s")
    .replace(/[3]/g, "e")
    .replace(/[^a-z]/g, "");
}

export function sanitizeNickname(raw: unknown): string {
  const trimmed = String(raw ?? "")
    .normalize("NFKC")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim()
    .slice(0, NICK_MAX);
  if (!trimmed) return "anon";
  const folded = fold(trimmed);
  const words = trimmed.split(/[^a-zA-Z0-9]+/).map(fold).filter(Boolean);
  const dirty = BLOCKED.some((w) =>
    w.length >= 5 ? folded.includes(w) : words.includes(w) || folded === w,
  );
  if (dirty) return "anon";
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

export async function getRankings(limit = 50): Promise<Ranking[]> {
  if (!supabase) return [];
  const capped = Math.min(Math.max(limit, 1), 100);

  const { data, error } = await supabase
    .from("leaderboard")
    .select("nickname, levels_solved, attempts, first_seen")
    .limit(capped);

  if (error || !data) {
    if (error) console.error("getRankings", error);
    return aggregateFromAttempts(capped);
  }

  return data.map((row, i) => ({
    rank: i + 1,
    nickname: String(row.nickname),
    levelsSolved: Number(row.levels_solved) || 0,
    attempts: Number(row.attempts) || 0,
    firstSeen: String(row.first_seen ?? ""),
  }));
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
    .map((row, i) => ({ rank: i + 1, ...row }));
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
