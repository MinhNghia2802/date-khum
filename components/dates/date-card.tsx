import Link from "next/link";
import { CalendarDays, ChevronRight, MapPin, Shirt } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import type { DatePlan } from "@/types";
import { StatusBadge } from "./status-badge";

export function DateCard({ plan }: { plan: DatePlan }) {
  const mainActivity = plan.activities[0];
  return (
    <Link href={`/dates/${plan.id}`} className="group block h-full">
      <Card className="relative flex h-full min-h-64 flex-col overflow-hidden p-5 hover:-translate-y-1 hover:border-[#ff61bf]/25 hover:shadow-[0_20px_60px_rgba(8,4,30,.35)] sm:p-6">
        <div className="absolute -right-16 -top-16 size-40 rounded-full bg-[#ff61bf]/[0.07] blur-2xl transition group-hover:bg-[#ff61bf]/[0.12]" />
        <div className="relative flex items-start justify-between gap-3">
          <StatusBadge status={plan.status} />
          <ChevronRight className="size-5 text-[#6f6888] group-hover:translate-x-1 group-hover:text-[#ff8bce]" />
        </div>
        <div className="relative mt-5 flex-1">
          <h3 className="text-lg font-bold tracking-[-0.02em] text-[#f2ede3]">{plan.title}</h3>
          <div className="mt-4 space-y-2.5 text-sm text-[#aaa3c3]">
            <p className="flex items-center gap-2"><CalendarDays className="size-4 text-[#ff8bce]" />{formatDate(plan.startsAt, true)}</p>
            {mainActivity?.location && <p className="flex items-center gap-2"><MapPin className="size-4 text-[#ff8bce]" /><span className="line-clamp-1">{mainActivity.location}</span></p>}
            {plan.dressCode.length > 0 && <p className="flex items-center gap-2"><Shirt className="size-4 text-[#ff8bce]" />{plan.dressCode.join(" · ")}</p>}
          </div>
        </div>
        <div className="relative mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4">
          <div className="flex -space-x-2">
            {plan.participants.slice(0, 4).map((person) => <Avatar key={person.id} name={person.fullName} className="size-8 border-2 border-[#2a2055]" />)}
            {plan.participants.length > 4 && <span className="flex size-8 items-center justify-center rounded-full border-2 border-[#2a2055] bg-[#3b306d] text-[10px] font-bold">+{plan.participants.length - 4}</span>}
          </div>
          <span className="text-xs font-medium text-[#8f88a8]">{plan.participants.length} người tham gia</span>
        </div>
      </Card>
    </Link>
  );
}
