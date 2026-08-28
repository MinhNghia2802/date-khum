"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export function useRealtimeFriendRequests(profileId: string, initialCount: number) {
  const [pendingRequestsCount, setPendingRequestsCount] = useState(initialCount);

  useEffect(() => {
    setPendingRequestsCount(initialCount);
  }, [initialCount]);

  const refreshCount = useCallback(async () => {
    if (!isSupabaseConfigured || !profileId) return;
    const { count, error } = await createClient()
      .from("friendships")
      .select("id", { count: "exact", head: true })
      .eq("addressee_id", profileId)
      .eq("status", "pending");

    if (!error) setPendingRequestsCount(count ?? 0);
  }, [profileId]);

  useEffect(() => {
    if (!isSupabaseConfigured || !profileId) return;
    const supabase = createClient();
    const channel = supabase
      .channel(`friend-requests:${profileId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "friendships", filter: `addressee_id=eq.${profileId}` },
        () => void refreshCount(),
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "friendships", filter: `addressee_id=eq.${profileId}` },
        () => void refreshCount(),
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "friendships" },
        () => void refreshCount(),
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [profileId, refreshCount]);

  return pendingRequestsCount;
}
