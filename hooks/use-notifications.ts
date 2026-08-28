"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { AppNotification } from "@/lib/data";

type NotificationRow = {
  id: string;
  title: string;
  body: string | null;
  kind: string;
  entity_id: string | null;
  read_at: string | null;
  created_at: string;
};

function mapNotification(row: NotificationRow): AppNotification {
  const href = row.kind === "date_photo_uploaded" || row.kind === "photo_added"
    ? `/history?date=${row.entity_id}`
    : row.kind.startsWith("debt_")
      ? `/debts?debt=${row.entity_id}`
      : row.kind.startsWith("date_")
        ? `/dates/${row.entity_id}`
        : "/friends";
  return { id: row.id, title: row.title, detail: row.body ?? "Vừa xong", unread: !row.read_at, href, kind: row.kind, createdAt: new Date(row.created_at).getTime() };
}

export function useNotifications(profileId: string, initial: AppNotification[]) {
  const router = useRouter();
  const [notifications, setNotifications] = useState(initial);
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => { setNotifications(initial); }, [initial]);

  const refreshNotifications = useCallback(async () => {
    if (!isSupabaseConfigured || !profileId) return;
    try {
      const response = await fetch("/api/notifications", { cache: "no-store" });
      if (!response.ok) return;
      const data = await response.json() as { notifications?: AppNotification[] };
      setNotifications(data.notifications ?? []);
    } catch {
      // Mất mạng tạm thời: giữ nguyên state và thử lại ở nhịp kế tiếp.
    }
  }, [profileId]);

  useEffect(() => {
    if (!isSupabaseConfigured || !profileId) return;
    const supabase = createClient();
    const scheduleServerRefresh = () => {
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = setTimeout(() => router.refresh(), 250);
    };
    const channel = supabase
      .channel(`notifications:${profileId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications", filter: `recipient_id=eq.${profileId}` }, (payload) => {
        const notification = mapNotification(payload.new as NotificationRow);
        setNotifications((items) => items.some((item) => item.id === notification.id) ? items : [notification, ...items]);
        toast.info(notification.title, { description: notification.detail });
        void refreshNotifications();
        scheduleServerRefresh();
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED") void refreshNotifications();
      });

    const refreshWhenVisible = () => { if (document.visibilityState === "visible") void refreshNotifications(); };
    const refreshWhenOnline = () => void refreshNotifications();
    document.addEventListener("visibilitychange", refreshWhenVisible);
    window.addEventListener("online", refreshWhenOnline);
    void refreshNotifications();
    const pollingTimer = window.setInterval(() => { if (document.visibilityState === "visible") void refreshNotifications(); }, 5_000);

    return () => {
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
      window.clearInterval(pollingTimer);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
      window.removeEventListener("online", refreshWhenOnline);
      void supabase.removeChannel(channel);
    };
  }, [profileId, refreshNotifications, router]);

  async function markRead(id: string) {
    setNotifications((items) => items.map((item) => item.id === id ? { ...item, unread: false } : item));
    if (isSupabaseConfigured) await createClient().from("notifications").update({ read_at: new Date().toISOString() }).eq("id", id);
  }
  return { notifications, markRead };
}
