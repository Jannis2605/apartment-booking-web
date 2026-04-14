import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { AppUser, Locale, UserRole } from "@/types/user";

/**
 * getCurrentUser — server-side helper that returns the authenticated user
 * merged with their public.users row.  Returns null when there is no session.
 *
 * Wrapped in React's `cache` so multiple calls within the same request only
 * hit Supabase once.
 */
export const getCurrentUser = cache(async (): Promise<AppUser | null> => {
  const supabase = await createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    return null;
  }

  const { data: row, error } = await supabase
    .from("users")
    .select("id, external_id, email, display_name, role, locale")
    .eq("external_id", authUser.id)
    .is("deleted_at", null)
    .single();

  if (error || !row) {
    // Auth user exists but the public.users mirror is missing.  This should
    // not happen because the on_auth_user_created trigger keeps both in sync,
    // but if it does, we treat the session as invalid.
    return null;
  }

  return {
    id: row.id,
    externalId: row.external_id,
    email: row.email,
    displayName: row.display_name,
    role: row.role as UserRole,
    locale: row.locale as Locale,
  };
});
