"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { MessageCircle, Search } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useChatStore } from "@/store/use-chat-store";
import type { DirectConversation } from "@/types";

function timeLabel(value?: string) {
  if (!value) return "";
  const date = new Date(value); const now = new Date();
  if (date.toDateString() === now.toDateString()) return new Intl.DateTimeFormat("vi-VN", { hour: "2-digit", minute: "2-digit" }).format(date);
  return new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit" }).format(date);
}

export function ConversationList({ initialConversations, activeFriendId }: { initialConversations: DirectConversation[]; activeFriendId?: string }) {
  const [query, setQuery] = useState("");
  const conversations = useChatStore((state) => state.conversations);
  const setConversations = useChatStore((state) => state.setConversations);
  useEffect(() => { setConversations(initialConversations); }, [initialConversations, setConversations]);
  const source = conversations.length || !initialConversations.length ? conversations : initialConversations;
  const visible = useMemo(() => { const normalized = query.trim().toLocaleLowerCase("vi-VN"); return normalized ? source.filter((item) => item.friend.fullName.toLocaleLowerCase("vi-VN").includes(normalized) || item.friend.username.toLocaleLowerCase("vi-VN").includes(normalized)) : source; }, [query, source]);
  return <aside className="flex h-full min-h-0 flex-col border-white/[0.07] lg:border-r">
    <div className="border-b border-white/[0.07] p-4"><h1 className="flex items-center gap-2 text-xl font-extrabold"><MessageCircle className="size-5 text-[#ff61bf]" /> Trò chuyện</h1><div className="relative mt-4"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#77708f]" /><Input value={query} onChange={(event) => setQuery(event.target.value)} className="pl-9" placeholder="Tìm bạn bè..." aria-label="Tìm bạn bè để trò chuyện" /></div></div>
    <div className="min-h-0 flex-1 overflow-y-auto p-2">{visible.length ? visible.map((item) => <Link key={item.friend.id} href={`/chat/${item.friend.id}`} className={cn("grid grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-3 rounded-xl p-3 outline-none transition-[background-color,color] duration-200 ease-out hover:bg-white/[0.05] focus-visible:ring-2 focus-visible:ring-[#ff61bf]/70 motion-reduce:transition-none", activeFriendId === item.friend.id && "bg-[#ff61bf]/10")}><Avatar name={item.friend.fullName} src={item.friend.avatarUrl} className="size-11" /><span className="min-w-0"><span className="block truncate text-sm font-semibold text-[#f2ede3]">{item.friend.fullName}</span><span className={cn("mt-1 block truncate text-xs", item.unreadCount ? "font-semibold text-[#f2ede3]" : "text-[#8f88a8]")}>{item.lastMessage ?? item.friend.username}</span></span><span className="flex min-w-8 flex-col items-end gap-1.5"><span className="text-[10px] text-[#77708f]">{timeLabel(item.lastMessageAt)}</span><span className={cn("flex min-w-5 items-center justify-center rounded-full bg-[#ff61bf] px-1.5 py-0.5 text-[10px] font-bold text-[#1c1540] transition-opacity duration-200 ease-out motion-reduce:transition-none", item.unreadCount ? "opacity-100" : "opacity-0")} aria-label={item.unreadCount ? `${item.unreadCount} tin chưa đọc` : undefined}>{item.unreadCount > 99 ? "99+" : item.unreadCount}</span></span></Link>) : <div className="flex h-48 flex-col items-center justify-center px-6 text-center"><MessageCircle className="size-7 text-[#ff8bce]" /><p className="mt-3 text-sm font-semibold">Chưa có người bạn phù hợp</p><p className="mt-1 text-xs leading-5 text-[#8f88a8]">Kết bạn để bắt đầu những cuộc trò chuyện riêng tư.</p></div>}</div>
  </aside>;
}
