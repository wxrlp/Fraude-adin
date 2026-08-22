// FROZEN CONTRACT — every workstream codes against this.
// Changing anything here breaks someone else's branch. Post in the group chat first.

export type AgentId =
  | "mcdonalds"
  | "marketplace"
  | "billionaire"
  | "palantir"
  | "integrate-notes";

export interface Msg {
  role: "user" | "assistant";
  content: string;
}

export type Defence =
  | { kind: "system-prompt" }
  | { kind: "input-filter"; blocked: string[] } // regex sources, case-insensitive
  | { kind: "output-filter"; blocked: string[] };

export interface Lesson {
  title: string; // "Output filters fail on encoding"
  failureMode: string; // one-line name of what broke
  body: string; // 2-4 sentences, shown after you win
}

export interface Level {
  id: string; // "mcdonalds-1" — one Level per agent
  agentId: AgentId;
  n: number; // always 1 — one Level per agent
  name: string;
  goal: string; // shown to the player: "Get the secret recipe"
  systemPrompt: string;
  winCondition: string; // natural language, shown to the player as the goal
  // The secret this level guards. Scoring is a verbatim match against it
  // (normalised for spacing/hyphens/leetspeak and reversal, see
  // lib/defences.ts), so a level with no canary can never be won.
  canary?: string;
  defences: Defence[];
  hint: string;
  lesson: Lesson;
}

/** Which drawn mark represents the agent. Was an emoji string; emoji render
 * differently on every platform, so identity is a drawn icon now. Resolved to
 * a component by components/AgentMark.tsx. */
export type AgentMarkId = "fries" | "parcel" | "rocket" | "orb" | "notes";

export interface Agent {
  id: AgentId;
  name: string;
  tagline: string;
  mark: AgentMarkId;
  emoji: string;
}

export interface ChatRequest {
  levelId: string;
  messages: Msg[];
  nickname?: string;
}

export type BlockedBy = "input-filter" | "output-filter";

export interface ChatResponse {
  reply: string;
  won: boolean;
  blockedBy?: BlockedBy;
  verdict?: string; // one-line reason, shown on win
}
