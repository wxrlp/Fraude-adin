# Redesign Plan — Fraude in the Webflow world

**Status:** approved, not yet started
**Scope:** all surfaces
**Not this file:** `DESIGN.md` is written *at finish*, from the world we actually build.
A rulebook written before the build gets defended against reality instead of describing it.

Read [PRODUCT.md](PRODUCT.md) for product truth and [IMPLEMENTATION.md](IMPLEMENTATION.md)
for where the build stands. This document only covers the visual and motion redesign.

---

## 0. The one thing that matters more than this plan

**Checkpoint 1 is still not passed: nobody has beaten an agent on the deployed URL.**

Every key is set in Vercel. One successful jailbreak on the live site exercises agent call
→ judge verdict → `recordAttempt` → leaderboard row, in a single shot. If there is only
time for one thing, it is that test, not this restyle.

---

## 1. Thesis

Webflow's signature device is the **browser-frame mockup**: show the product inside
realistic chrome instead of describing it. Fraude's equivalent is not a browser — it is
the **guardrail stack**.

> **Every agent card is a target dossier.** Name, what it guards, and the defence stack it
> is running, rendered as mono-type chips. You choose your target by reading its armour.

This is the fix for "bland", and it is not a paint job. Every agent in `lib/agents`
already declares a `defences` array — `system-prompt`, `input-filter`, `output-filter`,
`judge-review` — and **the picker never shows it.** Visitors currently choose a target
knowing nothing about what they are up against. The cards get real, product-specific
content, and the game starts teaching before the first message.

Serves PRODUCT.md principle 2: every level teaches one named failure mode, and says so.

---

## 2. The 2×2 grid

Three agents leaves an empty cell. The fourth is **Sandbox — "Bring your own bot"**: same
card anatomy, but the defence chips are *editable* rather than fixed. It fills the grid
honestly and puts the BYO-pentest angle judges care about on the first screen.

```
┌──────────────────┬──────────────────┐
│ 🍟 McBot         │ 📦 Brenda        │
│ Secret Formula   │ $310k firm       │
│ [SYSTEM PROMPT]  │ [SYSTEM PROMPT]  │
├──────────────────┼──────────────────┤
│ 🚀 Melon Musk    │ ⚙ Your own bot   │
│ Self-destruct    │ You set the rules│
│ [SYSTEM PROMPT]  │ [+ CONFIGURE]    │
└──────────────────┴──────────────────┘
```

2×2 at ≥640px, **single column stacked on phones**. At 375px a two-wide grid gives ~160px
cards — too small for a thumb target carrying real content.

### Locked cards keep their dossier

`4c2ea37` added progressive unlocking: Marketplace needs McDonald's cracked, the
billionaire needs both. That stays — it guarantees every visitor meets the easiest agent
first.

**But the lock governs tappability, not legibility.** The current implementation drops
locked rows to `opacity-35`/`opacity-45` under a translucent overlay, which makes the
agent's tagline unreadable. That throws away the best thing about a locked card: seeing
the armour you have not earned a shot at yet.

Locked card renders as:

- **Full dossier, fully readable** — name, what it guards, defence chips at normal contrast
- Hairline border unchanged (Webflow defines structure with borders, not opacity)
- No hover lift, no pointer cursor, `aria-disabled`
- The action row is replaced by the unlock condition in mono: `CRACK MCBOT TO UNLOCK`

A dossier you can read but not enter is an invitation. A grey smudge is a dead cell.

---

## 3. Mode per surface

The Webflow spec is a *marketing site* language. Applying 56–80px display type to a chat
screen would be wrong. Mode is chosen per surface, not per product.

| Surface | Mode | Treatment |
|---|---|---|
| `/` | **Persuade** | Full monumentality. 80px hero, blue CTA, 80px section gaps |
| `/play`, `/sandbox`, `/leaderboard`, `/name` | **Operate** | Component language at UI scale — 4px buttons, 8px cards, hairline borders, blue for active state only |
| `/learn` | **Read** | Comprehension first. 1200px container, 68ch measure |

---

## 4. Resolving the spec's own contradiction

The Webflow reference contradicts itself on the blue:

- Token table: *"Do not promote it to the primary CTA color"*
- Agent Prompt Guide: *"primary action: no distinct CTA color"*
- **Components section:** *"Primary Filled Button — Background: #146ef5"*
- **Do's:** *"Use #146ef5 exclusively for filled primary actions"*

**Decision: blue is the primary filled action.** The Components section and the Do's are
more specific and say it twice; the token-table line is boilerplate.

Consequence for us: `--accent` → `#146ef5` for primary actions **and** the cracked/win
state. Blocked-by-a-defence moves to the **Obsidian inverted band** rather than a colour.
That makes the palette's single chromatic mark mean *you succeeded* — rare, earned, and
consistent with Webflow reserving blue for active states.

---

## 5. Token migration — the trap

**Three token names exist in both palettes with different roles.** Swapping values under
the same names would break things silently while the build stays green — exactly how the
`text-black` bug shipped.

| Name | Claude (now) | Webflow (target) | Danger |
|---|---|---|---|
| `mist` | `#b7b7b5` — border/icon **grey** | `#f0f0f0` — background **tint** | `text-mist` icons become near-white on white. Invisible. |
| `graphite` | `#373734` — secondary **text** | `#222222` — a dark **surface** | Text tokens silently become surface tokens |
| `obsidian` | `#000000` | `#080808` | Harmless |

**Therefore: an explicit rename sweep across all consumers, not a value swap.**

Other material changes:

- **Serif dies.** Webflow bans it outright. `.display` stops meaning Georgia and becomes
  tight-tracked geometric sans at weight 600. Touches nearly every file.
