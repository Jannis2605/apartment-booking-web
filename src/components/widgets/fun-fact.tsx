"use client";

import * as React from "react";
import {
  Coffee,
  Leaf,
  Lightbulb,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Icon } from "@/components/icon";

/**
 * FunFact
 *
 * A rotating micro-widget with little cozy tips and Sinsheim trivia.
 * Tip text is translated; the rotating icon is decorative and varies
 * with the index for a touch of personality.
 *
 * Click the card to jump to the next fact.
 */

const ICONS: LucideIcon[] = [Coffee, Leaf, Lightbulb, Sparkles, Coffee, Lightbulb];

export function FunFact() {
  const t = useTranslations("funFact");
  // useTranslations.raw returns array values directly without formatting.
  const facts = useTranslations("funFact").raw("facts") as string[];
  const total = facts.length;

  const [idx, setIdx] = React.useState(0);

  // Pick a random starting fact on first mount, then allow user to cycle.
  React.useEffect(() => {
    setIdx(Math.floor(Math.random() * total));
  }, [total]);

  const fact = facts[idx];
  const IconComponent = ICONS[idx % ICONS.length];

  return (
    <button
      type="button"
      onClick={() => setIdx((i) => (i + 1) % total)}
      className="group w-full text-left rounded-3xl border border-cream-200 bg-white/70 backdrop-blur-sm shadow-cozy p-5 md:p-6 flex items-start gap-4 transition hover:bg-white hover:shadow-cozy-lg"
      aria-label={t("next")}
    >
      <div className="h-11 w-11 rounded-2xl bg-sage/15 text-sage grid place-items-center shrink-0 group-hover:scale-105 transition-transform">
        <Icon as={IconComponent} className="h-5 w-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
          {t("title")}
        </p>
        <p className="mt-1 text-sm md:text-base text-stone-800 leading-relaxed">
          {fact}
        </p>
      </div>
    </button>
  );
}
