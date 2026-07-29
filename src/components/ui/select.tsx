import * as React from "react";
import { cn } from "@/lib/utils";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    className={cn(
      "flex h-11 w-full appearance-none rounded-2xl border border-black/10 bg-white/80 px-4 text-sm outline-none transition focus:border-[#0071E3]/50 focus:ring-4 focus:ring-[#0071E3]/10 dark:border-white/10 dark:bg-white/5",
      className
    )}
    ref={ref}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = "Select";
