"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, MessageCircle, Search, UserMinus, UserPlus, X } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Profile } from "@/types";

export function FriendsManager({ initialFriends, initialRequests }: { initialFriends: Profile[]; initialRequests: Profile[] }) {
  const [query, setQuery] = useState("");
  const [friends, setFriends] = useState(initialFriends);
  const [requests, setRequests] = useState(initialRequests);
  const [searchResult, setSearchResult] = useState<Profile | null>(null);
  const [searching, setSearching] = useState(false);

  async function search() {
    if (query.trim().length < 3) { toast.info("Nhập ít nhất 3 ký tự để tìm kiếm nhé"); return; }
    if (!isSupabaseConfigured) { setSearchResult({ id: "search", fullName: "Ngọc Hân", username: "@ngochan", phone: "0925 ••• 741", status: "none" }); return; }
    setSearching(true);
    const response = await fetch(`/api/friends?q=${encodeURIComponent(query.trim())}`);
    const data = await response.json();
    setSearching(false);
    if (!response.ok) { toast.error(data.message ?? "Chưa tìm thấy người bạn này"); return; }
    setSearchResult(data.profile ?? null);
    if (!data.profile) toast.info("Không tìm thấy tài khoản phù hợp");
  }

  async function acceptRequest(person: Profile) {
    if (isSupabaseConfigured && person.friendshipId) {
      const response = await fetch("/api/friends", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ friendshipId: person.friendshipId, response: "accepted" }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) { toast.error(data.message ?? "Chưa thể chấp nhận lời mời"); return; }
    }
    setRequests((items) => items.filter((item) => item.id !== person.id));
    setFriends((items) => [...items, { ...person, status: "friend", friendshipScore: 0 }]);
    toast.success(`Bạn và ${person.fullName} đã trở thành bạn bè!`);
  }

  async function declineRequest(person: Profile) {
    if (isSupabaseConfigured && person.friendshipId) {
      const response = await fetch("/api/friends", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ friendshipId: person.friendshipId, response: "declined" }) });
      if (!response.ok) { toast.error("Chưa thể từ chối lời mời lúc này"); return; }
    }
    setRequests((items) => items.filter((item) => item.id !== person.id));
    toast.success("Đã từ chối lời mời kết bạn");
  }

  async function sendRequest(person: Profile) {
    if (isSupabaseConfigured) {
      const response = await fetch("/api/friends", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ profileId: person.id }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) { toast.error(data.message ?? "Chưa thể gửi lời mời"); return; }
    }
    setSearchResult(null);
    toast.success("Đã gửi lời mời kết bạn", { description: `Bạn sẽ nhận thông báo khi ${person.fullName} phản hồi.` });
  }

  async function removeFriend(person: Profile) {
    if (isSupabaseConfigured && person.friendshipId) {
      const response = await fetch(`/api/friends?id=${person.friendshipId}`, { method: "DELETE" });
      if (!response.ok) { toast.error("Chưa thể hủy kết bạn lúc này"); return; }
    }
    setFriends((items) => items.filter((item) => item.id !== person.id));
    toast.success(`Đã hủy kết bạn với ${person.fullName}`);
  }

  return (
    <div className="space-y-6">
      <Card className="p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1"><Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#77708f]" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nhập số điện thoại hoặc @username" className="pl-10" /></div>
          <Button onClick={search} disabled={searching}>{searching ? "Đang tìm..." : "Tìm bạn"}</Button>
        </div>
        {searchResult && (
          <div className="mt-4 flex flex-col gap-3 rounded-xl border border-[#ff61bf]/20 bg-[#ff61bf]/[0.05] p-4 sm:flex-row sm:items-center">
            <div className="flex flex-1 items-center gap-3"><Avatar name={searchResult.fullName} /><div><p className="text-sm font-semibold">{searchResult.fullName}</p><p className="text-xs text-[#8f88a8]">{searchResult.username} · {searchResult.phone}</p></div></div>
            {searchResult.status === "friend" ? <div className="flex gap-2"><Button asChild size="sm"><Link href={`/chat/${searchResult.id}`}><MessageCircle /> Nhắn tin</Link></Button><Button asChild size="sm" variant="secondary"><Link href={`/friends/${searchResult.id}`}>Xem chi tiết</Link></Button></div> : searchResult.status === "pending" ? <Badge variant="neutral">Đang chờ phản hồi</Badge> : <Button size="sm" onClick={() => sendRequest(searchResult)}><UserPlus /> Kết bạn</Button>}
          </div>
        )}
      </Card>

      {requests.length > 0 && (
        <section>
          <div className="mb-3 flex items-center gap-2"><h2 className="font-bold">Lời mời kết bạn</h2><Badge variant="pink">{requests.length}</Badge></div>
          <div className="grid auto-rows-fr gap-3 md:grid-cols-2">
            {requests.map((person) => (
              <Card key={person.id} className="flex h-full items-center gap-3 p-4">
                <Avatar name={person.fullName} />
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{person.fullName}</p><p className="text-xs text-[#8f88a8]">{person.username}</p></div>
                <Button variant="ghost" size="icon" aria-label={`Từ chối ${person.fullName}`} onClick={() => void declineRequest(person)}><X /></Button>
                <Button size="icon" aria-label={`Chấp nhận ${person.fullName}`} onClick={() => acceptRequest(person)}><Check /></Button>
              </Card>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="mb-3 flex items-center justify-between"><div><h2 className="font-bold">Hội bạn của bạn</h2><p className="mt-1 text-xs text-[#8f88a8]">{friends.length} người bạn</p></div></div>
        <div className="grid auto-rows-fr gap-3 md:grid-cols-2 xl:grid-cols-3">
          {friends.map((person) => (
            <Card key={person.id} className="group flex h-full items-center gap-3 p-4">
              <Avatar name={person.fullName} className="size-11" />
              <Link href={`/friends/${person.id}`} className="min-w-0 flex-1 rounded-lg"><p className="truncate text-sm font-semibold">{person.fullName}</p><p className="mt-0.5 text-xs text-[#8f88a8]">{person.username} · {person.phone}</p><p className="mt-2 text-xs font-medium text-[#ff8bce]">{person.friendshipScore} điểm gắn kết</p></Link>
              <Button asChild variant="ghost" size="icon"><Link href={`/chat/${person.id}`} aria-label={`Nhắn tin với ${person.fullName}`}><MessageCircle /></Link></Button>
              <Button variant="ghost" size="icon" className="opacity-70 sm:opacity-0 sm:group-hover:opacity-100" aria-label={`Hủy kết bạn với ${person.fullName}`} onClick={() => removeFriend(person)}><UserMinus /></Button>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
