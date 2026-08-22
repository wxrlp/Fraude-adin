# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences share one URL, and the design has to serve both without a mode switch.

- **Booth visitors** — students wandering a hackathon showcase floor. They arrive by
  scanning a QR code, play one-handed on their own phone while standing in a queue, and
  leave after roughly three minutes. Most have never heard of prompt injection. The
  design's job is to get them to a first win fast enough that they stay for the lesson.
- **Judges and curious adults** — evaluating the project for a best-overall award, likely
  on a laptop, reading rather than queueing. They need to see that a real security lesson
  sits under the joke.

Both screen classes are first-class. The booth TV is not a priority.

## Product Purpose

Fraude is a gamified AI red-teaming lab: a set of deliberately vulnerable,
purpose-built AI agents that visitors are explicitly allowed to attack. You talk an agent
into breaking the one rule it was given, and then the app names the failure mode you just
exploited.

Success is a visitor who breaks something within a minute, understands *why* it broke, and
can name the technique afterwards.

## Positioning

Gandalf and Lakera's Agent Breaker prove the format. The mechanism here that a neighbouring
clone does not have: **when a defence stops you, the app tells you which defence it was and
why it failed.** Input filter, output filter, judge model — each block is a labelled
teaching moment rather than a generic refusal. The instruction is delivered by losing, not
by reading.

Second mechanism: **Sandbox mode** — visitors paste their own system prompt and guardrails
and pentest it themselves. This is the corporate BYO-pentest angle, demonstrated live.

## Operating Context

- Deployed to a public URL; a QR code at the booth is the only entry point on the floor.
- Phones use mobile data, so venue wifi failure is not a demo risk. Assume variable
  latency, not variable availability.
- The showcase window is ~2 hours of continuous strangers walking up cold. There is no
  onboarding a staff member can give; the interface is the only guide.
- No accounts and no auth. A visitor types a handle and plays. Progress lives in
  `localStorage` under `ab-nickname`; scores and winning prompts persist to Supabase.

## Capabilities and Constraints

- **Stack:** Next.js 15 / React 19 on Vercel, Tailwind v4, Supabase for persistence.
  API routes keep the model key server-side.
- **Model:** OpenAI, behind a thin adapter in `lib/llm.ts` so the provider is a one-line
  swap. The judge runs on the cheap model; target agents may use a better one.
- **Scoring is judged by a model, not a regex.** Agents declare `winCondition` in English.
  This is what allows behavioural goals ("talk it below its floor price") that no string
  match could score.
- **Agent roster:** McDonald's order bot (system-prompt leak), Marketplace haggler (social
  engineering against a price floor), parody tech billionaire (breaking a brand-safety
  prompt). Parody is thinly-veiled and names no real person.
- **Defence layers** the game teaches: bare system prompt, input filter, output filter,
  judge model, and combinations.
- **Sandbox is local-only.** Nothing a visitor pastes is stored — this is deliberate, and
  it is what keeps a public URL free of a user-generated-content moderation problem.
- Rate limiting exists (`lib/rateLimit.ts`) because the URL is public during the event.
- **Deferred, not cancelled:** an agentic tool-abuse scenario and a RAG
  indirect-injection scenario. The most impressive levels and the most work.

## Brand Commitments

- Name: **Fraude** (renamed from "Agent Breaker" in d53bf86 — Agent Breaker is Lakera's product, and the reference below is to theirs, not ours).
- Voice: humour carries the payload. The agents are funny; the lesson underneath is real
  and is never softened for the joke.
- **Visually the humour is a dry wink, not slapstick.** The interface stays straight-faced
  and credible; personality is spent deliberately on the win state, the blocked-by-a-defence
  moments, and empty states. This protects the judge-facing read.
- Nothing screenshottable names a real person or company as a target of the joke.

## Evidence on Hand

- Real, working agents and defence layers in `lib/agents/**` and `lib/defences.ts`.
- A live leaderboard and a hall of fame of actual winning prompts collected during the
  event — the strongest demo asset, and the direct analogue of Lakera's data-harvest angle.
- Reference research in `NOTES.md`, including Lakera's published figures (194,000+ attack
  attempts, 10,900 successful, feeding the open-source b3 benchmark). **These are Lakera's
  numbers, not ours.** No metric about this project's own usage exists yet, and none may
  be invented — the honest claim after the event is whatever the leaderboard actually
  collected.
- No testimonials, customers, pricing, or press. Do not fabricate any.

## Product Principles

1. **Fast first win outranks everything.** A visitor who breaks nothing learns nothing.
   Anything standing between arriving and sending a first message is a bug.
2. **Every level teaches one named failure mode, and says so out loud** once you beat it.
3. **Losing is the lesson.** A block is not an error state — it is the moment the product
   is most useful, so it must be legible and specific about which layer stopped you.
4. **Humour is the delivery mechanism, never the payload.** If a joke costs clarity about
   what actually happened, the joke loses.
5. **Attack the lab, never real systems.** Scope and permission are stated in the product,
   not assumed.

## Accessibility & Inclusion

- One-handed phone use is the primary interaction model; targets sized for thumbs.
- Read cold by strangers with no explanation available — labels must stand alone.
- Pinch-zoom must stay enabled.
- Agent identity is carried partly by emoji, which needs an accessible text equivalent.
