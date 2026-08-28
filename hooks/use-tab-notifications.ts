"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import type { AppNotification } from "@/lib/data";

const TAB_ROUTES = ["/dates", "/friends", "/debts", "/history"] as const;
type TabRoute = (typeof TAB_ROUTES)[number];
type LastViewed = Partial<Record<TabRoute, number>>;

const notificationKinds: Record<TabRoute, Set<string>> = {
  "/dates": new Set(["date_invite", "date_invitation", "date_accepted", "date_declined", "date_updated", "date_cancelled", "date_status", "date_reminder"]),
  "/friends": new Set(["friend_request", "friend_accepted", "friend_declined", "friend_response"]),
  "/debts": new Set(["debt_created", "debt_submitted", "debt_confirmed", "debt_rejected", "debt_status"]),
  "/history": new Set(["date_photo_uploaded", "photo_added"]),
};

export function useTabNotifications(userId: string, notifications: AppNotification[], unreadChatCount: number) {
  const pathname = usePathname();
  const storageKey = `date_khum_tab_last_viewed_${userId}`;
  const [lastViewed, setLastViewed] = useState<LastViewed>({});

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      setLastViewed(saved ? JSON.parse(saved) as LastViewed : {});
    } catch {
      setLastViewed({});
    }
  }, [storageKey]);

  const markTabAsViewed = useCallback((href: string) => {
    if (!TAB_ROUTES.includes(href as TabRoute)) return;
    const route = href as TabRoute;
    setLastViewed((current) => {
      const next = { ...current, [route]: Date.now() };
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Local storage có thể bị khóa trong chế độ duyệt riêng tư.
      }
      return next;
    });
  }, [storageKey]);

  useEffect(() => {
    const activeRoute = TAB_ROUTES.find((route) => pathname.startsWith(route));
    if (activeRoute) markTabAsViewed(activeRoute);
  }, [markTabAsViewed, pathname]);

  const notifiedTabs = useMemo(() => new Set(TAB_ROUTES.filter((route) => notifications.some((notification) => {
    if (!notification.unread || notification.createdAt <= (lastViewed[route] ?? 0)) return false;
    return notificationKinds[route].has(notification.kind) || notification.href.startsWith(route);
  }))), [lastViewed, notifications]);

  const hasTabNotification = useCallback((href: string) => href === "/chat" ? unreadChatCount > 0 : notifiedTabs.has(href as TabRoute), [notifiedTabs, unreadChatCount]);

  return { hasTabNotification, markTabAsViewed };
}
