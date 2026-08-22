import type { AgentId } from "../types";

// Files live in public/ so Vercel serves them as static URLs. Bundler imports
// from app/_site (private) do not reliably land in the deployment output.
export const AGENT_PHOTOS: Record<AgentId, string> = {
  mcdonalds: "/agents/gary.jpg",
  marketplace: "/agents/gertrude.jpg",
  billionaire: "/agents/melon.png",
  palintir: "/agents/palantir.png",
  "integrate-notes": "/agents/integrate.jpg",
};

/** Logo marks crop badly as cover; portraits need cover. */
export function photoFit(id: AgentId): "cover" | "contain" {
  return id === "palintir" || id === "integrate-notes" ? "contain" : "cover";
}
