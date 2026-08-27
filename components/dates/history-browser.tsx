"use client";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CalendarCheck, Images } from "lucide-react";
import { DateCard } from "@/components/dates/date-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { ProfilePhoto } from "@/lib/data";
import type { DatePlan } from "@/types";

const tabs = [{ value: "all", label: "Tất cả" }, { value: "completed", label: "Đã hoàn thành" }, { value: "cancelled", label: "Đã hủy" }] as const;
export function HistoryBrowser({ dates, photos }: { dates: DatePlan[]; photos: ProfilePhoto[] }) {
  const [status, setStatus] = useState<(typeof tabs)[number]["value"]>("all");
  const pastDates = useMemo(() => dates.filter((date) => new Date(date.startsAt).getTime() <= Date.now()), [dates]);
  const visible = status === "all" ? pastDates : pastDates.filter((date) => date.status === status);
  return <div className="space-y-6">
    <div className="grid auto-rows-fr gap-3 sm:grid-cols-2"><Card className="h-full p-5"><CalendarCheck className="size-5 text-[#ff8bce]" /><p className="mt-3 text-sm text-[#8f88a8]">Tổng cuộc hẹn đã qua</p><p className="mt-1 text-2xl font-extrabold">{pastDates.length}</p></Card><Card className="h-full p-5"><Images className="size-5 text-[#ff8bce]" /><p className="mt-3 text-sm text-[#8f88a8]">Tổng ảnh kỷ niệm</p><p className="mt-1 text-2xl font-extrabold">{photos.length}</p></Card></div>
    <section><div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Lọc lịch sử cuộc hẹn">{tabs.map((tab) => <Button key={tab.value} size="sm" variant={status === tab.value ? "primary" : "secondary"} role="tab" aria-selected={status === tab.value} onClick={() => setStatus(tab.value)}>{tab.label}</Button>)}</div>{visible.length ? <div className="grid auto-rows-fr gap-4 md:grid-cols-2">{visible.map((date) => <DateCard key={date.id} plan={date} />)}</div> : <Card className="flex min-h-48 items-center justify-center border-dashed p-6 text-center text-sm text-[#8f88a8]">Không có cuộc hẹn phù hợp với bộ lọc.</Card>}</section>
    <section><div className="mb-4"><h2 className="flex items-center gap-2 text-lg font-bold"><Images className="size-5 text-[#ff8bce]" /> Album ảnh kỷ niệm</h2><p className="mt-1 text-sm text-[#8f88a8]">Những khoảnh khắc được lưu lại từ các cuộc hẹn.</p></div>{photos.length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{photos.map((photo) => <Link key={photo.id} href={`/dates/${photo.dateId}`} className="group relative aspect-square overflow-hidden rounded-2xl border border-white/[0.08] outline-none transition-[border-color,box-shadow] duration-200 ease-out hover:border-[#ff61bf]/60 hover:shadow-[0_0_28px_rgba(255,97,191,.22)] focus-visible:ring-2 focus-visible:ring-[#ff61bf]"><Image src={photo.url} alt={photo.name} fill unoptimized sizes="(max-width: 640px) 50vw, 33vw" className="object-cover transition-[filter] duration-200 ease-out group-hover:brightness-110" /></Link>)}</div> : <Card className="flex min-h-48 items-center justify-center border-dashed p-6 text-center text-sm text-[#8f88a8]">Chưa có ảnh kỷ niệm nào.</Card>}</section>
  </div>;
}
