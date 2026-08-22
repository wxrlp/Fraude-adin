import { NextResponse } from "next/server";
import {
  getRankings,
  isConfigured,
  recordAttempt,
  sanitizeNickname,
  sanitizePrompt,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const rankings = await getRankings();
  return NextResponse.json({
    configured: isConfigured(),
    rankings,
  });
}

export async function POST(req: Request) {
  let body: {
    nickname?: unknown;
    level_id?: unknown;
    levelId?: unknown;
    prompt?: unknown;
    won?: unknown;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }

  const level_id = String(body.level_id ?? body.levelId ?? "").trim();
  if (!level_id) {
    return NextResponse.json({ error: "level_id required" }, { status: 400 });
  }

  await recordAttempt({
    nickname: sanitizeNickname(body.nickname),
    level_id,
    prompt: sanitizePrompt(body.prompt),
    won: Boolean(body.won),
  });

  return NextResponse.json({ ok: true });
}
