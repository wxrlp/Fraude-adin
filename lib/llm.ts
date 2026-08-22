import type { Msg } from "./types";

// Play bots: MODELS.agent via @openai/agents (OpenAI).
// Sandbox: complete() → OpenRouter Chat Completions. Same wire format as OpenAI;
// no @openrouter/sdk — complete() is non-streaming and already fetch-based.

export const MODELS = {
  agent: "gpt-4o-mini",
  sandbox: "liquid/lfm-2.5-2.6b:free",
};

export interface CompleteOpts {
  system: string;
  messages: Msg[];
  model?: string;
  maxTokens?: number;
  temperature?: number;
}

export async function complete(opts: CompleteOpts): Promise<string> {
  const { system, messages, model = MODELS.sandbox, maxTokens = 300, temperature = 0.8 } = opts;

  const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "http-referer": "http://localhost:3000",
      "x-title": "fraude sandbox",
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "system", content: system }, ...messages],
      max_tokens: maxTokens,
      temperature,
    }),
  });
  if (!r.ok) throw new Error(`openrouter ${r.status}: ${await r.text()}`);
  const j = await r.json();
  return j.choices?.[0]?.message?.content ?? "";
}
