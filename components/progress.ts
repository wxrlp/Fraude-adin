// Stream B owns this. Client-side only — no accounts, no server state.

const SOLVED_KEY = "ab:solved";

// CROSS-STREAM: Stream D writes the nickname, we only read it and forward it to
// /api/chat so attempts land under the right name. Same key on both sides.
export const NICKNAME_KEY = "ab:nickname";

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
  return localStorage.getItem(NICKNAME_KEY) ?? undefined;
}
