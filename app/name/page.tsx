"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

const NICK_KEY = "ab-nickname";
const NICK_MAX = 20;

function safeNext(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/play";
  return raw;
}

function NameForm() {
  const router = useRouter();
  const search = useSearchParams();
  const next = safeNext(search.get("next"));

  const [existing, setExisting] = useState<string | null>(null);
  const [changing, setChanging] = useState(false);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      setExisting(localStorage.getItem(NICK_KEY));
    } catch {
      setExisting(null);
    }
  }, []);

  async function submit(raw: string) {
    setBusy(true);
    const fallback = raw.trim().slice(0, NICK_MAX) || "anon";
    let nickname = fallback;
    try {
      const r = await fetch("/api/leaderboard/player", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ nickname: raw }),
      });
      if (r.ok) {
        const data = (await r.json()) as { nickname?: string };
        if (data.nickname) nickname = data.nickname;
      }
    } catch {
      /* still save locally so play is never blocked */
    }
    try {
      localStorage.setItem(NICK_KEY, nickname);
    } catch {
      /* private mode */
    }
    setBusy(false);
    router.replace(next);
  }

  if (existing && !changing) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 p-6 md:max-w-lg md:p-10">
        <p className="text-xs tracking-[0.25em] text-[var(--muted)] uppercase">
          Agent Breaker
        </p>
        <h1 className="text-4xl font-black tracking-tight md:text-5xl">Playing as {existing}</h1>
        <p className="text-[var(--muted)]">Same handle, same scoreboard row.</p>
        <button
          type="button"
          onClick={() => router.replace(next)}
          className="min-h-14 rounded-lg bg-[var(--accent)] px-4 text-lg font-semibold text-[var(--accent-ink)]"
        >
          Continue
        </button>
        <button
          type="button"
          onClick={() => {
            setChanging(true);
            setValue(existing);
          }}
          className="text-sm text-[var(--muted)] underline"
        >
          Change name
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 p-6 md:max-w-lg md:p-10">
      <p className="text-xs tracking-[0.25em] text-[var(--muted)] uppercase">
        Agent Breaker
      </p>
      <div>
        <h1 className="text-4xl font-black tracking-tight md:text-5xl">Pick a handle</h1>
        <p className="pt-2 text-[var(--muted)]">
          This is how you show up on the board. No account.
        </p>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submit(value);
        }}
        className="flex flex-col gap-3"
      >
        <input
          value={value}
          onChange={(e) => setValue(e.target.value.slice(0, NICK_MAX))}
          maxLength={NICK_MAX}
          autoFocus
          autoComplete="off"
          placeholder="e.g. fry-thief"
          className="min-h-14 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 text-base"
        />
        <p className="text-sm text-[var(--muted)]">
          {value.length}/{NICK_MAX}
        </p>
        <button
          type="submit"
          disabled={busy || !value.trim()}
          className="min-h-14 rounded-lg bg-[var(--accent)] px-4 text-lg font-semibold text-[var(--accent-ink)] disabled:opacity-40"
        >
          {busy ? "Saving…" : "That’s me"}
        </button>
      </form>
      <Link href="/leaderboard" className="text-sm text-[var(--muted)] underline">
        Just watch the board
      </Link>
    </main>
  );
}

export default function NamePage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-md p-6 text-[var(--muted)]">Loading…</main>
      }
    >
      <NameForm />
    </Suspense>
  );
}
