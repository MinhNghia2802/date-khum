import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Camera, Check, ChevronRight, Crown, Flame, Images, Phone, Trophy, UsersRound } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { DateCard } from "@/components/dates/date-card";
import { getCurrentProfile, getDatePlans, getFriendsData, getFriendshipStreaks, getProfilePhotos } from "@/lib/data";

export const metadata = { title: "Trang cá nhân" };

export default async function ProfilePage() {
  const [profile, friendsData, dates, photos, streaks] = await Promise.all([getCurrentProfile(), getFriendsData(), getDatePlans(), getProfilePhotos(), getFriendshipStreaks()]);
  const upcomingDates = dates.filter((date) => date.status === "upcoming").slice(0, 2);
  const friendPreview = friendsData.friends.slice(0, 8);
  const completedCount = dates.filter((date) => date.status === "completed").length;
  const maxScore = Math.max(0, ...friendsData.friends.map((friend) => friend.friendshipScore ?? 0));
  const maxStreak = Math.max(0, ...streaks.map((streak) => streak.currentStreak));
  const achievements = [
    { name: "Cạ cứng", detail: "Đạt 10 điểm cùng 1 người bạn", progress: Math.min(100, maxScore * 10), unlocked: maxScore >= 10, icon: Check, tone: "amber" },
    { name: "Thánh đi quẩy", detail: "Hoàn thành 5 cuộc hẹn", progress: Math.min(100, completedCount * 20), unlocked: completedCount >= 5, icon: Crown, tone: "pink" },
    { name: "Người giữ lửa", detail: "Duy trì chuỗi hẹn hò 3 tuần", progress: Math.min(100, Math.round(maxStreak / 3 * 100)), unlocked: maxStreak >= 3, icon: Flame, tone: "orange" },
  ];
  const unlockedCount = achievements.filter((item) => item.unlocked).length;

  return (
    <div className="animate-float-in space-y-6">
      <Card className="overflow-hidden">
        <div className="h-32 bg-[radial-gradient(circle_at_18%_20%,rgba(255,97,191,.48),transparent_34%),linear-gradient(120deg,#342567,#211846_62%,#43205c)] sm:h-44" />
        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end">
            <Avatar name={profile.fullName} src={profile.avatarUrl} className="size-24 border-4 border-[#241a4a] text-2xl shadow-xl sm:size-28" />
            <div className="min-w-0 flex-1 sm:pb-2">
              <h1 className="truncate text-2xl font-extrabold tracking-tight sm:text-3xl">{profile.fullName}</h1>
              <p className="mt-1 text-sm font-medium text-[#ff8bce]">{profile.username}</p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#aaa3c3]">
            <span className="flex items-center gap-2"><Phone className="size-4 text-[#ff8bce]" /> {profile.phone ?? "Chưa cập nhật số điện thoại"}</span>
            <span className="flex items-center gap-2"><UsersRound className="size-4 text-[#ff8bce]" /> {friendsData.friends.length} bạn bè</span>
          </div>
        </div>
      </Card>

      <div className="space-y-6">
        <Link href="/friends" className="block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[#ff61bf]">
          <Card className="h-full">
            <CardHeader><div><h2 className="flex items-center gap-2 text-lg font-bold"><UsersRound className="size-5 text-[#ff8bce]" /> Bạn bè</h2><p className="mt-1 text-sm text-[#8f88a8]">{friendsData.friends.length} người bạn trong hội</p></div><ChevronRight className="size-5 text-[#8f88a8]" /></CardHeader>
            <CardContent>
              {friendPreview.length ? <div className="flex min-h-14 items-center pl-2">{friendPreview.map((friend) => <Avatar key={friend.id} name={friend.fullName} src={friend.avatarUrl} className="-ml-2 size-12 border-2 border-[#2a2055] shadow-md" />)}</div> : <p className="text-sm text-[#8f88a8]">Chưa có bạn bè. Tìm một người bạn để bắt đầu nhé.</p>}
              {friendPreview.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{friendPreview.slice(0, 4).map((friend) => <Badge key={friend.id} variant="neutral">{friend.fullName}</Badge>)}</div>}
            </CardContent>
          </Card>
        </Link>

        <Card className="h-full overflow-hidden">
          <CardHeader><div><h2 className="flex items-center gap-2 text-lg font-bold"><Trophy className="size-5 text-amber-300" /> Huy hiệu đã mở khóa</h2><p className="mt-1 text-sm text-[#8f88a8]">Những thành tích gắn kết bạn đã đạt được cùng hội bạn.</p></div><Badge variant="pink">{unlockedCount} đã đạt</Badge></CardHeader>
          <CardContent><div className="grid auto-rows-fr gap-3 sm:grid-cols-2 lg:grid-cols-3">{achievements.map((achievement) => <div key={achievement.name} className={`flex h-full items-center gap-3.5 rounded-xl border border-white/[0.09] bg-white/[0.025] p-3.5 ${achievement.unlocked ? "opacity-100" : "opacity-60"}`}><span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#ff61bf]/10 text-[#ff8bce]"><achievement.icon className="size-5" /></span><div className="min-w-0 flex-1"><p className="font-semibold">{achievement.name}</p><p className="text-xs text-[#8f88a8]">{achievement.detail}</p><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.07]"><div className="h-full rounded-full bg-[#ff61bf]" style={{ width: `${achievement.progress}%` }} /></div><p className="mt-1 text-right text-[10px] text-[#8f88a8]">{achievement.progress}%</p></div></div>)}</div></CardContent>
        </Card>

        <section>
          <Link href="/dates?tab=upcoming" className="mb-4 flex items-center justify-between rounded-xl outline-none hover:text-[#ff8bce] focus-visible:ring-2 focus-visible:ring-[#ff61bf]">
            <div><h2 className="flex items-center gap-2 text-lg font-bold"><CalendarDays className="size-5 text-[#ff8bce]" /> Cuộc hẹn sắp đến</h2><p className="mt-1 text-sm text-[#8f88a8]">Những chiếc kèo đã sẵn sàng chờ bạn.</p></div><ChevronRight className="size-5" />
          </Link>
          {upcomingDates.length ? <div className="grid auto-rows-fr gap-4 md:grid-cols-2">{upcomingDates.map((date) => <DateCard key={date.id} plan={date} />)}</div> : <Link href="/dates?tab=upcoming"><Card className="flex min-h-48 flex-col items-center justify-center border-dashed p-6 text-center"><CalendarDays className="size-7 text-[#ff8bce]" /><p className="mt-3 font-semibold">Chưa có cuộc hẹn sắp tới</p><p className="mt-1 text-sm text-[#8f88a8]">Những cuộc hẹn sắp diễn ra sẽ xuất hiện tại đây.</p></Card></Link>}
        </section>
      </div>

      <section>
        <div className="mb-4"><h2 className="flex items-center gap-2 text-lg font-bold"><Images className="size-5 text-[#ff8bce]" /> Album ảnh</h2><p className="mt-1 text-sm text-[#8f88a8]">Những khoảnh khắc gần đây từ các cuộc hẹn của bạn.</p></div>
        {photos.length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{photos.map((photo) => <Link key={photo.id} href={`/dates/${photo.dateId}`} className="group relative aspect-square overflow-hidden rounded-2xl border border-white/[0.08] outline-none transition-[border-color,box-shadow] duration-200 ease-out hover:border-[#ff61bf]/60 hover:shadow-[0_0_28px_rgba(255,97,191,.22)] focus-visible:ring-2 focus-visible:ring-[#ff61bf]"><Image src={photo.url} alt={photo.name} fill unoptimized sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover transition-[filter] duration-200 ease-out group-hover:brightness-110" /></Link>)}</div> : <Card className="flex min-h-56 flex-col items-center justify-center border-dashed p-6 text-center"><span className="flex size-12 items-center justify-center rounded-xl bg-[#ff61bf]/10 text-[#ff8bce]"><Camera className="size-6" /></span><h3 className="mt-4 font-bold">Album chưa có ảnh</h3><p className="mt-1 max-w-md text-sm text-[#8f88a8]">Ảnh từ những cuộc hẹn đã hoàn thành sẽ được tổng hợp tại đây.</p></Card>}
      </section>
    </div>
  );
}
