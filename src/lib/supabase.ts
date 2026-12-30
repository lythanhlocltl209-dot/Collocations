import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const DEFAULT_SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL ||
  "https://c--86369c42-2725-49f4-b607-ce2b60341ebb-prod.lovable.cloud";
const DEFAULT_SUPABASE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  "sb_publishable_koEPum0hRst562UMRwGF2A_Nzu6bFVQ";

export const supabase: SupabaseClient = createClient(
  DEFAULT_SUPABASE_URL,
  DEFAULT_SUPABASE_KEY,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  },
);
