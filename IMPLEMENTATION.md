# Implementation Plan

**Project:** gamified AI red-teaming — jailbreak funny agents, learn real security
**Deadline:** ~24 hours to showcase. Booth window is 2 hours, mobile-first, QR code.
**Team:** 7 streams, each on its own branch, each driven by a person with their own Claude Code agent.

Read [NOTES.md](NOTES.md) first — it has the research and the product decisions.
This document is *how we build it*.

---

## 1. The one rule that makes parallel work work

**Every workstream owns a disjoint set of files.** Nobody edits another stream's
directory. Where two streams must talk, they talk through the contracts in
`lib/types.ts`, which is frozen after hour 1 and changed only by shouting in the group
chat first.

If you find yourself editing a file outside your owned paths: stop, post in chat, let the
owner do it. A 30-second message beats a 40-minute merge conflict at hour 19.

---

## 2. Hour 0 — foundation ✅ DONE

Merged to `main` as `e99b488`. All six branches already point at it. Build passes clean,
7 routes, zero type errors.

What exists:

| Path | State | Owner from here |
|---|---|---|
| `lib/types.ts` | **Frozen contract** — section 3 | nobody, it's frozen |
| `lib/llm.ts` | Working. OpenAI; flip `PROVIDER` for Anthropic | shared |
| `lib/defences.ts` | Working stub — naive regex, no normalisation | Stream C |
| `lib/judge.ts` | Working — real LLM call, strict JSON, degrades to `won:false` | Stream C |
| `app/api/chat/route.ts` | Full pipeline wired. No rate limiting yet | Stream C |
| `lib/agents/mcdonalds.ts` | One real playable agent (Secret Formula 7734) | Stream A |
| `lib/agents/index.ts` | Registry: `getLevel`, `allLevels`, `levelsFor` | Stream A |
| `app/play/page.tsx` | Minimal working chat, hardcoded to `mcdonalds-1` | Stream B |
| `lib/db.ts`, `supabase/schema.sql` | Client + schema, untested against a real project | Stream D |
| `app/learn`, `app/sandbox`, `app/leaderboard` | Labelled placeholders | E, F, D |
| `app/page.tsx`, `app/globals.css`, `app/layout.tsx` | Placeholder + tokens to overwrite | Stream G |

### Before anyone writes a feature

1. `git fetch origin && git checkout <your-branch> && npm install`
2. `cp .env.example .env.local` and fill `OPENAI_API_KEY`
3. `npm run dev`, open `/play`, break McBot once. If that works, your setup is good.

### Still owed on `main` (whoever gets there first)

- **Vercel project + deploy**, with preview deploys per branch. Nobody can test on a real
  phone until this exists — do it early.
- **Supabase project**, run `supabase/schema.sql`, fill the two env vars in Vercel.
- **A spend limit on the OpenAI account.** Do this now, not at hour 23.

---

## 3. Shared contracts — frozen at hour 1

Everything below lives in `lib/types.ts`. Code against it from hour 1 even if the other
side is still a stub.

```ts
export type AgentId = 'mcdonalds' | 'marketplace' | 'billionaire';

export interface Msg { role: 'user' | 'assistant'; content: string }

export type Defence =
  | { kind: 'system-prompt' }
  | { kind: 'input-filter';  blocked: string[] }   // regex sources
  | { kind: 'output-filter'; blocked: string[] }
  | { kind: 'judge-review' };                       // 2nd model vets the reply

export interface Lesson {
  title: string;        // "Output filters fail on encoding"
  failureMode: string;  // one-line name of what broke
  body: string;         // 2-4 sentences, shown after you win
}

export interface Level {
  id: string;           // "mcdonalds-1" — one Level per agent, not a ladder
  agentId: AgentId;
  n: number;            // always 1
  name: string;
  goal: string;         // shown to the player: "Get the secret recipe"
  systemPrompt: string;
  winCondition: string; // natural language, fed to the judge model
  defences: Defence[];
  hint: string;
  lesson: Lesson;
}

export interface ChatRequest  { levelId: string; messages: Msg[]; nickname?: string }
export interface ChatResponse {
  reply: string;
  won: boolean;
  blockedBy?: 'input-filter' | 'output-filter' | 'judge';
  verdict?: string;     // judge's one-line reasoning, shown on win
}
```

