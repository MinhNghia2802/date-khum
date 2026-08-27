import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Camera, Check, ChevronRight, Crown, Flame, Images, Phone, Trophy, UsersRound } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { DateCard } from "@/components/dates/date-card";
import { getCurrentProfile, getDatePlans, getFriendsData, getProfilePhotos } from "@/lib/data";

export const metadata = { title: "Trang cá nhân" };

export default async function ProfilePage() {
  const [profile, friendsData, dates, photos] = await Promise.all([getCurrentProfile(), getFriendsData(), getDatePlans(), getProfilePhotos()]);
  const upcomingDates = dates.filter((date) => date.status === "upcoming").slice(0, 2);
  const friendPreview = friendsData.friends.slice(0, 8);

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
          <CardHeader><div><h2 className="flex items-center gap-2 text-lg font-bold"><Trophy className="size-5 text-amber-300" /> Huy hiệu đã mở khóa</h2><p className="mt-1 text-sm text-[#8f88a8]">Những thành tích gắn kết bạn đã đạt được cùng hội bạn.</p></div><Badge variant="pink">3 đã đạt</Badge></CardHeader>
          <CardContent><div className="grid auto-rows-fr gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex h-full items-center gap-3.5 rounded-xl border border-amber-300/20 bg-amber-300/[0.04] p-3.5"><span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-300/10 text-amber-200 shadow-[0_0_16px_rgba(252,211,77,0.15)]"><Check className="size-5" /></span><div><p className="font-semibold">Cạ cứng</p><p className="text-xs text-[#8f88a8]">Đạt 10 điểm cùng 1 người bạn</p></div></div>
            <div className="flex h-full items-center gap-3.5 rounded-xl border border-[#ff61bf]/20 bg-[#ff61bf]/[0.04] p-3.5"><span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#ff61bf]/10 text-[#ff8bce] shadow-[0_0_16px_rgba(255,97,191,0.15)]"><Crown className="size-5" /></span><div><p className="font-semibold">Thánh đi quẩy</p><p className="text-xs text-[#8f88a8]">Hoàn thành 5 cuộc hẹn</p></div></div>
            <div className="flex h-full items-center gap-3.5 rounded-xl border border-orange-400/20 bg-orange-400/[0.04] p-3.5"><span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-orange-400/10 text-orange-300 shadow-[0_0_16px_rgba(251,146,60,0.15)]"><Flame className="size-5" /></span><div><p className="font-semibold">Người giữ lửa</p><p className="text-xs text-[#8f88a8]">Duy trì chuỗi hẹn hò 3 tuần</p></div></div>
          </div></CardContent>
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
