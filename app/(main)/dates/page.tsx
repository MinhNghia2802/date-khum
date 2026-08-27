import Link from "next/link";
import { CalendarPlus, SlidersHorizontal } from "lucide-react";
import { PageHeading } from "@/components/common/page-heading";
import { DateCard } from "@/components/dates/date-card";
import { Button } from "@/components/ui/button";
import { getDatePlans } from "@/lib/data";
import type { DateStatus } from "@/types";

export const metadata = { title: "Cuộc hẹn" };

const tabs = [
  { value: "all", label: "Tất cả" },
  { value: "pending", label: "Chờ xác nhận" },
  { value: "upcoming", label: "Sắp diễn ra" },
  { value: "completed", label: "Đã hoàn thành" },
] as const;

const statusPriority: Record<DateStatus, number> = {
  pending: 0,
  upcoming: 1,
  awaiting_review: 2,
  completed: 3,
  cancelled: 4,
};

export default async function DatesPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const requestedTab = (await searchParams).tab;
  const activeTab = tabs.some((tab) => tab.value === requestedTab) ? requestedTab : "all";
  const dates = await getDatePlans();
  const visibleDates = (activeTab === "all" ? dates : dates.filter((plan) => plan.status === activeTab)).toSorted((first, second) => {
    const statusOrder = statusPriority[first.status] - statusPriority[second.status];
    if (statusOrder !== 0) return statusOrder;
    const firstTime = new Date(first.startsAt).getTime();
    const secondTime = new Date(second.startsAt).getTime();
    return first.status === "pending" || first.status === "upcoming" || first.status === "awaiting_review" ? firstTime - secondTime : secondTime - firstTime;
  });
  return (
    <div className="animate-float-in">
      <PageHeading title="Cuộc hẹn của tụi mình" description="Theo dõi lời mời, kế hoạch sắp tới và những kỷ niệm đã cùng nhau tạo nên." action={<Button asChild><Link href="/dates/create"><CalendarPlus /> Tạo cuộc hẹn</Link></Button>} />
      <div className="mb-5 flex items-center gap-2 overflow-x-auto pb-1">
        {tabs.map((tab) => (
          <Button key={tab.value} asChild size="sm" variant={activeTab === tab.value ? "primary" : "secondary"}>
            <Link href={tab.value === "all" ? "/dates" : `/dates?tab=${tab.value}`}>{tab.label}</Link>
          </Button>
        ))}
        <Button size="sm" variant="ghost" className="ml-auto"><SlidersHorizontal /> Bộ lọc</Button>
      </div>
      <div className="grid auto-rows-fr gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visibleDates.map((plan) => <DateCard key={plan.id} plan={plan} />)}
      </div>
    </div>
  );
}
