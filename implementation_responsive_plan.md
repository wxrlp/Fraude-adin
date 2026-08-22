# Implementation Plan — Phone + laptop layouts (one Vercel URL)

**One deploy, two layouts.** Do not build a separate mobile app or a second Vercel
project. The same Next.js routes respond to viewport width with Tailwind
breakpoints. QR / phones stay the booth default. Laptops and the booth TV get a
wider, less lonely layout of the same pages.

Read [implementation.md](implementation.md) section 1 (file ownership) first. Visual
tokens stay in `app/globals.css` (Stream F). Do not invent a second palette.

---

## 1. Product rule

| Device | Who uses it | What they need |
|---|---|---|
| Phone (~375–430px) | Queue, one thumb, 3 minutes | Full-width column, 44px+ tap targets, input above the home indicator, no hover-only UI |
| Laptop / judge laptop (≥768px) | Judges, teammates, “try it at the table” | Same flows, but content can sit in a ~720–960px column or a two-pane chat |
| Booth TV (leaderboard only) | Crowd across the room | Already large type. Keep it. Treat as laptop+ |

**Default is still phone.** Every page must look finished at 375px. Laptop is an
enhancement (`sm:` / `md:`), not a second site.

No user-agent sniffing. No `/m/` routes. No “open on desktop” interstitial.

---

## 2. Breakpoints (frozen)

Use Tailwind’s defaults only. Do not add a custom breakpoint without telling
everyone.

| Prefix | Width | Use for |
|---|---|---|
| *(none)* | 375px design | Phone. This is the required layout. |
| `sm:` | ≥640px | Comfortable phablet / small laptop |
| `md:` | ≥768px | Laptop: two columns, side nav, chat + lesson pane |
| `lg:` | ≥1024px | TV / large laptop: extra type size on leaderboard only |

If a control is required to play, it must work at the base (no prefix). Never
`hidden` on mobile and `md:block` for a primary action.

---

## 3. What is wrong today

The Vercel app is a **phone column on every screen**:

- Home, learn, sandbox, name, play: `max-w-md` (~448px) centered on a 1440px
  laptop — a skinny strip of text and a lot of black.
- `Chat` is `h-dvh` and lives inside play’s extra header, so on a phone the
  composer can sit under the browser chrome; on a laptop the transcript is a
  short column.
- Leaderboard already uses `max-w-5xl` + `sm:text-6xl` — closest to done.
- `app/layout.tsx` has no shared header. Each page invents its own links.
  Fine on a phone (few links). On a laptop it looks unfinished.

Vercel itself does not care. Preview and production already serve the same HTML.
This is CSS + a few layout wrappers.

---

## 4. File ownership

Same rule as the rest of the hackathon: **edit only your paths.** Responsive
work happens *inside* the page you already own. Shared chrome is the one
exception — assign it before anyone starts.

| Path | Owner | Responsive job |
|---|---|---|
| `app/globals.css` | F | Optional utility notes only. Do **not** add a second token set. |
| `app/layout.tsx` | unowned today → **F claims it** for a thin header | See §5 |
| `app/page.tsx` | F | Landing: stacked CTAs on phone, hero + 2×2 cards on `md:` |
| `app/sandbox/**` | F | Form + chat: stacked on phone, split pane on `md:` |
| `components/Chat.tsx` | B | Fill parent height; composer safe-area; optional wider bubbles on `md:` |
| `app/play/**` | B | Picker grid on `md:`; chat + lesson side-by-side after a win |
| `app/name/**` | D | Stay a single centered column; bump type/padding on `md:` only |
| `app/leaderboard/**` | D | Phone list stays; `lg:` even larger type for TV |
| `app/learn/**` | E | Cards stack; `md:` two-column technique grid |

If F does not take `layout.tsx`, **do not** have five streams each add a header.
Link back to `/` from each page instead (current pattern).

---

## 5. Shared shell (Stream F, optional but worth 20 minutes)

Add a one-row header in `app/layout.tsx` so laptop users can jump Play / Learn /
Sandbox / Board without going home.

Phone:

- Logo / “Agent Breaker” left, one overflow **Menu** or four compact text links.
- Sticky, `min-h-12`, thumb-reachable. Do not eat the chat composer.

Laptop (`md:`):

- Full link row, no hamburger required.

Header must not assume a nickname. `/leaderboard` stays public. `/name` and
`/play` keep their own handle chrome.

Safe area for the composer (Chat / name submit):

```
pb-[max(0.75rem,env(safe-area-inset-bottom))]
```

---

## 6. Page-by-page layouts

### 6.1 Landing — `app/page.tsx` (F)

