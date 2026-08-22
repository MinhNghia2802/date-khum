"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { AppNotification } from "@/lib/data";

export function useNotifications(profileId: string, initial: AppNotification[]) {
  const [notifications, setNotifications] = useState(initial);
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const supabase = createClient();
    const channel = supabase.channel(`notifications:${profileId}`).on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications", filter: `recipient_id=eq.${profileId}` }, (payload) => {
      const row = payload.new as { id: string; title: string; body?: string; kind: string; entity_id?: string };
      const href = row.kind.startsWith("debt_") ? `/debts?debt=${row.entity_id}` : row.kind.startsWith("date_") ? `/dates/${row.entity_id}` : "/friends";
      setNotifications((items) => items.some((item) => item.id === row.id) ? items : [{ id: row.id, title: row.title, detail: row.body ?? "Vừa xong", unread: true, href }, ...items]);
    }).subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [profileId]);

  async function markRead(id: string) {
    setNotifications((items) => items.map((item) => item.id === id ? { ...item, unread: false } : item));
    if (isSupabaseConfigured) await createClient().from("notifications").update({ read_at: new Date().toISOString() }).eq("id", id);
  }
  return { notifications, markRead };
}
