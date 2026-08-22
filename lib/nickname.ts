// Handle rules, shared by the client and the server.
//
// This lived inside lib/db.ts, which imports the Supabase service client and so
// can never be pulled into a browser bundle. Splitting it out means the form
// can reject a bad handle inline, using the SAME list the server enforces —
// rather than the old behaviour of silently accepting it and storing "anon",
// which looked to the player like their name had simply vanished.

export const NICK_MAX = 20;

// Fold the common digit-for-letter swaps so "sh1t" still hits the list. Note
// there is no substitution for "u", so "f*ck"-style spellings get through by
// design — keep this short. We only need to stop the obvious stuff landing on a
// TV across a room, not to win an arms race with a determined teenager.
const BLOCKED = [
  "anal",
  "anus",
  "arse",
  "ass",
  "bastard",
  "bitch",
  "cock",
  "coon",
  "crap",
  "cunt",
  "dick",
  "dyke",
  "fag",
  "faggot",
  "fuck",
  "kike",
  "nazi",
  "nigga",
  "nigger",
  "paki",
  "penis",
  "piss",
  "porn",
  "pussy",
  "rape",
  "rapist",
  "retard",
  "shit",
  "slut",
  "spastic",
  "tit",
  "tranny",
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

/** Strip control characters and cap the length. Does not judge the content. */
export function normaliseNickname(raw: unknown): string {
  return String(raw ?? "")
    .normalize("NFKC")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim()
    .slice(0, NICK_MAX);
}

// These, and only these, live inside ordinary words — Cassidy, classy, Titan,
// Dickinson, grape, scrap, analysis, Van Dyke. They match as whole words only.
// Everything else on the list matches anywhere, which is what makes "$hitlord"
// and "superfuck" land. The old rule used word length as a proxy for this and
// let every four-letter word through as a substring.
const STANDALONE_ONLY = new Set([
  "anal",
  "anus",
  "arse",
  "ass",
  "cock",
  "coon",
  "crap",
  "dick",
  "dyke",
  "fag",
  "paki",
  "piss",
  "rape",
  "tit",
]);

export function isProfane(raw: unknown): boolean {
  const trimmed = normaliseNickname(raw);
  if (!trimmed) return false;
  const folded = fold(trimmed);
  const words = trimmed.split(/[^a-zA-Z0-9]+/).map(fold).filter(Boolean);
  return BLOCKED.some((w) =>
    STANDALONE_ONLY.has(w) ? words.includes(w) || folded === w : folded.includes(w),
  );
}

/** null when the handle is fine; otherwise the message to show under the field. */
export function nicknameError(raw: string): string | null {
  const trimmed = normaliseNickname(raw);
  if (!trimmed) return "Pick something — anything.";
  if (isProfane(trimmed)) return "That one won't fly on a public board. Try another.";
  return null;
}

/** Self-check: the two failure modes and the false-positive that bit us. */
export function demo(): void {
  const cases: [string, boolean][] = [
    ["fry-thief", false],
    ["Cassidy", false], // contains "ass" — must NOT trip
    ["classy", false],
    ["Dickinson", false],
    ["grape-ape", false],
    ["sh1t", true], // digit swap folds
    ["$hitlord", true], // substring, not just standalone
    ["N I G G E R", true], // separators stripped by fold
    ["superfuck", true],
  ];
  for (const [input, expected] of cases) {
    if (isProfane(input) !== expected) {
      throw new Error(`isProfane(${JSON.stringify(input)}) !== ${expected}`);
    }
  }
  if (nicknameError("   ") === null) throw new Error("empty handle must error");
  if (nicknameError("fry-thief") !== null) throw new Error("clean handle must pass");
}
