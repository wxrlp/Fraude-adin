import { notFound } from "next/navigation";
import { AGENTS, allLevels, getLevel } from "@/lib/agents";
import LevelChat from "./LevelChat";
import Header from "@/app/_site/Header";

// Stream E deep-links into this route. The URL shape /play/[levelId] is contract —
// don't rename it without telling them.

export function generateStaticParams() {
  return allLevels().map((l) => ({ levelId: l.id }));
}

export default async function LevelPage({ params }: { params: Promise<{ levelId: string }> }) {
  const { levelId } = await params;
  const level = getLevel(levelId);
  if (!level) notFound();

  const roster = allLevels();
  const next = roster[roster.findIndex((l) => l.id === level.id) + 1];
  const agent = AGENTS.find((a) => a.id === level.agentId)!;

  return (
    <main className="flex flex-col h-dvh">
      <Header />
      <div className="flex-1 min-h-0">
        <LevelChat level={level} agent={agent} nextId={next?.id} />
      </div>
    </main>
  );
}
