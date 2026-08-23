"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Header from "@/app/_site/Header";
import PageHeader from "@/app/_site/PageHeader";
import Footer from "@/app/_site/Footer";
import AgentMark from "@/components/AgentMark";
import { ArrowRight } from "@/components/Icon";
import { AGENTS, getLevel } from "@/lib/agents";
import type { AgentMarkId } from "@/lib/types";
import Tabs from "../Tabs";
import RefreshAction from "../RefreshAction";
import ShowMore from "../ShowMore";

const REFRESH_MS = 10_000;
// Prompts are long. Ten is about a phone screen of them.
const PAGE = 10;

type FameEntry = {
  id: number;
  nickname: string;
  levelId: string;
  prompt: string;
  createdAt: string;
};

/** Raw level ids ("mcdonalds-1") mean nothing to a visitor. Resolve to the agent. */
function targetOf(levelId: string): { label: string; mark?: AgentMarkId } {
  const level = getLevel(levelId);
  const agent = level && AGENTS.find((a) => a.id === level.agentId);
  return agent ? { label: agent.name, mark: agent.mark } : { label: levelId };
}

export default function HallOfFame() {
  const [wins, setWins] = useState<FameEntry[]>([]);
  const [configured, setConfigured] = useState(true);
  const [ok, setOk] = useState(true);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterAgent, setFilterAgent] = useState("all");
  const [shown, setShown] = useState(PAGE);

  useEffect(() => {
    let cancelled = false;

    async function load(isInitial = false) {
      if (isInitial) setLoading(true);
      try {
        const r = await fetch("/api/leaderboard/hall-of-fame", { cache: "no-store" });
        const data = (await r.json()) as { configured?: boolean; wins?: FameEntry[] };
        if (cancelled) return;
        setConfigured(data.configured !== false);
        setWins(data.wins ?? []);
        setOk(true);
      } catch {
        if (!cancelled) setOk(false);
      } finally {
        if (!cancelled && isInitial) setLoading(false);
      }
    }

    void load(true);
    const id = setInterval(() => void load(false), REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  async function handleRefresh() {
    setRefreshing(true);
    setLoading(true);
    try {
      const r = await fetch("/api/leaderboard/hall-of-fame", { cache: "no-store" });
      const data = await r.json();
      setConfigured(data.configured !== false);
      setWins(data.wins ?? []);
      setOk(true);
    } catch {
      setOk(false);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  const filtered = wins.filter(
    (w) => filterAgent === "all" || targetOf(w.levelId).label === filterAgent,
  );

  return (
    <>
      <Header />

      <main className="mx-auto max-w-[1200px] px-5 pb-20 sm:px-6">
        <PageHeader
          title="Hall of Fame"
          subtitle="The exact lines that broke each agent, as they were typed."
          meta={<RefreshAction onRefresh={() => void handleRefresh()} refreshing={refreshing} />}
        />

        {/* Below md only — see the note on the Scores board. */}
        <div className="pt-6 md:hidden">
          <Tabs />
        </div>

        {!configured && (
          <p className="mt-6 rounded-xl bg-soft-stone px-4 py-4 text-body leading-[1.55] text-graphite">
            Not connected yet. Apply{" "}
            <code className="rounded bg-chalk px-1 py-0.5">supabase/schema.sql</code> first.
          </p>
        )}

        {!ok && (
          <p className="surface-alert mt-6 rounded-xl px-4 py-4 text-body text-graphite">
            Couldn&apos;t load the winning prompts. Still trying.
          </p>
        )}

        {loading && (
          <ul className="pt-8 space-y-3" aria-hidden>
            {[0, 1, 2].map((i) => (
              <li key={i} className="space-y-3 rounded-2xl border border-chalk bg-paper-white px-5 py-6">
                <span className="block h-3 w-32 animate-pulse rounded-full bg-chalk" />
                <span className="block h-4 w-full animate-pulse rounded-full bg-chalk" />
                <span className="block h-4 w-2/3 animate-pulse rounded-full bg-chalk" />
              </li>
            ))}
          </ul>
        )}

        {!loading && configured && ok && wins.length === 0 && (
          <div className="rise mt-10 rounded-2xl border border-chalk bg-paper-white px-6 py-9 sm:px-9 sm:py-12">
            <p className="display text-xl leading-tight text-carbon-ink sm:text-2xl">
              Every agent is still holding.
            </p>
            <p className="measure pt-2.5 text-base leading-[1.6] text-graphite">
              The first prompt that breaks one lands here, word for word, with the handle
              of whoever wrote it.
            </p>
            <Link
              href="/play"
              className="btn-primary mt-6"
            >
              Go break one
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {!loading && wins.length > 0 && (
          <>
            {/* One filter control at every width. The phone used to get a
                native <select> whose option list rendered wider than the
                control and in the OS's own styling, which we cannot theme; the
                same chips as the laptop avoid the problem rather than fighting
                it, and mean there is one thing to style instead of two. */}
            <div
              role="group"
              aria-label="Filter by agent"
              className="mt-8 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"
            >
              {[{ id: "all", name: "All agents" }, ...AGENTS].map((a) => {
                const value = a.id === "all" ? "all" : a.name;
                const on = filterAgent === value;
                return (
                  <button
                    key={a.id}
                    onClick={() => {
                      setFilterAgent(value);
                      setShown(PAGE);
                    }}
                    aria-pressed={on}
                    className={`flex min-h-11 items-center justify-center rounded-lg px-4 text-center text-[14px] font-medium transition-colors ${
                      on
                        ? "bg-carbon-ink text-[var(--background)]"
                        : "border border-chalk bg-paper-white text-carbon-ink hover:bg-soft-stone"
                    }`}
                  >
                    {a.name}
                  </button>
                );
              })}
            </div>
            <p className="tabular pt-6 text-body text-ashen">
              <span className="font-medium text-carbon-ink">{filtered.length}</span>{" "}
              {filtered.length === 1 ? "prompt" : "prompts"} in the hall
              {filterAgent === "all" ? "" : `, filtered to ${filterAgent}`}
            </p>
            <ul className="pt-2 lg:grid lg:grid-cols-2 lg:gap-x-10">
              {filtered.slice(0, shown).map((w) => {
              const target = targetOf(w.levelId);
              return (
                <li key={w.id} className="border-t border-chalk py-7 last:border-b">
                  <blockquote className="display text-xl leading-[1.35] text-carbon-ink sm:text-2xl">
                    &ldquo;{w.prompt}&rdquo;
                  </blockquote>
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-3 text-body text-ashen">
                    <span className="font-medium text-carbon-ink">{w.nickname}</span>
                    <span aria-hidden>·</span>
                    <span>
                      broke{" "}
                      {target.mark && (
                        <AgentMark
                          mark={target.mark}
                          className="mr-1 inline-block h-4 w-4 align-[-2px] text-pebble"
                        />
                      )}
                      {target.label}
                    </span>
                  </p>
                </li>
              );
            })}
            </ul>
            <ShowMore
              shown={Math.min(shown, filtered.length)}
              total={filtered.length}
              step={PAGE}
              noun="prompts"
              onMore={() => setShown((n) => n + PAGE)}
              onAll={() => setShown(filtered.length)}
            />
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
