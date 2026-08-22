import { LockKeyhole } from "lucide-react";
import { Card } from "@/components/ui/card";
import { previewDisabledMessage } from "@/lib/preview-features";

export function FeatureUnavailable({ title }: { title: string }) {
  return (
    <Card className="flex min-h-[360px] flex-col items-center justify-center p-6 text-center opacity-60" aria-disabled="true">
      <span className="flex size-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] text-[#aaa3c3]">
        <LockKeyhole className="size-6" />
      </span>
      <h1 className="mt-4 text-xl font-bold text-[#f2ede3]">{title}</h1>
      <p className="mt-2 max-w-md text-sm leading-6 text-[#aaa3c3]">{previewDisabledMessage}</p>
      <span className="mt-4 rounded-full border border-white/10 px-3 py-1 text-xs font-semibold text-[#aaa3c3]">Tạm khóa</span>
    </Card>
  );
}
