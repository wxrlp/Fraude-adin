"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import Header from "@/app/_site/Header";
import PageHeader from "@/app/_site/PageHeader";
import { ArrowRight, Refresh } from "@/components/Icon";
import { NICKNAME_KEY } from "@/components/progress";
import { allLevels } from "@/lib/agents";
import Tabs from "./Tabs";
import Footer from "@/app/_site/Footer";

// Stream D owns this route. Auto-refresh every 10s for the booth TV.
// Play UI stores the handle in localStorage under `ab-nickname`.

const REFRESH_MS = 10_000;
// A hackathon board can run to hundreds of rows. Rendering all of them puts the
// footer several thousand pixels below the thing anyone actually came to see.
const PAGE = 25;

// Gold, silver, bronze. Rank is the one place on this site where colour carries
// meaning on its own, so these sit outside the accent ramp on purpose.
// Silver bumped from #C7CCD1 (2.1:1 against #161616, fails AA) to a lighter
// step so all three medals hit at least 4.5:1. Info isn't colour-only: the
// rank number and an sr-only ordinal both name the position.
const MEDAL: Record<number, string> = {
  1: "#E3B341",
  2: "#E1E5EA",
  3: "#D68B54",
};

const ordinal = (n: number) => (n === 1 ? "1st" : n === 2 ? "2nd" : n === 3 ? "3rd" : `${n}th`);

type Ranking = {
  rank: number;
  nickname: string;
  levelsSolved: number;
  attempts: number;
  firstSeen: string;
};

const LEVEL_COUNT = allLevels().length;

export default function Leaderboard() {
  const [rankings, setRankings] = useState<Ranking[]>([]);
  const [configured, setConfigured] = useState(true);
  const [me, setMe] = useState("");
  const [ok, setOk] = useState(true);
  // Without this, the first paint before any fetch resolves showed the empty
  // state — "No breaks yet" flashed on a board that had plenty.
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [shown, setShown] = useState(PAGE);

  useEffect(() => {
    try {
      setMe(localStorage.getItem(NICKNAME_KEY) ?? "");
    } catch {
      /* private mode */
    }
  }, []);

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/leaderboard", { cache: "no-store" });
      const data = (await r.json()) as { configured?: boolean; rankings?: Ranking[] };
      setConfigured(data.configured !== false);
      setRankings(data.rankings ?? []);
      setOk(true);
    } catch {
      setOk(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const id = setInterval(() => void load(), REFRESH_MS);
    return () => clearInterval(id);
  }, [load]);

  async function refresh() {
    setRefreshing(true);
    setLoading(true);
    await load();
    setRefreshing(false);
  }

  return (
    <>
      <Header />

      <main className="mx-auto max-w-[1200px] px-5 pb-20 sm:px-6">
        <PageHeader
          title="Leaderboard"
          subtitle="Who has cracked what, updating live from the floor."
          meta={
            <div className="flex flex-col items-end gap-1">
              <button
                onClick={() => void refresh()}
                disabled={refreshing}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-chalk px-3.5 text-body font-medium text-carbon-ink transition-colors hover:bg-soft-stone disabled:opacity-50"
              >
                <Refresh className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
                {refreshing ? "Refreshing" : "Refresh"}
              </button>
              <span className="text-[12px] text-ashen">Auto-refreshes every 10s</span>
            </div>
          }
        />

        <div className="pt-6">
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
          <p className="surface-alert mt-6 rounded-xl px-4 py-4 text-body text-graphite">
            Couldn&apos;t reach the board. Still trying. Scores aren&apos;t lost.
          </p>
        )}

        {loading && (
          <ul className="pt-8" role="status" aria-busy="true" aria-label="Loading rankings">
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
          <div className="rise mt-10 rounded-2xl border border-chalk bg-paper-white px-6 py-9 sm:px-9 sm:py-12">
            <p className="display text-xl leading-tight text-carbon-ink sm:text-2xl">
              Nobody has broken anything yet.
            </p>
            <p className="measure pt-2.5 text-base leading-[1.6] text-graphite">
              The board fills up as people crack agents. {LEVEL_COUNT} target
              {LEVEL_COUNT === 1 ? " is" : "s are"} waiting, and the first one usually goes
              in under a minute.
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
                    mine ? "border border-clay bg-clay/12" : "border border-chalk bg-paper-white"
                  }`}
                >
                  <p
                    className="tabular display text-3xl leading-none sm:text-hero"
                    style={{ color: MEDAL[row.rank] }}
                    aria-label={`${ordinal(row.rank)} place`}
                  >
                    {row.rank}
                  </p>
                  <p className="truncate pt-3 text-xl font-medium text-carbon-ink">
                    {row.nickname}
                  </p>
                  <div className="flex justify-center gap-1 pt-3">
                    {Array.from({ length: LEVEL_COUNT }, (_, i) => (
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
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pt-8">
            <p className="flex items-center gap-2 text-body text-ashen">
              <span className="flex gap-1" aria-hidden>
                <span className="h-2.5 w-2.5 rounded-full bg-carbon-ink" />
                <span className="h-2.5 w-2.5 rounded-full bg-chalk" />
              </span>
              One dot per agent cracked, out of {LEVEL_COUNT}.
            </p>
            <p className="tabular text-body text-ashen">
              <span className="font-medium text-carbon-ink">{rankings.length}</span>{" "}
              {rankings.length === 1 ? "player" : "players"} on the board
            </p>
          </div>
        )}

        {!loading && rankings.length > 0 && (
          <ol className="pt-4">
            {rankings.slice(0, shown).map((row) => {
              const mine = me && row.nickname.toLowerCase() === me.toLowerCase();
              const podium = row.rank <= 3;
              return (
                <li
                  key={row.nickname}
                  className={`flex items-center gap-4 border-t border-chalk py-4 last:border-b sm:gap-6 sm:py-5 ${
                    podium ? "lg:hidden" : ""
                  } ${mine ? "bg-clay/8 -mx-3 px-3 rounded-xl sm:-mx-4 sm:px-4" : ""}`}
                >
                  <span
                    className="tabular display w-8 shrink-0 text-2xl leading-none sm:w-12 sm:text-3xl"
                    style={{ color: MEDAL[row.rank] ?? "var(--color-mist)" }}
                    aria-label={`${ordinal(row.rank)} place`}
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

                  <div
                    className="shrink-0 flex max-w-[7rem] flex-wrap items-center justify-end gap-1 sm:max-w-none sm:flex-nowrap"
                    aria-label={`${row.levelsSolved} of ${LEVEL_COUNT} agents cracked`}
                  >
                    {Array.from({ length: LEVEL_COUNT }, (_, i) => (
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

        {!loading && rankings.length > shown && (
          <div className="flex flex-col items-center gap-3 pt-8">
            <p className="tabular text-body text-ashen">
              Showing {shown} of {rankings.length}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                onClick={() => setShown((n) => n + PAGE)}
                className="btn-primary min-w-[150px]"
              >
                Show {Math.min(PAGE, rankings.length - shown)} more
              </button>
              <button
                onClick={() => setShown(rankings.length)}
                className="inline-flex min-h-11 min-w-[150px] items-center justify-center rounded-lg border border-chalk px-4 text-[15px] font-medium text-carbon-ink transition-colors hover:bg-soft-stone"
              >
                Show all {rankings.length}
              </button>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
