import Link from "next/link";
import { CalendarPlus, SlidersHorizontal } from "lucide-react";
import { PageHeading } from "@/components/common/page-heading";
import { DateCard } from "@/components/dates/date-card";
import { Button } from "@/components/ui/button";
import { getDatePlans } from "@/lib/data";

export const metadata = { title: "Cuộc hẹn" };

export default async function DatesPage() {
  const dates = await getDatePlans();
  return (
    <div className="animate-float-in">
      <PageHeading title="Cuộc hẹn của tụi mình" description="Theo dõi lời mời, kế hoạch sắp tới và những kỷ niệm đã cùng nhau tạo nên." action={<Button asChild><Link href="/dates/create"><CalendarPlus /> Tạo cuộc hẹn</Link></Button>} />
      <div className="mb-5 flex items-center gap-2 overflow-x-auto pb-1">
        <Button size="sm">Tất cả</Button>
        <Button size="sm" variant="secondary">Chờ xác nhận</Button>
        <Button size="sm" variant="secondary">Sắp diễn ra</Button>
        <Button size="sm" variant="secondary">Đã hoàn thành</Button>
        <Button size="sm" variant="ghost" className="ml-auto"><SlidersHorizontal /> Bộ lọc</Button>
      </div>
      <div className="grid auto-rows-fr gap-4 md:grid-cols-2 xl:grid-cols-3">
        {dates.map((plan) => <DateCard key={plan.id} plan={plan} />)}
      </div>
    </div>
  );
}
