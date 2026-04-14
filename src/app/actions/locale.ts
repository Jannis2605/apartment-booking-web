"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { LOCALE_COOKIE, isLocale, type Locale } from "@/i18n/config";

/**
 * setLocaleAction — switch the app language.
 * - Persists the choice in the NEXT_LOCALE cookie (read by next-intl per request).
 * - When a user is logged in, mirrors the choice into `users.locale` so the
 *   preference survives a logout / different device.
 *
 * Form-action signature: works either as a programmatic call from the toggle
 * or as a `<form action={setLocaleAction.bind(null, 'en')}>` submission.
 */
export async function setLocaleAction(locale: Locale): Promise<void> {
  if (!isLocale(locale)) {
    throw new Error(`Unsupported locale: ${locale}`);
  }

  const cookieStore = await cookies();
  cookieStore.set(LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365, // one year
    sameSite: "lax",
  });

  // Best-effort DB sync.  Don't fail the toggle if Supabase has a hiccup.
  try {
    const user = await getCurrentUser();
    if (user && user.locale !== locale) {
      const supabase = await createClient();
      await supabase
        .from("users")
        .update({ locale })
        .eq("id", user.id);
    }
  } catch {
    // Ignore — the cookie is the source of truth for the immediate response.
  }

  revalidatePath("/", "layout");
}
