import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn("h-11 w-full rounded-xl border border-white/10 bg-[#171130]/70 px-3.5 text-sm text-[#f2ede3] placeholder:text-[#77708f] focus:border-[#ff61bf]/60 disabled:opacity-50", className)}
      {...props}
    />
  ),
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn("min-h-24 w-full resize-y rounded-xl border border-white/10 bg-[#171130]/70 px-3.5 py-3 text-sm text-[#f2ede3] placeholder:text-[#77708f] focus:border-[#ff61bf]/60 disabled:opacity-50", className)}
      {...props}
    />
  ),
);
Textarea.displayName = "Textarea";
