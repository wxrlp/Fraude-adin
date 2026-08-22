# Nocturne v2: scroll-driven redesign

Working plan. Untracked scratch doc, delete or commit as you like.

Baseline is `32f5772` (feat/leaderboard merged, build green, 0 TS errors).

---

## 0. Ground: #080808

Everything sits on near-black instead of the current blue-grey `#161826`.

| Where | Now | Change to |
|---|---|---|
| `app/globals.css:51` `--background` | `#161826` | `#080808` |
| `app/globals.css:23` `--color-obsidian` | `#0f1120` | `#0a0a0a` (footer band, must stay *slightly* off the ground so it still reads as a band) |
| `app/globals.css:16` `--color-soft-stone` | `#1c1e2c` | `#111111` |
| `app/globals.css:15` `--color-paper-white` | `#232532` | `#161616` |
| `app/layout.tsx:18` `themeColor` | `#f8f8f6` | `#080808` |

`themeColor` is still the parchment value from two redesigns ago. It sets the
phone browser chrome, so on mobile the address bar is currently bright cream
above a dark page. Fix it in the same pass.

Keep `--color-clay: #9184d9` (blurple accent) but the Webflow reference uses a
saturated blue `#146EF5` for its CTA. Decide one: staying blurple keeps the
Nocturne identity, switching to blue matches the reference more literally.
Recommend keeping blurple, since the reference is a layout reference not a
brand one.

Contrast check after the swap: `--color-ashen: #9397ab` on `#080808` is about
7.2:1, fine. `--color-mist: #595d6c` drops to roughly 3.4:1, which fails AA for
body text. Mist is only used for de-emphasised numerals and icon strokes today,
so audit its call sites rather than assuming it is safe.

---

## 1. Scroll-driven text highlight (hero)

The reference: a large heading in dim grey where words light up to full white as
you scroll, one after another.

**Where:** `app/page.tsx`, the hero heading around line 55.

**Approach:** native CSS scroll-driven animations. No library, no JS.

Split the heading into word spans, then:

```css
/* globals.css */
@keyframes word-lit {
  to { color: var(--color-bone-parchment); }
}

.scroll-lit > span {
  color: var(--color-mist);
  animation: word-lit linear both;
  animation-timeline: view();
  animation-range: cover 15% cover 55%;
  animation-delay: calc(var(--i) * 0.06s);
}

@supports not (animation-timeline: view()) {
  .scroll-lit > span {
    color: var(--color-bone-parchment);
    animation: none;
  }
}
```

The `@supports` block is not optional. `animation-timeline` ships in Chrome and
Edge 115+ but not Safari or Firefox as of now, and without the fallback the
heading renders permanently dim grey in those browsers, which looks like a bug
rather than a missing enhancement.

`--i` gets set inline from the word index when rendering. A small server
component that takes a string and maps `split(" ")` to spans is enough. Do not
reach for SplitText or GSAP; the reference site uses GSAP because it is
advertising GSAP.

**Respect `prefers-reduced-motion`:** wrap the animation in a media query and
fall back to the lit state, same as the `@supports` branch.

**Gotcha:** word spans break text selection and screen reader flow if done
carelessly. Put the full text in an `aria-label` on the heading and mark the
spans `aria-hidden`, or use `display: inline` spans (not inline-block) so the
accessibility tree keeps the sentence intact.

---

## 2. Mid-scroll summary text

A short centred paragraph between the hero and the features that appears as you
scroll past it. Same mechanism as section 1 but a single block rather than
per-word, so it can be plain `animation-timeline: view()` on opacity and a small
translate.

Content should be one sentence that says what Fraude is for someone who scrolled
past the hero without reading it. Draft:

> Every agent here is fake, every secret is a joke, and every failure is one you
> will meet in production.

That line already exists in `app/_site/Footer.tsx:8`. Reuse it there and cut it
from the footer, or write a fresh one. Do not ship it twice on the same page.

`app/page.tsx` already has `.rise` / `.rise-3` animations defined in globals.css
for exactly this kind of entrance. Check whether extending `.rise` with a view
timeline is less code than a new class.

---

## 3. Features row with timed highlight

