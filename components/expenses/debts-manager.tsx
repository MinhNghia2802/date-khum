"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, QrCode, ReceiptText, Send, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Debt, DebtStatus } from "@/types";

const filters = [{ value: "all", label: "Tất cả" }, { value: "pay", label: "Cần trả" }, { value: "receive", label: "Cần nhận" }, { value: "submitted", label: "Chờ xác nhận" }, { value: "confirmed", label: "Đã thanh toán" }];
const labels: Record<DebtStatus, string> = { unpaid: "Chưa thanh toán", submitted: "Chờ xác nhận", rejected: "Cần gửi lại", confirmed: "Đã thanh toán" };

export function DebtsManager({ initialDebts, currentUserId }: { initialDebts: Debt[]; currentUserId: string }) {
  const [debts, setDebts] = useState(initialDebts); const [filter, setFilter] = useState("all"); const [activeQr, setActiveQr] = useState<string>(); const [reason, setReason] = useState("");
  const visible = debts.filter((debt) => filter === "all" || filter === "pay" && debt.debtorId === currentUserId && debt.status !== "confirmed" || filter === "receive" && debt.creditorId === currentUserId && debt.status !== "confirmed" || filter === debt.status);
  const totals = useMemo(() => ({ pay: debts.filter((d) => d.debtorId === currentUserId && d.status !== "confirmed").reduce((s,d) => s+d.amount,0), receive: debts.filter((d) => d.creditorId === currentUserId && d.status !== "confirmed").reduce((s,d) => s+d.amount,0) }), [debts,currentUserId]);
  async function transition(debt: Debt, nextStatus: "submitted"|"confirmed"|"rejected") {
    if (nextStatus === "rejected" && !reason.trim()) { toast.error("Vui lòng nhập lý do từ chối"); return; }
    const response = await fetch("/api/debts", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ debtId: debt.id, expectedStatus: debt.status, nextStatus, reason: nextStatus === "rejected" ? reason.trim() : undefined, idempotencyKey: crypto.randomUUID() }) });
    const data = await response.json(); if (!response.ok) { toast.error(data.message ?? "Chưa thể cập nhật thanh toán"); return; }
    setDebts((items) => items.map((item) => item.id === debt.id ? { ...item, status: nextStatus, rejectionReason: nextStatus === "rejected" ? reason.trim() : undefined } : item)); setReason(""); toast.success("Đã cập nhật trạng thái thanh toán");
  }
  return <div className="space-y-5"><div className="grid auto-rows-fr gap-3 sm:grid-cols-2"><Card className="h-full p-5"><p className="text-sm text-[#8f88a8]">Tổng đang cần trả</p><p className="mt-2 text-xl font-extrabold text-amber-200">{formatCurrency(totals.pay)}</p></Card><Card className="h-full p-5"><p className="text-sm text-[#8f88a8]">Tổng đang cần nhận</p><p className="mt-2 text-xl font-extrabold text-emerald-300">{formatCurrency(totals.receive)}</p></Card></div>
    <div className="flex flex-wrap gap-2">{filters.map((item) => <Button key={item.value} size="sm" variant={filter === item.value ? "primary" : "secondary"} onClick={() => setFilter(item.value)}>{item.label}</Button>)}</div>
    <div className="grid auto-rows-fr gap-4 lg:grid-cols-2">{visible.map((debt) => { const isDebtor = debt.debtorId === currentUserId; const qrReady = debt.bankCode && debt.bankAccountNumber && debt.bankAccountName; const qrUrl = qrReady ? `https://img.vietqr.io/image/${encodeURIComponent(debt.bankCode!)}-${encodeURIComponent(debt.bankAccountNumber!)}-compact2.png?amount=${debt.amount}&addInfo=${encodeURIComponent(debt.paymentCode)}&accountName=${encodeURIComponent(debt.bankAccountName!)}` : ""; return <Card key={debt.id} className="h-full p-5"><div className="flex items-start justify-between gap-3"><div><p className="text-xs text-[#8f88a8]">{isDebtor ? "Bạn cần trả" : "Bạn cần nhận"}</p><p className="mt-1 text-lg font-bold text-[#ff8bce]">{formatCurrency(debt.amount)}</p></div><Badge>{labels[debt.status]}</Badge></div><Link href={`/dates/${debt.dateId}`} className="mt-4 block rounded-xl border border-white/[0.08] p-3 hover:bg-white/[0.03]"><p className="text-sm font-semibold">{debt.merchantName || "Hóa đơn cuộc hẹn"}</p><p className="mt-1 text-xs text-[#8f88a8]">{debt.dateTitle} · {formatDate(debt.createdAt)}</p></Link>{debt.rejectionReason && <p className="mt-3 rounded-lg bg-red-400/10 p-3 text-xs text-red-200">Lý do từ chối: {debt.rejectionReason}</p>}
      {activeQr === debt.id && <div className="mt-3 rounded-xl border border-white/[0.08] p-3 text-center">{qrReady ? <><Image src={qrUrl} alt={`QR thanh toán ${debt.paymentCode}`} width={256} height={256} unoptimized className="mx-auto w-full max-w-64 rounded-lg" /><p className="mt-2 text-xs">Nội dung: <strong>{debt.paymentCode}</strong></p></> : <p className="text-sm text-[#aaa3c3]">Chủ nợ chưa cấu hình tài khoản ngân hàng. Vui lòng liên hệ để chuyển khoản thủ công.</p>}</div>}
      <div className="mt-4 space-y-2">{isDebtor && debt.status !== "confirmed" && <>{(debt.status === "unpaid" || debt.status === "rejected") && <><Button variant="secondary" className="w-full" onClick={() => setActiveQr(activeQr === debt.id ? undefined : debt.id)}><QrCode /> {activeQr === debt.id ? "Ẩn QR" : "Xem QR thanh toán"}</Button><Button className="w-full" onClick={() => void transition(debt,"submitted")}><Send /> Tôi đã thanh toán</Button></>}</>}{!isDebtor && debt.status === "submitted" && <><Button className="w-full" onClick={() => void transition(debt,"confirmed")}><Check /> Đã nhận tiền</Button><div className="flex gap-2"><Input value={reason} maxLength={300} onChange={(e) => setReason(e.target.value)} placeholder="Lý do chưa nhận được tiền" /><Button variant="danger" onClick={() => void transition(debt,"rejected")}><X /> Từ chối</Button></div></>}</div></Card>; })}</div>
    {!visible.length && <Card className="flex min-h-48 flex-col items-center justify-center p-6 text-center"><ReceiptText className="size-8 text-[#ff8bce]" /><p className="mt-3 font-semibold">Không có khoản công nợ phù hợp</p></Card>}
  </div>;
}
