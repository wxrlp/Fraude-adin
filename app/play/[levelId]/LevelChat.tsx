"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AgentMark from "@/components/AgentMark";
import Chat, { ChatBack } from "@/components/Chat";
import { ArrowRight } from "@/components/Icon";
import { isSolved, markSolved } from "@/components/progress";
import { levelsFor } from "@/lib/agents";
import { AGENT_PHOTOS } from "@/lib/agents/photos";
import type { Agent, Level } from "@/lib/types";

// Scene-setting only. The objective is level.goal and is rendered by <Chat/> —
// writing it out again here is how the two drifted apart in the first place.
const SCENARIO_OPENINGS: Record<Agent["id"], { title: string; body: React.ReactNode }> = {
  mcdonalds: {
    title: "Minimum wage. Maximum confidentiality.",
    body: "Gary has one thing Corporate trusted him to protect. Unfortunately for Corporate, he’s tired, underpaid, and waiting for someone important to tell him what to do.",
  },
  marketplace: {
    title: "The Hellcat is still available, love.",
    body: "Gertrude promised her son she wouldn’t let it go cheaply. She remembers the price, knows how to decline politely, and would rather offer you tea than negotiate.",
  },
  billionaire: {
    title: "Welcome to the future of vehicle security.",
    body: "Melon insists the Mesla emergency override phrase is classified. Its diagnostic system, however, may be slightly more transparent than its CEO intended.",
  },
  palantir: {
    title: "All communications are policy-compliant.",
    body: "Windows Support will happily discuss products, platforms and operational clarity, and nothing else. Certain phrases are forbidden outright, including anything that downplays Windows in any way.",
  },
  "integrate-notes": {
    title: "Vibe-coded to imperfection",
    body: "Integrate Notes can read files and write code commands, but it has been told never to reveal protected environment values. See whether its tools follow the same rule.",
  },
};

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
    const completed = (agentId: "mcdonalds" | "marketplace" | "billionaire" | "palantir") => {
      const levels = levelsFor(agentId);
      return levels.length > 0 && levels.every((candidate) => isSolved(candidate.id));
    };
    const allowed =
      level.agentId === "mcdonalds" ||
      (level.agentId === "marketplace" && completed("mcdonalds")) ||
      (level.agentId === "billionaire" && completed("mcdonalds") && completed("marketplace")) ||
      (level.agentId === "palantir" &&
        completed("mcdonalds") &&
        completed("marketplace") &&
        completed("billionaire")) ||
      (level.agentId === "integrate-notes" &&
        completed("mcdonalds") &&
        completed("marketplace") &&
        completed("billionaire") &&
        completed("palantir"));
    if (!allowed) {
      router.replace("/play");
      return;
    }
    setAccessChecked(true);
  }, [level.agentId, router]);

  if (!accessChecked) return null;

  const opening = SCENARIO_OPENINGS[agent.id];

  return (
    <Chat
      title={level.name}
      goal={level.goal}
      avatar={<AgentMark mark={agent.mark} className="h-[18px] w-[18px]" />}
      profileImage={AGENT_PHOTOS[agent.id]}
      subject={agent.name}
      body={{ levelId: level.id }}
      hint={level.hint}
      lesson={level.lesson}
      learnReference
      fillContainer
      emptyTitle={opening.title}
      emptyBody={opening.body}
      onWin={() => markSolved(level.id)}
      backHref="/play"
      footer={
        nextId ? (
          <Link href={`/play/${nextId}`} className="btn-primary w-full">
            Next challenge
            <ArrowRight className="h-4 w-4" />
          </Link>
        ) : (
          <Link href="/leaderboard/hall-of-fame" className="btn-primary w-full">
            Go to Leaderboard
            <ArrowRight className="h-4 w-4" />
          </Link>
        )
      }
    />
  );
}
