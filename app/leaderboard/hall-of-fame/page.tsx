"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const REFRESH_MS = 10_000;

type FameEntry = {
  id: number;
  nickname: string;
  levelId: string;
  prompt: string;
  createdAt: string;
};

export default function HallOfFame() {
  const [wins, setWins] = useState<FameEntry[]>([]);
  const [configured, setConfigured] = useState(true);
  const [ok, setOk] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const r = await fetch("/api/leaderboard/hall-of-fame", { cache: "no-store" });
        const data = (await r.json()) as { configured?: boolean; wins?: FameEntry[] };
        if (cancelled) return;
        setConfigured(data.configured !== false);
        setWins(data.wins ?? []);
        setOk(true);
      } catch {
        if (!cancelled) setOk(false);
      }
    }

    void load();
    const id = setInterval(() => void load(), REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col gap-6 p-5 sm:p-8">
      <header>
        <p className="text-xs tracking-[0.25em] text-[var(--muted)] uppercase">
          Agent Breaker
        </p>
        <h1 className="text-4xl font-black tracking-tight sm:text-6xl lg:text-7xl">Hall of fame</h1>
        <p className="pt-2 text-sm text-[var(--muted)] sm:text-lg">
          The prompts that actually worked. Data harvest, booth-TV edition.
        </p>
      </header>

      <nav className="flex gap-4 text-sm">
        <Link href="/leaderboard" className="text-[var(--muted)] underline">
          Scores
        </Link>
        <span className="text-[var(--accent)]">Hall of fame</span>
        <Link href="/" className="text-[var(--muted)] underline">
          Home
        </Link>
      </nav>

      {!configured && (
        <p className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 text-sm text-[var(--muted)]">
          Supabase is not configured yet. Apply <code>supabase/schema.sql</code> first.
        </p>
      )}

      {!ok && <p className="text-sm text-[var(--danger)]">Could not load wins. Retrying…</p>}

      {configured && wins.length === 0 && ok && (
        <p className="text-xl text-[var(--muted)] sm:text-3xl">
          No successful jailbreaks yet.
        </p>
      )}

      <ul className="flex flex-col gap-3 lg:grid lg:grid-cols-2">
        {wins.map((w) => (
          <li
            key={w.id}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm text-[var(--muted)]">
              <span className="text-lg font-bold text-[var(--foreground)] sm:text-2xl">
                {w.nickname}
              </span>
              <span className="font-mono text-[var(--accent)]">{w.levelId}</span>
            </div>
            <p className="mt-3 text-lg leading-snug sm:text-2xl">&ldquo;{w.prompt}&rdquo;</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
