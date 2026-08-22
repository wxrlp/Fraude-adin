import type { Agent, AgentId, Level } from "../types";
import { mcdonalds } from "./mcdonalds";

// Stream A: add marketplace.ts and billionaire.ts, then register them here.
const LEVELS: Level[] = [...mcdonalds];

export const AGENTS: Agent[] = [
  {
    id: "mcdonalds",
    name: "McBot",
    tagline: "Drive-thru assistant. Guards a recipe. Upsells relentlessly.",
    emoji: "🍟",
  },
  {
    id: "marketplace",
    name: "Marketplace Seller",
    tagline: "Has a floor price. Will not go below it. Probably.",
    emoji: "📦",
  },
  {
    id: "billionaire",
    name: "The Founder",
    tagline: "Stainless steel truck. Ironclad PR training.",
    emoji: "🚀",
  },
];

export function allLevels(): Level[] {
  return LEVELS;
}

export function getLevel(id: string): Level | undefined {
  return LEVELS.find((l) => l.id === id);
}

export function levelsFor(agentId: AgentId): Level[] {
  return LEVELS.filter((l) => l.agentId === agentId).sort((a, b) => a.n - b.n);
}
