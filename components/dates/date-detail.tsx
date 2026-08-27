"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { CalendarDays, Camera, Check, ChevronDown, ChevronLeft, Clock3, Edit3, MapPin, MoreHorizontal, ReceiptText, Shirt, Trash2, UsersRound, X } from "lucide-react";
import { toast } from "sonner";
import { BillScanner } from "@/components/expenses/bill-scanner";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { dressCodeColors } from "@/lib/demo-data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { cn, formatDate } from "@/lib/utils";
import type { DatePlan, Profile } from "@/types";
import { DateAlbum } from "./date-album";
import { StatusBadge } from "./status-badge";

const tabs = [{ id: "overview", label: "Tổng quan", icon: CalendarDays }, { id: "expenses", label: "Chia hóa đơn", icon: ReceiptText }, { id: "album", label: "Kỷ niệm", icon: Camera }] as const;
const responseLabels = { pending: "Chờ phản hồi", accepted: "Đã tham gia", declined: "Đã từ chối" } as const;

export function DateDetail({ plan, currentUser }: { plan: DatePlan; currentUser: Profile }) {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("overview");
  const [currentStatus, setCurrentStatus] = useState(plan.status);
  const currentParticipation = plan.participants.find((person) => person.id === currentUser.id)?.participantResponse;
  const [accepted, setAccepted] = useState(plan.creatorId === currentUser.id || currentParticipation === "accepted");
  const [cancelReason, setCancelReason] = useState("");
  const [cancelOpen, setCancelOpen] = useState(false);
  const canEdit = currentStatus === "pending" || currentStatus === "upcoming";
  const canComplete = currentStatus === "upcoming" || currentStatus === "awaiting_review";
  const canCancel = currentStatus !== "completed" && currentStatus !== "cancelled";
  const activities = useMemo(() => [...plan.activities].sort((a, b) => (a.startTime ?? "99:99").localeCompare(b.startTime ?? "99:99")), [plan.activities]);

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
    if (isSupabaseConfigured) {
      const request = await fetch(`/api/dates/${plan.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "status", status, reason: status === "cancelled" ? cancelReason.trim() : undefined }) });
      const data = await request.json().catch(() => ({}));
      if (!request.ok) { toast.error(data.message ?? "Chưa thể cập nhật cuộc hẹn"); return; }
    }
    setCurrentStatus(status); setCancelOpen(false);
    toast.success(status === "completed" ? "Cuộc hẹn đã hoàn thành!" : "Đã hủy cuộc hẹn");
  }

  return <div className="mx-auto max-w-4xl animate-float-in">
    <Link href="/dates" className="mb-5 inline-flex items-center gap-1.5 rounded-lg text-sm text-[#8f88a8] transition-colors duration-200 ease-out hover:text-[#f2ede3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff61bf]/70 motion-reduce:transition-none"><ChevronLeft className="size-4" /> Quay lại danh sách</Link>
    <div className="mb-6 flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
      <div><div className="mb-3 flex flex-wrap items-center gap-2"><StatusBadge status={currentStatus} /><Badge variant="neutral">{plan.participants.length} thành viên</Badge></div><h1 className="text-balance text-2xl font-extrabold tracking-[-0.04em] sm:text-4xl">{plan.title}</h1>{plan.description && <p className="mt-3 max-w-2xl text-sm leading-6 text-[#aaa3c3]">{plan.description}</p>}</div>
      <div className="flex shrink-0 flex-wrap gap-2">{currentParticipation === "pending" && !accepted && <><Button variant="secondary" onClick={() => respond("declined")}>Để dịp khác</Button><Button onClick={() => respond("accepted")}><Check /> Mình tham gia</Button></>}{plan.creatorId === currentUser.id && <DropdownMenu.Root><DropdownMenu.Trigger asChild><Button variant="secondary"><MoreHorizontal /> Quản lý <ChevronDown /></Button></DropdownMenu.Trigger><DropdownMenu.Portal><DropdownMenu.Content align="end" sideOffset={8} onCloseAutoFocus={(e) => e.preventDefault()} className="glass z-50 w-72 rounded-xl p-1.5 shadow-2xl"><DropdownMenu.Item asChild disabled={!canEdit}><Link href={`/dates/${plan.id}/edit`} aria-disabled={!canEdit} className={cn("flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm outline-none transition-colors duration-200 ease-out focus:bg-white/[0.07] motion-reduce:transition-none", !canEdit && "pointer-events-none opacity-40")}><Edit3 className="size-4" /> Chỉnh sửa cuộc hẹn</Link></DropdownMenu.Item><DropdownMenu.Item disabled={!canComplete} onSelect={() => void changeStatus("completed")} className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2.5 text-sm outline-none transition-colors duration-200 ease-out focus:bg-white/[0.07] data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 motion-reduce:transition-none"><Check className="size-4" /> Đánh dấu hoàn thành</DropdownMenu.Item><DropdownMenu.Separator className="my-1 border-t border-white/[0.08]" /><DropdownMenu.Item disabled={!canCancel} onSelect={() => setCancelOpen(true)} className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-red-300 outline-none transition-colors duration-200 ease-out focus:bg-red-400/10 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 motion-reduce:transition-none"><Trash2 className="size-4" /> Hủy cuộc hẹn</DropdownMenu.Item></DropdownMenu.Content></DropdownMenu.Portal></DropdownMenu.Root>}</div>
    </div>
    <div className="mb-6 grid grid-cols-3 gap-1 rounded-xl border border-white/[0.07] bg-white/[0.025] p-1" role="tablist" aria-label="Nội dung cuộc hẹn">{tabs.map((item) => <button key={item.id} role="tab" aria-selected={tab === item.id} onClick={() => setTab(item.id)} className={cn("relative flex h-10 min-w-0 items-center justify-center gap-2 rounded-lg px-2 text-sm font-medium transition-[color,background-color,box-shadow] duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff61bf]/70 motion-reduce:transition-none sm:px-3.5", tab === item.id ? "bg-[#ff61bf] text-[#1c1540] shadow-lg" : "text-[#8f88a8] hover:bg-white/[0.05] hover:text-[#f2ede3]")}><item.icon className="size-4 shrink-0" /><span className="truncate">{item.label}</span></button>)}</div>
    {tab === "overview" && <div className="space-y-6">
      <Card className="p-5 sm:p-6"><h2 className="font-bold">Lịch trình của tụi mình</h2><div className="mt-5 space-y-0">{activities.length ? activities.map((activity, index) => <div key={activity.id} className="relative flex gap-4 pb-6 last:pb-0"><div className="flex flex-col items-center"><span className="z-10 flex size-9 items-center justify-center rounded-xl border border-[#ff61bf]/20 bg-[#ff61bf]/10 text-sm font-bold text-[#ff8bce]">{index + 1}</span>{index < activities.length - 1 && <span className="absolute top-9 h-[calc(100%-36px)] w-px bg-white/[0.09]" />}</div><div className="min-w-0 flex-1 pt-1"><h3 className="font-semibold">{activity.title}</h3><div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#8f88a8]">{activity.startTime && <span className="flex items-center gap-1.5"><Clock3 className="size-3.5" />{activity.startTime}</span>}{activity.location && <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activity.location)}`} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded transition-colors duration-200 ease-out hover:text-[#ff8bce] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff61bf]/70 motion-reduce:transition-none"><MapPin className="size-3.5" />{activity.location}</a>}</div></div></div>) : <p className="text-sm text-[#8f88a8]">Chưa có hoạt động nào trong lịch trình.</p>}</div></Card>
      <Card className="p-5 sm:p-6"><h2 className="font-bold">Ngày hẹn và trang phục</h2><div className="mt-5 grid gap-5 sm:grid-cols-2"><div className="flex items-start gap-3"><CalendarDays className="mt-0.5 size-5 text-[#ff8bce]" /><div><p className="text-xs text-[#8f88a8]">Ngày diễn ra</p><p className="mt-1 text-sm font-semibold">{formatDate(plan.startsAt)}</p></div></div><div className="flex items-start gap-3"><Shirt className="mt-0.5 size-5 text-[#ff8bce]" /><div><p className="text-xs text-[#8f88a8]">Trang phục</p>{plan.dressCode.length ? <div className="mt-2 flex flex-wrap gap-2">{plan.dressCode.map((name) => <span key={name} className="inline-flex items-center gap-2 rounded-full border border-white/[0.09] px-2.5 py-1 text-xs"><span className="size-3 rounded-full border border-white/20" style={{ backgroundColor: dressCodeColors.find((color) => color.name === name)?.value }} />{name}</span>)}</div> : <p className="mt-1 text-sm text-[#8f88a8]">Không yêu cầu</p>}</div></div></div></Card>
      <Card className="p-5 sm:p-6"><div className="flex items-center justify-between"><h2 className="flex items-center gap-2 font-bold"><UsersRound className="size-5 text-[#ff8bce]" /> Thành viên</h2><span className="text-xs text-[#8f88a8]">{plan.participants.length} người</span></div><div className="mt-4 grid gap-3 sm:grid-cols-2">{plan.participants.map((person) => <div key={person.id} className="flex h-full items-center gap-3 rounded-xl border border-white/[0.07] p-3"><Avatar name={person.fullName} src={person.avatarUrl} className="size-10" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{person.fullName}</p><p className="truncate text-xs text-[#8f88a8]">{person.username}{person.id === plan.creatorId ? " · Người tạo" : ""}</p></div><Badge variant={person.participantResponse === "accepted" ? "success" : "neutral"}>{responseLabels[person.participantResponse ?? "accepted"]}</Badge></div>)}</div></Card>
    </div>}
    {tab === "expenses" && (accepted ? <section><div className="mb-3"><h2 className="font-bold">Chia hóa đơn cuộc hẹn</h2><p className="mt-1 text-sm text-[#8f88a8]">Quét hóa đơn, chia tiền và đối soát chi tiêu cùng nhau.</p></div><BillScanner participants={plan.participants.filter((person) => !person.participantResponse || person.participantResponse === "accepted")} dateId={plan.id} currentUserId={currentUser.id} /></section> : <Card className="border-dashed p-6 text-center text-sm text-[#8f88a8]">Xác nhận tham gia để sử dụng tính năng chia hóa đơn.</Card>)}
    {tab === "album" && <DateAlbum dateId={plan.id} currentUserId={currentUser.id} canUpload={currentStatus === "completed"} />}
    <Dialog.Root open={cancelOpen} onOpenChange={setCancelOpen}><Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-50 bg-[#0d0920]/75 backdrop-blur-sm" /><Dialog.Content className="glass fixed left-1/2 top-1/2 z-50 w-[min(460px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 rounded-2xl p-5 shadow-2xl sm:p-6"><div className="flex items-start justify-between gap-4"><div><Dialog.Title className="text-lg font-bold">Hủy cuộc hẹn</Dialog.Title><Dialog.Description className="mt-1 text-sm text-[#8f88a8]">Cho mọi người biết lý do để cùng sắp xếp lại nhé.</Dialog.Description></div><Dialog.Close asChild><Button variant="ghost" size="icon" aria-label="Đóng"><X /></Button></Dialog.Close></div><label className="mt-5 block space-y-2 text-sm"><span className="font-medium">Lý do hủy <span className="text-[#ff8bce]">*</span></span><textarea value={cancelReason} onChange={(event) => setCancelReason(event.target.value)} maxLength={300} rows={4} placeholder="Nhập lý do hủy cuộc hẹn..." className="w-full resize-none rounded-xl border border-white/[0.09] bg-white/[0.04] p-3 text-sm outline-none placeholder:text-[#6f6888] focus:border-[#ff61bf]/50 focus:ring-2 focus:ring-[#ff61bf]/15" /><span className="block text-right text-xs text-[#8f88a8]">{cancelReason.length}/300 ký tự</span></label><div className="mt-5 flex justify-end gap-2"><Dialog.Close asChild><Button variant="secondary">Quay lại</Button></Dialog.Close><Button variant="danger" disabled={!cancelReason.trim()} onClick={() => void changeStatus("cancelled")}><Trash2 /> Xác nhận hủy</Button></div></Dialog.Content></Dialog.Portal></Dialog.Root>
  </div>;
}
