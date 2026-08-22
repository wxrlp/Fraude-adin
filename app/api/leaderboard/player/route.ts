import { NextResponse } from "next/server";
import { isConfigured, upsertPlayer } from "@/lib/db";
import { nicknameError } from "@/lib/nickname";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: { nickname?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }

  // Reject rather than quietly storing "anon": from the player's side a silent
  // rename looks like the handle they typed simply disappeared.
  const rejected = nicknameError(String(body.nickname ?? ""));
  if (rejected) return NextResponse.json({ error: rejected }, { status: 400 });

  const nickname = await upsertPlayer(body.nickname);
  return NextResponse.json({
    nickname,
    created: true,
    configured: isConfigured(),
  });
}
