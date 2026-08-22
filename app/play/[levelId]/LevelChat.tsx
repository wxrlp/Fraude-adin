"use client";

import Link from "next/link";
import Chat, { ChatBack } from "@/components/Chat";
import { ArrowRight } from "@/components/Icon";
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
    <Chat
      title={level.name}
      goal={level.goal}
      avatar={agent.emoji}
      subject={agent.name}
      body={{ levelId: level.id }}
      hint={level.hint}
      lesson={level.lesson}
      onWin={() => markSolved(level.id)}
      back={
        <Link href="/play" aria-label="Back to targets">
          <ChatBack />
        </Link>
      }
      footer={
        nextId ? (
          <Link
            href={`/play/${nextId}`}
            className="flex items-center justify-center gap-2 rounded-lg bg-carbon-ink py-3 text-[15px] font-medium text-bone-parchment transition-opacity hover:opacity-90"
          >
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
  );
}
