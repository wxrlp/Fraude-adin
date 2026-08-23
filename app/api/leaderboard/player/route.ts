import { NextResponse } from "next/server";
import { claimPlayer, isConfigured, isNicknameTaken, sanitizeNickname } from "@/lib/db";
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

  const wanted = sanitizeNickname(body.nickname);
  if (await isNicknameTaken(wanted)) {
    return NextResponse.json(
      { error: "Someone already has that handle. Try another." },
      { status: 409 },
    );
  }

  // claimPlayer, not upsertPlayer: two people can pass the check above in the
  // same second, and only the primary key can settle who gets the name. The
  // loser is suffixed rather than silently merged into the winner's row.
  const { nickname, renamed } = await claimPlayer(wanted);
  return NextResponse.json({
    nickname,
    renamed,
    created: true,
    configured: isConfigured(),
  });
}
