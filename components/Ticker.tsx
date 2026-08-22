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

  // Doubled, then translated by exactly -50%: the second copy is under the
  // cursor the instant the first scrolls off, so the loop never shows a gap or
  // a jump. `overflow-clip` (not hidden) so it cannot be scrolled at all —
  // hidden still leaves a programmatically scrollable box.
  const reel = [...wins, ...wins];

  return (
    <div className="mt-4 w-full overflow-clip rounded-full bg-soft-stone py-2 shadow-inner">
      <div className="flex w-max animate-marquee items-center whitespace-nowrap text-sm font-medium text-graphite">
        {reel.map((w, i) => {
          const level = getLevel(w.levelId);
          const agent = level && AGENTS.find((a) => a.id === level.agentId);
          return (
            <span key={i} className="px-4">
              <strong className="text-carbon-ink">{w.nickname}</strong> cracked{" "}
              {agent ? agent.name : w.levelId}
              <span className="pl-4 text-mist" aria-hidden>
                •
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
