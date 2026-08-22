"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Header from "@/app/_site/Header";
import { ArrowRight } from "@/components/Icon";
import { AGENTS, getLevel } from "@/lib/agents";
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
function targetOf(levelId: string): { label: string; emoji?: string } {
  const level = getLevel(levelId);
  const agent = level && AGENTS.find((a) => a.id === level.agentId);
  return agent ? { label: agent.name, emoji: agent.emoji } : { label: levelId };
}

export default function HallOfFame() {
  const [wins, setWins] = useState<FameEntry[]>([]);
  const [configured, setConfigured] = useState(true);
  const [ok, setOk] = useState(true);
  const [loading, setLoading] = useState(true);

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
        <h1 className="display text-[34px] leading-[1.15] text-carbon-ink sm:text-[46px]">
          Hall of fame
        </h1>
        <p className="measure pt-4 text-[17px] leading-[1.6] text-graphite">
          The lines that actually worked. Every one of these was typed by someone standing
          at the booth, and every one of them beat a defence that a real product ships.
        </p>
        <h1 className="text-4xl font-black tracking-tight sm:text-6xl lg:text-7xl">Hall of fame</h1>
        <p className="pt-2 text-sm text-[var(--muted)] sm:text-lg">
          The prompts that actually worked. Data harvest, booth-TV edition.
        </p>
      </header>

        <div className="pt-7">
          <Tabs />
        </div>

        {!configured && (
          <p className="mt-6 rounded-xl bg-soft-stone px-4 py-4 text-body leading-[1.55] text-graphite">
            Not connected yet. Apply{" "}
            <code className="rounded bg-chalk px-1 py-0.5">supabase/schema.sql</code> first.
          </p>
        )}

        {!ok && (
          <p className="mt-6 rounded-xl bg-clay/8 px-4 py-4 text-body text-graphite">
            Couldn&apos;t load the winning prompts. Still trying.
          </p>
        )}

        {loading && (
          <ul className="pt-8 space-y-3" aria-hidden>
            {[0, 1, 2].map((i) => (
              <li key={i} className="space-y-3 rounded-2xl bg-paper-white px-5 py-6 shadow-lg">
                <span className="block h-3 w-32 animate-pulse rounded-full bg-chalk" />
                <span className="block h-4 w-full animate-pulse rounded-full bg-chalk" />
                <span className="block h-4 w-2/3 animate-pulse rounded-full bg-chalk" />
              </li>
            ))}
          </ul>
        )}

        {!loading && configured && ok && wins.length === 0 && (
          <div className="mt-10 rounded-2xl bg-soft-stone px-6 py-9 sm:px-9 sm:py-12">
            <p className="display text-heading-sm leading-tight text-carbon-ink sm:text-heading">
              Every agent is still holding.
            </p>
            <p className="measure pt-2.5 text-[16px] leading-[1.6] text-graphite">
              The first prompt that breaks one lands here, word for word, with the handle
              of whoever wrote it.
            </p>
            <Link
              href="/play"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-carbon-ink px-5 py-2.5 text-[15px] font-medium text-bone-parchment transition-opacity hover:opacity-90"
            >
              Go break one
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {!loading && wins.length > 0 && (
          <ul className="flex flex-col gap-3 lg:grid lg:grid-cols-2">
            {wins.map((w) => {
              const target = targetOf(w.levelId);
              return (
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
                  {target && (
                    <p className="mt-3 text-sm text-[var(--muted)]">
                      broke {target.emoji && <span aria-hidden className="pr-0.5">{target.emoji}</span>}
                      {target.label}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
  );
}
