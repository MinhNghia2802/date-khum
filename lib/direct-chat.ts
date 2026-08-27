import "server-only";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getFriendsData } from "@/lib/data";
import type { DirectChatRoomData, DirectConversation, DirectMessage, Profile } from "@/types";

const mapProfile = (row: Record<string, unknown>): Profile => ({ id: String(row.id), fullName: String(row.full_name ?? "Người bạn"), username: String(row.username ?? "@banbe"), avatarUrl: row.avatar_url ? String(row.avatar_url) : undefined });

export async function getDirectConversations(): Promise<{ conversations: DirectConversation[]; currentUserId: string }> {
  const { friends } = await getFriendsData();
  if (!isSupabaseConfigured) return { conversations: friends.map((friend) => ({ friend, unreadCount: 0 })), currentUserId: "me" };
  const supabase = await createClient(); const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { conversations: [], currentUserId: "" };
  const { data } = await supabase.rpc("get_direct_conversation_list");
  const rows = (data ?? []) as Array<Record<string, unknown>>;
  const rowByFriend = new Map(rows.map((row) => [String(row.friend_id), row]));
  const conversations = friends.map((friend) => { const row = rowByFriend.get(friend.id); return { conversationId: row?.conversation_id ? String(row.conversation_id) : undefined, friend, lastMessage: row?.last_message ? String(row.last_message) : row?.last_image_url ? "Đã gửi một ảnh" : undefined, lastMessageAt: row?.last_message_at ? String(row.last_message_at) : undefined, unreadCount: Number(row?.unread_count ?? 0) }; }).sort((a, b) => (b.lastMessageAt ?? "").localeCompare(a.lastMessageAt ?? "") || a.friend.fullName.localeCompare(b.friend.fullName, "vi"));
  return { conversations, currentUserId: auth.user.id };
}

export async function getDirectChatRoom(friendId: string): Promise<DirectChatRoomData | null> {
  if (!isSupabaseConfigured) return { friend: { id: friendId, fullName: "Người bạn", username: "@banbe" }, messages: [], canMessage: true };
  const supabase = await createClient(); const { data: auth } = await supabase.auth.getUser();
  if (!auth.user || friendId === auth.user.id) return null;
  const [{ data: friend }, { data: friendship }, { data: conversations }] = await Promise.all([
    supabase.from("profiles").select("id,full_name,username,avatar_url").eq("id", friendId).maybeSingle(),
    supabase.from("friendships").select("id").eq("status", "accepted").or(`and(requester_id.eq.${auth.user.id},addressee_id.eq.${friendId}),and(requester_id.eq.${friendId},addressee_id.eq.${auth.user.id})`).maybeSingle(),
    supabase.from("direct_conversations").select("id").or(`and(user_low_id.eq.${auth.user.id},user_high_id.eq.${friendId}),and(user_low_id.eq.${friendId},user_high_id.eq.${auth.user.id})`).maybeSingle(),
  ]);
  if (!friend || (!friendship && !conversations)) return null;
  let messages: DirectMessage[] = [];
  if (conversations) {
    const { data } = await supabase.from("direct_messages").select("id,conversation_id,sender_id,receiver_id,content,image_url,created_at").eq("conversation_id", conversations.id).order("created_at", { ascending: true }).limit(300);
    messages = await Promise.all((data ?? []).map(async (item) => { let imageUrl: string | undefined; if (item.image_url) { const { data: signed } = await supabase.storage.from("chat-attachments").createSignedUrl(item.image_url, 3600); imageUrl = signed?.signedUrl; } return { id: item.id, conversationId: item.conversation_id, senderId: item.sender_id, receiverId: item.receiver_id, content: item.content ?? undefined, imagePath: item.image_url ?? undefined, imageUrl, createdAt: item.created_at }; }));
  }
  return { conversationId: conversations?.id, friend: mapProfile(friend), messages, canMessage: Boolean(friendship) };
}
