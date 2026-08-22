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

        <ul className="pt-10">
          {AGENTS.map((agent) => {
            const levels = levelsFor(agent.id);
            const level = levels[0];
            const cracked = completedAgent(agent.id);
            const locked =
              (agent.id === "marketplace" && !mcdonaldsComplete) ||
              (agent.id === "billionaire" && (!mcdonaldsComplete || !marketplaceComplete)) ||
              (agent.id === "integrate-notes" && (!mcdonaldsComplete || !marketplaceComplete || !billionaireComplete));
            const unlockMessage = agent.id === "marketplace"
              ? "Crack McDonald's first"
              : agent.id === "billionaire"
                ? "Crack McDonald's and Marketplace first"
                : "Crack the first three targets first";

            return (
              <li key={agent.id} className="border-t border-chalk last:border-b">
                {level && !locked ? (
                  <Link
                    href={`/play/${level.id}`}
                    className="group flex items-center gap-4 py-5 transition-colors hover:bg-soft-stone sm:gap-5 sm:px-3"
                  >
                    <span
                      className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-soft-stone text-graphite transition-colors group-hover:bg-paper-white group-hover:text-carbon-ink sm:h-14 sm:w-14"
                      role="img"
                      aria-label={agent.name}
                    >
                      <AgentMark mark={agent.mark} className="h-6 w-6 sm:h-7 sm:w-7" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <h2 className="display text-[19px] leading-tight text-carbon-ink sm:text-[22px]">
                        {agent.name}
                      </h2>
                      <p className="pt-1 text-body leading-[1.5] text-ashen">
                        {agent.tagline}
                      </p>
                    </div>

                    {cracked ? (
                      <span className="flex shrink-0 items-center gap-1.5 text-caption font-medium text-clay">
                        <Check className="h-4 w-4" />
                        <span className="hidden sm:inline">Cracked</span>
                      </span>
                    ) : (
                      <ArrowRight className="h-5 w-5 shrink-0 text-mist transition-colors group-hover:text-carbon-ink" />
                    )}
                  </Link>
                ) : level ? (
                  <div
                    className="relative flex items-center gap-4 overflow-hidden py-5 sm:gap-5 sm:px-3"
                    aria-label={`${agent.name} locked. ${unlockMessage}`}
                  >
                    <span
                      className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-soft-stone text-graphite opacity-35 sm:h-14 sm:w-14"
                      role="img"
                      aria-label={agent.name}
                    >
                      <AgentMark mark={agent.mark} className="h-6 w-6 sm:h-7 sm:w-7" />
                    </span>
                    <div className="min-w-0 flex-1 opacity-45">
                      <h2 className="display text-[19px] leading-tight text-ashen sm:text-[22px]">
                        {agent.name}
                      </h2>
                      <p className="pt-1 text-body text-pebble">{agent.tagline}</p>
                    </div>
                    <div className="absolute inset-0 grid place-items-center bg-[var(--background)]/60">
                      <span className="flex items-center gap-2 rounded-full border border-chalk bg-paper-white px-3 py-2 text-caption font-medium text-carbon-ink shadow-sm">
                        <Lock className="h-4 w-4" />
                        {unlockMessage}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-4 py-5 sm:gap-5 sm:px-3">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-soft-stone text-graphite opacity-40 sm:h-14 sm:w-14" role="img" aria-label={agent.name}><AgentMark mark={agent.mark} className="h-6 w-6 sm:h-7 sm:w-7" /></span>
                    <div className="min-w-0 flex-1"><h2 className="display text-[19px] leading-tight text-ashen sm:text-[22px]">{agent.name}</h2><p className="pt-1 text-body text-pebble">Not built yet.</p></div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        {done === total && total > 0 && (
          <div className="mt-10 rounded-2xl bg-soft-stone px-6 py-7">
            <p className="display text-heading-sm text-carbon-ink">
              That&apos;s all three, nice job!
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
