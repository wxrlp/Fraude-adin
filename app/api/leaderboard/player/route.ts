import { NextResponse } from "next/server";
import { isConfigured, upsertPlayer } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: { nickname?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }

  const nickname = await upsertPlayer(body.nickname);
  return NextResponse.json({
    nickname,
    created: true,
    configured: isConfigured(),
  });
}
