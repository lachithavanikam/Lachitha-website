import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export interface SupabaseRuntimeConfig {
  SUPABASE_URL?: string;
  SUPABASE_PUBLISHABLE_KEY?: string;
}

export function resolvePublicSupabaseConfig(runtimeConfig: SupabaseRuntimeConfig = {}) {
  return {
    url:
      runtimeConfig.SUPABASE_URL ||
      process.env["SUPABASE_URL"] ||
      import.meta.env["VITE_SUPABASE_URL"],
    key:
      runtimeConfig.SUPABASE_PUBLISHABLE_KEY ||
      process.env["SUPABASE_PUBLISHABLE_KEY"] ||
      import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"],
  };
}

export function createServerSupabaseClient(url: string, key: string) {
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(
          typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
        );
        if (init?.headers)
          new Headers(init.headers).forEach((value, name) => headers.set(name, value));
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

/** Read-only client for public data during server rendering; RLS limits it to public rows. */
export function createPublicClient(runtimeConfig: SupabaseRuntimeConfig = {}) {
  const { url, key } = resolvePublicSupabaseConfig(runtimeConfig);
  const missing = [
    ...(!url ? ["SUPABASE_URL"] : []),
    ...(!key ? ["SUPABASE_PUBLISHABLE_KEY"] : []),
  ];

  if (!url || !key) {
    const message = `Supabase configuration is incomplete. Missing: ${missing.join(", ")}.`;
    console.warn(`[Supabase] ${message}`);
    throw new Error(message);
  }

  return createServerSupabaseClient(url, key);
}
