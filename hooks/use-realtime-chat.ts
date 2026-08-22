"use client";

import { useEffect, useRef, useState } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";

export type ChatMessage = { id: string; date_id: string; sender_id: string; content: string; created_at: string };

export function useRealtimeChat(dateId: string, initialMessages: ChatMessage[]) {
  const [messages, setMessages] = useState(initialMessages);
  const clientRef = useRef<ReturnType<typeof createClient> | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const supabase = createClient();
    clientRef.current = supabase;
    void supabase.from("messages").select("id,date_id,sender_id,content,created_at").eq("date_id", dateId).order("created_at", { ascending: true }).limit(200).then(({ data }) => {
      if (data) setMessages(data as ChatMessage[]);
    });
    const channel = supabase.channel(`date-chat:${dateId}`).on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `date_id=eq.${dateId}` }, (payload) => {
      const message = payload.new as ChatMessage;
      setMessages((items) => items.some((item) => item.id === message.id) ? items : [...items, message]);
    }).subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [dateId]);

  async function send(content: string, senderId: string) {
    const text = content.trim();
    if (!text) return false;
    if (!clientRef.current) {
      setMessages((items) => [...items, { id: crypto.randomUUID(), date_id: dateId, sender_id: senderId, content: text, created_at: new Date().toISOString() }]);
      return true;
    }
    const { data, error } = await clientRef.current.from("messages").insert({ date_id: dateId, sender_id: senderId, content: text }).select().single();
    if (error) return false;
    const message = data as ChatMessage;
    setMessages((items) => items.some((item) => item.id === message.id) ? items : [...items, message]);
    return true;
  }

  return { messages, send };
}
