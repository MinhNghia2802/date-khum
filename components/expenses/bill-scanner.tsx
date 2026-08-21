"use client";

import { useMemo, useRef, useState } from "react";
import { Camera, Check, ChevronDown, FileImage, LoaderCircle, ReceiptText, ScanLine, Sparkles, UsersRound } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { calculateBillShares, sampleBill } from "@/lib/bill";
import { formatCurrency } from "@/lib/utils";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";
import type { Profile, ScannedBill } from "@/types";

export function BillScanner({ participants, dateId, currentUserId }: { participants: Profile[]; dateId: string; currentUserId: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [scanning, setScanning] = useState(false);
  const [bill, setBill] = useState<ScannedBill | null>(null);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [assigningItem, setAssigningItem] = useState<string | null>(null);
  const shares = useMemo(() => bill ? calculateBillShares(bill, participants.map((person) => person.id)) : [], [bill, participants]);

  async function scan(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 10 * 1024 * 1024) {
      toast.error("Ảnh hóa đơn chưa hợp lệ", { description: "Chọn ảnh JPG, PNG hoặc WEBP nhỏ hơn 10 MB." });
      return;
    }
    setScanning(true);
    const form = new FormData();
    form.append("receipt", file);
    const response = await fetch("/api/ocr-bill", { method: "POST", body: form });
    setScanning(false);
    if (!response.ok) {
      toast.error("Chưa thể đọc hóa đơn", { description: "Bạn có thể thử ảnh khác hoặc dùng dữ liệu minh họa." });
      return;
    }
    const data = (await response.json()) as ScannedBill;
    setSourceFile(file);
    setBill({ ...data, items: data.items.map((item) => ({ ...item, id: item.id || crypto.randomUUID(), assigneeIds: [] })) });
    toast.success("Đã bóc tách xong hóa đơn!");
  }

  function toggleAssignee(itemId: string, participantId: string) {
    setBill((current) => current ? { ...current, items: current.items.map((item) => item.id === itemId ? { ...item, assigneeIds: item.assigneeIds.includes(participantId) ? item.assigneeIds.filter((id) => id !== participantId) : [...item.assigneeIds, participantId] } : item) } : current);
  }

  async function saveBill() {
    if (!bill) return;
    if (!isSupabaseConfigured) { toast.success("Đã lưu bảng chia tiền"); return; }
    const supabase = createClient();
    let storagePath: string | null = null;
    if (sourceFile) {
      storagePath = `${currentUserId}/${dateId}/${crypto.randomUUID()}-${sourceFile.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
      const { error } = await supabase.storage.from("receipts").upload(storagePath, sourceFile);
      if (error) { toast.error("Chưa thể lưu ảnh hóa đơn"); return; }
    }
    const { data: receipt, error } = await supabase.from("receipts").insert({ date_id: dateId, uploader_id: currentUserId, storage_path: storagePath, merchant_name: bill.merchantName, subtotal: bill.subtotal, tax: bill.tax, service_fee: bill.serviceFee, discount: bill.discount, total: bill.total, ocr_confidence: bill.confidence, raw_ocr: bill }).select("id").single();
    if (error || !receipt) { toast.error("Chưa thể lưu bảng chia tiền", { description: error?.message }); return; }
    const { data: items, error: itemError } = await supabase.from("expense_items").insert(bill.items.map((item, position) => ({ receipt_id: receipt.id, name: item.name, quantity: item.quantity, unit_price: item.unitPrice, total: item.total, position }))).select("id,position");
    if (itemError || !items) { toast.error("Chưa thể lưu danh sách món"); return; }
    const assignments = bill.items.flatMap((item, position) => {
      const assignees = item.assigneeIds.length ? item.assigneeIds : participants.map((person) => person.id);
      const base = Math.floor(item.total / assignees.length);
      let remainder = item.total - base * assignees.length;
      return assignees.map((profileId) => { const amount = base + (remainder-- > 0 ? 1 : 0); return { item_id: items.find((row) => row.position === position)!.id, profile_id: profileId, amount }; });
    });
    const { error: assignmentError } = await supabase.from("expense_assignments").insert(assignments);
    if (assignmentError) { toast.error("Chưa thể lưu phần chia cho thành viên"); return; }
    toast.success("Đã lưu bảng chia tiền");
  }

  if (!bill) {
    return (
      <Card className="flex min-h-96 flex-col items-center justify-center border-dashed p-6 text-center">
        <span className="relative flex size-16 items-center justify-center rounded-2xl bg-[#ff61bf]/10 text-[#ff8bce]"><ReceiptText className="size-8" /><Sparkles className="absolute -right-1 -top-1 size-4" /></span>
        <h3 className="mt-5 text-lg font-bold">Quét hóa đơn cùng Gemini</h3>
        <p className="mt-2 max-w-md text-sm leading-6 text-[#8f88a8]">Tải ảnh hóa đơn lên, AI sẽ tách từng món, thuế, phí và khuyến mãi để chia chính xác cho cả hội.</p>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => scan(event.target.files?.[0])} />
        <div className="mt-5 flex flex-wrap justify-center gap-2"><Button onClick={() => inputRef.current?.click()} disabled={scanning}>{scanning ? <LoaderCircle className="animate-spin" /> : <Camera />}{scanning ? "Đang đọc hóa đơn..." : "Chọn ảnh hóa đơn"}</Button><Button variant="secondary" onClick={() => setBill(sampleBill)}><FileImage /> Dùng dữ liệu minh họa</Button></div>
        <p className="mt-4 text-xs text-[#6f6888]">Hỗ trợ JPG, PNG, WEBP · Tối đa 10 MB</p>
      </Card>
    );
  }

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[1.15fr_.85fr]">
      <Card className="overflow-visible p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#ff8bce]"><ScanLine className="size-4" /> Gemini đã đọc xong</p><h3 className="mt-2 text-lg font-bold">{bill.merchantName || "Hóa đơn của tụi mình"}</h3></div><Badge variant="green"><Check className="size-3" /> Tin cậy {Math.round(bill.confidence * 100)}%</Badge></div>
        <div className="mt-5 space-y-2">
          {bill.items.map((item) => (
            <div key={item.id} className="relative rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
              <div className="flex items-start gap-3"><span className="flex size-8 items-center justify-center rounded-lg bg-white/[0.06] text-xs font-bold">{item.quantity}×</span><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{item.name}</p><p className="mt-1 text-xs text-[#8f88a8]">{formatCurrency(item.unitPrice)} / phần</p></div><p className="text-sm font-semibold">{formatCurrency(item.total)}</p></div>
              <button onClick={() => setAssigningItem(assigningItem === item.id ? null : item.id)} className="mt-3 flex w-full items-center justify-between rounded-lg border border-white/[0.07] bg-[#171130]/60 px-3 py-2 text-xs text-[#aaa3c3]"><span className="flex items-center gap-2"><UsersRound className="size-3.5" />{item.assigneeIds.length ? `Đã gán cho ${item.assigneeIds.length} người` : "Chia đều cho cả hội"}</span><ChevronDown className="size-3.5" /></button>
              {assigningItem === item.id && <div className="mt-2 grid gap-2 rounded-xl border border-white/[0.08] bg-[#211947] p-2 sm:grid-cols-2">{participants.map((person) => { const selected = item.assigneeIds.includes(person.id); return <button key={person.id} onClick={() => toggleAssignee(item.id, person.id)} className="flex items-center gap-2 rounded-lg p-2 text-left hover:bg-white/[0.06]"><Avatar name={person.fullName} className="size-7" /><span className="flex-1 truncate text-xs font-medium">{person.fullName}</span><span className={`flex size-4 items-center justify-center rounded border ${selected ? "border-[#ff61bf] bg-[#ff61bf] text-[#1c1540]" : "border-white/15"}`}>{selected && <Check className="size-3" />}</span></button>; })}</div>}
            </div>
          ))}
        </div>
        <div className="mt-5 space-y-2 border-t border-white/[0.08] pt-4 text-sm"><p className="flex justify-between text-[#aaa3c3]"><span>Tạm tính</span><span>{formatCurrency(bill.subtotal)}</span></p><p className="flex justify-between text-[#aaa3c3]"><span>Thuế và phí</span><span>+{formatCurrency(bill.tax + bill.serviceFee)}</span></p><p className="flex justify-between text-emerald-300"><span>Khuyến mãi</span><span>-{formatCurrency(bill.discount)}</span></p><p className="flex justify-between pt-2 text-base font-bold"><span>Tổng cộng</span><span className="text-[#ff8bce]">{formatCurrency(bill.total)}</span></p></div>
      </Card>

      <Card className="p-5 sm:p-6 xl:sticky xl:top-24">
        <h3 className="font-bold">Mỗi người cần trả</h3><p className="mt-1 text-xs leading-5 text-[#8f88a8]">Khuyến mãi, thuế và phí được chia theo tỷ lệ tiền món của từng người.</p>
        <div className="mt-4 space-y-2">{shares.map((share) => { const person = participants.find((item) => item.id === share.participantId)!; return <div key={share.participantId} className="flex items-center gap-3 rounded-xl border border-white/[0.07] p-3"><Avatar name={person.fullName} className="size-9" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{person.fullName}</p><p className="text-[11px] text-[#8f88a8]">Tiền món {formatCurrency(share.itemTotal)}</p></div><p className="text-sm font-bold text-[#ff8bce]">{formatCurrency(share.total)}</p></div>; })}</div>
        <Button className="mt-5 w-full" onClick={saveBill}><Check /> Chốt bảng chia tiền</Button>
      </Card>
    </div>
  );
}
