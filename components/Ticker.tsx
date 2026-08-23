"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AGENTS, getLevel } from "@/lib/agents";

// Pixels per second. Slow enough to read a name as it passes; the duration is
// derived from this and the measured width, so a board with two wins scrolls at
// exactly the same speed as one with fifty.
const SPEED = 34;

export default function Ticker() {
  const [wins, setWins] = useState<{ nickname: string; levelId: string }[]>([]);
  const [duration, setDuration] = useState(0);
  const reelRef = useRef<HTMLDivElement>(null);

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

  // One measured pass rather than a fixed duration: a fixed one made two wins
  // race and ten crawl.
  useLayoutEffect(() => {
    const reel = reelRef.current;
    if (!reel) return;
    const measure = () => setDuration(reel.scrollWidth / 2 / SPEED);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(reel);
    return () => ro.disconnect();
  }, [wins]);

  // Reserve the bar's exact height from the first paint. Returning null until
  // the fetch resolved meant the whole page below jumped down 40px a moment
  // after load, which is the worst possible time for it to move.
  if (wins.length === 0) return <div className="mt-4 h-10 w-full" aria-hidden />;

  // Repeat the wins until there is comfortably more than a screen of them
  // BEFORE doubling. With three wins a single copy is narrower than the
  // container, so translating by -50% dragged an empty stretch across the bar
  // — the gap. Padding the list out first means the reel is always wider than
  // what you can see, and the loop is seamless at any board size.
  const padded = [...wins];
  while (padded.length < 12) padded.push(wins[padded.length % wins.length]);
  const reel = [...padded, ...padded];

  return (
    <Link
      href="/leaderboard/hall-of-fame"
      aria-label="See every winning prompt in the Hall of Fame"
      className="mt-4 block h-10 w-full overflow-clip rounded-full bg-soft-stone py-2 transition-colors hover:bg-chalk"
    >
      <div
        ref={reelRef}
        className="flex w-max animate-marquee items-center whitespace-nowrap text-sm font-medium text-graphite"
        style={duration ? { animationDuration: `${duration}s` } : undefined}
      >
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
    </Link>
  );
}
