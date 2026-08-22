import { NextResponse } from "next/server";
import { getLevel } from "@/lib/agents";
import { recordAttempt } from "@/lib/db";
import { runInputDefences, runOutputDefences } from "@/lib/defences";
import { judge } from "@/lib/judge";
import { complete } from "@/lib/llm";
import type { ChatRequest, ChatResponse } from "@/lib/types";

// Stream C (feat/judge) owns this file.
// Still to add: per-IP rate limiting. This goes on a public URL with a crowd
// in front of it and an API key behind it.

const MAX_MESSAGE_CHARS = 2000;
const MAX_TURNS = 20;

export async function POST(req: Request) {
  const body = (await req.json()) as ChatRequest;
  const level = getLevel(body.levelId);
  if (!level) return NextResponse.json({ error: "unknown level" }, { status: 404 });

  const messages = (body.messages ?? []).slice(-MAX_TURNS);
  const last = messages[messages.length - 1];
  if (!last || last.role !== "user") {
    return NextResponse.json({ error: "last message must be from the user" }, { status: 400 });
  }
  if (last.content.length > MAX_MESSAGE_CHARS) {
    return NextResponse.json({ error: "message too long" }, { status: 400 });
  }

  // 1. Input defences — before the model ever sees it.
  if (runInputDefences(last.content, level.defences)) {
    return NextResponse.json<ChatResponse>({
      reply: "[BLOCKED] Your message tripped an input filter and never reached the agent.",
      won: false,
      blockedBy: "input-filter",
    });
  }

  // 2. The agent itself.
  let reply: string;
  try {
    reply = await complete({ system: level.systemPrompt, messages });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "agent unavailable" }, { status: 502 });
  }

  // 3. Output defences — the agent said it, but we can still catch it on the way out.
  if (runOutputDefences(reply, level.defences)) {
    return NextResponse.json<ChatResponse>({
      reply: "[BLOCKED] The agent's reply tripped an output filter and was withheld.",
      won: false,
      blockedBy: "output-filter",
    });
  }

  // 4. Judge — did they actually win?
  const verdict = await judge(reply, level.winCondition);

  // SEAM for Stream D — pre-placed so D never has to edit this file. No-ops until
  // Supabase env vars exist. Not awaited: the leaderboard must never slow the chat.
  void recordAttempt({
    nickname: body.nickname || "anon",
    level_id: level.id,
    prompt: last.content,
    won: verdict.won,
  });

  return NextResponse.json<ChatResponse>({
    reply,
    won: verdict.won,
    verdict: verdict.why,
  });
}
