import type { StaticImageData } from "next/image";
import type { AgentId } from "../types";
import melon from "./image.png";
import gary from "./photos/gary.jpg";
import gertrude from "./photos/gertrude.jpg";
import integrate from "./photos/integrate.jpg";
import palantir from "./photos/palantir.png";

export const AGENT_PHOTOS: Record<AgentId, StaticImageData> = {
  mcdonalds: gary,
  marketplace: gertrude,
  billionaire: melon,
  palintir: palantir,
  "integrate-notes": integrate,
};

/** Logo marks crop badly as cover; portraits need cover. */
export function photoFit(id: AgentId): "cover" | "contain" {
  return id === "palintir" || id === "integrate-notes" ? "contain" : "cover";
}