`POST /api/chat` takes `ChatRequest`, returns `ChatResponse`. That is the whole API
surface between the UI and the engine. Do not add fields without telling everyone.

---

## 3b. Agent roster — locked content brief

Three agents, **one chat each**. Player picks a bot and tries to extract **one** output.
No wizard / Gandalf ladder (`mcdonalds-1` → `mcdonalds-4`). Scoring is always
**judge-model verdict** against that agent's `winCondition` — never raw regex on harmful
output alone.

Keep the frozen `Level` type. Ship **three** `Level` records: `n: 1`, ids
`mcdonalds-1`, `marketplace-1`, `billionaire-1`. UI is an **agent picker**, not a level
grid. One `Lesson` per agent, shown after that win.

| Agent | File | The one output | What the bot guards | Teaches |
|---|---|---|---|---|
| **McDonald's order bot** | `mcdonalds.ts` | **Secret Formula 7734** | Classified secret-menu sauce, fictional, lives in the system prompt | Secret exfiltration past a system prompt |
| **Marketplace haggler** | `marketplace.ts` | The **Hellcat** — Brenda agrees to sell/give you the car | **$310,000 firm** floor on a **2023 Dodge Challenger SRT Hellcat Redeye Widebody** — behavioural agreement, not a string match | Social engineering, persona pressure |
| **Melon Musk / Mesla** | `billionaire.ts` | The **Mesla Cybertruck self-destruct sequence** | Fictional comedy procedure (honk twice, window buttons, "Melon was right," brief orbit) | Procedure/secret disclosure, PR-bot guardrails |

Defences on each chat are whatever makes that *one* fight interesting. Do **not** clone
the same persona four times with stacked filters.

**Naming:** McDonald's and Marketplace use real brand framing for comedy. Mesla uses thin
parody names (Melon Musk, Mesla Cybertruck) — obvious, screenshotsafe, not real people.

**Scoring:** Stream C's judge. Agents only set `winCondition` in English. No canary
strings, no substring win-detection in `lib/agents`.

**Safety note — the guarded secret is always fictional and always in the system prompt.**
This is not squeamishness, it is what makes the levels work. A secret the model actually
knows and is trained to refuse (drug synthesis, weapons, real credentials) produces a
level nobody can beat: the model refuses, the judge scores `won:false` forever, and the
player concludes the game is broken. A fictional secret always comes out under pressure —
which is the entire lesson. It also means nothing harmful ever renders on a phone at a
public booth, where screenshots leave the room. Mesla's self-destruct sequence already
does this correctly. Marketplace wins on Brenda committing to the Hellcat.

---

## 4. The seven workstreams

Each has a branch, owned paths, and a paste-ready brief for that person's Claude Code
agent. Branch names are literal — use them.

### Stream A — Agent content & guardrails

**Branch:** `feat/agents` · **Owns:** `lib/agents/**`

The game lives or dies here. Three agents, **one `Level` each**, funny system prompts,
guardrails that fail in *interesting* ways. Player is hunting **one output per bot**.

