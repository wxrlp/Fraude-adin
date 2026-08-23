import type { Msg } from "./types";

// Play bots: MODELS.agent via @openai/agents. Sandbox: complete() + MODELS.sandbox.
// No public "gpt-3.0" chat model — gpt-3.5-turbo is the weakest Chat Completions pin.

export const MODELS = {
  agent: "gpt-4o-mini",
  sandbox: "gpt-3.5-turbo",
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
