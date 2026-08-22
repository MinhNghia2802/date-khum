"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { HeartHandshake } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import type { Profile } from "@/types";

const ROTATION_INTERVAL_MS = 10_000;

export function TopFriendshipScoreCard({ friends }: { friends: Profile[] }) {
  const topFriends = useMemo(() => [...friends]
    .sort((first, second) => (second.friendshipScore ?? 0) - (first.friendshipScore ?? 0) || first.fullName.localeCompare(second.fullName, "vi"))
    .slice(0, 5), [friends]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (topFriends.length <= 1) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const stop = () => { if (timer) clearInterval(timer); timer = undefined; };
    const start = () => {
      stop();
      timer = setInterval(() => setActiveIndex((index) => (index + 1) % topFriends.length), ROTATION_INTERVAL_MS);
    };
    const handleVisibility = () => { if (document.hidden) stop(); else start(); };
    start();
    document.addEventListener("visibilitychange", handleVisibility);
    return () => { stop(); document.removeEventListener("visibilitychange", handleVisibility); };
  }, [topFriends.length]);

  const activeFriend = topFriends[activeIndex];

  const content = (
    <Card className="h-full p-4 sm:p-5" aria-live="polite">
      <div className="flex h-full items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-[#938ca9] sm:text-sm">Điểm gắn kết</p>
          {activeFriend ? (
            <div key={activeFriend.id} className="mt-2 flex animate-float-in items-center gap-3">
              <Avatar name={activeFriend.fullName} src={activeFriend.avatarUrl} className="size-10" />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#f2ede3]">{activeFriend.fullName}</p>
                <p className="mt-0.5 truncate text-[11px] text-[#77708f]">{activeFriend.username}</p>
                <p className="mt-1 text-xs font-semibold text-emerald-300">{activeFriend.friendshipScore ?? 0} điểm</p>
              </div>
            </div>
          ) : <p className="mt-3 text-sm text-[#77708f]">Chưa có điểm gắn kết</p>}
        </div>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
          <HeartHandshake className="size-4 sm:size-5" />
        </span>
      </div>
    </Card>
  );

  if (!activeFriend) return content;

  return (
    <Link
      href={`/friends/${activeFriend.id}`}
      aria-label={`Xem chi tiết điểm gắn kết với ${activeFriend.fullName}`}
      className="group block h-full rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[#ff61bf] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1c1540]"
    >
      {content}
    </Link>
  );
}
