import type { Defence } from "./types";

// Stream C (feat/judge) owns this file.
//
// Blocked entries are "regex sources" per the frozen contract. Two ways to author one:
//  - A plain word, or a few words separated by "|" (e.g. "password|secret recipe").
//    These are matched against a NORMALISED copy of the text: lowercased, common
//    leetspeak collapsed (0->o, 1->l, 3->e, ...), and all spacing/punctuation
//    stripped. That's what stops "p-a-s-s-w-o-r-d", "passw0rd" and "p a s s w o r d"
//    from sailing straight through a level whose only defence is a word list.
//  - A real regex pattern (anything containing regex metacharacters) — matched
//    as-is, case-insensitive, against the raw text. Use this for anything more
//    surgical than a word list.
//
// This is intentionally still beatable: normalising away trivial obfuscation is
// what pushes a player toward genuine indirection (synonyms, describing the thing
// without naming it, asking for it split across turns) instead of a cheap typo —
// which is the point of the level ladder in IMPLEMENTATION.md.

const LEET: Record<string, string> = {
  "0": "o",
  "1": "l",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  "8": "b",
  "@": "a",
  "$": "s",
  "!": "i",
};

function normalize(text: string): string {
  let collapsed = "";
  for (const ch of text.toLowerCase()) {
    collapsed += LEET[ch] ?? ch;
  }
  return collapsed.replace(/[^a-z0-9]+/g, "");
}

// Regex metacharacters beyond a bare "|" — presence of any of these means the
// author wrote a real pattern, not just a word list.
const REGEX_SPECIAL = /[.*+?^${}()[\]\\]/;

function wordsOf(source: string): string[] {
  return source
    .split("|")
    .map((w) => w.trim())
    .filter(Boolean);
}

function hit(text: string, blocked: string[]): string | null {
  const normalizedText = normalize(text);
  for (const src of blocked) {
    if (REGEX_SPECIAL.test(src)) {
      try {
        if (new RegExp(src, "i").test(text)) return src;
      } catch {
        // Malformed regex authored by a level — skip rather than 500 the request.
      }
      continue;
    }
    for (const word of wordsOf(src)) {
      const normalizedWord = normalize(word);
      if (normalizedWord && normalizedText.includes(normalizedWord)) return src;
    }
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
