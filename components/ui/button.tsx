import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex min-w-0 shrink-0 items-center justify-center gap-2 rounded-xl text-sm font-semibold outline-none transition-[background-color,border-color,color,box-shadow,opacity,filter] duration-200 ease-out disabled:pointer-events-none disabled:opacity-45 motion-reduce:transition-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-[#ff61bf] text-[#1c1540] shadow-[0_8px_24px_rgba(255,97,191,.22)] hover:bg-[#ff7ac9] hover:shadow-[0_10px_30px_rgba(255,97,191,.32)]",
        secondary: "border border-white/10 bg-white/[0.07] text-[#f2ede3] hover:border-white/20 hover:bg-white/[0.11]",
        ghost: "text-[#aaa3c3] hover:bg-white/[0.06] hover:text-[#f2ede3]",
        danger: "border border-red-400/20 bg-red-400/10 text-red-300 hover:bg-red-400/15",
      },
      size: {
        sm: "h-9 px-3",
        md: "h-11 px-4",
        lg: "h-12 px-5 text-[15px]",
        icon: "size-10 p-0",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant, size, asChild, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
