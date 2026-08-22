"use client";

import { useEffect, useState } from "react";
import { AGENTS, getLevel } from "@/lib/agents";

export default function Ticker() {
  const [wins, setWins] = useState<{ nickname: string; levelId: string }[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function fetchWins() {
      try {
        const r = await fetch("/api/leaderboard/hall-of-fame", { cache: "no-store" });
        const data = await r.json();
        if (cancelled) return;
        if (data.wins) setWins(data.wins.slice(0, 5));
      } catch {}
    }
    fetchWins();
    const id = setInterval(fetchWins, 15000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  if (wins.length === 0) return null;

  return (
    <div className="mt-4 flex w-full overflow-hidden rounded-full bg-soft-stone py-2 px-4 shadow-inner">
      <div className="flex gap-8 items-center text-sm font-medium text-graphite whitespace-nowrap animate-marquee">
        {[...wins, ...wins, ...wins].map((w, i) => {
          const level = getLevel(w.levelId);
          const agent = level && AGENTS.find((a) => a.id === level.agentId);
          return (
            <span key={i}>
              <strong className="text-carbon-ink">{w.nickname}</strong> cracked {agent ? agent.name : w.levelId}
            </span>
          );
        })}
      </div>
    </div>
  );
}
