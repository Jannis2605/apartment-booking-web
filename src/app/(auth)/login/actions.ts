"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * loginAction — verifies the credentials with Supabase and either redirects
 * the user to the requested next-URL or returns a structured error so the
 * form can render it without losing the typed values.
 *
 * Returned error values are i18n keys ("errors.empty" / "errors.invalid")
 * so the client component can localise them.  Unknown errors are returned
 * verbatim as a fallback.
 */
export type LoginState = {
  error?: string;
};

export async function loginAction(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/") || "/";

  if (!email || !password) {
    return { error: "errors.empty" };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    if (error.message === "Invalid login credentials") {
      return { error: "errors.invalid" };
    }
    return { error: error.message };
  }

  // Defense-in-depth: only allow internal redirect targets.
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/";
  redirect(safeNext);
}
