import { createAdminSupabaseClient } from "@shorts/supabase/admin";

export async function requireUser() {
  const hasSupabaseAdminConfig =
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
  const supabase = hasSupabaseAdminConfig ? createAdminSupabaseClient() : null;

  return {
    supabase,
    user: {
      id: process.env.LOCAL_USER_ID ?? "11111111-1111-1111-1111-111111111111",
      email: process.env.LOCAL_USER_EMAIL ?? "local@shorts.dev"
    }
  };
}
