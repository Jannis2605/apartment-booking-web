import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * InfoChip — small metadata pill, e.g. amenities or filter tokens.
 */
export function InfoChip({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-700",
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
