"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, CalendarDays, Check, ClipboardCheck, Link2, LoaderCircle, MapPin, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { dressCodeColors } from "@/lib/demo-data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { cn } from "@/lib/utils";
import { useDateStore } from "@/store/use-date-store";
import type { Profile } from "@/types";

const steps = ["Thông tin", "Hội bạn", "Hoạt động", "Trang phục", "Tóm tắt"];

export function CreateDateForm({ friends }: { friends: Profile[] }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [activity, setActivity] = useState({ title: "", location: "", referenceUrl: "", startTime: "" });
  const { draft, updateDraft, toggleParticipant, toggleDressCode, addActivity, removeActivity, resetDraft } = useDateStore();
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
    if (draft.startsAt.includes("T")) updateDraft({ startsAt: draft.startsAt.slice(0, 10) });
  }, [draft.startsAt, updateDraft]);

  if (!hydrated) return <Card className="h-96 animate-pulse bg-white/[0.04]" />;

  function next() {
    if (step === 0 && (!draft.title.trim() || !draft.startsAt)) {
      toast.error("Bạn hãy điền đủ tiêu đề và ngày diễn ra nhé");
      return;
    }
    if (step === 1 && draft.participantIds.length === 0) {
      toast.error("Chọn ít nhất một người bạn để cùng đi nhé");
      return;
    }
    if (step === 2 && !commitPendingActivity()) return;
    setStep((value) => Math.min(value + 1, steps.length - 1));
  }

  function commitPendingActivity() {
    const hasPendingActivity = Boolean(activity.title.trim() || activity.location.trim() || activity.referenceUrl.trim() || activity.startTime);
    if (!hasPendingActivity) return true;
    if (!activity.title.trim()) {
      toast.error("Tên hoạt động là bắt buộc");
      return false;
    }
    if (activity.referenceUrl) {
      try { new URL(activity.referenceUrl); } catch { toast.error("Link tham khảo chưa hợp lệ"); return false; }
    }
    addActivity({ id: crypto.randomUUID(), title: activity.title.trim(), location: activity.location.trim(), referenceUrl: activity.referenceUrl.trim(), startTime: activity.startTime, votes: 0 });
    setActivity({ title: "", location: "", referenceUrl: "", startTime: "" });
    return true;
  }

  function handleAddActivity() { commitPendingActivity(); }

  function moveActivity(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= draft.activities.length) return;
    const items = [...draft.activities];
    [items[index], items[target]] = [items[target], items[index]];
    updateDraft({ activities: items });
  }

  async function submit() {
    setSubmitting(true);
    if (isSupabaseConfigured) {
      const response = await fetch("/api/dates", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(draft) });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        toast.error("Chưa thể tạo cuộc hẹn", { description: data.message ?? "Vui lòng thử lại sau." });
        setSubmitting(false);
        return;
      }
    } else {
      await new Promise((resolve) => setTimeout(resolve, 650));
    }
    resetDraft();
    toast.success("Chiếc kèo đã được tạo!", { description: "Tụi mình sẽ thông báo ngay khi mọi người phản hồi." });
    router.push("/dates");
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 grid grid-cols-5 gap-2">
        {steps.map((label, index) => (
          <button key={label} onClick={() => index < step && setStep(index)} className={cn("relative flex flex-col items-center gap-2 text-center text-[11px] sm:text-xs", index <= step ? "text-[#ff8bce]" : "text-[#6f6888]")}>
            <span className={cn("z-10 flex size-8 items-center justify-center rounded-full border text-xs font-bold", index < step ? "border-[#ff61bf] bg-[#ff61bf] text-[#1c1540]" : index === step ? "border-[#ff61bf] bg-[#ff61bf]/10" : "border-white/10 bg-[#241b4b]")}>{index < step ? <Check className="size-4" /> : index + 1}</span>
            <span>{label}</span>
            {index < steps.length - 1 && <span className={cn("absolute left-[calc(50%+20px)] top-4 h-px w-[calc(100%-40px)]", index < step ? "bg-[#ff61bf]" : "bg-white/10")} />}
          </button>
        ))}
      </div>

      <Card className="min-h-[480px] p-5 sm:p-7">
        {step === 0 && (
          <section className="animate-float-in">
            <div className="mb-6"><h2 className="text-xl font-bold">Mình hẹn nhau chuyện gì?</h2><p className="mt-1.5 text-sm text-[#8f88a8]">Đặt một cái tên thật dễ nhận ra cho chiếc kèo này.</p></div>
            <div className="space-y-4">
              <label className="block space-y-2 text-sm"><span className="font-medium">Tiêu đề cuộc hẹn <span className="text-[#ff8bce]">*</span></span><Input value={draft.title} onChange={(event) => updateDraft({ title: event.target.value })} placeholder="Ví dụ: Sinh nhật Linh tuổi 24" maxLength={100} /></label>
              <label className="block space-y-2 text-sm"><span className="font-medium">Lời nhắn cho cả hội</span><Textarea value={draft.description} onChange={(event) => updateDraft({ description: event.target.value })} placeholder="Ghi chú một chút về kế hoạch của tụi mình..." maxLength={500} /></label>
              <label className="block space-y-2 text-sm"><span className="flex items-center gap-2 font-medium"><CalendarDays className="size-4 text-[#ff8bce]" /> Ngày diễn ra cuộc hẹn <span className="text-[#ff8bce]">*</span></span><Input type="date" value={draft.startsAt} onChange={(event) => updateDraft({ startsAt: event.target.value })} aria-label="Chọn ngày hẹn" /></label>
            </div>
          </section>
        )}

        {step === 1 && (
          <section className="animate-float-in">
            <div className="mb-6"><h2 className="text-xl font-bold">Rủ ai đi cùng đây?</h2><p className="mt-1.5 text-sm text-[#8f88a8]">Chỉ những người đã kết bạn với bạn mới có thể được mời.</p></div>
            <div className="grid auto-rows-fr gap-3 sm:grid-cols-2">
              {friends.map((person) => {
                const selected = draft.participantIds.includes(person.id);
                return <button type="button" key={person.id} onClick={() => toggleParticipant(person.id)} className={cn("flex h-full items-center gap-3 rounded-xl border p-3 text-left", selected ? "border-[#ff61bf]/40 bg-[#ff61bf]/[0.08]" : "border-white/[0.08] bg-white/[0.025] hover:bg-white/[0.05]")}><Avatar name={person.fullName} /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{person.fullName}</span><span className="block text-xs text-[#8f88a8]">{person.username}</span></span><span className={cn("flex size-5 items-center justify-center rounded-md border", selected ? "border-[#ff61bf] bg-[#ff61bf] text-[#1c1540]" : "border-white/15")}>{selected && <Check className="size-3.5" />}</span></button>;
              })}
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="animate-float-in">
            <div className="mb-6"><h2 className="text-xl font-bold">Tụi mình sẽ làm gì?</h2><p className="mt-1.5 text-sm text-[#8f88a8]">Thêm bao nhiêu hoạt động cũng được và sắp xếp theo thứ tự bạn muốn.</p></div>
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
              <div className="grid gap-3 sm:grid-cols-2"><label className="space-y-2 text-sm"><span className="font-medium">Tên hoạt động <span className="text-[#ff8bce]">*</span></span><Input value={activity.title} onChange={(event) => setActivity({ ...activity, title: event.target.value })} placeholder="Ăn tối, xem phim..." /></label><label className="space-y-2 text-sm"><span className="font-medium">Giờ bắt đầu</span><Input type="time" value={activity.startTime} onChange={(event) => setActivity({ ...activity, startTime: event.target.value })} /></label><label className="space-y-2 text-sm"><span className="flex items-center gap-2 font-medium"><MapPin className="size-4" /> Địa điểm</span><Input value={activity.location} onChange={(event) => setActivity({ ...activity, location: event.target.value })} placeholder="Tên quán hoặc địa chỉ" /></label><label className="space-y-2 text-sm"><span className="flex items-center gap-2 font-medium"><Link2 className="size-4" /> Link tham khảo</span><Input type="url" value={activity.referenceUrl} onChange={(event) => setActivity({ ...activity, referenceUrl: event.target.value })} placeholder="https://..." /></label></div>
              <Button type="button" variant="secondary" className="mt-3" onClick={handleAddActivity}><Plus /> Thêm hoạt động</Button>
            </div>
            <div className="mt-4 space-y-2">
              {draft.activities.length === 0 && <div className="py-8 text-center text-sm text-[#77708f]">Chưa có hoạt động nào. Bạn có thể bỏ qua bước này.</div>}
              {draft.activities.map((item, index) => <div key={item.id} className="flex items-center gap-3 rounded-xl border border-white/[0.07] p-3"><span className="flex size-8 items-center justify-center rounded-lg bg-[#ff61bf]/10 text-xs font-bold text-[#ff8bce]">{index + 1}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{item.title}</p><p className="truncate text-xs text-[#8f88a8]">{[item.startTime, item.location].filter(Boolean).join(" · ") || "Chưa có thời gian, địa điểm"}</p></div><Button type="button" size="icon" variant="ghost" onClick={() => moveActivity(index, -1)} disabled={index === 0}><ArrowUp /></Button><Button type="button" size="icon" variant="ghost" onClick={() => moveActivity(index, 1)} disabled={index === draft.activities.length - 1}><ArrowDown /></Button><Button type="button" size="icon" variant="ghost" className="text-red-300" onClick={() => removeActivity(item.id)}><Trash2 /></Button></div>)}
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="animate-float-in">
            <div className="mb-6"><h2 className="text-xl font-bold">Chọn màu cho cả hội</h2><p className="mt-1.5 text-sm text-[#8f88a8]">Không bắt buộc, tối đa 3 màu trong bảng màu quy định.</p></div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {dressCodeColors.map((color) => {
                const selected = draft.dressCode.includes(color.name);
                return <button type="button" key={color.name} onClick={() => { if (!toggleDressCode(color.name)) toast.error("Bạn chỉ có thể chọn tối đa 3 màu"); }} className={cn("flex items-center gap-3 rounded-xl border p-3 text-sm font-medium", selected ? "border-[#ff61bf]/50 bg-[#ff61bf]/[0.08]" : "border-white/[0.08] bg-white/[0.025] hover:bg-white/[0.05]")}><span className="size-6 rounded-full border border-white/20 shadow-inner" style={{ backgroundColor: color.value }} /><span className="flex-1 text-left">{color.name}</span>{selected && <Check className="size-4 text-[#ff8bce]" />}</button>;
              })}
            </div>
          </section>
        )}

        {step === 4 && (
          <section className="animate-float-in">
            <div className="mb-6"><h2 className="flex items-center gap-2 text-xl font-bold"><ClipboardCheck className="size-5 text-[#ff8bce]" /> Tóm tắt chiếc kèo</h2><p className="mt-1.5 text-sm text-[#8f88a8]">Kiểm tra lại mọi thứ trước khi gửi lời mời đến cả hội.</p></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4"><p className="text-xs text-[#8f88a8]">Tiêu đề</p><p className="mt-1 font-semibold text-[#f2ede3]">{draft.title}</p></div>
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4"><p className="text-xs text-[#8f88a8]">Ngày diễn ra</p><p className="mt-1 font-semibold text-[#f2ede3]">{draft.startsAt.split("-").reverse().join("/")}</p></div>
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4"><p className="text-xs text-[#8f88a8]">Người được mời</p><p className="mt-1 font-semibold text-[#f2ede3]">{draft.participantIds.length} người bạn</p></div>
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4"><p className="text-xs text-[#8f88a8]">Hoạt động</p><p className="mt-1 font-semibold text-[#f2ede3]">{draft.activities.length || "Chưa thêm"}</p></div>
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 sm:col-span-2"><p className="text-xs text-[#8f88a8]">Màu trang phục</p><p className="mt-1 font-semibold text-[#f2ede3]">{draft.dressCode.join(", ") || "Không yêu cầu"}</p></div>
            </div>
          </section>
        )}
      </Card>

      <div className="mt-5 flex items-center justify-between">
        <Button variant="ghost" disabled={step === 0} onClick={() => setStep((value) => value - 1)}><ArrowLeft /> Quay lại</Button>
        {step < steps.length - 1 ? <Button onClick={next}>Tiếp tục <ArrowRight /></Button> : <Button onClick={submit} disabled={submitting}>{submitting ? <LoaderCircle className="animate-spin" /> : <Check />}{submitting ? "Đang tạo..." : "Tạo cuộc hẹn"}</Button>}
      </div>
    </div>
  );
}
