"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Header from "@/app/_site/Header";
import PageHeader from "@/app/_site/PageHeader";
import AgentCard from "@/components/AgentCard";
import { ArrowRight } from "@/components/Icon";
import NicknameGate from "@/components/NicknameGate";
import { isSolved } from "@/components/progress";
import { AGENTS, allLevels, levelsForAgent } from "@/lib/agents";
import Footer from "@/app/_site/Footer";
import Ticker from "@/components/Ticker";

// Renders whatever the registry returns — Stream A's levels show up here the
// moment they land on main. Never hardcode level counts.

export default function Play() {
  // localStorage isn't available during SSR, so read it after mount.
  const [solved, setSolved] = useState<Set<string>>(new Set());
  useEffect(() => {
    const all = allLevels();
    setSolved(new Set(all.filter((l) => isSolved(l.id)).map((l) => l.id)));
  }, []);

  // Clicking a locked card should answer "so what do I do instead" — it rings
  // the card you need and brings it into view, then lets go.
  const [highlight, setHighlight] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  // Timers are held so a second click restarts them instead of stacking. Before
  // this, clicking twice left the first click's timeout running, so the toast
  // vanished part-way through the second showing and the duration looked random.
  const timers = useRef<{ highlight?: number; toast?: number }>({});
  useEffect(
    () => () => {
      window.clearTimeout(timers.current.highlight);
      window.clearTimeout(timers.current.toast);
    },
    [],
  );

  function point(agentId: string, blockerName: string) {
    window.clearTimeout(timers.current.highlight);
    window.clearTimeout(timers.current.toast);
    setHighlight(agentId);
    setToastMessage(`Crack ${blockerName} first to proceed`);
    document
      .getElementById(`agent-${agentId}`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
    timers.current.highlight = window.setTimeout(() => setHighlight(null), 2000);
    timers.current.toast = window.setTimeout(() => setToastMessage(null), 3000);
  }

  const total = allLevels().length;
  const done = solved.size;
  const completedAgent = (agentId: (typeof AGENTS)[number]["id"]) => {
    const levels = levelsForAgent(agentId);
    return levels.length > 0 && levels.every((level) => solved.has(level.id));
  };
  // A card is locked until every agent before it in the roster is cracked, and
  // the badge names the one you actually have to do next.
  const blockedBy = (index: number) =>
    index > 0 && !completedAgent(AGENTS[index - 1].id) ? AGENTS[index - 1] : undefined;

  return (
    <>
      <Header />

      <main className="mx-auto max-w-[1200px] px-5 pb-20 sm:px-6">
        <PageHeader title="Choose your target" subtitle="Pick an agent, find its weak spot, take what it is guarding." />
        <Ticker />

        <NicknameGate>
        <ul className="flex flex-wrap justify-center gap-4 pt-9">
          {AGENTS.map((agent, i) => {
            const levels = levelsForAgent(agent.id);
            const level = levels[0];
            const cracked = completedAgent(agent.id);
            const blocker = blockedBy(i);
            const locked = Boolean(blocker);
            const unlockMessage = blocker ? `Crack ${blocker.name} first` : undefined;

            return (
              <li
                key={agent.id}
                id={`agent-${agent.id}`}
                className="rise w-full min-w-0 scroll-mt-24 md:w-[calc((100%-2rem)/3)]"
                style={{ animationDelay: `${0.06 * i}s` }}
              >
                <AgentCard
                  agent={agent}
                  level={level}
                  cracked={cracked}
                  locked={locked}
                  unlockMessage={unlockMessage}
                  highlighted={highlight === agent.id}
                  onLockedClick={() => blocker && point(blocker.id, blocker.name)}
                />
              </li>
            );
          })}
        </ul>
        </NicknameGate>

        {toastMessage && (
          <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 rounded-full border border-chalk bg-paper-white px-6 py-3 text-sm font-medium text-carbon-ink shadow-lg animate-in slide-in-from-bottom-5">
            {toastMessage}
          </div>
        )}

        {done === total && total > 0 && (
          <div className="breach mt-10 rounded-2xl border border-chalk bg-paper-white px-6 py-7 text-center">
            <h3 className="display text-2xl text-carbon-ink">
              That&apos;s all {total}, nice job!
            </h3>
            <p className="mx-auto max-w-md pt-2 text-base leading-[1.55] text-graphite">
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
      <Footer />
    </>
  );
}
