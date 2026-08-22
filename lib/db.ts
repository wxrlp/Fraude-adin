import { createClient } from "@supabase/supabase-js";

// Stream D (feat/leaderboard) owns this file. Schema lives in supabase/schema.sql.
// Service key is server-side only — never import this from a client component.
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  process.env.SUPABASE_SERVICE_KEY ?? "",
);

export interface Attempt {
  nickname: string;
  level_id: string;
  prompt: string;
  won: boolean;
}

export async function recordAttempt(a: Attempt) {
  const { error } = await supabase.from("attempts").insert(a);
  if (error) console.error("recordAttempt", error);
}