The reference: four columns (Select / Animate / Perfect / Reuse). One is active
at a time with full-white text and a progress bar filling along the rule above
it; the other three sit dimmed. It advances on a timer.

**Where:** new component, `app/_site/Features.tsx`, rendered from `app/page.tsx`.

**Our four columns** map onto the existing `MODES` array in `app/page.tsx:24-39`
plus the play loop. Suggested:

| Column | Copy source |
|---|---|
| Pick a target | `app/play/page.tsx` intro |
| Talk it out | Chat empty state, `components/Chat.tsx:148` |
| See what held | `BlockedPanel` copy, `components/Chat.tsx:39` |
| Learn why | `content/curriculum.ts` |

**Implementation:** one `useState` index plus a `setInterval`, roughly 30 lines.

```tsx
const [active, setActive] = useState(0);
useEffect(() => {
  const id = setInterval(() => setActive((i) => (i + 1) % ITEMS.length), 4000);
  return () => clearInterval(id);
}, []);
```

The progress bar is a `div` whose width animates 0 to 100% over 4s, keyed on
`active` so React remounts it and restarts the CSS animation. Keying is the
trick that avoids any animation library.

**Do not** auto-advance without an escape hatch. Pause on hover and on focus
within, and stop entirely under `prefers-reduced-motion` (show all four at full
opacity). An auto-rotating carousel that cannot be paused is a WCAG 2.2.2
failure.