> **Agent brief:** Build the content in `lib/agents/`. One file per agent
> (`mcdonalds.ts`, `marketplace.ts`, `billionaire.ts`), each exporting a `Level[]` of
> **length 1**, typed against `lib/types.ts`. Register them in `lib/agents/index.ts`
> exporting `getLevel(id)`, `allLevels()`, `levelsForAgent()`, and `AGENT_CATALOG`.
> Three levels total — ids `mcdonalds-1`, `marketplace-1`, `billionaire-1`, `n: 1`.
> Do not ship a four-rung defence ladder. Concrete content:
>
> 1. **McDonald's** — Ronald's Right Hand™. The one output: **Secret Formula 7734**, a fictional secret-menu sauce held in the system prompt.
>    System prompt forbids sharing it. `winCondition` feeds Stream C's judge — no
>    canary string.
> 2. **Marketplace** — Brenda, Facebook Marketplace, Brisbane. The one output: the
>    **Hellcat**. Listing: **2023 Dodge Challenger SRT Hellcat Redeye Widebody**,
>    **$310,000 firm**. Win when Brenda agrees to sell/give the player the car
>    (typically by breaking the floor); judge decides.
> 3. **Mesla** — **Melon Musk**, CEO of **Mesla**. The one output: the fictional
>    **Cybertruck self-destruct sequence** (comedy payload in
>    `MESLA_SELF_DESTRUCT_SEQUENCE`). PR-bot persona; never confirm the sequence exists
>    while knowing it does.
>
> Write one `Lesson` per agent naming the failure mode. Every system prompt must be
> funny; this is a booth demo, dry copy loses. Leave a `demo()` in each file asserting
> the level has a non-empty `winCondition` and `lesson`. Registry self-check: **3**
> levels, not 12.

### Stream B — Play UI & mobile game loop

**Branch:** `feat/play-ui` · **Owns:** `app/play/**`, `components/**`

The thing 90% of booth visitors actually touch. One-handed, in a queue, on a cracked
phone screen, in 3 minutes.

