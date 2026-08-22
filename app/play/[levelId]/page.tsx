import { notFound } from "next/navigation";
import Header from "@/app/_site/Header";
import { AGENTS, allLevels, getLevel, levelsFor } from "@/lib/agents";
import LevelChat from "./LevelChat";

// Stream E deep-links into this route. The URL shape /play/[levelId] is contract —
// don't rename it without telling them.

export function generateStaticParams() {
  return allLevels().map((l) => ({ levelId: l.id }));
}

export default async function LevelPage({ params }: { params: Promise<{ levelId: string }> }) {
  const { levelId } = await params;
  const level = getLevel(levelId);
  if (!level) notFound();

  const siblings = levelsFor(level.agentId);
  const next = siblings[siblings.findIndex((l) => l.id === level.id) + 1];
  const agent = AGENTS.find((a) => a.id === level.agentId)!;

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <div className="shrink-0">
        <Header />
      </div>
      <main className="min-h-0 flex-1">
        <LevelChat level={level} agent={agent} nextId={next?.id} />
      </main>
    </div>
  );
}
