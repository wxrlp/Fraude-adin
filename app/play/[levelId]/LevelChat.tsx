"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AgentMark from "@/components/AgentMark";
import Chat, { ChatBack } from "@/components/Chat";
import { ArrowRight } from "@/components/Icon";
import { isSolved, markSolved } from "@/components/progress";
import { levelsFor } from "@/lib/agents";
import melonPhoto from "@/lib/agents/image.png";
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
    const completed = (agentId: "mcdonalds" | "marketplace" | "billionaire" | "palintir") => {
      const levels = levelsFor(agentId);
      return levels.length > 0 && levels.every((candidate) => isSolved(candidate.id));
    };
    const allowed =
      level.agentId === "mcdonalds" ||
      (level.agentId === "marketplace" && completed("mcdonalds")) ||
      (level.agentId === "billionaire" && completed("mcdonalds") && completed("marketplace")) ||
      (level.agentId === "palintir" &&
        completed("mcdonalds") &&
        completed("marketplace") &&
        completed("billionaire")) ||
      (level.agentId === "integrate-notes" &&
        completed("mcdonalds") &&
        completed("marketplace") &&
        completed("billionaire") &&
        completed("palintir"));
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
      avatar={<AgentMark mark={agent.mark} className="h-[18px] w-[18px]" />}
      profileImage={agent.id === "billionaire" ? melonPhoto : undefined}
      subject={agent.name}
      body={{ levelId: level.id }}
      hint={level.hint}
      lesson={level.lesson}
      learnReference
      fillContainer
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
            className="btn-primary w-full"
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
