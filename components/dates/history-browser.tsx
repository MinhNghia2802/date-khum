"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, MapPin } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/dates/status-badge";
import { formatDate } from "@/lib/utils";
import type { DatePlan } from "@/types";

export function HistoryBrowser({ dates }: { dates: DatePlan[] }) {
  const [status,setStatus]=useState("all"); const [from,setFrom]=useState(""); const [to,setTo]=useState(""); const [person,setPerson]=useState("");
  const people=useMemo(()=>[...new Map(dates.flatMap(d=>d.participants).map(p=>[p.id,p])).values()].sort((a,b)=>a.fullName.localeCompare(b.fullName,"vi")),[dates]);
  const visible=dates.filter(d=>(status==="all"||d.status===status)&&(!from||d.startsAt>=from)&&(!to||d.startsAt.slice(0,10)<=to)&&(!person||d.participants.some(p=>p.id===person)));
  return <><Card className="mb-5 grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-4"><select value={status} onChange={e=>setStatus(e.target.value)} className="h-10 rounded-xl border border-white/10 bg-[#211947] px-3 text-sm"><option value="all">Mọi trạng thái</option><option value="completed">Hoàn thành</option><option value="cancelled">Đã hủy</option><option value="awaiting_review">Chờ đánh giá</option><option value="upcoming">Sắp tới</option></select><Input type="date" value={from} onChange={e=>setFrom(e.target.value)} aria-label="Từ ngày"/><Input type="date" value={to} onChange={e=>setTo(e.target.value)} aria-label="Đến ngày"/><select value={person} onChange={e=>setPerson(e.target.value)} className="h-10 rounded-xl border border-white/10 bg-[#211947] px-3 text-sm"><option value="">Mọi người tham gia</option>{people.map(p=><option key={p.id} value={p.id}>{p.fullName}</option>)}</select></Card>
  <div className="grid auto-rows-fr gap-4 md:grid-cols-2">{visible.map(plan=><Link href={`/dates/${plan.id}`} key={plan.id} className="group h-full"><Card className="flex h-full min-h-56 flex-col p-5 sm:p-6"><div className="flex items-start justify-between gap-4"><StatusBadge status={plan.status}/><ArrowUpRight className="size-5 text-[#77708f] group-hover:text-[#ff8bce]"/></div><h2 className="mt-5 text-lg font-bold">{plan.title}</h2><div className="mt-3 space-y-2 text-sm text-[#8f88a8]"><p className="flex items-center gap-2"><CalendarDays className="size-4"/>{formatDate(plan.startsAt,true)}</p>{plan.activities[0]?.location&&<p className="flex items-center gap-2"><MapPin className="size-4"/>{plan.activities[0].location}</p>}</div><div className="mt-auto flex -space-x-2 pt-5">{plan.participants.slice(0,6).map(p=><Avatar key={p.id} name={p.fullName} className="size-8 border-2 border-[#2a2055]"/>)}</div></Card></Link>)}</div>{!visible.length&&<Card className="mt-4 p-10 text-center text-sm text-[#8f88a8]">Không có cuộc hẹn phù hợp với bộ lọc.<Button variant="ghost" className="ml-2" onClick={()=>{setStatus("all");setFrom("");setTo("");setPerson("");}}>Xóa bộ lọc</Button></Card>}</>;
}
