// components/ui/button.tsx
// Minimal shadcn/ui-compatible Button component.
// Supports variant, size, disabled, and asChild patterns.

import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "ghost" | "outline" | "destructive" | "secondary";
  size?: "default" | "sm" | "lg" | "icon";
}

const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
  default:
    "bg-indigo-600 text-white hover:bg-indigo-500 shadow-sm",
  ghost:
    "bg-transparent hover:bg-white/10 text-gray-300 hover:text-white",
  outline:
    "border border-white/10 bg-transparent hover:bg-white/5 text-gray-300 hover:text-white",
  destructive:
    "bg-red-600 text-white hover:bg-red-500",
  secondary:
    "bg-white/10 text-gray-200 hover:bg-white/15",
};

const sizeClasses: Record<NonNullable<ButtonProps["size"]>, string> = {
  default: "h-9 px-4 py-2 text-sm",
  sm:      "h-7 px-3 text-xs",
  lg:      "h-11 px-8 text-base",
  icon:    "h-9 w-9 p-0",
};

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "default",
      size = "default",
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled}
        className={cn(
          // Base styles
          "inline-flex items-center justify-center gap-2 rounded-md font-medium",
          "transition-colors duration-150 focus-visible:outline-none",
          "focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1",
          "disabled:pointer-events-none disabled:opacity-40",
          // Variant & size
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

export { Button };
