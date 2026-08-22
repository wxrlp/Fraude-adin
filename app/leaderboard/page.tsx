"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Header from "@/app/_site/Header";
import { ArrowRight } from "@/components/Icon";
import { NICKNAME_KEY } from "@/components/progress";
import Tabs from "./Tabs";

// Stream D owns this route. Auto-refresh every 10s for the booth TV.
// Play UI stores the handle in localStorage under `ab-nickname`.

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
  const [ok, setOk] = useState(true);
  // Without this, the first paint before any fetch resolves showed the empty
  // state — "No breaks yet" flashed on a board that had plenty.
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      setMe(localStorage.getItem(NICKNAME_KEY) ?? "");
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
      } finally {
        if (!cancelled) setLoading(false);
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
    <>
      <Header />

      <main className="mx-auto max-w-[1200px] px-5 pt-12 pb-20 sm:px-6 sm:pt-16">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h1 className="display text-2xl leading-[1.15] text-carbon-ink sm:text-3xl">
            Leaderboard
          </h1>
          <p className="text-body text-ashen">Refreshes every 10 seconds</p>
        </div>

        <div className="pt-7">
          <Tabs />
        </div>

        {!configured && (
          <p className="mt-6 rounded-xl bg-soft-stone px-4 py-4 text-body leading-[1.55] text-graphite">
            The scoreboard isn&apos;t connected yet. Apply{" "}
            <code className="rounded bg-chalk px-1 py-0.5">supabase/schema.sql</code>, then
            set <code className="rounded bg-chalk px-1 py-0.5">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
            and <code className="rounded bg-chalk px-1 py-0.5">SUPABASE_SERVICE_KEY</code>.
          </p>
        )}

        {!ok && (
          <p className="mt-6 rounded-xl bg-clay/8 px-4 py-4 text-body text-graphite">
            Couldn&apos;t reach the board. Still trying. Scores aren&apos;t lost.
          </p>
        )}

        {loading && (
          <ul className="pt-8" aria-hidden>
            {[0, 1, 2, 3].map((i) => (
              <li
                key={i}
                className="flex items-center gap-4 border-t border-chalk py-5 last:border-b"
              >
                <span className="h-7 w-7 animate-pulse rounded-full bg-chalk" />
                <span className="h-4 flex-1 animate-pulse rounded-full bg-chalk" />
                <span className="h-4 w-10 animate-pulse rounded-full bg-chalk" />
              </li>
            ))}
          </ul>
        )}

        {!loading && configured && ok && rankings.length === 0 && (
          <div className="mt-10 rounded-2xl bg-soft-stone px-6 py-9 sm:px-9 sm:py-12">
            <p className="display text-xl leading-tight text-carbon-ink sm:text-2xl">
              Nobody has broken anything yet.
            </p>
            <p className="measure pt-2.5 text-base leading-[1.6] text-graphite">
              The board fills up as people crack agents. Three targets are waiting, and
              the first one usually goes in under a minute.
            </p>
            <Link
              href="/play"
              className="btn-primary mt-6"
            >
              Be the first
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* Laptop gets a podium; the list below drops its own top three so the
         * same names don't appear twice. Phones only ever see the list. */}
        {!loading && rankings.length > 0 && (
          <ol className="hidden gap-4 pt-8 lg:grid lg:grid-cols-3">
            {rankings.slice(0, 3).map((row) => {
              const mine = me && row.nickname.toLowerCase() === me.toLowerCase();
              return (
                <li
                  key={`podium-${row.nickname}`}
                  className={`rounded-2xl px-6 py-8 text-center ${
                    mine ? "bg-clay/12 ring-1 ring-clay" : "bg-soft-stone"
                  }`}
                >
                  <p className="tabular display text-3xl leading-none text-clay sm:text-hero">{row.rank}</p>
                  <p className="truncate pt-3 text-xl font-medium text-carbon-ink">
                    {row.nickname}
                  </p>
                  <div className="flex justify-center gap-1 pt-3">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className={`h-2.5 w-2.5 rounded-full ${i < row.levelsSolved ? "bg-carbon-ink" : "bg-chalk"}`}
                      />
                    ))}
                  </div>
                  <p className="pt-2 text-sm text-ashen">
                    {row.attempts} attempts
                  </p>
                </li>
              );
            })}
          </ol>
        )}

        {!loading && rankings.length > 0 && (
          <ol className="pt-8">
            {rankings.map((row) => {
              const mine = me && row.nickname.toLowerCase() === me.toLowerCase();
              const podium = row.rank <= 3;
              return (
                <li
                  key={row.nickname}
                  className={`flex items-center gap-4 border-t border-chalk py-4 last:border-b sm:gap-6 sm:py-5 ${
                    podium ? "lg:hidden" : ""
                  } ${mine ? "bg-clay/8 sm:px-3" : ""}`}
                >
                  <span
                    className={`tabular display w-8 shrink-0 text-2xl leading-none sm:w-12 sm:text-3xl ${
                      podium ? "text-clay" : "text-mist"
                    }`}
                  >
                    {row.rank}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-lg font-medium text-carbon-ink sm:text-xl">
                      {row.nickname}
                      {mine && (
                        <span className="pl-2 text-base font-normal text-clay">you</span>
                      )}
                    </p>
                    <p className="tabular pt-0.5 text-sm text-ashen">
                      {row.attempts} attempt{row.attempts === 1 ? "" : "s"}
                    </p>
                  </div>

                  <div className="shrink-0 text-right flex gap-1 items-center justify-end">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className={`h-2.5 w-2.5 rounded-full ${i < row.levelsSolved ? "bg-carbon-ink" : "bg-chalk"}`}
                      />
                    ))}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </main>
    </>
  );
}
