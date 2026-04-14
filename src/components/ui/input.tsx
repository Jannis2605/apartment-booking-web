import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Input — rectangular variant for form fields with labels above.
 * Rounded-pill variant lives in SearchInput (see below).
 */
export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => (
  <input
    ref={ref}
    type={type}
    className={cn(
      "h-11 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm text-stone-900 placeholder:text-stone-400",
      "focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-100",
      "disabled:cursor-not-allowed disabled:opacity-60",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

/**
 * SearchInput — rounded pill input for search/filter rows.
 */
export const SearchInput = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => (
  <input
    ref={ref}
    type={type ?? "search"}
    className={cn(
      "h-12 w-full rounded-full border border-stone-300 bg-white px-4 text-sm text-stone-900 placeholder:text-stone-400",
      "focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-100",
      className
    )}
    {...props}
  />
));
SearchInput.displayName = "SearchInput";

/**
 * Textarea — same visual language as Input, taller.
 */
export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "min-h-24 w-full rounded-2xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400",
      "focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-100",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

/**
 * Label — small uppercase caption above form fields.
 */
export function Label({
  className,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn(
        "block text-xs font-semibold uppercase tracking-wide text-stone-500",
        className
      )}
      {...props}
    />
  );
}
