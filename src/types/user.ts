/**
 * AppUser — the merged identity used across the app.
 * Combines Supabase auth (id, email) with the public.users row
 * (display_name, role, locale).
 */
export type UserRole = "employee" | "coordinator" | "admin";

export type Locale = "de" | "en";

export interface AppUser {
  /** public.users.id (UUID) — primary key in our domain */
  id: string;
  /** auth.users.id — Supabase auth identifier (later: Entra OID) */
  externalId: string;
  email: string;
  displayName: string;
  role: UserRole;
  locale: Locale;
}
