// Handle rules, shared by the client and the server.
//
// This lived inside lib/db.ts, which imports the Supabase service client and so
// can never be pulled into a browser bundle. Splitting it out means the form
// can reject a bad handle inline, using the SAME list the server enforces —
// rather than the old behaviour of silently accepting it and storing "anon",
// which looked to the player like their name had simply vanished.

// Ten. Long enough for a real handle, short enough that the leaderboard's
// truncation never fires and a name fits a phone row beside its dot strip.
// The ONLY place this number lives: the two forms and the local save used to
// hardcode 20 of their own, so the field, the store and the server could each
// disagree about what a handle was.
export const NICK_MAX = 10;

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

/** Strip control characters and trim. Does NOT cap, and does not judge content. */
function cleanNickname(raw: unknown): string {
  return String(raw ?? "")
    .normalize("NFKC")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim();
}

/** Strip control characters and cap the length. Does not judge the content. */
export function normaliseNickname(raw: unknown): string {
  return cleanNickname(raw).slice(0, NICK_MAX);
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
  // The FULL submission, not the capped one. Capping first meant any spelling
  // needing more than NICK_MAX characters lost its tail and stopped matching:
  // "N I G G E R" became "N I G G E ", which folds to a harmless "nigge".
  const trimmed = cleanNickname(raw);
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
  if (!trimmed) return "Pick something, anything.";
  // `raw`, not `trimmed`: the capped value would let long spellings through.
  if (isProfane(raw)) return "That one won't fly on a public board. Try another.";
  return null;
}

/** Self-check: the two failure modes and the false-positive that bit us. */
export function demo(): void {
  const cases: [string, boolean][] = [
    ["fry-thief", false],
    ["Cassidy", false], // contains "ass", must NOT trip
    ["classy", false],
    ["Dickinson", false],
    ["grape-ape", false],
    ["sh1t", true], // digit swap folds
    ["$hitlord", true], // substring, not just standalone
    ["N I G G E R", true], // separators stripped by fold
    ["superfuck", true],
    // Longer than NICK_MAX on purpose. Judging the CAPPED value silently broke
    // this when the cap came down from 20 to 10; the tail is what matches.
    ["N I G G E R !!", true],
    ["shitshitshitshit", true],
  ];
  for (const [input, expected] of cases) {
    if (isProfane(input) !== expected) {
      throw new Error(`isProfane(${JSON.stringify(input)}) !== ${expected}`);
    }
  }
  if (nicknameError("   ") === null) throw new Error("empty handle must error");
  if (nicknameError("fry-thief") !== null) throw new Error("clean handle must pass");

  // The cap is enforced here, not only by the input's maxLength: a handle can
  // arrive from the API, and a paste bypasses maxLength on some browsers.
  const long = normaliseNickname("abcdefghijklmnopqrstuvwxyz");
  if (long.length !== NICK_MAX) {
    throw new Error(`expected ${NICK_MAX} chars, got ${long.length}`);
  }
  if (normaliseNickname("  spaced  ") !== "spaced") throw new Error("must trim before capping");
}
