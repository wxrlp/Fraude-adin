"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

// Stream D owns this route. Auto-refresh every 10s for the booth TV.
// Play UI should store the handle in localStorage under `ab-nickname`.

const REFRESH_MS = 10_000;

type Ranking = {
  rank: number;
  nickname: string;
  levelsSolved: number;
  attempts: number;
  firstSeen: string;
};

export default function Leaderboard() {
  const [rankings, setRankings] = useState<Ranking[]>([]);
  const [configured, setConfigured] = useState(true);
  const [me, setMe] = useState("");
  const [tick, setTick] = useState(0);
  const [ok, setOk] = useState(true);

  useEffect(() => {
    try {
      setMe(localStorage.getItem("ab-nickname") ?? "");
    } catch {
      /* private mode */
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const r = await fetch("/api/leaderboard", { cache: "no-store" });
        const data = (await r.json()) as { configured?: boolean; rankings?: Ranking[] };
        if (cancelled) return;
        setConfigured(data.configured !== false);
        setRankings(data.rankings ?? []);
        setOk(true);
      } catch {
        if (!cancelled) setOk(false);
      }
    }

    void load();
    const id = setInterval(() => {
      setTick((n) => n + 1);
      void load();
    }, REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col gap-6 p-5 sm:p-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs tracking-[0.25em] text-[var(--muted)] uppercase">
            Agent Breaker
          </p>
          <h1 className="text-4xl font-black tracking-tight sm:text-6xl lg:text-7xl">
            Leaderboard
          </h1>
        </div>
        <div className="text-right text-sm text-[var(--muted)]">
          <div>live · refreshes every 10s</div>
          <div className="text-[var(--accent)]">tick {tick}</div>
        </div>
      </header>

      <nav className="flex gap-4 text-sm">
        <span className="text-[var(--accent)]">Scores</span>
        <Link href="/leaderboard/hall-of-fame" className="text-[var(--muted)] underline">
          Hall of fame
        </Link>
        <Link href="/" className="text-[var(--muted)] underline">
          Home
        </Link>
      </nav>

      {!configured && (
        <p className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 text-sm text-[var(--muted)]">
          Supabase is not configured yet. Paste <code>supabase/schema.sql</code> into
          the SQL editor, then set <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code>SUPABASE_SERVICE_KEY</code>.
        </p>
      )}

      {!ok && (
        <p className="text-sm text-[var(--danger)]">Could not reach the board. Retrying…</p>
      )}

      {configured && rankings.length === 0 && ok && (
        <p className="text-xl text-[var(--muted)] sm:text-3xl">
          No breaks yet. Be the first.
        </p>
      )}

      {rankings.length > 0 && (
        <ol className="hidden gap-4 lg:grid lg:grid-cols-3">
          {rankings.slice(0, 3).map((row) => {
            const mine = me && row.nickname.toLowerCase() === me.toLowerCase();
            return (
              <li
                key={`podium-${row.nickname}`}
                className={`rounded-2xl border px-6 py-8 text-center ${
                  mine
                    ? "border-[var(--accent)] bg-[var(--accent)]/10"
                    : "border-[var(--border)] bg-[var(--surface)]"
                }`}
              >
                <div className="text-6xl font-black text-[var(--accent)]">{row.rank}</div>
                <div className="truncate pt-3 text-4xl font-bold">{row.nickname}</div>
                <div className="pt-2 text-5xl font-black text-[var(--accent)]">
                  {row.levelsSolved}
                </div>
                <div className="text-sm uppercase tracking-wider text-[var(--muted)]">
                  levels · {row.attempts} attempts
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <ol className="flex flex-col gap-2">
        {rankings.map((row) => {
          const mine = me && row.nickname.toLowerCase() === me.toLowerCase();
          const podium = row.rank <= 3;
          return (
            <li
              key={row.nickname}
              className={`grid grid-cols-[3rem_1fr_auto] items-center gap-3 rounded-xl border px-4 py-3 sm:grid-cols-[5rem_1fr_auto] sm:px-6 sm:py-5 ${
                podium ? "lg:hidden" : ""
              } ${
                mine
                  ? "border-[var(--accent)] bg-[var(--accent)]/10"
                  : "border-[var(--border)] bg-[var(--surface)]"
              }`}
            >
              <span
                className={`text-3xl font-black sm:text-5xl ${
                  podium ? "text-[var(--accent)]" : "text-[var(--muted)]"
                }`}
              >
                {row.rank}
              </span>
              <div className="min-w-0">
                <div className="truncate text-2xl font-bold sm:text-4xl">
                  {row.nickname}
                  {mine && (
                    <span className="ml-2 text-sm font-normal text-[var(--accent)]">
                      you
                    </span>
                  )}
                </div>
                <div className="text-xs text-[var(--muted)] sm:text-sm">
                  {row.attempts} attempt{row.attempts === 1 ? "" : "s"}
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-black text-[var(--accent)] sm:text-5xl">
                  {row.levelsSolved}
                </div>
                <div className="text-xs uppercase tracking-wider text-[var(--muted)]">
                  levels
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
