import Link from "next/link";
import { ArrowUpRight, Camera, CalendarDays, MapPin, Trophy, UsersRound } from "lucide-react";
import { PageHeading } from "@/components/common/page-heading";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { getDatePlans } from "@/lib/data";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Kỷ niệm" };

export default async function HistoryPage() {
  const dates = await getDatePlans();
  const completed = dates.filter((plan) => plan.status === "completed");
  return (
    <div className="animate-float-in">
      <PageHeading title="Chiếc hộp kỷ niệm" description="Mỗi cuộc hẹn đã qua đều là một câu chuyện đáng nhớ của tụi mình." />
      <div className="mb-7 grid auto-rows-fr grid-cols-3 gap-3 sm:gap-4">
        {[{ icon: CalendarDays, value: "12", label: "Cuộc hẹn" }, { icon: UsersRound, value: "6", label: "Người bạn" }, { icon: Trophy, value: "4", label: "Huy hiệu" }].map((item) => (
          <Card key={item.label} className="h-full p-4 text-center sm:p-5"><item.icon className="mx-auto size-5 text-[#ff8bce]" /><p className="mt-2 text-xl font-extrabold sm:text-2xl">{item.value}</p><p className="mt-1 text-[11px] text-[#8f88a8] sm:text-xs">{item.label}</p></Card>
        ))}
      </div>
      <div className="grid auto-rows-fr gap-4 md:grid-cols-2">
        {completed.map((plan) => (
          <Link href={`/dates/${plan.id}`} key={plan.id} className="group h-full">
            <Card className="flex h-full min-h-60 flex-col overflow-hidden p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4"><Badge variant="green">Kỷ niệm đẹp</Badge><ArrowUpRight className="size-5 text-[#77708f] group-hover:text-[#ff8bce]" /></div>
              <h2 className="mt-5 text-lg font-bold">{plan.title}</h2>
              <div className="mt-3 space-y-2 text-sm text-[#8f88a8]"><p className="flex items-center gap-2"><CalendarDays className="size-4" />{formatDate(plan.startsAt, true)}</p><p className="flex items-center gap-2"><MapPin className="size-4" />{plan.activities[0]?.location}</p></div>
              <div className="mt-auto flex items-end justify-between pt-5"><div className="flex -space-x-2">{plan.participants.map((person) => <Avatar key={person.id} name={person.fullName} className="size-8 border-2 border-[#2a2055]" />)}</div><span className="flex items-center gap-1.5 text-xs text-[#ff8bce]"><Camera className="size-4" /> 8 ảnh</span></div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
