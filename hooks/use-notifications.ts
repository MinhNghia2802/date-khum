"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { AppNotification } from "@/lib/data";

export function useNotifications(profileId: string, initial: AppNotification[]) {
  const router = useRouter();
  const [notifications, setNotifications] = useState(initial);
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setNotifications(initial);
  }, [initial]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const supabase = createClient();
    const channel = supabase.channel(`notifications:${profileId}`).on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications", filter: `recipient_id=eq.${profileId}` }, (payload) => {
      const row = payload.new as { id: string; title: string; body?: string; kind: string; entity_id?: string };
      const href = row.kind.startsWith("debt_") ? `/debts?debt=${row.entity_id}` : row.kind.startsWith("date_") ? `/dates/${row.entity_id}` : "/friends";
      setNotifications((items) => items.some((item) => item.id === row.id) ? items : [{ id: row.id, title: row.title, detail: row.body ?? "Vừa xong", unread: true, href }, ...items]);
      toast.info(row.title, { description: row.body ?? "Bạn vừa nhận được một thông báo mới." });
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = setTimeout(() => router.refresh(), 250);
    }).subscribe();
    return () => {
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
      void supabase.removeChannel(channel);
    };
  }, [profileId, router]);

  async function markRead(id: string) {
    setNotifications((items) => items.map((item) => item.id === id ? { ...item, unread: false } : item));
    if (isSupabaseConfigured) await createClient().from("notifications").update({ read_at: new Date().toISOString() }).eq("id", id);
  }
  return { notifications, markRead };
}
