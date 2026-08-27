"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarDays, CheckCircle2, ChevronRight, Flame, HeartHandshake, MessageCircle } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import type { Debt, FriendDetail, SharedDate } from "@/types";
import { StatusBadge } from "@/components/dates/status-badge";
import { DebtsManager } from "@/components/expenses/debts-manager";

const filters = [{ value: "all", label: "Tất cả" }, { value: "upcoming", label: "Sắp tới" }, { value: "awaiting_review", label: "Chờ đánh giá" }, { value: "completed", label: "Hoàn thành" }, { value: "cancelled", label: "Đã hủy" }];

export function FriendDetailView({ initialDetail, initialDebts, currentUserId }: { initialDetail: FriendDetail; initialDebts: Debt[]; currentUserId: string }) {
  const [filter, setFilter] = useState("all");
  const [dates, setDates] = useState(initialDetail.sharedDates);
  const [cursor, setCursor] = useState(initialDetail.nextCursor);
  const [loading, setLoading] = useState(false);
  async function load(nextFilter: string, append = false) {
    setLoading(true);
    const query = new URLSearchParams({ filter: nextFilter });
    if (append && cursor) query.set("cursor", cursor);
    const response = await fetch(`/api/friends/${initialDetail.friend.id}?${query}`);
    const data = await response.json(); setLoading(false);
    if (!response.ok) return;
    setDates((current) => append ? [...current, ...data.sharedDates] : data.sharedDates); setCursor(data.nextCursor);
  }
  function changeFilter(value: string) { setFilter(value); void load(value); }
  return <div className="space-y-6">
    <Card className="p-5 sm:p-6"><div className="flex flex-col gap-5 sm:flex-row sm:items-center"><Avatar name={initialDetail.friend.fullName} src={initialDetail.friend.avatarUrl} className="size-20 text-lg" /><div className="min-w-0 flex-1"><h1 className="text-2xl font-extrabold">{initialDetail.friend.fullName}</h1><p className="mt-1 text-sm text-[#aaa3c3]">{initialDetail.friend.username}</p><p className="mt-2 text-xs text-[#8f88a8]">Bạn bè từ {formatDate(initialDetail.friendsSince)} · {initialDetail.friendshipDays} ngày</p></div><Button asChild><Link href={`/chat/${initialDetail.friend.id}`}><MessageCircle /> Nhắn tin</Link></Button></div></Card>
    <div className="grid auto-rows-fr gap-3 sm:grid-cols-2 xl:grid-cols-4">{[
      { icon: HeartHandshake, label: "Điểm gắn kết", value: initialDetail.friendshipScore }, { icon: Flame, label: "Chuỗi hiện tại", value: `${initialDetail.currentStreak} tuần` },
      { icon: CalendarDays, label: "Cuộc hẹn chung", value: initialDetail.totalSharedDates }, { icon: CheckCircle2, label: "Đã hoàn thành", value: initialDetail.completedSharedDates },
    ].map((item) => <Card key={item.label} className="flex h-full items-center gap-3 p-4"><span className="flex size-10 items-center justify-center rounded-xl bg-[#ff61bf]/10 text-[#ff8bce]"><item.icon /></span><div><p className="text-xs text-[#8f88a8]">{item.label}</p><p className="mt-1 font-bold">{item.value}</p></div></Card>)}</div>
    <Card className="p-4 sm:p-6"><div className="flex flex-wrap gap-2">{filters.map((item) => <Button key={item.value} size="sm" variant={filter === item.value ? "primary" : "secondary"} onClick={() => changeFilter(item.value)}>{item.label}</Button>)}</div>
      <div className="mt-5 space-y-3">{dates.map((date: SharedDate) => <Link key={date.id} href={`/dates/${date.id}`} className="flex items-center gap-3 rounded-xl border border-white/[0.08] p-4 transition-[background-color,border-color] duration-200 ease-out hover:border-[#ff61bf]/30 hover:bg-white/[0.03] motion-reduce:transition-none"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className="truncate font-semibold">{date.title}</p><StatusBadge status={date.status} /></div><p className="mt-1 text-xs text-[#8f88a8]">{formatDate(date.startsAt)}</p><div className="mt-3 flex items-center"><div className="flex pl-2">{date.participants.slice(0, 4).map((person) => <Avatar key={person.id} name={person.fullName} src={person.avatarUrl} className="-ml-2 size-8 border-2 border-[#2a2055]" />)}{date.participantCount > 4 && <span className="-ml-2 flex size-8 items-center justify-center rounded-full border-2 border-[#2a2055] bg-[#3b306d] text-[10px] font-bold">+{date.participantCount - 4}</span>}</div><span className="ml-3 text-xs text-[#8f88a8]">{date.participantCount} thành viên</span></div></div><ChevronRight className="size-5 text-[#77708f]" /></Link>)}{!dates.length && <div className="py-10 text-center text-sm text-[#8f88a8]">Chưa có cuộc hẹn phù hợp.</div>}</div>
      {cursor && <Button variant="secondary" className="mt-4 w-full" disabled={loading} onClick={() => void load(filter, true)}>{loading ? "Đang tải..." : "Xem thêm"}</Button>}
    </Card>
    <section><h2 className="mb-3 text-lg font-bold">Sổ nợ giữa hai bạn</h2><DebtsManager initialDebts={initialDebts} currentUserId={currentUserId} /></section>
  </div>;
}
