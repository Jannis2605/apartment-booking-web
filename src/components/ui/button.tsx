import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Button variants based on the GEBHARDT design system.
 * - primary: red pill, used for main CTAs
 * - outline: neutral pill with border
 * - secondary: white pill (e.g. logout on dark header)
 * - ghost: transparent, used for subtle actions
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-red-200",
  {
    variants: {
      variant: {
        primary:
          "bg-brand-red text-white hover:bg-brand-red-hover disabled:bg-stone-300",
        outline:
          "border border-stone-300 bg-white text-stone-800 hover:bg-stone-50",
        secondary:
          "bg-white text-stone-900 hover:bg-stone-100",
        ghost:
          "text-stone-700 hover:bg-stone-100",
        destructive:
          "bg-red-600 text-white hover:bg-red-700",
      },
      size: {
        sm: "h-9 px-4 text-sm rounded-full",
        md: "h-11 px-5 text-sm rounded-full",
        lg: "h-12 px-6 text-base rounded-full",
        icon: "h-10 w-10 rounded-full",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
);
Button.displayName = "Button";

export { buttonVariants };
