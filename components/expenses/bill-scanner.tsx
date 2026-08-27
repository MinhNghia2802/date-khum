"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Camera, Check, ChevronDown, FileImage, Keyboard, LoaderCircle, Plus, ReceiptText, ScanLine, Sparkles, Split, Trash2, UsersRound } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { calculateBillShares, sampleBill } from "@/lib/bill";
import { formatCurrency } from "@/lib/utils";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";
import type { BillSplitMode, Profile, ScannedBill } from "@/types";
import { previewDisabledMessage, previewFeatures } from "@/lib/preview-features";

export function BillScanner({ participants, dateId, currentUserId }: { participants: Profile[]; dateId: string; currentUserId: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [scanning, setScanning] = useState(false);
  const [bill, setBill] = useState<ScannedBill | null>(null);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [assigningItem, setAssigningItem] = useState<string | null>(null);
  const [payerId, setPayerId] = useState(currentUserId);
  const [splitMode, setSplitMode] = useState<BillSplitMode>("by_item");
  const [saving, setSaving] = useState(false);
  const [manualMode, setManualMode] = useState(false);
  const [savedReceipts, setSavedReceipts] = useState<Array<{ id: string; merchantName: string; total: number; createdAt: string }>>([]);
  const [manual, setManual] = useState({ merchantName: "", tax: 0, serviceFee: 0, extraFee: 0, discount: 0, items: [{ id: crypto.randomUUID(), name: "", quantity: 1, unitPrice: 0 }] });
  const shares = useMemo(() => bill ? calculateBillShares(bill, participants.map((person) => person.id), payerId, splitMode) : [], [bill, participants, payerId, splitMode]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const supabase = createClient();
    void supabase.from("receipts").select("id,merchant_name,total,created_at").eq("date_id", dateId).order("created_at", { ascending: false }).then(({ data }) => {
      setSavedReceipts((data ?? []).map((row) => ({ id: row.id, merchantName: row.merchant_name || "Hóa đơn không tên", total: Number(row.total), createdAt: row.created_at })));
    });
  }, [dateId]);

  function addManualItem() { setManual((current) => ({ ...current, items: [...current.items, { id: crypto.randomUUID(), name: "", quantity: 1, unitPrice: 0 }] })); }
  function updateManualItem(id: string, values: Partial<{ name: string; quantity: number; unitPrice: number }>) { setManual((current) => ({ ...current, items: current.items.map((item) => item.id === id ? { ...item, ...values } : item) })); }
  function removeManualItem(id: string) { setManual((current) => ({ ...current, items: current.items.filter((item) => item.id !== id) })); }
  function prepareManualBill() {
    const validItems = manual.items.filter((item) => item.name.trim() && Number.isInteger(item.quantity) && item.quantity > 0 && item.unitPrice >= 0);
    if (!manual.merchantName.trim()) { toast.error("Vui lòng nhập tên cửa hàng hoặc tên khoản chi"); return; }
    if (!validItems.length || validItems.length !== manual.items.length) { toast.error("Vui lòng nhập đầy đủ tên, số lượng nguyên dương và đơn giá cho từng món"); return; }
    const items = validItems.flatMap((item) => Array.from({ length: Math.floor(item.quantity) }, (_, index) => ({ id: `${item.id}-${index + 1}`, name: item.name.trim(), quantity: 1, unitPrice: item.unitPrice, total: item.unitPrice, assigneeIds: [] as string[] })));
    const subtotal = items.reduce((sum, item) => sum + item.total, 0);
    const total = subtotal + manual.tax + manual.serviceFee + manual.extraFee - manual.discount;
    if (total < 0) { toast.error("Tổng hóa đơn không được âm"); return; }
    setSourceFile(null); setManualMode(false); setBill({ merchantName: manual.merchantName.trim(), items, subtotal, tax: manual.tax, serviceFee: manual.serviceFee, extraFee: manual.extraFee, discount: manual.discount, total, confidence: 1 });
  }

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
    setBill({ ...data, extraFee: data.extraFee ?? 0, items: data.items.map((item) => ({ ...item, id: item.id || crypto.randomUUID(), assigneeIds: [] })) });
    toast.success("Đã bóc tách xong hóa đơn!");
  }

  function toggleAssignee(itemId: string, participantId: string) {
    setBill((current) => current ? { ...current, items: current.items.map((item) => item.id === itemId ? { ...item, assigneeIds: item.assigneeIds.includes(participantId) ? item.assigneeIds.filter((id) => id !== participantId) : [...item.assigneeIds, participantId] } : item) } : current);
  }

  async function saveBill() {
    if (!bill) return;
    if (!bill.items.length) { toast.error("Hóa đơn cần có ít nhất một món hoặc khoản chi"); return; }
    setSaving(true);
    if (!isSupabaseConfigured) { setSavedReceipts((items) => [{ id: crypto.randomUUID(), merchantName: bill.merchantName, total: bill.total, createdAt: new Date().toISOString() }, ...items]); resetForNextReceipt(); toast.success("Đã lưu hóa đơn. Bạn có thể thêm hóa đơn tiếp theo."); return; }
    const supabase = createClient();
    let storagePath: string | null = null;
    if (sourceFile) {
      storagePath = `${currentUserId}/${dateId}/${crypto.randomUUID()}-${sourceFile.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
      const { error } = await supabase.storage.from("receipts").upload(storagePath, sourceFile);
      if (error) { setSaving(false); toast.error("Chưa thể lưu ảnh hóa đơn"); return; }
    }
    const { data: receipt, error } = await supabase.from("receipts").insert({ date_id: dateId, uploader_id: currentUserId, payer_id: payerId, storage_path: storagePath, merchant_name: bill.merchantName, subtotal: bill.subtotal, tax: bill.tax, service_fee: bill.serviceFee + bill.extraFee, discount: bill.discount, total: bill.total, ocr_confidence: bill.confidence, raw_ocr: { ...bill, splitMode } }).select("id").single();
    if (error || !receipt) { setSaving(false); toast.error("Chưa thể lưu bảng chia tiền", { description: error?.message }); return; }
    const { data: items, error: itemError } = await supabase.from("expense_items").insert(bill.items.map((item, position) => ({ receipt_id: receipt.id, name: item.name, quantity: item.quantity, unit_price: item.unitPrice, total: item.total, position }))).select("id,position");
    if (itemError || !items) { setSaving(false); toast.error("Chưa thể lưu danh sách món"); return; }
    const assignments = bill.items.flatMap((item, position) => {
      const assignees = splitMode === "equal" || !item.assigneeIds.length ? participants.map((person) => person.id) : item.assigneeIds;
      const base = Math.floor(item.total / assignees.length);
      let remainder = item.total - base * assignees.length;
      return assignees.map((profileId) => { const amount = base + (remainder-- > 0 ? 1 : 0); return { item_id: items.find((row) => row.position === position)!.id, profile_id: profileId, amount }; });
    });
    const { error: assignmentError } = await supabase.from("expense_assignments").insert(assignments);
    if (assignmentError) { setSaving(false); toast.error("Chưa thể lưu phần chia cho thành viên"); return; }
    const { error: finalizeError } = await supabase.rpc("finalize_receipt", {
      target_receipt_id: receipt.id,
      shares: shares.map((share) => ({ profileId: share.participantId, amount: share.total })),
    });
    if (finalizeError) { setSaving(false); toast.error("Chưa thể chốt hóa đơn và tạo công nợ", { description: finalizeError.message }); return; }
    setSavedReceipts((current) => [{ id: receipt.id, merchantName: bill.merchantName || "Hóa đơn không tên", total: bill.total, createdAt: new Date().toISOString() }, ...current]);
    resetForNextReceipt();
    toast.success("Đã chốt hóa đơn", { description: "Bạn có thể tiếp tục thêm hóa đơn khác cho cuộc hẹn này." });
  }

  function resetForNextReceipt() {
    setBill(null); setSourceFile(null); setAssigningItem(null); setSaving(false); setManualMode(false);
    setManual({ merchantName: "", tax: 0, serviceFee: 0, extraFee: 0, discount: 0, items: [{ id: crypto.randomUUID(), name: "", quantity: 1, unitPrice: 0 }] });
    setSplitMode("by_item");
    if (inputRef.current) inputRef.current.value = "";
  }

  const receiptHistory = savedReceipts.length > 0 && <Card className="p-5 sm:p-6"><div className="flex items-center justify-between gap-3"><div><h3 className="font-bold">Hóa đơn của cuộc hẹn</h3><p className="mt-1 text-xs text-[#8f88a8]">Không giới hạn số lượng · đã có {savedReceipts.length} hóa đơn</p></div><Badge variant="pink">{savedReceipts.length}</Badge></div><div className="mt-4 grid auto-rows-fr gap-2 sm:grid-cols-2">{savedReceipts.map((receipt, index) => <div key={receipt.id} className="flex h-full items-center gap-3 rounded-xl border border-white/[0.07] p-3"><span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#ff61bf]/10 text-xs font-bold text-[#ff8bce]">{savedReceipts.length - index}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{receipt.merchantName}</p><p className="mt-1 text-xs text-[#8f88a8]">{formatCurrency(receipt.total)}</p></div></div>)}</div></Card>;

  if (manualMode && !bill) return <div className="space-y-4">{receiptHistory}<Card className="p-5 sm:p-6"><div className="flex items-start justify-between gap-3"><div><h3 className="flex items-center gap-2 text-lg font-bold"><Keyboard className="size-5 text-[#ff8bce]" /> Nhập hóa đơn thủ công</h3><p className="mt-1 text-sm text-[#8f88a8]">Món có số lượng lớn hơn 1 sẽ tự tách thành từng dòng độc lập.</p></div><Button variant="ghost" onClick={() => setManualMode(false)}>Quay lại</Button></div><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="space-y-2 text-sm sm:col-span-2"><span className="font-medium">Tên cửa hàng hoặc khoản chi</span><Input value={manual.merchantName} onChange={(event) => setManual((current) => ({ ...current, merchantName: event.target.value }))} placeholder="Ví dụ: Nhà hàng, tiền vé, tiền thuê xe..." /></label>{manual.items.map((item, index) => <div key={item.id} className="rounded-xl border border-white/[0.08] p-4 sm:col-span-2"><div className="mb-3 flex items-center justify-between"><p className="text-sm font-semibold">Món / khoản chi {index + 1}</p><Button size="icon" variant="ghost" disabled={manual.items.length === 1} onClick={() => removeManualItem(item.id)} aria-label={`Xóa món ${index + 1}`}><Trash2 /></Button></div><div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_120px_180px]"><Input value={item.name} onChange={(event) => updateManualItem(item.id, { name: event.target.value })} placeholder="Tên món hoặc khoản chi" /><Input type="number" min="1" step="1" value={item.quantity} onChange={(event) => updateManualItem(item.id, { quantity: Number(event.target.value) })} aria-label="Số lượng" /><Input type="number" min="0" step="1" value={item.unitPrice} onChange={(event) => updateManualItem(item.id, { unitPrice: Math.round(Number(event.target.value)) })} aria-label="Đơn giá VND" /></div></div>)}<Button variant="secondary" className="sm:col-span-2" onClick={addManualItem}><Plus /> Thêm món hoặc khoản chi</Button><label className="space-y-2 text-sm"><span>Thuế</span><Input type="number" min="0" value={manual.tax} onChange={(e) => setManual((c) => ({ ...c, tax: Math.max(0, Math.round(Number(e.target.value))) }))} /></label><label className="space-y-2 text-sm"><span>Phí dịch vụ</span><Input type="number" min="0" value={manual.serviceFee} onChange={(e) => setManual((c) => ({ ...c, serviceFee: Math.max(0, Math.round(Number(e.target.value))) }))} /></label><label className="space-y-2 text-sm"><span>Chi phí phát sinh / Phụ thu / Ship</span><Input type="number" min="0" value={manual.extraFee} onChange={(e) => setManual((c) => ({ ...c, extraFee: Math.max(0, Math.round(Number(e.target.value))) }))} /></label><label className="space-y-2 text-sm"><span>Giảm giá / Voucher</span><Input type="number" min="0" value={manual.discount} onChange={(e) => setManual((c) => ({ ...c, discount: Math.max(0, Math.round(Number(e.target.value))) }))} /></label></div><Button className="mt-5 w-full sm:w-auto" onClick={prepareManualBill}><Check /> Tiếp tục gán món</Button></Card></div>;

  if (!bill) {
    return (
      <div className="space-y-4">{receiptHistory}<Card className="flex min-h-96 flex-col items-center justify-center border-dashed p-6 text-center">
        <span className="relative flex size-16 items-center justify-center rounded-2xl bg-[#ff61bf]/10 text-[#ff8bce]"><ReceiptText className="size-8" /><Sparkles className="absolute -right-1 -top-1 size-4" /></span>
        <h3 className="mt-5 text-lg font-bold">Quét hóa đơn cùng Gemini</h3>
        <p className="mt-2 max-w-md text-sm leading-6 text-[#8f88a8]">Tải ảnh hóa đơn lên, AI sẽ tách từng món, thuế, phí và khuyến mãi để chia chính xác cho cả hội.</p>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => scan(event.target.files?.[0])} />
        <div className="mt-5 flex flex-wrap justify-center gap-2"><Button onClick={() => inputRef.current?.click()} disabled={scanning}>{scanning ? <LoaderCircle className="animate-spin" /> : <Camera />}{scanning ? "Đang đọc hóa đơn..." : "Quét ảnh bằng OCR"}</Button><Button variant="secondary" onClick={() => setManualMode(true)}><Keyboard /> Nhập thủ công</Button><Button variant="ghost" onClick={() => setBill(sampleBill)}><FileImage /> Dữ liệu minh họa</Button></div>
        <p className="mt-4 text-xs text-[#6f6888]">Hỗ trợ JPG, PNG, WEBP · Tối đa 10 MB</p>
      </Card></div>
    );
  }

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[1.15fr_.85fr]">
      <Card className="p-4 xl:col-span-2"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h3 className="flex items-center gap-2 font-bold"><Split className="size-5 text-[#ff8bce]" /> Cách chia hóa đơn</h3><p className="mt-1 text-xs text-[#8f88a8]">Chọn chia tổng bill hoặc gán riêng từng món cho thành viên.</p></div><div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Cách chia hóa đơn"><Button size="sm" variant={splitMode === "equal" ? "primary" : "secondary"} role="radio" aria-checked={splitMode === "equal"} onClick={() => { setSplitMode("equal"); setAssigningItem(null); }}>Chia đều cả hội</Button><Button size="sm" variant={splitMode === "by_item" ? "primary" : "secondary"} role="radio" aria-checked={splitMode === "by_item"} onClick={() => setSplitMode("by_item")}>Chia theo đầu người</Button></div></div></Card>
      <Card className="overflow-visible p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#ff8bce]"><ScanLine className="size-4" /> {sourceFile ? "Gemini đã đọc xong" : "Hóa đơn nhập thủ công"}</p><h3 className="mt-2 text-lg font-bold">{bill.merchantName || "Hóa đơn của tụi mình"}</h3></div>{sourceFile && <Badge variant="green"><Check className="size-3" /> Tin cậy {Math.round(bill.confidence * 100)}%</Badge>}</div>
        <div className="mt-5 space-y-2">
          {bill.items.map((item) => (
            <div key={item.id} className="relative rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
              <div className="flex items-start gap-3"><span className="flex size-8 items-center justify-center rounded-lg bg-white/[0.06] text-xs font-bold">{item.quantity}×</span><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{item.name}</p><p className="mt-1 text-xs text-[#8f88a8]">{formatCurrency(item.unitPrice)} / phần</p></div><p className="text-sm font-semibold">{formatCurrency(item.total)}</p></div>
              {splitMode === "by_item" && <><button onClick={() => setAssigningItem(assigningItem === item.id ? null : item.id)} className="mt-3 flex w-full items-center justify-between rounded-lg border border-white/[0.07] bg-[#171130]/60 px-3 py-2 text-xs text-[#aaa3c3] outline-none transition-[background-color,border-color,color] duration-200 ease-out hover:border-[#ff61bf]/30 hover:bg-white/[0.05] focus-visible:ring-2 focus-visible:ring-[#ff61bf]"><span className="flex items-center gap-2"><UsersRound className="size-3.5" />{item.assigneeIds.length ? `Đã gán cho ${item.assigneeIds.length} người` : "Chia đều món này cho cả hội"}</span><ChevronDown className="size-3.5" /></button>{assigningItem === item.id && <div className="mt-2 grid gap-2 rounded-xl border border-white/[0.08] bg-[#211947] p-2 sm:grid-cols-2">{participants.map((person) => { const selected = item.assigneeIds.includes(person.id); return <button key={person.id} onClick={() => toggleAssignee(item.id, person.id)} className="flex items-center gap-2 rounded-lg p-2 text-left outline-none transition-[background-color,color] duration-200 ease-out hover:bg-white/[0.06] focus-visible:ring-2 focus-visible:ring-[#ff61bf]"><Avatar name={person.fullName} className="size-7" /><span className="flex-1 truncate text-xs font-medium">{person.fullName}</span><span className={`flex size-4 items-center justify-center rounded border ${selected ? "border-[#ff61bf] bg-[#ff61bf] text-[#1c1540]" : "border-white/15"}`}>{selected && <Check className="size-3" />}</span></button>; })}</div>}</>}
            </div>
          ))}
        </div>
        <div className="mt-5 space-y-2 border-t border-white/[0.08] pt-4 text-sm"><p className="flex justify-between text-[#aaa3c3]"><span>Tạm tính</span><span>{formatCurrency(bill.subtotal)}</span></p><p className="flex justify-between text-[#aaa3c3]"><span>Thuế và phí dịch vụ</span><span>+{formatCurrency(bill.tax + bill.serviceFee)}</span></p><p className="flex justify-between text-[#aaa3c3]"><span>Phát sinh / Phụ thu / Ship</span><span>+{formatCurrency(bill.extraFee)}</span></p><p className="flex justify-between text-emerald-300"><span>Giảm giá / Voucher</span><span>-{formatCurrency(bill.discount)}</span></p><p className="flex justify-between pt-2 text-base font-bold"><span>Tổng cộng</span><span className="text-[#ff8bce]">{formatCurrency(bill.total)}</span></p></div>
      </Card>

      <Card className="p-5 sm:p-6 xl:sticky xl:top-24">
        <h3 className="font-bold">Mỗi người cần trả</h3><p className="mt-1 text-xs leading-5 text-[#8f88a8]">{splitMode === "equal" ? `Tổng bill / ${participants.length} thành viên; phần dư được cộng cho người đã trả.` : "Giảm giá và toàn bộ chi phí phát sinh được chia đều cho cả hội."}</p>
        <label className="mt-4 block text-xs font-medium text-[#aaa3c3]">Người đã trả hóa đơn<select value={payerId} onChange={(event) => setPayerId(event.target.value)} className="mt-2 h-10 w-full rounded-xl border border-white/[0.1] bg-[#211947] px-3 text-sm text-[#f2ede3]">{participants.map((person) => <option key={person.id} value={person.id}>{person.fullName}</option>)}</select></label>
        <div className="mt-4 space-y-2">{shares.map((share) => { const person = participants.find((item) => item.id === share.participantId)!; return <div key={share.participantId} className="rounded-xl border border-white/[0.07] p-3"><div className="flex items-center gap-3"><Avatar name={person.fullName} className="size-9" /><p className="min-w-0 flex-1 truncate text-sm font-semibold">{person.fullName}</p><p className="text-sm font-bold text-[#ff8bce]">{formatCurrency(share.total)}</p></div>{splitMode === "by_item" ? <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 border-t border-white/[0.07] pt-2 text-[11px] text-[#8f88a8]"><span>Tiền món</span><span className="text-right">{formatCurrency(share.itemTotal)}</span><span>Giảm giá (chia đều)</span><span className="text-right text-emerald-300">-{formatCurrency(share.discountShare)}</span><span>Phát sinh (chia đều)</span><span className="text-right text-amber-200">+{formatCurrency(share.extraShare)}</span><span className="font-semibold text-[#f2ede3]">Tổng phải trả</span><span className="text-right font-semibold text-[#ff8bce]">{formatCurrency(share.total)}</span></div> : <p className="mt-2 text-[11px] text-[#8f88a8]">Tổng hóa đơn chia đều cho cả hội</p>}</div>; })}</div>
        <div className="mt-5 grid gap-2"><Button className="w-full" disabled={saving || !previewFeatures.debts} title={!previewFeatures.debts ? previewDisabledMessage : undefined} onClick={saveBill}>{saving ? <LoaderCircle className="animate-spin" /> : <Check />}{saving ? "Đang chốt hóa đơn..." : previewFeatures.debts ? "Chốt bảng chia tiền" : "Chốt bảng chia tiền · Tạm khóa"}</Button><Button variant="ghost" disabled={saving} onClick={resetForNextReceipt}>Hủy và thêm hóa đơn khác</Button></div>
      </Card>
    </div>
  );
}
