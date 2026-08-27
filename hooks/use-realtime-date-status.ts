"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { DateStatus } from "@/types";

type DateStatusRow = { id?: string; status?: DateStatus };

export function useRealtimeDateStatus(profileId: string) {
  const router = useRouter();
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured || !profileId) return;
    const supabase = createClient();
    const channel = supabase
      .channel(`date-status:${profileId}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "dates" }, (payload) => {
        const previous = payload.old as DateStatusRow;
        const current = payload.new as DateStatusRow;
        if (!current.status || (previous.status && previous.status === current.status)) return;
        if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
        refreshTimerRef.current = setTimeout(() => router.refresh(), 200);
      })
      .subscribe();

    return () => {
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
      void supabase.removeChannel(channel);
    };
  }, [profileId, router]);
}
