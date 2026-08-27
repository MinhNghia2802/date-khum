import { ChatCenter } from "@/components/chat/chat-center";
import { getDirectConversations } from "@/lib/direct-chat";

export const metadata = { title: "Trò chuyện" };

export default async function ChatPage() {
  const data = await getDirectConversations();
  return <div className="animate-float-in"><ChatCenter conversations={data.conversations} currentUserId={data.currentUserId} /></div>;
}
