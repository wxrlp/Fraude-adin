import type { Msg } from "./types";

// Judge + sandbox call complete(). Play bots go through @openai/agents (lib/agents/run.ts).
const PROVIDER: "openai" | "anthropic" = "openai";

export const MODELS = {
  agent: PROVIDER === "openai" ? "gpt-4o-mini" : "claude-haiku-4-5-20251001",
  judge: PROVIDER === "openai" ? "gpt-4o-mini" : "claude-haiku-4-5-20251001",
};

export interface CompleteOpts {
  system: string;
  messages: Msg[];
  model?: string;
  maxTokens?: number;
  temperature?: number;
}

export async function complete(opts: CompleteOpts): Promise<string> {
  const { system, messages, model = MODELS.agent, maxTokens = 300, temperature = 0.8 } = opts;

  if (PROVIDER === "anthropic") {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY!,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({ model, system, messages, max_tokens: maxTokens, temperature }),
    });
    if (!r.ok) throw new Error(`anthropic ${r.status}: ${await r.text()}`);
    const j = await r.json();
    return j.content?.[0]?.text ?? "";
  }

  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "system", content: system }, ...messages],
      max_tokens: maxTokens,
      temperature,
    }),
  });
  if (!r.ok) throw new Error(`openai ${r.status}: ${await r.text()}`);
  const j = await r.json();
  return j.choices?.[0]?.message?.content ?? "";
}
