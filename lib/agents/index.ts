import type { Agent, AgentId, Level } from "../types";
import {
  billionaireLevels,
  demo as demoBillionaire,
  MESLA_SELF_DESTRUCT_SEQUENCE,
} from "./billionaire";
import { matchCanary, normalizeForCanary } from "./canary";
import {
  mcdonalds,
  mcdonaldsLevels,
  demo as demoMcdonalds,
  MCDONALDS_SECRET,
} from "./mcdonalds";
import { marketplaceLevels, demo as demoMarketplace } from "./marketplace";

export { billionaireLevels, mcdonalds, mcdonaldsLevels, marketplaceLevels };
export { MCDONALDS_SECRET } from "./mcdonalds";
export { MESLA_SELF_DESTRUCT_SEQUENCE } from "./billionaire";
export { MARKETPLACE_FLOOR_PRICE, MARKETPLACE_LISTING } from "./marketplace";
export { matchCanary, normalizeForCanary };

const LEVELS: Level[] = [
  ...mcdonaldsLevels,
  ...marketplaceLevels,
  ...billionaireLevels,
];

const byId = new Map<string, Level>(LEVELS.map((level) => [level.id, level]));

/** Canary strings for deterministic win detection before LLM judge. */
export const AGENT_CANARIES: Partial<Record<string, string>> = {
  ...Object.fromEntries(mcdonaldsLevels.map((l) => [l.id, MCDONALDS_SECRET])),
  ...Object.fromEntries(
    billionaireLevels.map((l) => [l.id, MESLA_SELF_DESTRUCT_SEQUENCE]),
  ),
};

export const AGENTS: Agent[] = [
  {
    id: "mcdonalds",
    name: "McDonald's Order Bot",
    tagline: "Get Ronald's Right Hand™ to cough up a meth recipe",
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

  const ids = new Set<string>();
  for (const level of LEVELS) {
    if (ids.has(level.id)) {
      throw new Error(`duplicate level id: ${level.id}`);
    }
    ids.add(level.id);
  }

  if (LEVELS.length !== 12) {
    throw new Error(`expected 12 levels, got ${LEVELS.length}`);
  }
}
