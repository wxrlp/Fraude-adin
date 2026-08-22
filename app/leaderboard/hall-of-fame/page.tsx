"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Header from "@/app/_site/Header";
import PageHeader from "@/app/_site/PageHeader";
import Footer from "@/app/_site/Footer";
import AgentMark from "@/components/AgentMark";
import { ArrowRight, Refresh } from "@/components/Icon";
import { AGENTS, getLevel } from "@/lib/agents";
import type { AgentMarkId } from "@/lib/types";
import Tabs from "../Tabs";

const REFRESH_MS = 10_000;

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

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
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

  function handleRefresh() {
    setLoading(true);
    fetch("/api/leaderboard/hall-of-fame", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        setConfigured(data.configured !== false);
        setWins(data.wins ?? []);
        setOk(true);
      })
      .catch(() => setOk(false))
      .finally(() => setLoading(false));
  }

  return (
    <>
      <Header />

      <main className="mx-auto max-w-[1200px] px-5 pb-20 sm:px-6">
        <div className="flex items-start justify-between">
          <PageHeader
            title="Hall of Fame"
            subtitle="The prompts that actually worked, in the words of whoever wrote them."
          />
          <button
            onClick={handleRefresh}
            className="mt-6 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-paper-white text-ashen shadow-sm ring-1 ring-chalk transition-colors hover:bg-soft-stone hover:text-carbon-ink sm:mt-10"
            aria-label="Refresh"
            title="Refresh"
          >
            <Refresh className="h-5 w-5" />
          </button>
        </div>

        <div className="pt-6">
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
          <ul className="pt-8 lg:grid lg:grid-cols-2 lg:gap-x-10">
            {wins.map((w) => {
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
        )}
      </main>
      <Footer />
    </>
  );
}
