"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { useChatStore } from "@/store/use-chat-store";
import type { DirectMessage } from "@/types";

type Options = { friendId: string; currentUserId: string; initialConversationId?: string; initialMessages: DirectMessage[]; canMessage: boolean };
type MessageRow = { id: string; conversation_id: string; sender_id: string; receiver_id: string; content: string | null; image_url: string | null; created_at: string };

export function useRealtimeDirectChat({ friendId, currentUserId, initialConversationId, initialMessages, canMessage }: Options) {
  const [conversationId, setConversationId] = useState(initialConversationId);
  const messages = useChatStore((state) => state.messages[friendId] ?? initialMessages);
  const setMessages = useChatStore((state) => state.setMessages);
  const addMessage = useChatStore((state) => state.addMessage);
  const replaceMessage = useChatStore((state) => state.replaceMessage);
  const markFriendRead = useChatStore((state) => state.markFriendRead);
  const touchConversation = useChatStore((state) => state.touchConversation);
  const sendingRef = useRef(false);

  useEffect(() => { setMessages(friendId, initialMessages); }, [friendId, initialMessages, setMessages]);

  const markAsRead = useCallback(async () => {
    markFriendRead(friendId);
    if (!isSupabaseConfigured) return;
    await createClient().rpc("mark_direct_chat_as_read", { target_friend_id: friendId });
  }, [friendId, markFriendRead]);

  useEffect(() => { void markAsRead(); }, [markAsRead]);

  useEffect(() => {
    if (!isSupabaseConfigured || !conversationId) return;
    const supabase = createClient();
    const channel = supabase.channel(`direct-chat:${conversationId}`).on("postgres_changes", { event: "INSERT", schema: "public", table: "direct_messages", filter: `conversation_id=eq.${conversationId}` }, (payload) => {
      void (async () => {
        const row = payload.new as MessageRow; let imageUrl: string | undefined;
        if (row.image_url) { const { data } = await supabase.storage.from("chat-attachments").createSignedUrl(row.image_url, 3600); imageUrl = data?.signedUrl; }
        addMessage(friendId, { id: row.id, conversationId: row.conversation_id, senderId: row.sender_id, receiverId: row.receiver_id, content: row.content ?? undefined, imagePath: row.image_url ?? undefined, imageUrl, createdAt: row.created_at });
        touchConversation(friendId, row.content ?? "Đã gửi một ảnh", row.created_at);
        if (row.receiver_id === currentUserId) void markAsRead();
      })();
    }).subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [addMessage, conversationId, currentUserId, friendId, markAsRead, touchConversation]);

  async function ensureConversation() {
    if (conversationId) return conversationId;
    if (!isSupabaseConfigured) { const id = `demo-${friendId}`; setConversationId(id); return id; }
    const { data, error } = await createClient().rpc("get_or_create_direct_conversation", { target_friend_id: friendId });
    if (error || !data) throw error ?? new Error("Chưa thể mở cuộc trò chuyện");
    setConversationId(String(data)); return String(data);
  }

  async function send(content: string, image?: File) {
    const text = content.trim();
    if (!canMessage || sendingRef.current || (!text && !image)) return false;
    if (text.length > 1000) { toast.error("Tin nhắn tối đa 1.000 ký tự"); return false; }
    if (image && (!['image/jpeg', 'image/png', 'image/webp'].includes(image.type) || image.size > 5 * 1024 * 1024)) { toast.error("Ảnh phải là JPG, PNG hoặc WebP và không vượt quá 5MB"); return false; }
    sendingRef.current = true; const optimisticId = `tam-${crypto.randomUUID()}`; const previewUrl = image ? URL.createObjectURL(image) : undefined;
    try {
      const id = await ensureConversation();
      addMessage(friendId, { id: optimisticId, conversationId: id, senderId: currentUserId, receiverId: friendId, content: text || undefined, imageUrl: previewUrl, createdAt: new Date().toISOString(), optimistic: true });
      if (!isSupabaseConfigured) { replaceMessage(friendId, optimisticId, { id: crypto.randomUUID(), conversationId: id, senderId: currentUserId, receiverId: friendId, content: text || undefined, imageUrl: previewUrl, createdAt: new Date().toISOString() }); return true; }
      const supabase = createClient(); let imagePath: string | undefined;
      if (image) { imagePath = `${id}/${currentUserId}/${crypto.randomUUID()}-${image.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`; const { error } = await supabase.storage.from("chat-attachments").upload(imagePath, image); if (error) throw error; }
      const { data, error } = await supabase.from("direct_messages").insert({ conversation_id: id, sender_id: currentUserId, receiver_id: friendId, content: text || null, image_url: imagePath ?? null }).select("id,conversation_id,sender_id,receiver_id,content,image_url,created_at").single();
      if (error || !data) throw error ?? new Error("Chưa thể gửi tin nhắn");
      replaceMessage(friendId, optimisticId, { id: data.id, conversationId: data.conversation_id, senderId: data.sender_id, receiverId: data.receiver_id, content: data.content ?? undefined, imagePath: data.image_url ?? undefined, imageUrl: previewUrl, createdAt: data.created_at });
      touchConversation(friendId, data.content ?? "Đã gửi một ảnh", data.created_at);
      return true;
    } catch (error) { toast.error(error instanceof Error ? error.message : "Chưa thể gửi tin nhắn"); return false; }
    finally { sendingRef.current = false; }
  }

  return { messages, send };
}

export function useDirectUnreadTotal(currentUserId: string) {
  const totalUnread = useChatStore((state) => state.totalUnread);
  const applyUnreadCounts = useChatStore((state) => state.applyUnreadCounts);
  const touchConversation = useChatStore((state) => state.touchConversation);
  useEffect(() => {
    if (!isSupabaseConfigured || !currentUserId) return;
    const supabase = createClient();
    const refresh = async () => { const { data } = await supabase.rpc("get_direct_unread_counts"); const rows = (data ?? []) as Array<{ friend_id: string; unread_count: number | string }>; applyUnreadCounts(Object.fromEntries(rows.map((row) => [row.friend_id, Number(row.unread_count)]))); };
    void refresh();
    const channel = supabase.channel(`direct-unread:${currentUserId}`).on("postgres_changes", { event: "INSERT", schema: "public", table: "direct_messages" }, (payload) => { const row = payload.new as MessageRow; const friendId = row.sender_id === currentUserId ? row.receiver_id : row.sender_id; touchConversation(friendId, row.content ?? "Đã gửi một ảnh", row.created_at); void refresh(); }).subscribe((status) => { if (status === "SUBSCRIBED") void refresh(); });
    const refreshWhenVisible = () => { if (document.visibilityState === "visible") void refresh(); };
    const refreshWhenOnline = () => void refresh();
    document.addEventListener("visibilitychange", refreshWhenVisible);
    window.addEventListener("online", refreshWhenOnline);
    const pollingTimer = window.setInterval(() => { if (document.visibilityState === "visible") void refresh(); }, 5_000);
    return () => {
      window.clearInterval(pollingTimer);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
      window.removeEventListener("online", refreshWhenOnline);
      void supabase.removeChannel(channel);
    };
  }, [applyUnreadCounts, currentUserId, touchConversation]);
  return totalUnread;
}
