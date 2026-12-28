import { createBrowserClient } from "@supabase/ssr";

// Public Supabase URL and anon key (safe for browser; matches wrangler.jsonc)
const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://ddxuxndirhdtpeoyudfj.supabase.co";
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRkeHV4bmRpcmhkdHBlb3l1ZGZqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgxNDU2NTcsImV4cCI6MjExMzcyMTY1N30.VYRCXXDdFnnjP_oldmnnKIJShI-JpOIQuleWBeoYLZ4";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export function createClient() {
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
