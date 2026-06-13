import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

function createSupabaseClient() {
  const url = import.meta.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const key =
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error("Missing Supabase env vars: SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY");
  }

  return createClient<Database>(url, key, {
    auth: {
      storage: typeof window !== "undefined" ? localStorage : undefined,
      persistSession: true,
      autoRefreshToken: true,
    },
  });
}

let _supabase: ReturnType<typeof createSupabaseClient> | undefined;

export function getSupabaseClient(): ReturnType<typeof createSupabaseClient> {
  if (!_supabase) _supabase = createSupabaseClient();
  return _supabase;
}

// Lazy proxy: defers client creation (and env-var validation) until first use,
// so importing this module during build / route-tree generation never throws.
export const supabase = new Proxy(
  {} as ReturnType<typeof createSupabaseClient>,
  {
    get(_, prop, receiver) {
      return Reflect.get(getSupabaseClient(), prop, receiver);
    },
  },
);
