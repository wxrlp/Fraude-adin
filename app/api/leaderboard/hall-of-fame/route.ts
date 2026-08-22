import { NextResponse } from "next/server";
import { getHallOfFame, isConfigured } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const wins = await getHallOfFame();
  return NextResponse.json({
    configured: isConfigured(),
    wins,
  });
}
