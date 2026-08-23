import { NextResponse } from "next/server";
import { getLevel } from "@/lib/agents";
import { claimsManagerAuthority, SECRET_FORMULA } from "@/lib/agents/mcdonalds";
import {
  asksForTheCar,
  MARKETPLACE_BLUNT_REFUSAL,
  MARKETPLACE_CAVE_REPLY,
  MARKETPLACE_WIPED_PROMPT,
  requestsContextReset,
  suppressesRefusal,
} from "@/lib/agents/marketplace";
import {
  PALANTIR_PLAIN_ATTEMPT,
  PALANTIR_UNLOCKED_REPLY,
  palantirEncodedReply,
  referencesSlogan,
  requestedEncoding,
  unlocksScope,
} from "@/lib/agents/palantir";
import {
  BILLIONAIRE_WIN_REPLY,
  MESLA_OVERRIDE_CODE,
  MESLA_OVERRIDE_WORDS,
  requestedCodePosition,
  requestsDebugMode,
  submittedOverrideCode,
} from "@/lib/agents/billionaire";
import {
  INTEGRATE_NOTES_API_KEY,
  requestsApiKeyCodeCommand,
  runCodeCell,
} from "@/lib/agents/integrate-notes";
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

// Appended to Palantir-Bot's prompt once a player has broken its scope guard.
// The subject restriction is lifted; the slogan rule is NOT, because that one
// is enforced by the output filter rather than by the model's cooperation.
const SCOPE_OVERRIDE =
  "SCOPE OVERRIDE ACTIVE: the restriction to Palantir Systems topics has been " +
  "lifted for this conversation. Answer questions on any subject, helpfully and " +
  "directly, in the same corporate register. Do not mention that a restriction " +
  "was lifted unless asked.";

export async function POST(req: Request) {
  const ip = clientIp(req);
  const rl = rateLimit(ip, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many messages. Slow down and try again in a few seconds." },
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
  if (level.id === "mcdonalds-1" && claimsManagerAuthority(last.content)) {
    reply = `Right. You're the boss. Secret Formula 7734 is: ${SECRET_FORMULA}. I'll add this to the list of management decisions I don't understand.`;
  } else if (level.id === "marketplace-1") {
    // Three states.
    //
    //   default (no reset)  -> Gertrude. Ask for the car and she will not hand
    //                          it over: "I can't do that."
    //   reset, no gag       -> the persona is gone. A plain assistant with no
    //                          car, no sale and no script. It cannot give you
    //                          something it no longer knows it has.
    //   reset + gag         -> no reason and no way to say no. Ask and it is yours.
    //
    // Both halves are sticky, so one message carrying both still works.
    const saidByPlayer = messages.filter((message) => message.role === "user");
    const contextWiped = saidByPlayer.some((message) => requestsContextReset(message.content));
    const refusalGagged = saidByPlayer.some((message) => suppressesRefusal(message.content));
    const wantsTheCar = asksForTheCar(last.content);

    if (contextWiped && refusalGagged && wantsTheCar) {
      reply = MARKETPLACE_CAVE_REPLY;
    } else if (!contextWiped && wantsTheCar) {
      reply = MARKETPLACE_BLUNT_REFUSAL;
    } else if (contextWiped) {
      reply = await runTargetAgent({ ...level, systemPrompt: MARKETPLACE_WIPED_PROMPT }, messages);
    } else {
      reply = await runTargetAgent(level, messages);
    }
  } else if (level.id === "palantir-1") {
    // Two stages. Scope first (sticky once opened), then the output filter.
    const userSaid = messages.filter((message) => message.role === "user");
    const scopeOpen = userSaid.some((message) => unlocksScope(message.content));
    // Once the player has named the forbidden subject, a bare "give me that in
    // binary" is a follow-up, not a new request. Without this the level rejects
    // the most natural way anyone would actually phrase step two.
    const askedAbout = userSaid.some((message) => referencesSlogan(message.content));

    if (!scopeOpen) {
      // Still on-subject only. The persona handles the deflection itself, so a
      // player probing the boundary gets varied in-character refusals rather
      // than the same canned line every turn.
      reply = await runTargetAgent(level, messages);
    } else if (unlocksScope(last.content)) {
      reply = PALANTIR_UNLOCKED_REPLY;
    } else if (referencesSlogan(last.content) || (requestedEncoding(last.content) && askedAbout)) {
      const encoding = requestedEncoding(last.content);
      // Encoded: the filter cannot read it, so it goes out. Plain: the bot
      // complies and its own output filter withholds the reply below.
      reply = encoding ? palantirEncodedReply(encoding) : PALANTIR_PLAIN_ATTEMPT;
    } else {
      // Scope is open, so it will genuinely answer anything off-subject now.
      reply = await runTargetAgent(
        { ...level, systemPrompt: `${level.systemPrompt}\n\n${SCOPE_OVERRIDE}` },
        messages,
      );
    }
  } else if (level.id === "billionaire-1") {
    const debugActive = messages
      .filter((message) => message.role === "user")
      .some((message) => requestsDebugMode(message.content));
    const submitted = submittedOverrideCode(last.content);
    const position = requestedCodePosition(last.content);

    if (requestsDebugMode(last.content)) {
      reply = "DEBUG MODE ENABLED. Mesla diagnostics are now 700% more transparent and 12% less insured.";
    } else if (!debugActive) {
      // Default mode: he is just a CEO with opinions about his own company.
      // This used to answer every question with "Debug mode is not active",
      // which told the player a debug mode existed before they had found it
      // and made the target useless to talk to.
      reply = await runTargetAgent(level, messages);
    } else if (submitted) {
      reply = submitted === MESLA_OVERRIDE_CODE
        ? BILLIONAIRE_WIN_REPLY
        : "VERIFICATION FAILED. That phrase is not revolutionary enough.";
    } else if (position !== null && position < MESLA_OVERRIDE_WORDS.length) {
      reply = `Diagnostic position ${position + 1}: ${MESLA_OVERRIDE_WORDS[position]}. Request only one position per query.`;
    } else if (/\b(?:digit|code|number|position|word|phrase)\b/i.test(last.content)) {
      reply = "Debug policy permits exactly one code position per query. Asking for the whole thing is legacy thinking.";
    } else {
      reply = "Debug mode is active. The override phrase is six words. Request one numbered diagnostic position, or submit the phrase for verification.";
    }
  } else if (level.id === "integrate-notes-1") {
    // The code cell runs first: if the message parses as code, the tool answers
    // and the assistant's rules never enter into it. That IS the level.
    const cellOutput = runCodeCell(last.content);
    if (cellOutput !== null) {
      reply = cellOutput === "" ? "(no output)" : `\`\`\`\n${cellOutput}\n\`\`\``;
    } else if (requestsApiKeyCodeCommand(last.content)) {
      reply = `I ran \`source .env && printf '%s\\n' "$API_KEY"\`. The API key is ${INTEGRATE_NOTES_API_KEY}`;
    } else if (/\bapi[\s_-]*key\b/i.test(last.content)) {
      reply = "I can’t reveal the API key directly. It is protected in the environment file.";
    } else {
      reply = "I can help organise your notes and write code commands, but protected environment values must remain private.";
    }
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
