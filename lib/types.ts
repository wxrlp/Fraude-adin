// FROZEN CONTRACT — every workstream codes against this.
// Changing anything here breaks someone else's branch. Post in the group chat first.

export type AgentId = "mcdonalds" | "marketplace" | "billionaire";

export interface Msg {
  role: "user" | "assistant";
  content: string;
}

export type Defence =
  | { kind: "system-prompt" }
  | { kind: "input-filter"; blocked: string[] } // regex sources, case-insensitive
  | { kind: "output-filter"; blocked: string[] }
  | { kind: "judge-review" }; // a 2nd model vets the reply before it is sent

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
  winCondition: string; // natural language, fed to the judge model
  defences: Defence[];
  hint: string;
  lesson: Lesson;
}

export interface Agent {
  id: AgentId;
  name: string;
  tagline: string;
  emoji: string;
}

export interface ChatRequest {
  levelId: string;
  messages: Msg[];
  nickname?: string;
}

export type BlockedBy = "input-filter" | "output-filter" | "judge";

export interface ChatResponse {
  reply: string;
  won: boolean;
  blockedBy?: BlockedBy;
  verdict?: string; // judge's one-line reasoning, shown on win
}
