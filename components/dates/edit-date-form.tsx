"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, CalendarDays, Check, Link2, MapPin, Plus, Shirt, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { dressCodeColors } from "@/lib/demo-data";
import { cn } from "@/lib/utils";
import type { DateActivity, DatePlan, Profile } from "@/types";

const toDateInput = (value: string) => {
  const parts = new Intl.DateTimeFormat("en", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(value));
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
};

export function EditDateForm({ plan, friends }: { plan: DatePlan; friends: Profile[] }) {
  const router = useRouter();
  const [title, setTitle] = useState(plan.title);
  const [description, setDescription] = useState(plan.description ?? "");
  const [startsAt, setStartsAt] = useState(toDateInput(plan.startsAt));
  const [dressCode, setDressCode] = useState(plan.dressCode);
  const [activities, setActivities] = useState(plan.activities);
  const [participantIds, setParticipantIds] = useState(plan.participants.filter((person) => person.id !== plan.creatorId).map((person) => person.id));
  const [activity, setActivity] = useState({ title: "", location: "", referenceUrl: "", startTime: "" });
  const [saving, setSaving] = useState(false);
  const availablePeople = [...plan.participants.filter((person) => person.id !== plan.creatorId), ...friends.filter((friend) => !plan.participants.some((person) => person.id === friend.id))];

  function toggleParticipant(person: Profile) {
    const locked = person.participantResponse === "accepted";
    if (locked) { toast.info("Không thể xóa thành viên đã xác nhận tham gia"); return; }
    setParticipantIds((ids) => ids.includes(person.id) ? ids.filter((id) => id !== person.id) : [...ids, person.id]);
  }
  function toggleColor(name: string) {
    setDressCode((colors) => colors.includes(name) ? colors.filter((color) => color !== name) : colors.length < 3 ? [...colors, name] : colors);
    if (!dressCode.includes(name) && dressCode.length >= 3) toast.error("Bạn chỉ có thể chọn tối đa 3 màu");
  }
  function updateActivity(id: string, value: Partial<DateActivity>) { setActivities((items) => items.map((item) => item.id === id ? { ...item, ...value } : item)); }
  function moveActivity(index: number, direction: -1 | 1) { const target = index + direction; if (target < 0 || target >= activities.length) return; const next = [...activities]; [next[index], next[target]] = [next[target], next[index]]; setActivities(next); }
  function addActivity() { if (!activity.title.trim()) { toast.error("Tên hoạt động là bắt buộc"); return; } setActivities((items) => [...items, { id: crypto.randomUUID(), title: activity.title.trim(), location: activity.location.trim(), referenceUrl: activity.referenceUrl.trim(), startTime: activity.startTime, votes: 0 }]); setActivity({ title: "", location: "", referenceUrl: "", startTime: "" }); }

  async function submit() {
    if (!title.trim()) { toast.error("Tiêu đề cuộc hẹn là bắt buộc"); return; }
    if (!startsAt) { toast.error("Ngày diễn ra cuộc hẹn là bắt buộc"); return; }
    const hasPendingActivity = Boolean(activity.title.trim() || activity.location.trim() || activity.referenceUrl.trim() || activity.startTime);
    if (hasPendingActivity && !activity.title.trim()) { toast.error("Vui lòng nhập tên cho hoạt động mới"); return; }
    if (activity.referenceUrl.trim()) { try { new URL(activity.referenceUrl.trim()); } catch { toast.error("Link tham khảo của hoạt động mới chưa hợp lệ"); return; } }
    const activitiesToSave = activity.title.trim() ? [...activities, { id: crypto.randomUUID(), title: activity.title.trim(), location: activity.location.trim(), referenceUrl: activity.referenceUrl.trim(), startTime: activity.startTime, votes: 0 }] : activities;
    setSaving(true);
    const response = await fetch(`/api/dates/${plan.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "update", title: title.trim(), description: description.trim(), startsAt, dressCode, participantIds, activities: activitiesToSave }) });
    const data = await response.json().catch(() => ({})); setSaving(false);
    if (!response.ok) { toast.error(data.message ?? "Chưa thể cập nhật cuộc hẹn"); return; }
    toast.success("Đã cập nhật cuộc hẹn"); router.push(`/dates/${plan.id}`); router.refresh();
  }

  return <div className="space-y-6">
    <Card className="p-5 sm:p-6"><h2 className="font-bold">Thông tin chung</h2><div className="mt-5 space-y-4"><label className="block space-y-2 text-sm"><span>Tiêu đề <span className="text-[#ff8bce]">*</span></span><Input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={100} /></label><label className="block space-y-2 text-sm"><span>Mô tả</span><Textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={500} /></label><label className="block space-y-2 text-sm"><span className="flex items-center gap-2"><CalendarDays className="size-4 text-[#ff8bce]" /> Ngày diễn ra cuộc hẹn <span className="text-[#ff8bce]">*</span></span><Input type="date" value={startsAt} onChange={(event) => setStartsAt(event.target.value)} aria-label="Chọn ngày hẹn" /></label></div></Card>
    <Card className="p-5 sm:p-6"><h2 className="font-bold">Thành viên</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{availablePeople.map((person) => { const selected = participantIds.includes(person.id); const locked = person.participantResponse === "accepted"; return <button type="button" key={person.id} onClick={() => toggleParticipant(person)} className={cn("flex items-center gap-3 rounded-xl border p-3 text-left transition-[background-color,border-color] duration-200 ease-out motion-reduce:transition-none", selected ? "border-[#ff61bf]/40 bg-[#ff61bf]/[0.08]" : "border-white/[0.08] bg-white/[0.025] hover:bg-white/[0.05]")}><Avatar name={person.fullName} src={person.avatarUrl} /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{person.fullName}</span><span className="block truncate text-xs text-[#8f88a8]">{locked ? "Đã xác nhận · không thể xóa" : person.username}</span></span>{selected && <Check className="size-4 text-[#ff8bce]" />}</button>; })}</div></Card>
    <Card className="p-5 sm:p-6"><h2 className="font-bold">Hoạt động</h2><div className="mt-4 space-y-3">{activities.map((item, index) => <div key={item.id} className="rounded-xl border border-white/[0.08] p-3"><div className="grid gap-3 sm:grid-cols-2"><Input value={item.title} onChange={(event) => updateActivity(item.id, { title: event.target.value })} placeholder="Tên hoạt động" /><Input type="time" value={item.startTime ?? ""} onChange={(event) => updateActivity(item.id, { startTime: event.target.value })} /><div className="relative"><MapPin className="absolute left-3 top-3 size-4 text-[#8f88a8]" /><Input className="pl-9" value={item.location ?? ""} onChange={(event) => updateActivity(item.id, { location: event.target.value })} placeholder="Địa điểm" /></div><div className="relative"><Link2 className="absolute left-3 top-3 size-4 text-[#8f88a8]" /><Input className="pl-9" value={item.referenceUrl ?? ""} onChange={(event) => updateActivity(item.id, { referenceUrl: event.target.value })} placeholder="Link tham khảo" /></div></div><div className="mt-2 flex justify-end gap-1"><Button size="icon" variant="ghost" disabled={index === 0} onClick={() => moveActivity(index, -1)} aria-label="Đưa hoạt động lên"><ArrowUp /></Button><Button size="icon" variant="ghost" disabled={index === activities.length - 1} onClick={() => moveActivity(index, 1)} aria-label="Đưa hoạt động xuống"><ArrowDown /></Button><Button size="icon" variant="ghost" className="text-red-300" onClick={() => setActivities((items) => items.filter((activityItem) => activityItem.id !== item.id))} aria-label="Xóa hoạt động"><Trash2 /></Button></div></div>)}</div><div className="mt-4 rounded-xl border border-dashed border-white/[0.1] p-3"><div className="grid gap-3 sm:grid-cols-2"><Input value={activity.title} onChange={(event) => setActivity({ ...activity, title: event.target.value })} placeholder="Tên hoạt động mới" /><Input type="time" value={activity.startTime} onChange={(event) => setActivity({ ...activity, startTime: event.target.value })} /><Input value={activity.location} onChange={(event) => setActivity({ ...activity, location: event.target.value })} placeholder="Địa điểm" /><Input value={activity.referenceUrl} onChange={(event) => setActivity({ ...activity, referenceUrl: event.target.value })} placeholder="Link tham khảo" /></div><Button variant="secondary" className="mt-3" onClick={addActivity}><Plus /> Thêm hoạt động</Button></div></Card>
    <Card className="p-5 sm:p-6"><h2 className="flex items-center gap-2 font-bold"><Shirt className="size-5 text-[#ff8bce]" /> Trang phục</h2><div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">{dressCodeColors.map((color) => <button type="button" key={color.name} onClick={() => toggleColor(color.name)} className={cn("flex items-center gap-2 rounded-xl border p-3 text-sm transition-[background-color,border-color] duration-200 ease-out motion-reduce:transition-none", dressCode.includes(color.name) ? "border-[#ff61bf]/50 bg-[#ff61bf]/[0.08]" : "border-white/[0.08]")}><span className="size-5 rounded-full border border-white/20" style={{ backgroundColor: color.value }} />{color.name}</button>)}</div></Card>
    <div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => router.back()}>Hủy thay đổi</Button><Button onClick={() => void submit()} disabled={saving}><Check /> {saving ? "Đang lưu..." : "Lưu thay đổi"}</Button></div>
  </div>;
}
