import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { getTranslations } from "next-intl/server";
import { cn } from "@/lib/utils";

/**
 * StatusBadge — colored pill for booking/apartment states.
 * Tones mirror the design system's semantic roles.
 */
const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide",
  {
    variants: {
      tone: {
        neutral: "bg-stone-100 text-stone-700",
        success: "bg-emerald-50 text-emerald-700",
        warning: "bg-amber-50 text-amber-700",
        danger: "bg-red-50 text-red-700",
        info: "bg-sky-50 text-sky-700",
      },
    },
    defaultVariants: { tone: "neutral" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

/** Map booking/apartment status codes to the correct tone. */
const STATUS_TONES: Record<string, NonNullable<BadgeProps["tone"]>> = {
  available: "success",
  occupied: "danger",
  maintenance: "danger",
  pending: "warning",
  approved: "success",
  rejected: "danger",
  cancelled: "neutral",
  completed: "neutral",
};

/**
 * StatusBadge — server component that translates the status label.
 * Falls back to the raw status string when the key is unknown.
 */
export async function StatusBadge({ status }: { status: string }) {
  const tone = STATUS_TONES[status] ?? "neutral";
  const t = await getTranslations("status");
  // next-intl throws on missing keys; gracefully fall back to the raw status.
  let label = status;
  try {
    label = t(status as never);
  } catch {
    /* keep raw status */
  }
  return <Badge tone={tone}>{label}</Badge>;
}
