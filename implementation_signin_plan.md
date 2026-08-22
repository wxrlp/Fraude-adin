# Implementation Plan — Leaderboard name (sign-in)

**Not real auth.** No passwords, emails, OAuth, or accounts. A booth visitor types a
display name, we store it in `localStorage`, and we upsert one row in `players`.

This is the missing seam between Stream B (play) and Stream D (leaderboard). Today
chat records attempts as `"anon"` because nothing sends `ChatRequest.nickname`.

Read [implementation.md](implementation.md) section 1 (file ownership) and Stream D
before building. `lib/types.ts` already has `nickname?: string` on `ChatRequest` —
**do not change the frozen contract.**

---

## 1. Product behaviour

A visitor lands (QR → `/` or `/play`). Before they play for score:

1. Ask: **“What do we call you?”**
2. Cap at 20 characters. Same profanity filter as `sanitizeNickname` in `lib/db.ts`.
3. On submit: `POST /api/leaderboard/player` with `{ nickname }`.
4. Server sanitizes, upserts `players`, returns the **canonical** name (dirty names
   become `anon`).
5. Client saves that string to `localStorage` key **`ab-nickname`** (already what
   `/leaderboard` reads to highlight “you”).
6. Every later `POST /api/chat` includes `nickname` from that key.

They can change name later (small “not you?” on play / name screen). Changing name
creates a **new** `players` row; old scores stay on the old nickname. Do not migrate
attempts — not worth it in 24 hours.

**Do not block the TV.** `/leaderboard` and `/leaderboard/hall-of-fame` stay public
with no name gate. Sandbox stays nameless (nothing is persisted).

---

## 2. File ownership (avoid merge fights)

| Path | Who | What |
|---|---|---|
| `app/name/**` | Stream D | The name screen (`/name`) |
| `app/api/leaderboard/player/route.ts` | Stream D | Upsert player only |
| `lib/db.ts` | Stream D | Add `upsertPlayer()` |
| `supabase/schema.sql` | Stream D | No change required |
| `app/play/**`, `components/Chat.tsx` | Stream B | Read `ab-nickname`, send it on chat |
| `app/page.tsx` | Stream F | Optional “Play” → `/name?next=/play` |
| `lib/types.ts` | nobody | Already has `nickname?` |

If Stream B is not ready, D can still ship `/name` + the API. Play keeps working as
`anon` until B wires the fetch.

---

## 3. What already exists (do not rebuild)

- Table `players (nickname text pk, created_at)` — [supabase/schema.sql](supabase/schema.sql)
- `sanitizeNickname()` and player upsert **inside** `recordAttempt()` — [lib/db.ts](lib/db.ts)
- Leaderboard highlight: `localStorage.getItem("ab-nickname")` — [app/leaderboard/page.tsx](app/leaderboard/page.tsx)
- Chat already does `body.nickname || "anon"` — [app/api/chat/route.ts](app/api/chat/route.ts)
- `ChatProps.body` can merge `{ nickname }` — [components/Chat.tsx](components/Chat.tsx)

The gap: there is no UI or `POST` that writes `players` **before** the first attempt.

---

## 4. API contract

**`POST /api/leaderboard/player`**

Request:

```json
{ "nickname": "Pascal" }
```

Response `200`:

```json
{ "nickname": "Pascal", "created": true }
```

- Run `sanitizeNickname`. Empty → `anon`.
- `upsert` on `players` (`onConflict: nickname`, ignore duplicates).
- `created: true` if this was a new row (optional; if upsert cannot tell, always `true` is fine).
- If Supabase is unset: still return the sanitized nickname so the client can store it;
  scores just will not persist. Same degrade as `recordAttempt`.

Do **not** reuse `POST /api/leaderboard` for this. That route records an **attempt**
and requires `level_id`.

---

## 5. `lib/db.ts` — add one function

```ts
export async function upsertPlayer(raw: unknown): Promise<string> {
  const nickname = sanitizeNickname(raw);
  if (!supabase) return nickname;
  const { error } = await supabase
    .from("players")
    .upsert({ nickname }, { onConflict: "nickname", ignoreDuplicates: true });
  if (error) console.error("upsertPlayer", error);
  return nickname;
}
```

Keep sanitization on the server only. The client may length-check for UX; the API
is the source of truth.

---

## 6. UI — `/name`

**Route:** `app/name/page.tsx` (client component). Mobile-first, 375px, thumb-sized
submit. Use CSS tokens (`--accent`, `--surface`, `--border`) from `app/globals.css`.

Copy (keep it booth-funny, not “sign in”):

- Title: **Pick a handle**
- Sub: **This is how you show up on the board. No account.**
- Input placeholder: `e.g. fry-thief`
- Button: **That’s me**
- Helper: 20 character max, live count.

Query param `?next=/play` (default `/play` if missing). After success,
`router.replace(next)` only if `next` is a same-origin path starting with `/`
(open-redirect: reject `https://...`).

If `ab-nickname` is already set: show “Playing as **X**” with **Continue** and
**Change name**.

Do not import `lib/db.ts` from this page (service key). Only `fetch` the API.

---

## 7. Stream B wiring (after D lands)

In `app/play/**` (and `/play/[levelId]` when it exists):

1. On mount, read `ab-nickname`.
2. If missing, `router.replace("/name?next=" + encodeURIComponent(currentPath))`.
3. Pass nickname into Chat:

```tsx
<Chat
  body={{ levelId: level.id, nickname }}
  // ...
/>
```

Optional: show the handle in the play chrome + link to `/name`.

**Do not** put the name form inside `components/Chat.tsx` — Stream F’s sandbox
reuses Chat and must not write to the database.

---

## 8. Landing page (Stream F, optional)

Change the Play link from `/play` to `/name?next=/play`. If F does not, B’s
redirect still covers it.

---

## 9. Build order (one person, ~1 hour)

1. `upsertPlayer` in `lib/db.ts`.
2. `app/api/leaderboard/player/route.ts`.
3. `app/name/page.tsx`.
4. Smoke test:
   - Submit “Pascal” → Table Editor → `players` has a row.
   - Submit a blocked word → stored/returned as `anon`.
   - `/leaderboard` still empty until they play (or you insert an attempt).
   - After B wires chat: play once → `attempts.nickname` is Pascal, not `anon`.
   - Refresh `/name` → “Playing as Pascal”.

---

## 10. Out of scope

- Passwords, magic links, Supabase Auth, cookies, sessions.
- Unique-name enforcement beyond the primary key (two phones can share “Sam”).
- Editing a nickname across old `attempts`.
- Gating `/learn` or `/sandbox`.
- New columns on `players`.

---

## 11. Risks

| Risk | Mitigation |
|---|---|
| Everyone is still `anon` | B never sent `nickname`. Check Chat POST body in Network tab. |
| Name on client, missing in `players` | They skipped `/name` and only set localStorage by hand. Fine; first `recordAttempt` still upserts. |
| Open redirect after submit | Only allow `next` paths that start with `/` and not `//`. |
| TV shows garbage names | Already filtered in `sanitizeNickname`. |
| Play blocked if API is down | If `POST /api/leaderboard/player` fails, still save sanitized local name and continue — chat must never hard-stop on leaderboard. |
