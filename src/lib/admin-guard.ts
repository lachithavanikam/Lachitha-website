import { redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

/** Page gate for the admin area. Data stays protected by database rules either way. */
export async function requireAdmin(userId: string) {
  const { data } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  if (!data) throw redirect({ to: "/portal" });
}
