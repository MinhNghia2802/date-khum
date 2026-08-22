"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, SendHorizonal, SmilePlus } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import { useRealtimeChat } from "@/hooks/use-realtime-chat";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Profile } from "@/types";

export function DateChat({ dateId, participants, currentUser }: { dateId: string; participants: Profile[]; currentUser: Profile }) {
  const [content, setContent] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const demoMessages = [
    { id: "m1", date_id: dateId, sender_id: participants[1]?.id ?? "me", content: "Mọi người nhớ tới đúng giờ nhaaa 💗", created_at: "2026-08-22T09:10:00+07:00" },
    { id: "m2", date_id: dateId, sender_id: "me", content: "Okii, mình đã đặt bàn rồi nhé!", created_at: "2026-08-22T09:12:00+07:00" },
    { id: "m3", date_id: dateId, sender_id: participants[2]?.id ?? "me", content: "Dress code hồng trắng đúng khum?", created_at: "2026-08-22T09:15:00+07:00" },
  ];
  const { messages, send } = useRealtimeChat(dateId, isSupabaseConfigured ? [] : demoMessages);
  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), [messages.length]);

  async function handleSend() {
    const ok = await send(content, currentUser.id);
    if (!ok) toast.error("Chưa gửi được tin nhắn");
    else setContent("");
  }

  return (
    <Card className="flex h-[min(660px,70vh)] min-h-[480px] flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-white/[0.07] p-4"><div><h3 className="font-bold">Chuyện của cả hội</h3><p className="mt-1 text-xs text-emerald-300">{participants.length} thành viên · đang hoạt động</p></div><div className="flex -space-x-2">{participants.slice(0, 4).map((person) => <Avatar key={person.id} name={person.fullName} className="size-7 border-2 border-[#2a2055]" />)}</div></div>
      <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
        <p className="text-center text-[11px] text-[#6f6888]">Hôm nay</p>
        {messages.map((message) => {
          const mine = message.sender_id === currentUser.id;
          const person = participants.find((item) => item.id === message.sender_id) ?? currentUser;
          return <div key={message.id} className={`flex items-end gap-2 ${mine ? "justify-end" : "justify-start"}`}>{!mine && <Avatar name={person.fullName} className="size-8" />}<div className={`max-w-[78%] ${mine ? "text-right" : "text-left"}`}>{!mine && <p className="mb-1 ml-1 text-[11px] text-[#8f88a8]">{person.fullName}</p>}<div className={`rounded-2xl px-3.5 py-2.5 text-left text-sm leading-5 ${mine ? "rounded-br-md bg-[#ff61bf] text-[#1c1540]" : "rounded-bl-md bg-white/[0.08] text-[#f2ede3]"}`}>{message.content}</div><p className="mt-1 px-1 text-[10px] text-[#6f6888]">{formatDate(message.created_at, true).split(", ").pop()}</p></div></div>;
        })}
        <div ref={endRef} />
      </div>
      <div className="border-t border-white/[0.07] p-3 sm:p-4"><div className="flex items-end gap-2 rounded-2xl border border-white/[0.09] bg-[#171130]/70 p-1.5"><Button variant="ghost" size="icon" aria-label="Gửi ảnh"><ImagePlus /></Button><textarea value={content} onChange={(event) => setContent(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void handleSend(); } }} rows={1} placeholder="Nhắn gì đó với cả hội..." className="max-h-28 min-h-9 flex-1 resize-none bg-transparent px-1 py-2 text-sm placeholder:text-[#6f6888] focus:outline-none" /><Button variant="ghost" size="icon" aria-label="Chọn biểu cảm"><SmilePlus /></Button><Button size="icon" onClick={handleSend} disabled={!content.trim()} aria-label="Gửi tin nhắn"><SendHorizonal /></Button></div></div>
    </Card>
  );
}
