"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarDays, Camera, Check, ChevronLeft, CircleCheck, Clock3, MapPin, MessageCircle, MoreHorizontal, ReceiptText, Shirt, ThumbsUp, X } from "lucide-react";
import { toast } from "sonner";
import { BillScanner } from "@/components/expenses/bill-scanner";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatDate, cn } from "@/lib/utils";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";
import type { DatePlan, Profile } from "@/types";
import { DateAlbum } from "./date-album";
import { DateChat } from "./date-chat";
import { StatusBadge } from "./status-badge";

const tabs = [{ id: "overview", label: "Tổng quan", icon: CalendarDays }, { id: "bill", label: "Chia tiền", icon: ReceiptText }, { id: "chat", label: "Trò chuyện", icon: MessageCircle }, { id: "album", label: "Album", icon: Camera }] as const;

export function DateDetail({ plan, currentUser }: { plan: DatePlan; currentUser: Profile }) {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("overview");
  const [currentStatus, setCurrentStatus] = useState(plan.status);
  const currentParticipation = plan.participants.find((person) => person.id === currentUser.id)?.participantResponse;
  const [accepted, setAccepted] = useState(plan.creatorId === currentUser.id || currentParticipation === "accepted");
  const [cancelReason, setCancelReason] = useState("");
  const [showCancelReason, setShowCancelReason] = useState(false);
  const [votes, setVotes] = useState(() => Object.fromEntries(plan.activities.map((item) => [item.id, { count: item.votes, voted: item.hasVoted ?? false }])));
  async function vote(id: string) {
    const wasVoted = votes[id].voted;
    setVotes((items) => ({ ...items, [id]: { count: items[id].count + (items[id].voted ? -1 : 1), voted: !items[id].voted } }));
    if (!isSupabaseConfigured) return;
    const supabase = createClient();
    const result = wasVoted ? await supabase.from("activity_votes").delete().eq("activity_id", id).eq("profile_id", currentUser.id) : await supabase.from("activity_votes").insert({ activity_id: id, profile_id: currentUser.id });
    if (result.error) { setVotes((items) => ({ ...items, [id]: { count: items[id].count + (wasVoted ? 1 : -1), voted: wasVoted } })); toast.error("Chưa thể ghi nhận bình chọn"); }
  }

  async function respond(response: "accepted" | "declined") {
    if (isSupabaseConfigured) {
      const request = await fetch(`/api/dates/${plan.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "respond", response }) });
      if (!request.ok) { toast.error("Chưa thể phản hồi lời mời"); return; }
    }
    setAccepted(response === "accepted");
    toast.success(response === "accepted" ? "Đã xác nhận tham gia!" : "Đã từ chối lời mời");
  }

  async function changeStatus(status: "completed" | "cancelled") {
    if (status === "cancelled" && !cancelReason.trim()) { toast.error("Vui lòng nhập lý do hủy cuộc hẹn"); return; }
    if (status === "cancelled" && cancelReason.trim().length > 300) { toast.error("Lý do hủy tối đa 300 ký tự"); return; }
    if (isSupabaseConfigured) {
      const request = await fetch(`/api/dates/${plan.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "status", status, reason: status === "cancelled" ? cancelReason.trim() : undefined }) });
      const data = await request.json().catch(() => ({}));
      if (!request.ok) { toast.error(data.message ?? "Chưa thể cập nhật cuộc hẹn"); return; }
    }
    setCurrentStatus(status);
    toast.success(status === "completed" ? "Cuộc hẹn hoàn thành! Mọi cặp bạn bè được cộng 1 điểm." : "Đã hủy cuộc hẹn");
  }

  return (
    <div className="animate-float-in">
      <Link href="/dates" className="mb-5 inline-flex items-center gap-1.5 text-sm text-[#8f88a8] hover:text-[#f2ede3]"><ChevronLeft className="size-4" /> Quay lại danh sách</Link>
      <div className="mb-6 flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
        <div><div className="mb-3 flex flex-wrap items-center gap-2"><StatusBadge status={currentStatus} /><Badge variant="neutral">{plan.participants.length} thành viên</Badge></div><h1 className="text-balance text-2xl font-extrabold tracking-[-0.04em] sm:text-3xl lg:text-4xl">{plan.title}</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-[#aaa3c3]">{plan.description}</p></div>
        <div className="flex flex-wrap gap-2">{currentParticipation === "pending" && !accepted && <><Button variant="secondary" onClick={() => respond("declined")}>Để dịp khác</Button><Button onClick={() => respond("accepted")}><Check /> Mình tham gia</Button></>}{plan.creatorId === currentUser.id && <Button variant="secondary" onClick={() => toast.info("Các thao tác quản lý cuộc hẹn")}><MoreHorizontal /> Quản lý</Button>}</div>
      </div>

      <div className="mb-6 flex gap-1 overflow-x-auto rounded-xl border border-white/[0.07] bg-white/[0.025] p-1">
        {tabs.filter((item) => (item.id !== "album" || currentStatus === "completed") && (item.id !== "bill" || accepted)).map((item) => <button key={item.id} onClick={() => setTab(item.id)} className={cn("flex h-10 shrink-0 items-center gap-2 rounded-lg px-3.5 text-sm font-medium", tab === item.id ? "bg-[#ff61bf] text-[#1c1540] shadow-lg" : "text-[#8f88a8] hover:bg-white/[0.05] hover:text-[#f2ede3]")}><item.icon className="size-4" />{item.label}</button>)}
      </div>

      {tab === "overview" && <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,.65fr)]">
        <div className="space-y-4">
          <Card className="p-5 sm:p-6"><h2 className="font-bold">Lịch trình của tụi mình</h2><div className="mt-5 space-y-0">{plan.activities.map((activity, index) => <div key={activity.id} className="relative flex gap-4 pb-6 last:pb-0"><div className="flex flex-col items-center"><span className="z-10 flex size-9 items-center justify-center rounded-xl border border-[#ff61bf]/20 bg-[#ff61bf]/10 text-sm font-bold text-[#ff8bce]">{index + 1}</span>{index < plan.activities.length - 1 && <span className="absolute top-9 h-[calc(100%-36px)] w-px bg-white/[0.09]" />}</div><div className="min-w-0 flex-1 pt-1"><div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start"><div><h3 className="font-semibold">{activity.title}</h3><div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#8f88a8]">{activity.startTime && <span className="flex items-center gap-1.5"><Clock3 className="size-3.5" />{activity.startTime}</span>}{activity.location && <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activity.location)}`} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-[#ff8bce]"><MapPin className="size-3.5" />{activity.location}</a>}</div></div><Button size="sm" variant={votes[activity.id].voted ? "primary" : "secondary"} onClick={() => vote(activity.id)}><ThumbsUp /> {votes[activity.id].count} phiếu</Button></div></div></div>)}</div></Card>
          <Card className="p-5 sm:p-6"><div className="flex items-center justify-between"><div><h2 className="font-bold">Ý kiến của cả hội</h2><p className="mt-1 text-sm text-[#8f88a8]">Mọi người đã chọn hoạt động yêu thích.</p></div><CircleCheck className="size-5 text-emerald-300" /></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-white/[0.07]"><div className="h-full w-4/5 rounded-full bg-emerald-300" /></div><p className="mt-2 text-xs text-[#8f88a8]">4/5 người đã bình chọn</p></Card>
        </div>
        <div className="space-y-4 xl:sticky xl:top-24">
          <Card className="p-5"><div className="space-y-4"><div className="flex items-start gap-3"><CalendarDays className="mt-0.5 size-5 text-[#ff8bce]" /><div><p className="text-xs text-[#8f88a8]">Thời gian</p><p className="mt-1 text-sm font-semibold">{formatDate(plan.startsAt, true)}</p><p className="mt-1 text-xs text-[#8f88a8]">đến {formatDate(plan.endsAt, true)}</p></div></div>{plan.dressCode.length > 0 && <div className="flex items-start gap-3"><Shirt className="mt-0.5 size-5 text-[#ff8bce]" /><div><p className="text-xs text-[#8f88a8]">Trang phục</p><p className="mt-1 text-sm font-semibold">{plan.dressCode.join(" · ")}</p></div></div>}</div></Card>
          <Card className="p-5"><div className="flex items-center justify-between"><h2 className="font-bold">Thành viên</h2><span className="text-xs text-[#8f88a8]">{plan.participants.length} người</span></div><div className="mt-4 space-y-3">{plan.participants.map((person, index) => <div key={person.id} className="flex items-center gap-3"><Avatar name={person.fullName} className="size-9" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{person.fullName}</p><p className="text-xs text-[#8f88a8]">{person.username}{index === 0 ? " · Người tạo" : ""}</p></div><Check className="size-4 text-emerald-300" /></div>)}</div></Card>
          {plan.creatorId === currentUser.id && (currentStatus === "upcoming" || currentStatus === "awaiting_review") && <Card className="p-5"><h2 className="font-bold">Kết thúc cuộc hẹn</h2><p className="mt-1 text-xs leading-5 text-[#8f88a8]">Chỉ người tạo mới có thể xác nhận kết quả.</p><div className="mt-4"><Button className="w-full" onClick={() => changeStatus("completed")}><Check /> Hoàn thành</Button></div></Card>}
          {plan.creatorId === currentUser.id && currentStatus !== "completed" && currentStatus !== "cancelled" && <Card className="p-5"><Button variant="danger" className="w-full" onClick={() => setShowCancelReason((value) => !value)}><X /> Hủy cuộc hẹn</Button>{showCancelReason && <div className="mt-3 space-y-2"><Input value={cancelReason} maxLength={300} onChange={(event) => setCancelReason(event.target.value)} placeholder="Lý do hủy cuộc hẹn (bắt buộc)" /><div className="flex items-center justify-between gap-3"><span className="text-xs text-[#8f88a8]">{cancelReason.length}/300 ký tự</span><Button variant="danger" size="sm" onClick={() => changeStatus("cancelled")}>Xác nhận hủy</Button></div></div>}</Card>}
        </div>
      </div>}
      {tab === "bill" && <BillScanner participants={plan.participants.filter((person) => !person.participantResponse || person.participantResponse === "accepted")} dateId={plan.id} currentUserId={currentUser.id} />}
      {tab === "chat" && <DateChat dateId={plan.id} participants={plan.participants} currentUser={currentUser} />}
      {tab === "album" && currentStatus === "completed" && <DateAlbum dateId={plan.id} currentUserId={currentUser.id} />}
    </div>
  );
}
