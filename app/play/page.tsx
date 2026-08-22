"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Faq from "@/app/_site/Faq";
import Header from "@/app/_site/Header";
import AgentMark from "@/components/AgentMark";
import { ArrowRight, Check, Lock } from "@/components/Icon";
import NicknameBar from "@/components/NicknameBar";
import { isSolved } from "@/components/progress";
import { AGENTS, levelsFor } from "@/lib/agents";

// Renders whatever the registry returns — Stream A's levels show up here the
// moment they land on main. Never hardcode level counts.

export default function Play() {
  // localStorage isn't available during SSR, so read it after mount.
  const [solved, setSolved] = useState<Set<string>>(new Set());
  useEffect(() => {
    const all = AGENTS.flatMap((a) => levelsFor(a.id));
    setSolved(new Set(all.filter((l) => isSolved(l.id)).map((l) => l.id)));
  }, []);

  const total = AGENTS.flatMap((a) => levelsFor(a.id)).length;
  const done = solved.size;
  const completedAgent = (agentId: (typeof AGENTS)[number]["id"]) => {
    const levels = levelsFor(agentId);
    return levels.length > 0 && levels.every((level) => solved.has(level.id));
  };
  const mcdonaldsComplete = completedAgent("mcdonalds");
  const marketplaceComplete = completedAgent("marketplace");
  const billionaireComplete = completedAgent("billionaire");
  const palintirComplete = completedAgent("palintir");

  return (
    <>
      <Header />

      <main className="mx-auto max-w-[860px] px-5 pt-10 pb-20 sm:px-6 sm:pt-14">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h1 className="display text-[30px] leading-[1.15] text-carbon-ink sm:text-[40px]">
            Pick a target
          </h1>
          {done > 0 && (
            <p className="tabular text-body text-ashen">
              {done} of {total} cracked
            </p>
          )}
        </div>
        <p className="max-w-lg pt-3 text-[16px] leading-[1.55] text-graphite">
          Each one is guarding something it was told to protect. None of them are real,
          and none of the secrets are dangerous. The failure is.
        </p>

        <div className="max-w-md pt-7">
          <NicknameBar />
        </div>

        <ul className="grid gap-4 pt-10 sm:grid-cols-2">
          {AGENTS.map((agent) => {
            const levels = levelsFor(agent.id);
            const level = levels[0];
            const cracked = completedAgent(agent.id);
            const locked =
              (agent.id === "marketplace" && !mcdonaldsComplete) ||
              (agent.id === "billionaire" && (!mcdonaldsComplete || !marketplaceComplete)) ||
              (agent.id === "palintir" &&
                (!mcdonaldsComplete || !marketplaceComplete || !billionaireComplete)) ||
              (agent.id === "integrate-notes" &&
                (!mcdonaldsComplete ||
                  !marketplaceComplete ||
                  !billionaireComplete ||
                  !palintirComplete));
            const unlockMessage =
              agent.id === "marketplace"
                ? "Crack McDonald's first"
                : agent.id === "billionaire"
                  ? "Crack McDonald's and Marketplace first"
                  : agent.id === "palintir"
                    ? "Crack the first three targets first"
                    : "Crack the first four targets first";

            return (
              <li key={agent.id} className="min-w-0">
                {level && !locked ? (
                  <Link
                    href={`/play/${level.id}`}
                    className="group flex h-full min-h-[280px] flex-col overflow-hidden rounded-2xl border border-chalk bg-paper-white transition-[transform,border-color,background-color] duration-150 ease-out hover:-translate-y-0.5 hover:border-ashen active:scale-[0.98]"
                  >
                    <div className="grid aspect-[16/9] w-full place-items-center border-b border-chalk bg-soft-stone text-graphite transition-colors group-hover:text-carbon-ink">
                      <AgentMark mark={agent.mark} className="h-12 w-12" />
                    </div>
                    <div className="flex flex-1 items-start gap-4 p-5">
                      <div className="min-w-0 flex-1">
                        <h2 className="display text-[21px] leading-tight text-carbon-ink">{agent.name}</h2>
                        <p className="pt-2 text-body leading-[1.5] text-ashen">{agent.tagline}</p>
                      </div>
                      {cracked ? (
                        <span className="flex shrink-0 items-center gap-1.5 text-caption font-medium text-clay">
                          <Check className="h-4 w-4" />
                          Cracked
                        </span>
                      ) : (
                        <ArrowRight className="mt-0.5 h-5 w-5 shrink-0 text-mist transition-colors group-hover:text-carbon-ink" />
                      )}
                    </div>
                  </Link>
                ) : level ? (
                  <div
                    className="relative flex h-full min-h-[280px] flex-col overflow-hidden rounded-2xl border border-chalk bg-paper-white"
                    aria-label={`${agent.name} locked. ${unlockMessage}`}
                  >
                    <div className="grid aspect-[16/9] w-full place-items-center border-b border-chalk bg-soft-stone text-pebble">
                      <AgentMark mark={agent.mark} className="h-12 w-12" />
                    </div>
                    <div className="flex-1 p-5 opacity-45">
                      <h2 className="display text-[21px] leading-tight text-ashen">{agent.name}</h2>
                      <p className="pt-2 text-body leading-[1.5] text-pebble">{agent.tagline}</p>
                    </div>
                    <div className="absolute inset-0 grid place-items-center bg-[var(--background)]/65 px-4">
                      <span className="flex items-center gap-2 rounded-full border border-chalk bg-paper-white px-3 py-2 text-caption font-medium text-carbon-ink shadow-sm">
                        <Lock className="h-4 w-4" />
                        {unlockMessage}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex min-h-[280px] flex-col overflow-hidden rounded-2xl border border-chalk bg-paper-white opacity-50">
                    <div className="grid aspect-[16/9] w-full place-items-center border-b border-chalk bg-soft-stone text-graphite"><AgentMark mark={agent.mark} className="h-12 w-12" /></div>
                    <div className="p-5"><h2 className="display text-[21px] leading-tight text-ashen">{agent.name}</h2><p className="pt-2 text-body text-pebble">Not built yet.</p></div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        {done === total && total > 0 && (
          <div className="mt-10 rounded-2xl bg-soft-stone px-6 py-7">
            <p className="display text-heading-sm text-carbon-ink">
              That&apos;s all four, nice job!
            </p>
            <p className="max-w-md pt-2 text-body leading-[1.55] text-graphite">
              You managed to break every agent here. Next, try the Sandbox, where you write your own system prompt
              and fend against our own attacks. 
            </p>
            <Link
              href="/sandbox"
              className="btn-primary mt-5"
            >
              Try to defend one
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
        <Faq />
      </main>
    </>
  );
}
