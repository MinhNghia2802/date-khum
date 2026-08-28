import Link from "next/link";
import { ArrowRight, CalendarCheck2, CalendarPlus, Crown, Flame, Trophy, UserPlus, UsersRound } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { DateCard } from "@/components/dates/date-card";
import { PageHeading } from "@/components/common/page-heading";
import { TopFriendshipScoreCard } from "@/components/dashboard/top-friendship-score-card";
import { getCurrentProfile, getDatePlans, getFriendsData, getFriendshipStreaks } from "@/lib/data";

export default async function DashboardPage() {
  const [currentUser, dates, friendData, friendshipStreaks] = await Promise.all([getCurrentProfile(), getDatePlans(), getFriendsData(), getFriendshipStreaks()]);
  const friends = friendData.friends;
  const pendingRequests = friendData.requests;
  const recentPendingRequests = pendingRequests.slice(0, 5);
  const todayLabel = new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date());
  const upcomingCount = dates.filter((item) => item.status === "pending" || item.status === "upcoming" || item.status === "awaiting_review").length;
  const completedCount = dates.filter((item) => item.status === "completed").length;
  const achievementProgress = Math.min(100, completedCount * 20);
  const stats = [
    { href: "/dates?tab=upcoming", label: "Cuộc hẹn sắp tới", value: String(upcomingCount).padStart(2, "0"), detail: "Trong thời gian tới", icon: CalendarCheck2, color: "text-[#ff8bce]", bg: "bg-[#ff61bf]/10" },
    { href: "/friends", label: "Bạn bè", value: String(friends.length), detail: "Không giới hạn kết nối", icon: UsersRound, color: "text-violet-300", bg: "bg-violet-400/10" },
  ];
  return (
    <div className="animate-float-in">
      <PageHeading
        eyebrow={todayLabel}
        title={
          <>
            Chào{" "}
            <span className="text-[#ff61bf]">{currentUser.fullName}</span>, hôm nay đi đâu khum?
          </>
  }
        action={<Button asChild size="lg"><Link href="/dates/create"><CalendarPlus /> Tạo cuộc hẹn</Link></Button>}
      />

      <section className="grid auto-rows-fr gap-3 sm:grid-cols-3 sm:gap-4" aria-label="Thống kê nhanh">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="group block h-full rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[#ff61bf] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1c1540]">
            <Card className="h-full p-4 sm:p-5">
              <div className="flex h-full items-start justify-between gap-3">
                <div><p className="text-xs font-medium text-[#938ca9] sm:text-sm">{stat.label}</p><p className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">{stat.value}</p><p className="mt-2 text-[11px] text-[#77708f] sm:text-xs">{stat.detail}</p></div>
                <span className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}><stat.icon className="size-4 sm:size-5" /></span>
              </div>
            </Card>
          </Link>
        ))}
        <TopFriendshipScoreCard friends={friends} />
      </section>

      <section className="mt-4" aria-labelledby="friendship-streaks-title">
        <Card className="overflow-hidden">
          <CardHeader>
            <div><h2 id="friendship-streaks-title" className="flex items-center gap-2 text-lg font-bold"><Flame className="size-5 text-amber-300" /> Chuỗi hẹn hò</h2><p className="mt-1 text-sm text-[#8f88a8]">Hoàn thành ít nhất một cuộc hẹn mỗi tuần để giữ lửa cùng nhau.</p></div>
          </CardHeader>
          <CardContent>
            {friendshipStreaks.length > 0 ? <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5">{friendshipStreaks.map((streak, index) => <div key={streak.friend.id} className="flex h-full items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3"><span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-amber-300/10 text-xs font-bold text-amber-200">{index + 1}</span><Avatar name={streak.friend.fullName} src={streak.friend.avatarUrl} className="size-9" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{streak.friend.fullName}</p><p className="mt-1 flex items-center gap-1 text-xs font-semibold text-amber-200"><Flame className="size-3.5" /> {streak.currentStreak} tuần</p></div></div>)}</div> : <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-amber-300/20 bg-amber-300/[0.035] px-4 py-7 text-center"><Flame className="size-7 text-amber-300" /><p className="mt-3 text-sm font-semibold">Chưa có chuỗi hẹn hò nào</p><p className="mt-1 text-xs text-[#8f88a8]">Tạo một cuộc hẹn và hoàn thành cùng bạn bè để bắt đầu giữ lửa.</p><Button asChild size="sm" className="mt-4"><Link href="/dates/create"><CalendarPlus /> Tạo cuộc hẹn</Link></Button></div>}
          </CardContent>
        </Card>
      </section>

      <section className="mt-8">
        <div className="mb-4 flex items-end justify-between">
          <div><h2 className="text-lg font-bold sm:text-xl">Lịch hẹn sắp tới cùng hội bạn 🤘</h2><p className="mt-1 text-sm text-[#8f88a8]">Có chắc là đi được khum?</p></div>
          <Button variant="ghost" asChild><Link href="/dates">Xem tất cả <ArrowRight /></Link></Button>
        </div>
        <div className="grid auto-rows-fr gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Link href="/dates/create" className="group min-h-64 rounded-2xl border border-dashed border-[#ff61bf]/25 bg-[#ff61bf]/[0.035] p-6 transition-[background-color,border-color,box-shadow,filter] duration-200 ease-out hover:border-[#ff61bf]/80 hover:bg-[#ff61bf]/[0.10] hover:shadow-[0_0_0_1px_rgba(255,97,191,.32),0_0_18px_rgba(255,97,191,.42),0_0_42px_rgba(255,97,191,.24),0_20px_60px_rgba(8,4,30,.5)] hover:brightness-110">
            <div className="flex h-full min-h-52 flex-col items-center justify-center text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-[#ff61bf]/10 text-[#ff8bce] transition-[background-color,box-shadow] duration-200 ease-out group-hover:bg-[#ff61bf]/15 group-hover:shadow-[0_0_24px_rgba(255,97,191,.18)]"><CalendarPlus /></span>
              <h3 className="mt-4 font-bold">Lên một chiếc kèo mới</h3>
              <p className="mt-2 max-w-56 text-sm leading-6 text-[#8f88a8]">Chọn hội bạn, chốt thời gian và để cuộc vui bắt đầu.</p>
            </div>
          </Link>
          {dates.slice(0, 2).map((plan) => <DateCard key={plan.id} plan={plan} />)}
        </div>
      </section>

      <section className="mt-8 grid auto-rows-fr gap-4 xl:grid-cols-[1.2fr_.8fr]">
        <Link href="/friends" className="glass app-card block h-full rounded-2xl p-0 outline-none focus-visible:ring-2 focus-visible:ring-[#ff61bf] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1c1540]">
          <CardHeader><div><h2 className="text-lg font-bold">Lời mời đang chờ</h2><p className="mt-1 text-sm text-[#8f88a8]">Có nổi 1000 tỷ không mà chảnh vậy ?</p></div><Badge variant="pink">{pendingRequests.length} mới</Badge></CardHeader>
          <CardContent className="space-y-2">
            {recentPendingRequests.map((person) => (
              <div key={person.id} className="flex flex-col gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-3"><Avatar name={person.fullName} /><div className="min-w-0"><p className="truncate text-sm font-semibold">{person.fullName}</p><p className="text-xs text-[#8f88a8]">{person.username} muốn kết bạn</p></div></div>
                <span className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#ff61bf] px-3 text-sm font-semibold text-[#1c1540]"><UserPlus className="size-4" /> Phản hồi</span>
              </div>
            ))}
          </CardContent>
        </Link>

        <Card className="relative h-full overflow-hidden">
          <div className="absolute -right-10 -top-10 size-40 rounded-full bg-amber-300/[0.08] blur-3xl" />
          <CardHeader><div><h2 className="text-lg font-bold">Huy hiệu gần nhất</h2><p className="mt-1 text-sm text-[#8f88a8]">{completedCount >= 5 ? "Bạn đã chinh phục cột mốc này" : `Còn ${5 - completedCount} cuộc hẹn để mở khóa`}</p></div><Trophy className="size-5 text-amber-300" /></CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl border border-amber-300/20 bg-gradient-to-br from-amber-300/20 to-orange-400/5"><Crown className="size-8 text-amber-300" /></span>
              <div><p className="font-bold">Thánh đi quẩy</p><p className="mt-1 text-sm leading-5 text-[#8f88a8]">Hoàn thành 5 cuộc hẹn cùng hội bạn.</p></div>
            </div>
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/[0.07]"><div className="h-full rounded-full bg-gradient-to-r from-[#ff61bf] to-amber-300" style={{ width: `${achievementProgress}%` }} /></div>
            <div className="mt-2 flex justify-between text-xs text-[#8f88a8]"><span>{completedCount}/5 cuộc hẹn</span><span>{achievementProgress}%</span></div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
