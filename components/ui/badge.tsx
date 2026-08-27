import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "pink" | "green" | "success" | "yellow" | "red" | "neutral";

const variants: Record<BadgeVariant, string> = {
  pink: "border-[#ff61bf]/20 bg-[#ff61bf]/10 text-[#ff8bce]",
  green: "border-emerald-300/20 bg-emerald-300/10 text-emerald-300",
  success: "border-emerald-300/20 bg-emerald-300/10 text-emerald-300",
  yellow: "border-amber-300/20 bg-amber-300/10 text-amber-200",
  red: "border-red-300/20 bg-red-300/10 text-red-300",
  neutral: "border-white/10 bg-white/[0.06] text-[#c3bdd4]",
};

export function Badge({ className, variant = "neutral", ...props }: HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant }) {
  return <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold", variants[variant], className)} {...props} />;
}
