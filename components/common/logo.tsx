import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <Link href="/dashboard" className={cn("inline-flex items-center gap-3", className)} aria-label="Về trang chính">
      <Image src="/Date-khum-logo.png" alt="Date khum?" width={44} height={44} priority className="size-10 rounded-xl shadow-lg sm:size-11" />
      {!compact && (
        <span className="text-lg font-extrabold tracking-[-0.03em] text-[#f2ede3]">
          Date <span className="text-[#ff61bf]">khum?</span>
        </span>
      )}
    </Link>
  );
}
