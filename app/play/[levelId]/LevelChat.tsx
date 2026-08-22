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
