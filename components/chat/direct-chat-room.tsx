"use client";

import { useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, UserRound } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useRealtimeDirectChat } from "@/hooks/use-realtime-direct-chat";
import type { DirectChatRoomData } from "@/types";
import { useChatStore } from "@/store/use-chat-store";
import { ChatInput } from "./chat-input";
import { MessageBubble } from "./message-bubble";
import { UnfriendBanner } from "./unfriend-banner";

function dayLabel(value: string) {
  const date = new Date(value); const today = new Date(); const yesterday = new Date(); yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Hôm nay";
  if (date.toDateString() === yesterday.toDateString()) return "Hôm qua";
  return new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" }).format(date);
}

export function DirectChatRoom({ room, currentUserId }: { room: DirectChatRoomData; currentUserId: string }) {
  const endRef = useRef<HTMLDivElement>(null);
  const setActiveFriend = useChatStore((state) => state.setActiveFriend);
  const { messages, send } = useRealtimeDirectChat({ friendId: room.friend.id, currentUserId, initialConversationId: room.conversationId, initialMessages: room.messages, canMessage: room.canMessage });
  const grouped = useMemo(() => messages.map((message, index) => ({ message, showDay: index === 0 || dayLabel(messages[index - 1].createdAt) !== dayLabel(message.createdAt) })), [messages]);
  useEffect(() => { setActiveFriend(room.friend.id); return () => setActiveFriend(undefined); }, [room.friend.id, setActiveFriend]);
  useEffect(() => { const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches; endRef.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" }); }, [messages.length]);
  return <section className="flex h-full min-h-0 min-w-0 flex-col">
    <header className="flex h-[73px] shrink-0 items-center gap-3 border-b border-white/[0.07] px-3 sm:px-4"><Button asChild variant="ghost" size="icon" className="lg:hidden"><Link href="/chat" aria-label="Quay lại danh sách trò chuyện"><ArrowLeft /></Link></Button><Avatar name={room.friend.fullName} src={room.friend.avatarUrl} className="size-10" /><div className="min-w-0 flex-1"><h1 className="truncate font-bold">{room.friend.fullName}</h1><p className="truncate text-xs text-[#8f88a8]">{room.friend.username}</p></div><Button asChild variant="ghost" size="icon"><Link href={`/friends/${room.friend.id}`} aria-label={`Xem trang của ${room.friend.fullName}`}><UserRound /></Link></Button></header>
    {!room.canMessage && <UnfriendBanner />}
    <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">{grouped.length ? grouped.map(({ message, showDay }) => <div key={message.id}>{showDay && <p className="mb-3 mt-2 text-center text-[11px] text-[#6f6888]">{dayLabel(message.createdAt)}</p>}<MessageBubble message={message} mine={message.senderId === currentUserId} /></div>) : <div className="flex h-full flex-col items-center justify-center px-6 text-center"><span className="flex size-14 items-center justify-center rounded-full bg-[#ff61bf]/10 text-2xl">👋</span><h2 className="mt-4 font-bold">Bắt đầu trò chuyện với {room.friend.fullName}</h2><p className="mt-1 max-w-sm text-sm leading-6 text-[#8f88a8]">Gửi một lời chào hoặc chia sẻ ảnh khoảnh khắc đầu tiên.</p></div>}<div ref={endRef} /></div>
    <ChatInput disabled={!room.canMessage} onSend={send} />
  </section>;
}
