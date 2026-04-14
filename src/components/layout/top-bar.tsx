import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { LogOut, User } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Icon } from "@/components/icon";
import { LocaleToggle } from "@/components/layout/locale-toggle";

/**
 * TopBar — dark header (GEBHARDT brand-dark).
 * Three-column grid: Logo | (intentionally empty title slot) | controls.
 *
 * The page title was removed in favour of giving each route its own
 * in-page heading; the bar is now a clean frame for navigation, identity
 * and the language toggle.
 */
export interface TopBarProps {
  user?: { displayName: string; email?: string } | null;
  /**
   * Server action for logging the current user out.  Optional so the bar
   * can be reused on public pages too.
   */
  logoutAction?: () => Promise<void> | void;
}

export async function TopBar({ user, logoutAction }: TopBarProps) {
  const t = await getTranslations("nav");

  return (
    <header className="h-20 w-full bg-brand-dark text-white">
      <div className="mx-auto grid h-full max-w-[1400px] grid-cols-[auto_1fr_auto] items-center gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Logo — sized as in the original style guide so it visually
            anchors the header. Slight negative offset lets it pop out of
            the bar without overflowing the layout. */}
        <div className="flex items-center">
          <Link href="/" aria-label={t("homeAria")} className="block">
            <Image
              src="/gg-2305-icons-myapps_mygebhardt.svg"
              alt="GEBHARDT"
              width={120}
              height={96}
              priority
              className="h-24 w-auto -translate-y-2 select-none"
            />
          </Link>
        </div>

        {/* Center: spacer (empty by design) */}
        <div aria-hidden="true" />

        {/* Right: language toggle, user, logout */}
        <div className="flex items-center justify-end gap-3">
          <LocaleToggle variant="dark" />

          {user ? (
            <>
              <span className="hidden sm:inline-flex items-center gap-2 rounded-full bg-white px-4 h-10 text-stone-900 text-sm font-semibold">
                <Icon as={User} className="h-4 w-4" />
                {user.displayName}
              </span>
              {logoutAction ? (
                <form action={logoutAction}>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-full bg-white text-stone-900 font-semibold h-10 px-4 hover:bg-stone-100 transition-colors text-sm"
                  >
                    <Icon as={LogOut} className="h-4 w-4" />
                    <span className="hidden sm:inline">{t("logout")}</span>
                  </button>
                </form>
              ) : null}
            </>
          ) : null}
        </div>
      </div>
    </header>
  );
}
