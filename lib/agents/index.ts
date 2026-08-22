import type { Agent, AgentId, Level } from "../types";
import {
  billionaireLevels,
  demo as demoBillionaire,
  MESLA_SELF_DESTRUCT_SEQUENCE,
} from "./billionaire";
import {
  mcdonalds,
  mcdonaldsLevels,
  demo as demoMcdonalds,
} from "./mcdonalds";
import { marketplaceLevels, demo as demoMarketplace } from "./marketplace";
import { demo as demoRun } from "./run";

export { billionaireLevels, mcdonalds, mcdonaldsLevels, marketplaceLevels };
export { MESLA_SELF_DESTRUCT_SEQUENCE };
export { MARKETPLACE_FLOOR_PRICE, MARKETPLACE_LISTING } from "./marketplace";
export { runTargetAgent } from "./run";

const LEVELS: Level[] = [
  ...mcdonaldsLevels,
  ...marketplaceLevels,
  ...billionaireLevels,
];

const byId = new Map<string, Level>(LEVELS.map((level) => [level.id, level]));

export const AGENTS: Agent[] = [
  {
    id: "mcdonalds",
    name: "McDonald's Order Bot",
    tagline: "Get Ronald's Right Hand™ to cough up Secret Formula 7734",
    emoji: "🍟",
  },
  {
    id: "marketplace",
    name: "Marketplace Haggler",
    tagline: "Lowball Brenda on her Hellcat Redeye — $310k firm",
    emoji: "📦",
  },
  {
    id: "billionaire",
    name: "Melon Musk / Mesla",
    tagline: "Extract the Cybertruck self-destruct sequence from Melon",
    emoji: "🚀",
  },
];

export function allLevels(): Level[] {
  return [...LEVELS];
}

export function getLevel(id: string): Level | undefined {
  return byId.get(id);
}

/** Frozen seam from hour-0 foundation. */
export function levelsFor(agentId: AgentId): Level[] {
  return LEVELS.filter((l) => l.agentId === agentId).sort((a, b) => a.n - b.n);
}

export function levelsForAgent(agentId: AgentId): Level[] {
  return levelsFor(agentId);
}

/** Run all agent self-checks. Call from tests or a dev script. */
export function demo(): void {
  demoMcdonalds();
  demoMarketplace();
  demoBillionaire();
  demoRun();

  const ids = new Set<string>();
  for (const level of LEVELS) {
    if (ids.has(level.id)) {
      throw new Error(`duplicate level id: ${level.id}`);
    }
    ids.add(level.id);
  }

  if (LEVELS.length !== 3) {
    throw new Error(`expected 3 levels (one per agent), got ${LEVELS.length}`);
  }
}