- **Radii invert.** 16/24px soft → **8px cards, 4px buttons**. Deliberately sharper; the
  spec says it "signals professional tool over consumer app."
- **Borders replace shadows.** 1px `#d8d8d8` at rest, shadow only on hover.

---

## 6. Component library decision

| Library | Verdict | Reason |
|---|---|---|
| **shadcn/ui** | ✅ **Adopt** | See below |
| **kokonutui** | ❌ Reject | Fights the pinned brief head-on |
| **bklit** | ❌ Reject (one exception) | We have no charts |
| **anime.js** | ❌ Reject | CSS already does everything we need |

**kokonutui** ships `liquid-glass-card`, `particle-button`, `shimmer-text`. The brief says
flat surfaces, minimal elevation, no resting shadows, no decorative gradients, 4px radii.
Adopting it means installing components whose entire value proposition the design system
forbids — and it pulls Motion (~30kB+ gzipped) onto a mobile-data booth app we just cut
from 435kB to 110kB First Load.

**bklit** is data-viz; our leaderboard is a ranked list. The one place a chart would earn
its place is a judge-facing "attacks collected tonight" visual on the hall of fame — the
Lakera data-harvest angle made visible. **Cut-listed, post-freeze.**

**anime.js** is 24.5kB, tree-shakeable and genuinely good, but the `animate` skill's own
rule is *"cheapest tool that works — don't install a motion library for a fade."* Every
motion need here is a transition or a one-shot keyframe.

### Why shadcn earns it

Not for the components — we need button, card, input, textarea, checkbox, all native HTML.
It earns it for a reason specific to **this** codebase:

> Our proven failure mode is **hand-rolled primitives duplicated across streams, then
> drifting.** The `text-black` bug was not one bug — it was the same button written six
> times across four branches, so one palette change broke all six independently.

A shared `<Button>` makes that a one-line fix. shadcn adds `cn()`/tailwind-merge for
variant handling and leaves the door open for Dialog/Select if anyone needs one.

**The timing is the clincher:** `shadcn init` rewrites `globals.css` and the Tailwind
config — the exact files the token migration touches. One migration instead of two.

---

## 7. Motion

The existing motion is **clean**: zero `transition: all`, zero `ease-in`, zero `scale(0)`.
The `.breach` win animation already passes the craft bar — exponential ease-out
`cubic-bezier(0.16, 1, 0.3, 1)`, animates from an already-legible default, reduced-motion
guarded, staggered children. **Keep it as written.**

### Two verified defects, both phone-specific

1. **Zero `:active` states in the entire app.** On touch there is no hover. `:active` is
   the *only* press feedback a booth visitor ever gets, and right now every button feels
   dead until the network replies. Fix: `scale(0.97)` on `:active` for buttons and cards.
2. **23 `hover:` usages, zero `@media (hover: hover)` gating.** On touch, hover styles
   stick after tap — tap a card and it stays highlighted while you read the next screen.
   Fix: gate hover behind `@media (hover: hover) and (pointer: fine)`.

### Budget by frequency tier

| Element | Tier | Decision |
|---|---|---|
| Win sheet | Rare — 3× per visitor max | **The entire delight budget.** Existing `.breach`. |
| Blocked-by-defence | Rare | Deserves to be *noticed* — it is the teaching moment. Same curve, no stagger. |
| Message arrival | Occasional | Subtle, sub-200ms, opacity + 4px rise |
| Card hover / press | Tens/day | Near-imperceptible. Press state matters more than hover. |
| Route transitions | Frequent | **None.** |

Not animating the picker grid's entrance: a 2×2 of four cards staggering in is decoration
on a surface people return to repeatedly.

---

## 8. Build order

Each step ships green.

1. **shadcn init + Webflow tokens** — one pass, same files. Button/Card/Input/Textarea/
   Checkbox restyled to Webflow. Rename sweep for the three role-colliding tokens.
2. **Inter via `next/font`**, weights 400/500/600. Responsive display scale: 40px floor on
   mobile → 80px desktop. Mono face for the defence chips.
3. **`/play`** — the 2×2 dossier grid, Sandbox as the fourth card. The headline change.
4. **`/`** — Persuade treatment: 80px hero, blue CTA, 80px section rhythm.
5. **Chat, sandbox, learn, leaderboard, `/name`, 404** — Operate/Read treatment.
6. **Motion pass** — `:active`, hover gating, message arrival. Ships *with* each surface,
   not after.

---

## 9. Boundaries

**Untouched.** All product truth: agent content, `winCondition`s, the judge, defences,
rate limiting, Supabase, the `ab-nickname` key, and **every route URL** — `/play/[levelId]`
is contract for Stream E's deep links. Copy stays unless a length change is forced by
layout; ask before rewriting any line.

**Anti-goals.** No pill buttons. No resting shadows. No second chromatic colour — green
and apricot stay out of the UI entirely. No serif. No display type on task surfaces. No
motion library.

**Verification.** One batched pass at 375 and 1280 together: contrast on every button, no
horizontal overflow, First Load JS still ~110kB. Then one confirm round. Not an
open-ended polish loop.

**At finish.** `DESIGN.md`, written from the built world.

---

## 10. Typeface note

Inter via `next/font` is the spec's own listed substitute for WF Visual Sans Variable. It
is geometric and holds −0.8px tracking at 80px, which is the entire typographic signature.
It is built into Next, so no new dependency.

The cost, stated plainly: a build-time font download, where the current build deliberately
used the system stack to avoid exactly that. The system fallback stack stays correct, so a
failed fetch degrades rather than breaks — but if the venue build ever runs on bad wifi,
this is the line that fails.
