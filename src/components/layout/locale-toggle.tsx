"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { setLocaleAction } from "@/app/actions/locale";
import { SUPPORTED_LOCALES, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

/**
 * LocaleToggle — DE | EN pill-toggle.
 * Two visual variants so it sits well on the dark TopBar AND on the
 * cream login screen.
 */
export function LocaleToggle({
  variant = "dark",
}: {
  variant?: "dark" | "light";
}) {
  const current = useLocale() as Locale;
  const t = useTranslations("nav");
  const [isPending, startTransition] = React.useTransition();

  const handleSwitch = (locale: Locale) => {
    if (locale === current || isPending) return;
    startTransition(() => {
      void setLocaleAction(locale);
    });
  };

  const containerClasses =
    variant === "dark"
      ? "bg-white/10 ring-1 ring-white/15"
      : "bg-cream-100 ring-1 ring-cream-200";

  return (
    <div
      role="group"
      aria-label={t("language")}
      className={cn(
        "inline-flex items-center rounded-full p-0.5 text-xs font-semibold",
        containerClasses
      )}
    >
      {SUPPORTED_LOCALES.map((locale) => {
        const isActive = locale === current;
        return (
          <button
            key={locale}
            type="button"
            disabled={isPending}
            aria-pressed={isActive}
            onClick={() => handleSwitch(locale)}
            className={cn(
              "h-7 px-3 rounded-full transition-colors uppercase tracking-wide focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300 disabled:cursor-wait",
              isActive
                ? "bg-white text-stone-900"
                : variant === "dark"
                  ? "text-white/85 hover:text-white"
                  : "text-stone-600 hover:text-stone-900"
            )}
          >
            {locale}
          </button>
        );
      })}
    </div>
  );
}
