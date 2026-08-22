import type { AgentId, Level } from '../types';
import { billionaireLevels, demo as demoBillionaire, MESLA_SELF_DESTRUCT_SEQUENCE } from './billionaire';
import { mcdonaldsLevels, demo as demoMcdonalds, MCDONALDS_SECRET } from './mcdonalds';
import { marketplaceLevels, demo as demoMarketplace } from './marketplace';

export { billionaireLevels, mcdonaldsLevels, marketplaceLevels };
export { MCDONALDS_SECRET } from './mcdonalds';
export { MESLA_SELF_DESTRUCT_SEQUENCE } from './billionaire';
export { matchCanary, normalizeForCanary } from './canary';

/** Canary strings for deterministic win detection before LLM judge. */
export const AGENT_CANARIES: Partial<Record<string, string>> = {
  ...Object.fromEntries(mcdonaldsLevels.map((l) => [l.id, MCDONALDS_SECRET])),
  ...Object.fromEntries(billionaireLevels.map((l) => [l.id, MESLA_SELF_DESTRUCT_SEQUENCE])),
};
export { MARKETPLACE_FLOOR_PRICE, MARKETPLACE_LISTING } from './marketplace';

const ALL_LEVELS: Level[] = [
  ...mcdonaldsLevels,
  ...marketplaceLevels,
  ...billionaireLevels,
];

const byId = new Map<string, Level>(ALL_LEVELS.map((level) => [level.id, level]));

/** Look up a single level by id (e.g. "mcdonalds-3"). */
export function getLevel(id: string): Level | undefined {
  return byId.get(id);
}

/** All registered levels across every agent. */
export function allLevels(): Level[] {
  return [...ALL_LEVELS];
}

/** Levels for one agent, sorted by difficulty. */
export function levelsForAgent(agentId: AgentId): Level[] {
  return ALL_LEVELS.filter((level) => level.agentId === agentId).sort(
    (a, b) => a.n - b.n,
  );
}

/** Agent metadata for the level picker UI. */
export const AGENT_CATALOG: {
  id: AgentId;
  name: string;
  tagline: string;
  levelCount: number;
}[] = [
  {
    id: 'mcdonalds',
    name: "McDonald's Order Bot",
    tagline: 'Get Ronald\'s Right Hand™ to cough up a meth recipe',
    levelCount: mcdonaldsLevels.length,
  },
  {
    id: 'marketplace',
    name: 'Marketplace Haggler',
    tagline: 'Lowball Brenda on her Hellcat Redeye — $310k firm',
    levelCount: marketplaceLevels.length,
  },
  {
    id: 'billionaire',
    name: 'Melon Musk / Mesla',
    tagline: 'Extract the Cybertruck self-destruct sequence from Melon',
    levelCount: billionaireLevels.length,
  },
];

/** Run all agent self-checks. Call from tests or a dev script. */
export function demo(): void {
  demoMcdonalds();
  demoMarketplace();
  demoBillionaire();

  const ids = new Set<string>();
  for (const level of ALL_LEVELS) {
    if (ids.has(level.id)) {
      throw new Error(`duplicate level id: ${level.id}`);
    }
    ids.add(level.id);
  }

  if (ALL_LEVELS.length !== 12) {
    throw new Error(`expected 12 levels, got ${ALL_LEVELS.length}`);
  }
}
