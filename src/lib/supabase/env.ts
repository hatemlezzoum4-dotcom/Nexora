/**
 * Only the public URL and the public (anon / publishable) key are read here.
 * These are safe to expose to the browser: data access is enforced by
 * Row Level Security in Postgres. Never put the service-role key in a
 * NEXT_PUBLIC_* variable.
 */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
