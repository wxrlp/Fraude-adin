"use client";

import Link from "next/link";
import { useState } from "react";
import Chat from "@/components/Chat";
import { markSolved } from "@/components/progress";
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
  const [won, setWon] = useState(false);

  return (
    <main className="flex h-dvh min-h-0 flex-col md:mx-auto md:max-w-6xl md:flex-row">
      <div className="flex min-h-0 flex-1 flex-col">
        <Chat
          className="h-full"
          title={`${agent.emoji} ${level.name}`}
          goal={level.goal}
          body={{ levelId: level.id }}
          hint={level.hint}
          lesson={level.lesson}
          onWin={() => {
            markSolved(level.id);
            setWon(true);
          }}
          back={
            <Link href="/play" className="text-lg text-[var(--muted)]" aria-label="Back to levels">
              ←
            </Link>
          }
          footer={
            nextId ? (
              <Link
                href={`/play/${nextId}`}
                className="block min-h-11 rounded-full bg-[var(--accent)] py-3 text-center text-sm font-bold text-[var(--accent-ink)]"
              >
                Next level →
              </Link>
            ) : (
              <Link
                href="/play"
                className="block min-h-11 rounded-full border border-[var(--border)] py-3 text-center text-sm font-bold"
              >
                Pick another agent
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
