import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale } from "./config";

/**
 * Per-request i18n configuration consumed by next-intl.
 *
 * Locale resolution order:
 *   1. NEXT_LOCALE cookie (set by the LocaleToggle server action)
 *   2. The default locale (German)
 *
 * Once Entra is wired in we'll also seed the cookie from `users.locale` on
 * first login.  For now the toggle handles both cookie and DB sync.
 */
export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const cookieValue = cookieStore.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(cookieValue) ? cookieValue : DEFAULT_LOCALE;

  const messages = (await import(`../../messages/${locale}.json`)).default;

  return {
    locale,
    messages,
  };
});
