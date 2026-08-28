import { MessageCircle } from "lucide-react";
import { ConversationList } from "./conversation-list";
import { DirectChatRoom } from "./direct-chat-room";
import type { DirectChatRoomData, DirectConversation } from "@/types";

export function ChatCenter({ conversations, currentUserId, room }: { conversations: DirectConversation[]; currentUserId: string; room?: DirectChatRoomData }) {
  return <div className="glass mx-auto grid h-[calc(100dvh-10.5rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] min-h-[28rem] w-full min-w-0 max-w-6xl overflow-hidden rounded-2xl lg:h-[calc(100dvh-132px)] lg:min-h-[540px] lg:grid-cols-[360px_minmax(0,1fr)]">
    <div className={room ? "hidden min-w-0 lg:block" : "min-h-0 min-w-0"}><ConversationList initialConversations={conversations} activeFriendId={room?.friend.id} /></div>
    <div className={room ? "min-h-0" : "hidden min-h-0 lg:flex lg:items-center lg:justify-center"}>{room ? <DirectChatRoom room={room} currentUserId={currentUserId} /> : <div className="max-w-sm px-6 text-center"><span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-[#ff61bf]/10 text-[#ff8bce]"><MessageCircle className="size-8" /></span><h2 className="mt-4 text-lg font-bold">Chọn một người bạn để trò chuyện</h2><p className="mt-2 text-sm leading-6 text-[#8f88a8]">Tin nhắn và những khoảnh khắc riêng tư sẽ xuất hiện tại đây.</p></div>}</div>
  </div>;
}
