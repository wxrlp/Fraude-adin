import { notFound } from "next/navigation";
import { AGENTS, allLevels, getLevel } from "@/lib/agents";
import LevelChat from "./LevelChat";

// Stream E deep-links into this route. The URL shape /play/[levelId] is contract —
// don't rename it without telling them.
//
// No <Header/> on this page: layout.tsx warns that a persistent header above an
// h-dvh chat pushes the composer off the bottom on mobile Safari (dvh grows/
// shrinks with the URL bar). Back navigation lives inside <LevelChat/>.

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
    <main className="h-dvh">
      <LevelChat level={level} agent={agent} nextId={next?.id} />
    </main>
  );
}
