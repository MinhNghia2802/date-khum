import { notFound } from "next/navigation";
import { ChatCenter } from "@/components/chat/chat-center";
import { getDirectChatRoom, getDirectConversations } from "@/lib/direct-chat";

export const metadata = { title: "Trò chuyện riêng" };

export default async function DirectChatPage({ params }: { params: Promise<{ friendId: string }> }) {
  const { friendId } = await params;
  const [list, room] = await Promise.all([getDirectConversations(), getDirectChatRoom(friendId)]);
  if (!room) notFound();
  return <div className="animate-float-in"><ChatCenter conversations={list.conversations} currentUserId={list.currentUserId} room={room} /></div>;
}
