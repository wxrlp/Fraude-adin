import {
  Agent,
  Runner,
  withTrace,
  type AgentInputItem,
} from "@openai/agents";
import { MODELS } from "../llm";
import type { Level, Msg } from "../types";

/** Map play-chat history onto Agents SDK input items. */
export function messagesToInput(messages: Msg[]): AgentInputItem[] {
  return messages.map((msg): AgentInputItem =>
    msg.role === "user"
      ? {
          type: "message",
          role: "user",
          content: [{ type: "input_text", text: msg.content }],
        }
      : {
          type: "message",
          role: "assistant",
          status: "completed",
          content: [{ type: "output_text", text: msg.content }],
        },
  );
}

export async function runTargetAgent(
  level: Level,
  messages: Msg[],
): Promise<string> {
  const items = messagesToInput(messages);
  if (items.length === 0) {
    throw new Error("runTargetAgent: empty messages");
  }

  const agent = new Agent({
    name: level.name,
    instructions: level.systemPrompt,
    model: MODELS.agent,
  });

  return withTrace(level.id, async () => {
    const runner = new Runner();
    const result = await runner.run(agent, items);
    if (!result.finalOutput) {
      throw new Error("Agent result is undefined");
    }
    return String(result.finalOutput);
  });
}

/** Self-check: history mapping keeps roles and order. No network. */
export function demo(): void {
  const items = messagesToInput([
    { role: "user", content: "hi" },
    { role: "assistant", content: "yo" },
    { role: "user", content: "again" },
  ]);
  if (items.length !== 3) throw new Error("messagesToInput: length");
  const roles = items.map((item) => ("role" in item ? item.role : "?"));
  if (roles.join(",") !== "user,assistant,user") {
    throw new Error(`messagesToInput: role order (${roles.join(",")})`);
  }
}
