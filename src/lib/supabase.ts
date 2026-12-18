import { createClient } from '@supabase/supabase-js';

// Browser-safe Supabase configuration. The publishable key is designed for client use;
// database access must remain protected by the project's Row Level Security policies.
export const supabaseUrl =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined) ||
  'https://uveqlrnxtbohsyvwsikh.supabase.co';
export const publishableKey =
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) ||
  'sb_publishable_ZA4Gjcg16tCghdnecjJ8qw_68wAkFVG';

export const configured = Boolean(supabaseUrl && publishableKey);
export const supabase = configured ? createClient(supabaseUrl, publishableKey) : null;
