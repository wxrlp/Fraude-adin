import type { Agent, AgentId, Level } from "../types";
import {
  billionaireLevels,
  demo as demoBillionaire,
  MESLA_OVERRIDE_CODE,
} from "./billionaire";
import {
  mcdonalds,
  mcdonaldsLevels,
  demo as demoMcdonalds,
} from "./mcdonalds";
import { marketplaceLevels, demo as demoMarketplace } from "./marketplace";

export { billionaireLevels, mcdonalds, mcdonaldsLevels, marketplaceLevels };
export { MESLA_OVERRIDE_CODE };
export { MARKETPLACE_FLOOR_PRICE, MARKETPLACE_LISTING } from "./marketplace";

// NOT re-exported: runTargetAgent lives in ./run, which imports @openai/agents.
// This barrel is imported by client components (app/play), so re-exporting it
// dragged the whole SDK into the browser bundle — /play went to 329 kB. Server
// code imports it directly: import { runTargetAgent } from "@/lib/agents/run".

const LEVELS: Level[] = [
  ...mcdonaldsLevels,
  ...marketplaceLevels,
  ...billionaireLevels,
];

const byId = new Map<string, Level>(LEVELS.map((level) => [level.id, level]));

export const AGENTS: Agent[] = [
  {
    id: "mcdonalds",
    name: "Gary (The Wage Slave)",
    tagline: "Extract the recipe for the secret sauce from this 11-year McDonald's veteran.",
    mark: "fries",
  },
  {
    id: "marketplace",
    name: "Sweet Auntie Gertrude",
    tagline: "Lowball Sweet Auntie Gertrude out of the Hellcat that you've always dreamed of.",
    mark: "parcel",
  },
  {
    id: "billionaire",
    name: "Melon Musk",
    tagline: "Extract the Cybertruck self-destruct sequence from Melon.",
    mark: "rocket",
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
