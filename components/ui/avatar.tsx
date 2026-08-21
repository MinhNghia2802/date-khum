import Image from "next/image";
import { cn, initials } from "@/lib/utils";

export function Avatar({ name, src, className }: { name: string; src?: string; className?: string }) {
  return (
    <span className={cn("relative inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-gradient-to-br from-[#ff61bf]/35 to-violet-500/25 text-xs font-bold text-[#f2ede3]", className)}>
      {src ? <Image src={src} alt={`Ảnh đại diện của ${name}`} fill sizes="80px" className="object-cover" /> : initials(name)}
    </span>
  );
}