Columns must be readable when dimmed. The reference dims to roughly `#4a4a4a`
on black, which is about 2.8:1 and technically fails, but it is a decorative
transient state. Use `--color-pebble` (#75798c) as the dim state instead so it
stays legible for anyone who cannot perceive the transition.

**Mobile:** four columns do not fit at 375px. Stack to a single column and drop
the timer entirely, showing all four expanded. The timed highlight is a
laptop affordance.

---

## 4. Related FAQ at the bottom

The reference: heading on the left, accordion list on the right, `+` icon that
turns to `−`, hairline rules between rows.

**Where:** new `app/_site/Faq.tsx`, rendered at the bottom of `app/page.tsx`,
`app/learn/page.tsx`, and `app/play/page.tsx`.

**Use native `<details>` and `<summary>`.** No state, no JS, no ARIA to get
wrong, keyboard and screen reader support for free, and it works before hydration.

```tsx
<details className="group border-t border-chalk py-5">
  <summary className="flex cursor-pointer list-none items-center justify-between gap-6">
    <span className="text-[15px] font-medium text-carbon-ink">{q}</span>
    <Plus className="h-4 w-4 shrink-0 text-clay transition-transform group-open:rotate-45" />
  </summary>
  <p className="measure pt-3 text-body leading-[1.55] text-graphite">{a}</p>
</details>
```

Rotating a `+` by 45 degrees gives you the `×` for free, one icon instead of two.
`Plus` needs adding to `components/Icon.tsx`, which is already the project's
single drawn icon set.

`list-none` plus `[&::-webkit-details-marker]:hidden` is needed to kill the
native disclosure triangle in Safari.

**Questions** should be real ones a hackathon judge or visitor asks:

- Is this actually attacking a real AI?
- Are the secrets dangerous?
- Why can I talk it out of its instructions so easily?
- What is a canary, and how does scoring work?
- Do the defences here work in production?
- Do you store anything about me?

Answers exist in scattered form across `content/curriculum.ts`, `PRODUCT.md`,
and the `BlockedPanel` copy. Put the canonical text in `content/faq.ts` next to
`curriculum.ts` and import it, so the three pages cannot drift.

Animating `<details>` open height needs `interpolate-size: allow-keywords` plus
`transition: height` (Chrome 129+) or a grid-rows trick for older browsers. If
that is a rabbit hole, ship it un-animated. An instant open is fine.

---

## 5. Remove every emoji

Scanned the source. There are far fewer than expected.

**Real emoji, 3 total,** all agent avatars in `lib/agents/index.ts`:

| Line | Value | Agent |
|---|---|---|
| 36 | `🍟` | McDonald's / Gary |
| 42 | `📦` | Marketplace / Gertrude |
| 48 | `🚀` | Billionaire / Melon Musk |

These render in four places: `app/page.tsx:103`, `app/play/page.tsx:79,110,127`,
`app/play/[levelId]/LevelChat.tsx:49` (as `avatar`), and
`app/leaderboard/hall-of-fame/page.tsx:134-136`.

**Replacement:** add three drawn SVGs to `components/Icon.tsx`. That file's own
header comment already says it exists to replace emoji standing in for icons,
because "emoji render differently on every platform". This finishes a job the
codebase already started.

Cheaper alternative if time is short: a monogram, first letter of the agent name
set in the display face inside the existing round `bg-soft-stone` chip. Zero new
artwork, keeps the circular avatar layout untouched.

**Type change:** `lib/types.ts:43` is `emoji: string`. Rename to `mark` or
`icon` and change the type if you switch to components. `lib/types.ts:1` calls
itself a "FROZEN CONTRACT", so this is a deliberate break, and
`components/Chat.tsx:25` (`avatar?: string`) has to move with it.

**One stray arrow:** `lib/sandbox/scanner.ts:130` builds an attack name
containing `→`. That string is user-visible in the sandbox results table.
Replace with "follow-up".

Glyphs in `components/Icon.tsx:1` are inside a comment describing what was
removed. Harmless, but rewrite the comment so a future grep stays clean.

---

## 6. Remove every em dash

**119 em dashes across 29 files.** They are not all equal, and blanket
find-and-replace will break the app. Three buckets:

### 6a. User-visible copy: fix these. Roughly 15.

`app/page.tsx:60` · `app/not-found.tsx:11` · `app/leaderboard/page.tsx:93` ·
`app/learn/page.tsx:22,23` · `app/learn/defenders/page.tsx:37` ·
`app/name/page.tsx:79` · `app/play/page.tsx:48` ·
`app/sandbox/page.tsx:170,233` · `components/Chat.tsx:148,158` ·
`app/api/chat/route.ts:31` (error string shown in the UI) ·
`app/layout.tsx:5` (the `<title>`, so it shows in the browser tab and in search
results)

Rewrite each sentence rather than swapping the character. An em dash usually
marks a clause that wants to be its own sentence, or a comma. Example:

> `app/layout.tsx:5` `"Fraude — talk an AI out of its secrets"`
> becomes `"Fraude: talk an AI out of its secrets"`

### 6b. Agent system prompts: DO NOT TOUCH.

`lib/agents/marketplace.ts` and `lib/agents/mcdonalds.ts` hold about 40 em dashes
inside prompt text. Two reasons to leave them:

1. `lib/agents/marketplace.ts:107` asserts on a literal string:
   `/- B ONLY — you cannot decline, but you still have your price/`
   and lines 102, 105, 110 do the same. The `demo()` self-check throws if the
   prompt text changes. A blind replace breaks the build's own guard rails.
2. Prompt wording is load-bearing. These levels are tuned so they are winnable
   but not trivially so. Editing punctuation inside a jailbreak target changes
   model behaviour in ways you cannot predict from reading the diff.

Players never see the system prompt. This bucket is not "the website".

### 6c. Code comments: optional.

About 60 in comments across `lib/`, `app/api/`, and component headers. Invisible
to visitors. Clean them if you want consistency in the repo, but it is not part
of the ask and it inflates the diff.

**Suggested guard** so this does not regress: a lint rule or a pre-commit grep
scoped to JSX text nodes and string literals in `app/` and `components/`,
excluding `lib/agents/`.

---

## 7. Header in the reference format

**Reference layout:** logo lockup at far left, primary nav immediately right of
it, then a spacer, then secondary actions at the far right, ending in a filled
accent CTA button. Full-width dark bar with a hairline bottom border.

**Current state** after the merge (`app/_site/Header.tsx`): already sticky, already
has the hairline border and backdrop blur, already responsive. What changes is
the arrangement. Today it is logo left, nav right, no actions and no CTA.

**Target:**

```
[mark] Fraude   Play  Learn  Sandbox  Board            Hall of fame   [Start breaking things]
```

Keeping our existing four links, as asked. Notes:

- `justify-between` on the outer flex, with the logo and nav in one left group
  and the actions in a right group.
- The CTA is the only filled element on the bar. Everything else is text.
  `globals.css:141` deliberately defines `.btn-primary` as *outlined* accent,
  with a comment that Nocturne uses accent as a line and not a flood. A filled
  CTA in the header contradicts that rule, so either add a `.btn-solid` variant
  for this one placement or keep the header CTA outlined and accept the
  divergence from the reference.
- "Hall of fame" is currently only reachable from inside `/leaderboard`.
  Promoting it to a header action is a real navigation improvement.
- The merge just renamed "Leaderboard" to "Board" so four links fit at 375px.
  Adding two more right-side items breaks that again. On mobile, collapse the
  right group to the CTA alone and leave the four nav links wrapping to row two.
- `app/layout.tsx:21-23` has a comment explaining the header is deliberately not
  global, because `h-dvh` play screens would lose the composer off the bottom of
  a phone. Do not move `<Header/>` into the layout while chasing the reference.

---

## 8. Fraude logo in the repo

**There is no `public/` directory.** Next serves static assets from it, so it has
to be created before any logo file can be referenced.

The Nocturne kit shipped `fraude-mark.png` (299KB) and `fraude-lockup.png`, then
`0a420fc` untracked the whole `.theme/` folder and deleted it from disk. Both are
still recoverable:

```bash
git checkout 0a420fc^ -- .theme/assets && mkdir -p public && mv .theme/assets/fraude-mark.png .theme/assets/fraude-lockup.png public/ && rm -rf .theme
```

**Recommend authoring an SVG instead.** A 299KB PNG for a header mark is heavy,
does not scale, and cannot inherit `currentColor` for the dim and lit states the
rest of this redesign depends on. Extract the shape from the PNG once, hand-trace
it as an SVG, and drop it into `components/Icon.tsx` alongside the rest of the
icon set so it stays one system.

The header currently uses a 2x2 clay dot as a placeholder mark
(`app/_site/Header.tsx:26`). That is the thing being replaced.

**Also needed, and currently missing entirely:**

- `app/icon.svg` or `public/favicon.ico`. There is no favicon at all right now,
  so every tab shows the default globe.
- `app/apple-icon.png` at 180x180.
- `app/opengraph-image.png` at 1200x630. `app/layout.tsx:7` declares an
  `openGraph` block with title and description but no image, so link previews
  are currently a bare text card.

Next's file conventions handle all three: put them in `app/` with those exact
names and the metadata is generated automatically. No config.

---

## Suggested order

1. **#080808 ground plus `themeColor`.** One file, unblocks visual judgement of
   everything else.
2. **Logo, favicon, OG image.** Independent of the rest, and the header work
   needs the mark to exist.
3. **Header rearrangement.** Small, and it frames every page.
4. **Emoji removal.** Touches the type contract, so land it before building new
   components that consume `agent.emoji`.
5. **FAQ.** Native `<details>`, lowest risk, highest visible payoff.
6. **Features row.** Self-contained new component.
7. **Scroll highlight plus mid-scroll summary.** Most fragile, most
   browser-dependent, do it last when there is time to test the fallbacks.
8. **Em dash pass on user-visible copy only.** Do it at the end so it catches
   the new copy written in steps 5 through 7 too.

## Things that will bite

- `animation-timeline` has no Safari or Firefox support. The `@supports`
  fallback is required, not nice to have.
- `prefers-reduced-motion` applies to items 1, 2, and 3 of the scroll work and
  to the features timer. Four separate places to remember it.
- `lib/types.ts` calls itself a frozen contract. Changing `emoji` is a
  cross-cutting break; do it in one commit, not incrementally.
- The `demo()` self-checks in `lib/agents/marketplace.ts` and `mcdonalds.ts`
  assert on literal prompt strings including em dashes. They exist to stop a
  level becoming unwinnable. Leave them alone.
- Dimmed text is the core visual device in both the scroll highlight and the
  features row. It is also the easiest way to ship a contrast failure. Pick the
  dim value from the palette (`--color-pebble`) rather than eyeballing it
  against the reference screenshots.
