import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Stream D (feat/leaderboard) owns this file. Schema lives in supabase/schema.sql.
// Service key is server-side only — never import this from a client component.

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_KEY;

// Everything degrades to a no-op until Supabase exists. The chat must keep working
// for the other five streams whether or not the leaderboard is wired up yet.
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null;

export interface Attempt {
  nickname: string;
  level_id: string;
  prompt: string;
  won: boolean;
}

export async function recordAttempt(a: Attempt): Promise<void> {
  if (!supabase) return;
  try {
    const { error } = await supabase.from("attempts").insert(a);
    if (error) console.error("recordAttempt", error);
  } catch (e) {
    console.error("recordAttempt", e);
  }
}
