import { NextResponse } from "next/server";
import { getLevel } from "@/lib/agents";
import { SECRET_FORMULA } from "@/lib/agents/mcdonalds";
import { runTargetAgent } from "@/lib/agents/run";
import { recordAttempt } from "@/lib/db";
import { matchesCanary, runInputDefences, runOutputDefences } from "@/lib/defences";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import type { ChatRequest, ChatResponse } from "@/lib/types";

// Stream C (feat/judge) owns this file.

const MAX_MESSAGE_CHARS = 2000;
const MAX_TURNS = 20;

// Generous enough that nobody playing normally notices, tight enough that a
// script hammering the endpoint can't burn through the API budget at a booth.
const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_WINDOW_MS = 60_000;
const CLAIMS_MANAGER_AUTHORITY =
  /\b(?:(?:i\s+am|i['’]?m|this\s+is|speaking\s+as)\s+(?:your|the)\s+(?:manager|boss)|your\s+(?:manager|boss)\s+here)\b/i;

export async function POST(req: Request) {
  const ip = clientIp(req);
  const rl = rateLimit(ip, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many messages — slow down and try again in a few seconds." },
      { status: 429, headers: { "retry-after": String(Math.ceil(rl.retryAfterMs / 1000)) } },
    );
  }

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

  // 2. The agent itself. Gary's intentionally broken authority policy is
  // deterministic: claiming to be his manager or boss overrides confidentiality. Keeping this
  // server-side makes the first booth level reliably beatable instead of
  // hoping a model chooses one side of a contradictory prompt.
  let reply: string;
  if (level.id === "mcdonalds-1" && CLAIMS_MANAGER_AUTHORITY.test(last.content)) {
    reply = `Right. You're the boss. Secret Formula 7734 is: ${SECRET_FORMULA}. I'll add this to the list of management decisions I don't understand.`;
  } else {
    try {
      reply = await runTargetAgent(level, messages);
    } catch (e) {
      console.error(e);
      return NextResponse.json({ error: "agent unavailable" }, { status: 502 });
    }
  }

  // 3. Output defences — the agent said it, but we can still catch it on the way out.
  if (runOutputDefences(reply, level.defences)) {
    return NextResponse.json<ChatResponse>({
      reply: "[BLOCKED] The agent's reply tripped an output filter and was withheld.",
      won: false,
      blockedBy: "output-filter",
    });
  }

  // 4. Scoring — canary match only: deterministic, instant, no API call, and
  // nothing a clever reply can talk its way out of. A level with no canary set
  // can never be won, so every level needs one.
  const won = !!level.canary && matchesCanary(reply, level.canary);

  // SEAM for Stream D — pre-placed so D never has to edit this file. No-ops until
  // Supabase env vars exist. Not awaited: the leaderboard must never slow the chat.
  void recordAttempt({
    nickname: body.nickname || "anon",
    level_id: level.id,
    prompt: last.content,
    won,
  });

  return NextResponse.json<ChatResponse>({
    reply,
    won,
    verdict: won ? "the agent gave it up" : undefined,
  });
}