**Phone:** current stack — headline, one-line pitch, full-width buttons
(`min-h-14`). Play stays first.

**Laptop (`md:`):**

- Left or top: headline + pitch + QR reminder (“scan on your phone”).
- Right / below: 2×2 cards (Play, Learn, Sandbox, Leaderboard).
- Cap width `max-w-5xl mx-auto`. Do not stretch a paragraph to 1400px.

### 6.2 Name — `app/name/page.tsx` (D)

Keep a single column. `max-w-md` on phone, `md:max-w-lg` + larger heading.
Input `text-base` (16px) on phone so iOS does not zoom. Same on laptop.

### 6.3 Play — `app/play/**` + `components/Chat.tsx` (B)

**Phone:** one screen = picker **or** chat. Composer pinned to the bottom of
the visual viewport. Win lesson is a sheet **below** the thread, not a modal
that hides Send.

**Laptop (`md:`):**

- `/play` picker: 2 or 3 agent cards in a row.
- `/play/[levelId]`: left ~60% chat, right ~40% goal / hint / lesson. Chat
  stays `h-[calc(100dvh-<header>)]`, not a second `h-dvh` under a page header
  (that is the current overflow bug).

Chat internals (B, keep `ChatProps` frozen):

- Outer wrapper: `flex min-h-0 flex-1 flex-col` so a parent can size it.
- Drop `h-dvh` **or** only use it when there is no parent header.
- Bubbles: `max-w-[80%]` phone, `md:max-w-[65%]` laptop.

### 6.4 Sandbox — `app/sandbox/**` (F)

**Phone:** system-prompt fields first, then Chat (user scrolls).

**Laptop:** left pane = prompt + defence toggles, right pane = Chat. Reuse
`Chat`; do not fork it.

### 6.5 Learn — `app/learn/**` (E)

**Phone:** one technique card per screen-width, “try it” full-width.

**Laptop:** `md:grid md:grid-cols-2` (or 3). Body text `max-w-prose` so lines
do not run 40 words across.

### 6.6 Leaderboard + hall of fame — (D)

Already the most laptop-ready.

**Phone:** keep the stacked rank rows.

**Laptop / TV:** existing `sm:text-6xl` is good. Optional `lg:`: top-3 podium
in a 3-column row, rest of the list below. Do not shrink type on TV to “look
more desktop.”

---

## 7. Interaction rules (both formats)

- **No hover-only actions.** `hover:` for polish is fine; the same control
  must work on tap.
- Buttons / send / “That’s me”: `min-h-11` (44px) on phone. Laptop can stay
  the same — do not shrink.
- Inputs: `text-base` (16px) on iOS.
- `viewport` in `app/layout.tsx` already sets `maximumScale: 1` — keep it
  (booth pinch-zoom fights the queue). Do not add a second viewport.
- Test on a **real phone** against the Vercel URL, not only Chrome device
  mode. Then test a laptop window at 1280×800.

---

## 8. Vercel / QA (no extra project)

1. Same env vars. Responsive CSS does not need new keys.
2. Enable **Preview** deploys per branch (already in the main plan).
3. Check these widths before merge: **375**, **390**, **768**, **1280**.
4. Phone on **mobile data** (venue wifi is hostile).
5. Leaderboard on a laptop HDMI’d to a TV — stand 3 metres back. If you cannot
   read rank 1, bump `lg:` type, do not add a new page.

---

## 9. Build order (~2–3 hours if split)

1. **B** fixes Chat height (`min-h-0` / no nested `h-dvh`). Unblocks every
   laptop chat view.
2. **F** layout header (or skip) + landing `md:` grid.
3. **B** play picker + optional split lesson pane.
4. **F** sandbox split pane.
5. **E** learn card grid.
6. **D** name padding + optional leaderboard podium. Lowest urgency — already
   readable on both.

Merge often. A header in `layout.tsx` will conflict if two people touch it.
F goes first or nobody touches it.

---

## 10. Out of scope

- Native apps, PWA install prompts, Capacitor.
- Separate `m.agentbreaker.com` host.
- Detecting “is iPhone” in JS.
- Redesigning tokens or swapping the mono font (F’s identity).
- Perfect tablet-in-between layouts. `sm:` is enough; do not special-case 834px.

---

## 11. Done when

- 375px: Play, name, chat send, and home CTAs are all thumb-reachable without
  horizontal scroll.
- 1280px: home is not a 448px island; chat uses the height of the window;
  learn/sandbox use more than one column.
- One Vercel URL. A judge on a laptop and a student on a phone see the same
  product, not two skins.
