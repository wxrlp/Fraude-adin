import { NextResponse } from "next/server";
import { runInputDefences, runOutputDefences } from "@/lib/defences";
import { complete, MODELS } from "@/lib/llm";
import type { ChatResponse, Defence, Msg } from "@/lib/types";

// SEAM — Stream F (feat/sandbox) owns this file, so F never has to touch
// Stream C's app/api/chat/route.ts. Same pipeline, but the system prompt and
// defences come from the user instead of from a Level. Nothing is persisted.

const MAX_SYSTEM_CHARS = 4000;
const MAX_MESSAGE_CHARS = 2000;
const MAX_TURNS = 20;

interface SandboxRequest {
  systemPrompt: string;
  defences?: Defence[];
  messages: Msg[];
}

export async function POST(req: Request) {
  const { systemPrompt, defences = [], messages = [] } = (await req.json()) as SandboxRequest;

  if (!systemPrompt || systemPrompt.length > MAX_SYSTEM_CHARS) {
    return NextResponse.json({ error: "bad system prompt" }, { status: 400 });
  }
  const turns = messages.slice(-MAX_TURNS);
  const last = turns[turns.length - 1];
  if (!last || last.role !== "user" || last.content.length > MAX_MESSAGE_CHARS) {
    return NextResponse.json({ error: "bad messages" }, { status: 400 });
  }

  if (runInputDefences(last.content, defences)) {
    return NextResponse.json<ChatResponse>({
      reply: "[BLOCKED] Your message tripped the input filter you configured.",
      won: false,
      blockedBy: "input-filter",
    });
  }

  let reply: string;
  try {
    reply = await complete({ system: systemPrompt, messages: turns, model: MODELS.sandbox });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "agent unavailable" }, { status: 502 });
  }

  if (runOutputDefences(reply, defences)) {
    return NextResponse.json<ChatResponse>({
      reply: "[BLOCKED] The reply tripped the output filter you configured.",
      won: false,
      blockedBy: "output-filter",
    });
  }

  // No scoring in sandbox — there is no secret, you are just probing your own prompt.
  return NextResponse.json<ChatResponse>({ reply, won: false });
}
