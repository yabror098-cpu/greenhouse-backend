import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => (
  <input
    type={type}
    className={cn(
      "flex h-11 w-full rounded-2xl border border-black/10 bg-white/80 px-4 text-sm outline-none transition focus:border-[#0071E3]/50 focus:ring-4 focus:ring-[#0071E3]/10 dark:border-white/10 dark:bg-white/5 dark:focus:border-[#0A84FF]/50",
      className
    )}
    ref={ref}
    {...props}
  />
));
Input.displayName = "Input";
