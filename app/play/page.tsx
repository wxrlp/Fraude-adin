"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Header from "@/app/_site/Header";
import AgentCard from "@/components/AgentCard";
import { ArrowRight } from "@/components/Icon";
import NicknameGate from "@/components/NicknameGate";
import { isSolved } from "@/components/progress";
import { AGENTS, allLevels, levelsForAgent } from "@/lib/agents";

// Renders whatever the registry returns — Stream A's levels show up here the
// moment they land on main. Never hardcode level counts.

export default function Play() {
  // localStorage isn't available during SSR, so read it after mount.
  const [solved, setSolved] = useState<Set<string>>(new Set());
  useEffect(() => {
    const all = allLevels();
    setSolved(new Set(all.filter((l) => isSolved(l.id)).map((l) => l.id)));
  }, []);

  const total = allLevels().length;
  const done = solved.size;
  const completedAgent = (agentId: (typeof AGENTS)[number]["id"]) => {
    const levels = levelsForAgent(agentId);
    return levels.length > 0 && levels.every((level) => solved.has(level.id));
  };
  const mcdonaldsComplete = completedAgent("mcdonalds");
  const marketplaceComplete = completedAgent("marketplace");
  const billionaireComplete = completedAgent("billionaire");
  const palintirComplete = completedAgent("palintir");

  return (
    <>
      <Header />

      <main className="mx-auto max-w-[1200px] px-5 pb-20 sm:px-6">
        <header className="pt-12 sm:pt-16">
          <h1 className="display text-2xl leading-[1.15] text-carbon-ink sm:text-3xl">
            Choose your target
          </h1>
          <p className="max-w-lg pt-3 text-lg leading-[1.55] text-graphite">
            Pick an agent. Get its secret.
          </p>
        </header>

        <NicknameGate>
        <ul className="flex flex-wrap justify-center gap-4 pt-10">
          {AGENTS.map((agent) => {
            const levels = levelsForAgent(agent.id);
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
              <li key={agent.id} className="min-w-0 w-full md:w-[calc((100%-2rem)/3)]">
                <AgentCard
                  agent={agent}
                  level={level}
                  cracked={cracked}
                  locked={locked}
                  unlockMessage={unlockMessage}
                />
              </li>
            );
          })}
        </ul>
        </NicknameGate>

        {done === total && total > 0 && (
          <div className="mt-10 rounded-2xl bg-soft-stone px-6 py-7">
            <h3 className="display text-2xl text-carbon-ink">
              That&apos;s all four, nice job!
            </h3>
            <p className="max-w-md pt-2 text-base leading-[1.55] text-graphite">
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
      </main>
    </>
  );
}
