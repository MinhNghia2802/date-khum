"use client";

import { useState } from "react";
import Link from "next/link";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Profile } from "@/types";

export function SearchProfileResult({ profile }: { profile: Profile }) {
  const [status, setStatus] = useState(profile.status ?? "none");
  const [sending, setSending] = useState(false);

  async function sendRequest() {
    setSending(true);
    if (isSupabaseConfigured) {
      const response = await fetch("/api/friends", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileId: profile.id }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast.error(data.message ?? "Chưa thể gửi lời mời kết bạn");
        setSending(false);
        return;
      }
    }
    setStatus("pending");
    setSending(false);
    toast.success(`Đã gửi lời mời kết bạn tới ${profile.fullName}`);
  }

  return (
    <div className="mt-4 flex flex-col gap-3 rounded-xl border border-[#ff61bf]/20 bg-[#ff61bf]/[0.05] p-4 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar name={profile.fullName} src={profile.avatarUrl} />
        <div className="min-w-0"><p className="truncate text-sm font-semibold">{profile.fullName}</p><p className="truncate text-xs text-[#8f88a8]">{profile.username}{profile.phone ? ` · ${profile.phone}` : ""}</p></div>
      </div>
      {status === "friend" ? <Button asChild size="sm" variant="secondary"><Link href={`/friends/${profile.id}`}>Xem chi tiết</Link></Button> : status === "pending" ? <Badge variant="neutral">Đang chờ phản hồi</Badge> : <Button size="sm" onClick={() => void sendRequest()} disabled={sending}><UserPlus /> {sending ? "Đang gửi..." : "Kết bạn"}</Button>}
    </div>
  );
}
