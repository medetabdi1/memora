import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "outline";
  size?: "sm" | "md" | "lg";
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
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
          "inline-flex items-center justify-center rounded-full font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600/50 disabled:pointer-events-none disabled:opacity-50",
          variant === "primary" &&
            "bg-amber-700 text-white hover:bg-amber-800 shadow-sm",
          variant === "secondary" &&
            "bg-stone-100 text-stone-900 hover:bg-stone-200",
          variant === "ghost" && "text-stone-700 hover:bg-stone-100",
          variant === "outline" &&
            "border border-stone-300 bg-white text-stone-900 hover:bg-stone-50",
          size === "sm" && "h-9 px-4 text-sm",
          size === "md" && "h-11 px-6 text-sm",
          size === "lg" && "h-13 px-8 text-base",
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
