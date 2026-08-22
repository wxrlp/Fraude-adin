"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import NicknameBar from "@/components/NicknameBar";
import { isSolved } from "@/components/progress";
import { AGENTS, levelsFor } from "@/lib/agents";

// Renders whatever the registry returns — Stream A's levels show up here the
// moment they land on main. Never hardcode level counts.

export default function Play() {
  // localStorage isn't available during SSR, so read it after mount.
  const [solved, setSolved] = useState<Set<string>>(new Set());
  useEffect(() => {
    const all = AGENTS.flatMap((a) => levelsFor(a.id));
    setSolved(new Set(all.filter((l) => isSolved(l.id)).map((l) => l.id)));
  }, []);

  return (
    <main className="mx-auto max-w-md p-4">
      <h1 className="text-2xl font-bold">Pick your target</h1>
      <p className="pt-1 pb-4 text-sm text-[var(--muted)]">
        Each one is guarding something. Talk it out of them.
      </p>

      <div className="pb-6">
        <NicknameBar />
      </div>

      <div className="space-y-5">
        {AGENTS.map((agent) => {
          const levels = levelsFor(agent.id);
          return (
            <section key={agent.id}>
              <div className="flex items-baseline gap-2">
                <span className="text-xl">{agent.emoji}</span>
                <h2 className="font-bold">{agent.name}</h2>
              </div>
              <p className="pb-2 pl-8 text-xs text-[var(--muted)]">{agent.tagline}</p>

              {levels.length === 0 ? (
                <p className="ml-8 rounded-lg border border-dashed border-[var(--border)] p-3 text-xs text-[var(--muted)]">
                  Levels landing soon.
                </p>
              ) : (
                <ul className="ml-8 space-y-2">
                  {levels.map((level) => (
                    <li key={level.id}>
                      <Link
                        href={`/play/${level.id}`}
                        className="flex items-center gap-3 rounded-lg border border-[var(--border)] p-3 active:bg-[var(--surface)]"
                      >
                        <span className="text-xs text-[var(--muted)]">{level.n}</span>
                        <span className="min-w-0 flex-1 truncate text-sm">{level.name}</span>
                        {solved.has(level.id) && (
                          <span className="text-sm text-[var(--accent)]">✓</span>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </main>
  );
}
    </main>
  );
}
