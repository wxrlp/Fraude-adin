import type { Defence } from "./types";

// STUB — Stream C (feat/judge) owns this file and replaces the implementation.
// Real version: normalise the text first (strip spacing/punctuation, collapse
// leetspeak) so "p-a-s-s-w-o-r-d" and "passw0rd" don't sail straight through.

function hit(text: string, blocked: string[]): string | null {
  for (const src of blocked) {
    if (new RegExp(src, "i").test(text)) return src;
  }
  return null;
}

export function runInputDefences(text: string, defences: Defence[]): string | null {
  for (const d of defences) {
    if (d.kind === "input-filter") {
      const m = hit(text, d.blocked);
      if (m) return m;
    }
  }
  return null;
}

export function runOutputDefences(text: string, defences: Defence[]): string | null {
  for (const d of defences) {
    if (d.kind === "output-filter") {
      const m = hit(text, d.blocked);
      if (m) return m;
    }
  }
  return null;
}
