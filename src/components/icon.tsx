import * as React from "react";
import { type LucideIcon, type LucideProps } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Icon — thin wrapper around lucide-react icons enforcing the
 * design-system stroke settings (width 1.8, rounded caps/joins).
 *
 * Usage: <Icon as={Home} className="h-5 w-5" />
 */
type IconProps = LucideProps & {
  as: LucideIcon;
};

export function Icon({ as: Component, className, ...props }: IconProps) {
  return (
    <Component
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-5 w-5", className)}
      aria-hidden="true"
      {...props}
    />
  );
}