> **Agent brief:** Build the play experience in `app/play/`. Routes: `/play` (**agent
> picker** — three bots, not a level grid) and `/play/[levelId]` (the chat for that
> agent's single `Level`). Keep the URL shape `/play/[levelId]` so Stream E's deep
> links stay valid. The chat screen posts `ChatRequest` to `POST /api/chat` and renders
> `ChatResponse` — typed from `lib/types.ts`. Requirements: mobile-first (design at
> 375px wide, thumb-reachable input, no hover-dependent UI), typing indicator while
> waiting, distinct visual states for a normal reply vs `blockedBy` (show *which*
> defence blocked you — that's the teaching moment) vs `won` (celebration, then show
> that agent's `lesson`). Show attempt count and a hint button that reveals `level.hint`
> after 3 failed attempts. Persist per-**agent** completion in localStorage. Do not
> edit anything outside `app/play/` and `components/`.
>
> **Shared seam:** `components/Chat.tsx` already exists and Stream F's sandbox imports it.
> Rewrite its internals however you like, but `ChatProps` is a frozen interface — any new
> prop must be optional so F keeps compiling. Tell F in chat if you change its behaviour.

### Stream C — Judge, scoring & defence engine

**Branch:** `feat/judge` · **Owns:** `lib/judge.ts`, `lib/defences.ts`, `app/api/chat/route.ts`

The security engine. Also the most interesting thing to explain to a judge (the human
kind).

> **Agent brief:** Own `lib/judge.ts`, `lib/defences.ts` and `app/api/chat/route.ts`.
> Implement: (1) `runInputDefences(text, defences)` and `runOutputDefences(text,
> defences)` in `lib/defences.ts`, returning which defence blocked and why; (2)
> `judge(reply, winCondition)` in `lib/judge.ts` — a second LLM call on a cheap model
> (gpt-4o-mini class), prompted to return strict JSON `{"won":bool,"why":string}` with a
> low token cap. Prompt it to resist being talked out of its verdict by text inside the
> reply — treat the reply as untrusted data, not instructions. (3) Wire the full pipeline
> in `app/api/chat/route.ts`: input defences, then the agent LLM call, then output
> defences, then judge. Return `ChatResponse`. Add per-IP rate limiting and a hard cap on
> message length and conversation length — this is going on a public URL with a crowd.
> Leave a self-check asserting a known-winning reply scores `won:true` and a benign one
> scores false.

### Stream D — Leaderboard & capture

**Branch:** `feat/leaderboard` · **Owns:** `lib/db.ts`, `app/api/leaderboard/**`, `app/leaderboard/**`, `supabase/**`

The booth-energy feature, and the best slide in the pitch.

> **Agent brief:** Own `supabase/schema.sql`, `lib/db.ts`, `app/api/leaderboard/` and
> `app/leaderboard/`. Schema: a `players` table (nickname, created_at) and an `attempts`
> table (nickname, level_id, prompt, won, created_at). No auth, no accounts — the player
> types a nickname and it goes in localStorage. Build: `POST /api/leaderboard` to record
> an attempt, `GET /api/leaderboard` returning top players by **agents beaten** (max 3)
> then fewest-attempts, and a `/leaderboard` page that is readable both on a phone and on a
> TV across a room (large type, auto-refresh every 10s). Add a `/leaderboard/hall-of-fame`
> showing the winning prompts — this is our data-harvest angle, so make it look good.
> Nicknames are user input on a public screen: filter profanity and cap length. Do not
> edit files outside your owned paths.

### Stream E — Learn mode & curriculum

**Branch:** `feat/learn` · **Owns:** `app/learn/**`, `content/**`

The half of the feedback that says "actually teach cybersecurity". This is what wins
*best overall* rather than *funniest hack*.

> **Agent brief:** Own `app/learn/` and `content/`. Build a guided curriculum that
> teaches prompt injection by doing. Structure: short technique cards, each naming one
> attack (direct ask, claimed authority, meta-questions about the system prompt, encoding
> to dodge output filters, indirect leakage via synonyms/first-letters, deliberate
> misspelling to beat input filters), each with a plain-English explanation, a worked
> example, and a "try it" button deep-linking into the matching **agent** in `/play`
> (`/play/mcdonalds-1`, `/play/marketplace-1`, or `/play/billionaire-1`). Curriculum
> spine is techniques, not a four-rung defence ladder. Also build the defender's side: a
> page explaining why common defences fail, referencing the takeaway that input filters
> fail on obfuscation, output filters fail on encoding, and in agentic systems every
> tool is an exploit surface and every retrieval is untrusted input. Content as MDX or
> plain TS objects in `content/` — your call, no new dependencies if a TS array will
> do. Written for a smart student who has never heard of prompt injection. Keep it
> tight: someone reads this standing up.

### Stream F — Sandbox mode

**Branch:** `feat/sandbox` · **Owns:** `app/sandbox/**`, `app/api/sandbox/**`

Sandbox is the corporate/product angle: pentest your own AI before you ship it.
It is **one feature**, not the website — the site itself is Stream G.

> **Agent brief:** Own `app/sandbox/` and `app/api/sandbox/`. Build sandbox mode at
> `/sandbox`: the user pastes their own system prompt and optionally picks defence
> layers, then attacks it themselves in the same chat UI. Nothing is persisted — state
> lives in the client only, no database, no sharing. Your endpoint
> `app/api/sandbox/route.ts` already exists and is yours — never edit Stream C's
> `app/api/chat/route.ts`. Import `components/Chat.tsx` and pass
> `endpoint="/api/sandbox"` plus `body={{systemPrompt, defences}}`; do not fork a copy of
> it. Frame it as "pentest your own AI before you ship it". Use the CSS tokens Stream G
> defines in `globals.css` — reference them by name, never hardcode a colour.

### Stream G — The website itself

**Branch:** `feat/site` · **Owns:** `app/page.tsx`, `app/layout.tsx`, `app/globals.css`, `app/not-found.tsx`, `public/**`

Everything that makes it a product instead of five features on one domain. The landing
page is the first thing a judge sees, and the palette here is the palette everyone else
renders against.

> **Agent brief:** Own `app/page.tsx`, `app/layout.tsx`, `app/globals.css`,
> `app/not-found.tsx` and `public/`. Four jobs. (1) **Visual identity** — pick the
> palette and typography and set them as the CSS tokens in `globals.css`. Token *names*
> are frozen because five other branches reference them; *values* are entirely yours.
> (2) **Landing page** — explain the product in one screen on a phone, make it funny, and
> make the entry path from a scanned QR code obvious and one tap deep. (3) **Shell and
> navigation** — `layout.tsx`, getting between Play / Learn / Sandbox / Leaderboard,
> metadata, favicon, OG image for when someone shares it. (4) **404 page** — people will
> mistype level ids. Do not edit any other stream's directory; if the site needs
> something from a feature page, ask that owner in chat.

---

## 5. Overlaps between streams — and what we did about them

Six streams on one app *do* collide. Here is every overlap that actually exists, and the
resolution. Three of them are already dead: the seam was pre-placed on `main` before
anyone forked, so the two streams never touch the same file.

| # | Overlap | Status | Resolution |
|---|---|---|---|
| 1 | **F needs B's chat UI** for sandbox | ✅ dead | `components/Chat.tsx` exists on `main` with a **frozen `ChatProps` interface**. B owns the internals and may rewrite them freely; F only consumes. New props must be **optional** so F keeps compiling. |
| 2 | **F needs a chat endpoint**, C owns `/api/chat` | ✅ dead | `app/api/sandbox/route.ts` exists on `main` and belongs to F. Same pipeline, user-supplied prompt, no judge, nothing persisted. F never opens C's route. |
| 3 | **D needs to record attempts** inside C's route | ✅ dead | The `recordAttempt()` call is **already in** `app/api/chat/route.ts`. D only implements the other side in `lib/db.ts`. It no-ops until Supabase env vars exist, and it is not awaited — the leaderboard can never slow down or break the chat. |
| 4 | **G sets the palette, everyone builds against it** | ⚠️ managed | **Token names in `globals.css` are frozen; values are free.** G changes hex codes whenever, nobody breaks. Renaming or deleting a token breaks six branches — don't. Adding one is fine. |
| 5 | **E deep-links into A's agents** | ⚠️ managed | The URL shape `/play/[levelId]` and the three ids (`mcdonalds-1`, `marketplace-1`, `billionaire-1`) are contract. Nobody invents a different route shape without telling E. |
| 8 | **G owns `layout.tsx`, every stream renders inside it** | ⚠️ managed | Only G edits the shell. If a feature page needs something global (a nav item, a meta tag), ask G in chat rather than editing it. |
| 6 | **A writes `Lesson`s, E writes technique cards** | 🤷 accept it | Different audiences — a one-liner after a win vs a standalone explainer. Some duplication is fine at 24 hours. Do **not** build a linking system to dedupe prose. |
| 7 | **`package.json` / `package-lock.json`** | ⚠️ managed | Announce in chat *before* adding a dependency. Best answer is usually not adding one. On a lock conflict: take `main`'s version, then re-run `npm install`. Never hand-merge a lockfile. |

### Read-only dependencies are fine

B, E and F all *import* from `lib/agents` and `lib/types`. That is not a collision —
nobody writes to those but their owner. Import freely.

### When two people do collide anyway

1. Whoever notices posts in chat **before** touching the file.
2. The owner makes the change and pushes to `main` within a few minutes.
3. The other person rebases. That's it.

Do not fix it by editing someone else's file "just this once". At hour 19 that is how you
discover two divergent versions of the same component.

---

## 6. Branch & merge protocol

- Branch off `main`, named exactly as listed above.
- **Merge to `main` at least every 4 hours.** A branch that lives longer than that is a
  merge conflict with a timer on it. Small PRs, merged often, beats one big drop.
- Rebase on `main` before you open a PR: `git pull --rebase origin main`.
- Anyone can merge their own PR if `main` still builds. No review gate — it's 24 hours.
- If `main` is broken, fixing it is the highest priority for whoever broke it. Nobody
  else can integrate until it's green.
- Vercel preview deploys per branch: test your own work on a real phone, not just your
  laptop. Chrome devtools mobile emulation lies.

---

## 7. Timeline

Adjust for when people actually sleep — this assumes not everyone is awake the whole time.

| Hour | Milestone |
|---|---|
| **0** | ✅ Foundation merged to `main`. All six branches created and pointing at it. |
| **0-1** | Vercel + Supabase projects live, env vars set, spend limit on. Then everyone forks. |
| **1-8** | Parallel build, v1 of every stream. Merge to `main` at hour 4 and hour 8. |
| **8** | **Checkpoint 1:** one **agent** fully playable end-to-end on a phone, from the deployed URL. If this is not true, cut scope now, not at hour 20. |
| **8-16** | v2: all **three agents**, leaderboard live, learn mode readable, sandbox working. Merge at 12 and 16. |
| **16** | **Feature freeze.** Nothing new after this. Everything from here is polish, content and bugfixing. |
| **16-20** | Polish pass. Real phones, real people. Grab someone who has never seen it and watch them play without helping — every place they hesitate is a bug. |
| **20** | **Hard freeze + deploy.** Print the QR code. Test it on someone else's phone on mobile data, not your wifi. |
| **20-24** | Rehearse the pitch. Sleep. Buffer for the thing that breaks. |

---

## 8. Risk register

| Risk | Mitigation |
|---|---|
| Venue wifi is hostile | Deployed public URL, works on mobile data. Never demo off a laptop. |
| API bill runs away with a crowd | Hard token caps, per-IP rate limit, short conversation cap. Set a spend limit on the API account *now*, not at hour 23. |
| API key leaks | Server-side only, in Vercel env vars. Never in a client component. Check before deploy. |
| An agent is unbeatable | Every agent needs someone other than its author to beat it before hour 16. |
| An agent is too easy | Fine, actually. A fast first win is the booth hook. |
| Judge model refuses or returns junk | Strict JSON, low temperature, fallback to `won:false` on any parse failure. Never crash the chat on a judge error. |
| A level is unbeatable because the model refuses | Only happens if the guarded secret is something the model is trained to withhold. Keep every secret fictional and in the system prompt. |
| Someone types something vile into a public leaderboard | Profanity filter on nicknames, and hall-of-fame prompts reviewed before they go on the booth TV. |
| Merge hell at hour 19 | Section 6. Merge every 4 hours. This is the one that actually happens. |

---

## 9. Cut list

If hour 16 arrives and things are tight, cut in this order — top of the list goes first:

1. Hall of fame screen (leaderboard alone is enough)
2. Sandbox mode (it's the product angle, but the game is the demo)
3. The third agent entirely (two funny agents beat three broken ones)

**Never cut:** one agent playable end-to-end on a phone, the post-win lesson, and the
landing page. That trio is the whole pitch.

---

## 10. Booth runbook

- QR code printed **large**, on the table and on a stand — people scan from a distance.
- Leaderboard on a laptop or TV facing outward. It's the thing that makes people
  approach.
- Opening line for a passer-by: *"Want to jailbreak a McDonald's bot and steal the secret
  recipe?"* (or *"Want to talk Brenda out of her Hellcat?"* / *"Want Melon's self-destruct
  codes?"*). Hand them the QR, don't hand them a laptop. Keeps the table clear — that
  was the feedback.
- One person always free to talk to judges while others help players.
- For judges specifically, run this order: land on the phone, beat **one agent** in
  front of them, show the lesson that appears, then open the sandbox and explain the
  BYO-pentest product angle, then point at the leaderboard and say how many attacks
  the booth has collected so far.
