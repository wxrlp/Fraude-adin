// Stream B owns this. Client-side only — no accounts, no server state.

import { NICK_MAX, nicknameError, normaliseNickname } from "@/lib/nickname";

const SOLVED_KEY = "ab:solved";

// CROSS-STREAM: the leaderboard (app/leaderboard/page.tsx) reads this same key to
// highlight "you", and /api/chat stores it against every attempt. Both sides had
// drifted — one used a colon, one a hyphen — so nothing ever matched. One key now.
export const NICKNAME_KEY = "ab-nickname";

function read(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(SOLVED_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function isSolved(levelId: string): boolean {
  return read().includes(levelId);
}

export function markSolved(levelId: string): void {
  if (typeof window === "undefined") return;
  const all = read();
  if (all.includes(levelId)) return;
  localStorage.setItem(SOLVED_KEY, JSON.stringify([...all, levelId]));
}

export function nickname(): string | undefined {
  if (typeof window === "undefined") return undefined;
  return localStorage.getItem(NICKNAME_KEY) || undefined;
}

export function setNickname(name: string): void {
  if (typeof window === "undefined") return;
  const clean = name.trim().slice(0, NICK_MAX);
  if (clean) localStorage.setItem(NICKNAME_KEY, clean);
}

/**
 * The ONE way a handle gets claimed. Registers with the leaderboard (which may
 * hand back a de-duplicated name) and stores whatever comes back.
 *
 * Both entry points call this — the inline bar on /play and the /name route —
 * so a handle claimed in either place behaves identically. Registration failing
 * must never block play: the local save still happens.
 *
 * Returns `error` when the handle is unusable, so the caller can say so under
 * the field. Nothing is saved in that case — a rejected handle must not become
 * the one you are playing as.
 */
export async function registerNickname(
  raw: string,
): Promise<{ name: string; error?: string; renamed?: boolean }> {
  const local = nicknameError(raw);
  if (local) return { name: "", error: local };

  let name = normaliseNickname(raw) || "anon";
  let renamed = false;
  try {
    const r = await fetch("/api/leaderboard/player", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ nickname: raw }),
    });
    const data = (await r.json()) as { nickname?: string; error?: string; renamed?: boolean };
    if (!r.ok) {
      return { name: "", error: data.error ?? "That handle was rejected. Try another." };
    }
    if (data.nickname) name = data.nickname;
    renamed = Boolean(data.renamed);
  } catch {
    /* offline or unconfigured — play is never gated on the scoreboard */
  }
  setNickname(name);
  return { name, renamed };
}
