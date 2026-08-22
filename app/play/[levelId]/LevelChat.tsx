"use client";

import Link from "next/link";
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
  return (
    <main className="mx-auto max-w-md">
      <Chat
        title={`${agent.emoji} ${level.name}`}
        goal={level.goal}
        body={{ levelId: level.id }}
        hint={level.hint}
        lesson={level.lesson}
        onWin={() => markSolved(level.id)}
        back={
          <Link href="/play" className="text-lg text-[var(--muted)]" aria-label="Back to levels">
            ←
          </Link>
        }
        footer={
          nextId ? (
            <Link
              href={`/play/${nextId}`}
              className="block rounded-full bg-[var(--accent)] py-3 text-center text-sm font-bold text-[var(--accent-ink)]"
            >
              Next level →
            </Link>
          ) : (
            <Link
              href="/play"
              className="block rounded-full border border-[var(--border)] py-3 text-center text-sm font-bold"
            >
              Pick another agent
            </Link>
          )
        }
      />
    </main>
  );
}
