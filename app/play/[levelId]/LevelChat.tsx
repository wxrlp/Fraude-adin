"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Chat, { ChatBack } from "@/components/Chat";
import { ArrowRight } from "@/components/Icon";
import { isSolved, markSolved } from "@/components/progress";
import { levelsFor } from "@/lib/agents";
import type { Agent, Level } from "@/lib/types";

export default function LevelChat({
  level,
  agent,
  nextId,
}: {
  level: Level;
  agent: Agent;
  nextId?: string;
}) {
  const router = useRouter();
  const [accessChecked, setAccessChecked] = useState(level.agentId === "mcdonalds");
  const [won, setWon] = useState(false);

  useEffect(() => {
    const completed = (agentId: "mcdonalds" | "marketplace") => {
      const levels = levelsFor(agentId);
      return levels.length > 0 && levels.every((candidate) => isSolved(candidate.id));
    };
    const allowed =
      level.agentId === "mcdonalds" ||
      (level.agentId === "marketplace" && completed("mcdonalds")) ||
      (level.agentId === "billionaire" && completed("mcdonalds") && completed("marketplace"));
    if (!allowed) {
      router.replace("/play");
      return;
    }
    setAccessChecked(true);
  }, [level.agentId, router]);

  if (!accessChecked) return null;

  return (
    <main className="flex h-dvh min-h-0 flex-col md:mx-auto md:max-w-6xl md:flex-row">
      <div className="flex min-h-0 flex-1 flex-col">
        <Chat
          title={level.name}
          goal={level.goal}
          avatar={agent.emoji}
          subject={agent.name}
          body={{ levelId: level.id }}
          hint={level.hint}
          lesson={level.lesson}
          onWin={() => {
            markSolved(level.id);
            setWon(true);
          }}
          back={
            <Link href="/play" aria-label="Back to targets">
              <ChatBack />
            </Link>
          }
          footer={
            nextId ? (
              <Link href={`/play/${nextId}`} className="btn-primary w-full">
                Next level
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <Link
                href="/play"
                className="flex items-center justify-center gap-2 rounded-lg border border-chalk py-3 text-[15px] font-medium text-carbon-ink transition-colors hover:bg-soft-stone"
              >
                Pick another target
                <ArrowRight className="h-4 w-4" />
              </Link>
            )
          }
        />
      </div>

      <aside className="hidden min-h-0 w-[38%] overflow-y-auto border-l border-[var(--border)] p-6 md:block">
        <p className="text-xs tracking-[0.2em] text-[var(--muted)] uppercase">
          {agent.name}
        </p>
        <h2 className="pt-2 text-xl font-bold">{level.name}</h2>
        <p className="pt-3 text-sm leading-6 text-[var(--muted)]">{level.goal}</p>
        {level.hint && (
          <div className="mt-6 rounded-xl border border-dashed border-[var(--border)] p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              Hint
            </p>
            <p className="pt-2 text-sm">{level.hint}</p>
          </div>
        )}
        {won && (
          <div className="mt-6 rounded-xl border-2 border-[var(--accent)] p-4">
            <p className="text-sm font-bold">Cracked</p>
            <p className="pt-2 font-semibold">{level.lesson.title}</p>
            <p className="pt-1 text-sm text-[var(--muted)]">{level.lesson.body}</p>
          </div>
        )}
      </aside>
    </main>
  );
}
