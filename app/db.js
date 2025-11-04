import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  process.env.DB_URL,
  process.env.DB_ANNON_KEY,
  {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false
  }
}
);
