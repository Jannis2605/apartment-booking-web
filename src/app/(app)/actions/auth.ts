"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * logoutAction — clears the Supabase session cookies and bounces the user
 * back to /login.  Wired to the TopBar's logout button as a form action.
 */
export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
