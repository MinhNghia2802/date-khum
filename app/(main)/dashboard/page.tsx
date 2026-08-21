import Link from "next/link";
import { ArrowRight, CalendarCheck2, CalendarPlus, Crown, Flame, HeartHandshake, Trophy, UserPlus, UsersRound } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { DateCard } from "@/components/dates/date-card";
import { PageHeading } from "@/components/common/page-heading";
import { getCurrentProfile, getDatePlans, getFriendsData } from "@/lib/data";

export default async function DashboardPage() {
  const [currentUser, dates, friendData] = await Promise.all([getCurrentProfile(), getDatePlans(), getFriendsData()]);
  const friends = friendData.friends;
  const pendingRequests = friendData.requests;
  const upcomingCount = dates.filter((item) => item.status === "pending" || item.status === "confirmed" || item.status === "in_progress").length;
  const stats = [
    { label: "Cuộc hẹn sắp tới", value: String(upcomingCount).padStart(2, "0"), detail: "Trong thời gian tới", icon: CalendarCheck2, color: "text-[#ff8bce]", bg: "bg-[#ff61bf]/10" },
    { label: "Bạn bè", value: `${friends.length}/10`, detail: `Còn ${10 - friends.length} vị trí`, icon: UsersRound, color: "text-violet-300", bg: "bg-violet-400/10" },
    { label: "Điểm gắn kết", value: String(friends.reduce((sum, person) => sum + (person.friendshipScore ?? 0), 0)), detail: "Chỉ tăng sau cuộc hẹn", icon: HeartHandshake, color: "text-emerald-300", bg: "bg-emerald-400/10" },
    { label: "Chuỗi hẹn hò", value: String(dates.filter((item) => item.status === "completed").length), detail: "Cuộc hẹn hoàn thành", icon: Flame, color: "text-amber-300", bg: "bg-amber-400/10" },
  ];
  return (
    <div className="animate-float-in">
      <PageHeading
        eyebrow="Thứ Bảy, 22 tháng 8"
        title={`Chào ${currentUser.fullName}, hôm nay đi đâu khum?`}
        description="Hội bạn đang chờ một chiếc kèo thật vui từ bạn đó."
        action={<Button asChild size="lg"><Link href="/dates/create"><CalendarPlus /> Tạo cuộc hẹn</Link></Button>}
      />

      <section className="grid auto-rows-fr grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4" aria-label="Thống kê nhanh">
        {stats.map((stat) => (
          <Card key={stat.label} className="h-full p-4 sm:p-5">
            <div className="flex h-full items-start justify-between gap-3">
              <div><p className="text-xs font-medium text-[#938ca9] sm:text-sm">{stat.label}</p><p className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">{stat.value}</p><p className="mt-2 text-[11px] text-[#77708f] sm:text-xs">{stat.detail}</p></div>
              <span className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}><stat.icon className="size-4 sm:size-5" /></span>
            </div>
          </Card>
        ))}
      </section>

      <section className="mt-8">
        <div className="mb-4 flex items-end justify-between">
          <div><h2 className="text-lg font-bold sm:text-xl">Sắp tới cùng hội bạn</h2><p className="mt-1 text-sm text-[#8f88a8]">Những cuộc hẹn đang chờ bạn</p></div>
          <Button variant="ghost" asChild><Link href="/dates">Xem tất cả <ArrowRight /></Link></Button>
        </div>
        <div className="grid auto-rows-fr gap-4 md:grid-cols-2 xl:grid-cols-3">
          {dates.slice(0, 2).map((plan) => <DateCard key={plan.id} plan={plan} />)}
          <Link href="/dates/create" className="group min-h-64 rounded-2xl border border-dashed border-[#ff61bf]/25 bg-[#ff61bf]/[0.035] p-6 hover:border-[#ff61bf]/50 hover:bg-[#ff61bf]/[0.065]">
            <div className="flex h-full min-h-52 flex-col items-center justify-center text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-[#ff61bf]/10 text-[#ff8bce] group-hover:scale-105"><CalendarPlus /></span>
              <h3 className="mt-4 font-bold">Lên một chiếc kèo mới</h3>
              <p className="mt-2 max-w-56 text-sm leading-6 text-[#8f88a8]">Chọn hội bạn, chốt thời gian và để cuộc vui bắt đầu.</p>
            </div>
          </Link>
        </div>
      </section>

      <section className="mt-8 grid auto-rows-fr gap-4 xl:grid-cols-[1.2fr_.8fr]">
        <Card className="h-full">
          <CardHeader><div><h2 className="text-lg font-bold">Lời mời đang chờ</h2><p className="mt-1 text-sm text-[#8f88a8]">Phản hồi để không ai phải chờ lâu</p></div><Badge variant="pink">{pendingRequests.length} mới</Badge></CardHeader>
          <CardContent className="space-y-2">
            {pendingRequests.map((person) => (
              <div key={person.id} className="flex flex-col gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-3"><Avatar name={person.fullName} /><div className="min-w-0"><p className="truncate text-sm font-semibold">{person.fullName}</p><p className="text-xs text-[#8f88a8]">{person.username} muốn kết bạn</p></div></div>
                <div className="grid grid-cols-2 gap-2 sm:flex"><Button variant="ghost" size="sm">Để sau</Button><Button size="sm"><UserPlus /> Đồng ý</Button></div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="relative h-full overflow-hidden">
          <div className="absolute -right-10 -top-10 size-40 rounded-full bg-amber-300/[0.08] blur-3xl" />
          <CardHeader><div><h2 className="text-lg font-bold">Huy hiệu gần nhất</h2><p className="mt-1 text-sm text-[#8f88a8]">Thêm 1 cuộc hẹn để mở khóa</p></div><Trophy className="size-5 text-amber-300" /></CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl border border-amber-300/20 bg-gradient-to-br from-amber-300/20 to-orange-400/5"><Crown className="size-8 text-amber-300" /></span>
              <div><p className="font-bold">Thánh đi quẩy</p><p className="mt-1 text-sm leading-5 text-[#8f88a8]">Hoàn thành 5 cuộc hẹn cùng hội bạn.</p></div>
            </div>
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/[0.07]"><div className="h-full w-4/5 rounded-full bg-gradient-to-r from-[#ff61bf] to-amber-300" /></div>
            <div className="mt-2 flex justify-between text-xs text-[#8f88a8]"><span>4/5 cuộc hẹn</span><span>80%</span></div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
