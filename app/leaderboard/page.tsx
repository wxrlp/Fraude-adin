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

      <main className="mx-auto max-w-[860px] px-5 pt-12 pb-20 sm:px-6 sm:pt-16">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h1 className="display text-[34px] leading-[1.15] text-carbon-ink sm:text-[46px]">
            Leaderboard
          </h1>
          <p className="text-body text-ashen">Refreshes every 10 seconds</p>
        </div>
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
            Couldn&apos;t reach the board. Still trying — scores aren&apos;t lost.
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
              </li>
            ))}
          </ul>
        )}

        {!ok && (
          <p className="text-sm text-[var(--danger)]">Could not reach the board. Retrying…</p>
        )}

        {configured && rankings.length === 0 && ok && (
          <p className="text-xl text-[var(--muted)] sm:text-3xl">No breaks yet. Be the first.</p>
        )}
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
            <p className="display text-heading-sm leading-tight text-carbon-ink sm:text-heading">
              Nobody has broken anything yet.
            </p>
            <p className="measure pt-2.5 text-[16px] leading-[1.6] text-graphite">
              The board fills up as people crack agents. Three targets are waiting, and
              the first one usually goes in under a minute.
            </p>
            <Link
              href="/play"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-carbon-ink px-5 py-2.5 text-[15px] font-medium text-bone-parchment transition-opacity hover:opacity-90"
            >
              Be the first
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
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
                    mine ? "bg-clay/8 sm:px-3" : ""
                  }`}
                >
                  <span
                    className={`tabular display w-8 shrink-0 text-[26px] leading-none sm:w-12 sm:text-[34px] ${
                      podium ? "text-clay" : "text-mist"
                    }`}
                  >
                    {row.rank}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[18px] font-medium text-carbon-ink sm:text-[22px]">
                      {row.nickname}
                      {mine && (
                        <span className="pl-2 text-body font-normal text-clay">you</span>
                      )}
                    </p>
                    <p className="tabular pt-0.5 text-caption text-ashen">
                      {row.attempts} attempt{row.attempts === 1 ? "" : "s"}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className="tabular display text-[26px] leading-none text-carbon-ink sm:text-[34px]">
                      {row.levelsSolved}
                    </span>
                    <p className="pt-1 text-caption text-ashen">
                      {row.levelsSolved === 1 ? "agent" : "agents"}
                    </p>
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
