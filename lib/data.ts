import "server-only";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { currentUser, dates as demoDates, friends as demoFriends, pendingRequests } from "@/lib/demo-data";
import { normalizeVietnamPhone, toVietnamLocalPhone } from "@/lib/utils";
import type { DatePlan, FriendshipStreak, Profile } from "@/types";

export type AppNotification = { id: string; title: string; detail: string; unread: boolean; href: string; kind: string; createdAt: number };
export type ProfilePhoto = { id: string; dateId: string; url: string; name: string; dateTitle: string; dateStartsAt: string };

function normalizeDateStatus(status: string): DatePlan["status"] {
  if (status === "confirmed") return "upcoming";
  if (status === "in_progress") return "awaiting_review";
  if (status === "failed") return "cancelled";
  if (status === "pending" || status === "upcoming" || status === "awaiting_review" || status === "completed" || status === "cancelled") return status;
  return "pending";
}

function mapProfile(row: Record<string, unknown>): Profile {
  return {
    id: String(row.id),
    fullName: String(row.full_name ?? "Người dùng Date khum?"),
    username: String(row.username ?? "@banmoi"),
    phone: row.phone ? toVietnamLocalPhone(String(row.phone)) : undefined,
    avatarUrl: row.avatar_url ? String(row.avatar_url) : undefined,
  };
}

export async function getCurrentProfile(): Promise<Profile> {
  if (!isSupabaseConfigured) return currentUser;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return currentUser;
  const [{ data }, { data: bank }] = await Promise.all([supabase.from("profiles").select("id, full_name, username, phone, avatar_url").eq("id", auth.user.id).maybeSingle(), supabase.from("bank_accounts").select("bank_code,account_number,account_name").eq("profile_id", auth.user.id).maybeSingle()]);
  return data ? { ...mapProfile(data), bankCode: bank?.bank_code, bankAccountNumber: bank?.account_number, bankAccountName: bank?.account_name } : currentUser;
}

export async function getFriendshipStreaks(): Promise<FriendshipStreak[]> {
  if (!isSupabaseConfigured) {
    return demoFriends.slice(0, 3).map((friend, index) => ({
      friend,
      currentStreak: 3 - index,
      longestStreak: 5 - index,
      lastQualifiedWeek: "2026-08-17",
    }));
  }
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_my_friendship_streaks");
  if (error) return [];
  return (data ?? []).map((row: Record<string, unknown>) => ({
    friend: {
      id: String(row.friend_id),
      fullName: String(row.full_name),
      username: String(row.username),
      avatarUrl: row.avatar_url ? String(row.avatar_url) : undefined,
    },
    currentStreak: Number(row.current_streak),
    longestStreak: Number(row.longest_streak),
    lastQualifiedWeek: String(row.last_qualified_week),
  }));
}

export async function getNotifications(): Promise<AppNotification[]> {
  if (!isSupabaseConfigured) return (await import("@/lib/demo-data")).notifications.map((item) => ({ ...item, kind: "general", createdAt: 0 }));
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return [];
  const { data } = await supabase.from("notifications").select("id,title,body,kind,entity_id,read_at,created_at").order("created_at", { ascending: false }).limit(20);
  return (data ?? []).map((item) => {
    const href = item.kind === "date_photo_uploaded" || item.kind === "photo_added"
      ? `/history?date=${item.entity_id}`
      : item.kind.startsWith("debt_")
        ? `/debts?debt=${item.entity_id}`
        : item.kind.startsWith("date_")
          ? `/dates/${item.entity_id}`
          : "/friends";
    return { id: item.id, title: item.title, detail: item.body ?? new Intl.DateTimeFormat("vi-VN", { hour: "2-digit", minute: "2-digit" }).format(new Date(item.created_at)), unread: !item.read_at, href, kind: item.kind, createdAt: new Date(item.created_at).getTime() };
  });
}

export async function getPendingFriendRequestsCount(): Promise<number> {
  if (!isSupabaseConfigured) return pendingRequests.length;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return 0;
  const { count, error } = await supabase
    .from("friendships")
    .select("id", { count: "exact", head: true })
    .eq("addressee_id", auth.user.id)
    .eq("status", "pending");
  return error ? 0 : count ?? 0;
}

export async function getFriendsData(): Promise<{ friends: Profile[]; requests: Profile[] }> {
  if (!isSupabaseConfigured) return { friends: demoFriends, requests: pendingRequests };
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { friends: [], requests: [] };
  const { data: relations } = await supabase.from("friendships").select("id, requester_id, addressee_id, status, created_at").or(`requester_id.eq.${auth.user.id},addressee_id.eq.${auth.user.id}`).order("created_at", { ascending: false });
  const ids = Array.from(new Set((relations ?? []).map((row) => row.requester_id === auth.user!.id ? row.addressee_id : row.requester_id)));
  if (!ids.length) return { friends: [], requests: [] };
  const { data: profiles } = await supabase.from("profiles").select("id, full_name, username, phone, avatar_url").in("id", ids);
  const profileMap = new Map((profiles ?? []).map((row) => [row.id, mapProfile(row)]));
  const scorePairs = (relations ?? []).filter((row) => row.status === "accepted").map((row) => ({ low: [row.requester_id, row.addressee_id].sort()[0], high: [row.requester_id, row.addressee_id].sort()[1] }));
  let scores: { user_low_id: string; user_high_id: string; score: number }[] = [];
  if (scorePairs.length) {
    const { data } = await supabase.from("friendship_scores").select("user_low_id,user_high_id,score").or(scorePairs.map((pair) => `and(user_low_id.eq.${pair.low},user_high_id.eq.${pair.high})`).join(","));
    scores = data ?? [];
  }
  const accepted = (relations ?? []).filter((row) => row.status === "accepted").map((row) => {
    const otherId = row.requester_id === auth.user!.id ? row.addressee_id : row.requester_id;
    const profile = profileMap.get(otherId)!;
    const score = scores.find((item) => item.user_low_id === [auth.user!.id, otherId].sort()[0] && item.user_high_id === [auth.user!.id, otherId].sort()[1])?.score ?? 0;
    return { ...profile, friendshipScore: score, status: "friend" as const, friendshipId: row.id } as Profile & { friendshipId: string };
  });
  const requests = (relations ?? []).filter((row) => row.status === "pending" && row.addressee_id === auth.user!.id).map((row) => ({ ...profileMap.get(row.requester_id)!, status: "pending" as const, friendshipId: row.id } as Profile & { friendshipId: string }));
  return { friends: accepted, requests };
}

/** Search one profile by username or phone, including people who are not friends yet. */
export async function searchProfile(query: string): Promise<Profile | undefined> {
  const trimmedQuery = query.trim();
  if (trimmedQuery.length < 3) return undefined;
  if (!isSupabaseConfigured) {
    const normalized = trimmedQuery.toLocaleLowerCase("vi-VN");
    return demoFriends.find((friend) => friend.username.toLocaleLowerCase("vi-VN").includes(normalized) || friend.phone?.includes(trimmedQuery)) ?? { id: "search", fullName: "Ngọc Hân", username: "@ngochan", phone: "0925 ••• 741", status: "none" };
  }
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return undefined;
  const phoneDigits = trimmedQuery.replace(/\D/g, "");
  const phoneCandidates = Array.from(new Set([toVietnamLocalPhone(trimmedQuery), normalizeVietnamPhone(trimmedQuery), normalizeVietnamPhone(trimmedQuery).replace(/^\+/, ""), phoneDigits.replace(/^0/, "")]));
  const baseQuery = supabase.from("profiles").select("id,full_name,username,phone,avatar_url").neq("id", auth.user.id);
  const result = phoneDigits.length >= 9
    ? await baseQuery.in("phone", phoneCandidates).limit(1).maybeSingle()
    : await baseQuery.ilike("username", `%${trimmedQuery.toLowerCase()}%`).limit(1).maybeSingle();
  if (result.error || !result.data) return undefined;
  const { data: relation } = await supabase.from("friendships").select("id,status").or(`and(requester_id.eq.${auth.user.id},addressee_id.eq.${result.data.id}),and(requester_id.eq.${result.data.id},addressee_id.eq.${auth.user.id})`).maybeSingle();
  const profile = mapProfile(result.data);
  return { ...profile, friendshipId: relation?.id, status: relation?.status === "accepted" ? "friend" : relation?.status === "pending" ? "pending" : "none" };
}

export async function getDatePlans(): Promise<DatePlan[]> {
  if (!isSupabaseConfigured) return demoDates;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (auth.user) await supabase.rpc("refresh_my_date_statuses");
  const { data } = await supabase.from("dates").select("id,title,description,starts_at,status,creator_id,dress_code,date_participants(profile_id,response,profiles(id,full_name,username,phone,avatar_url)),activities(id,title,location_name,reference_url,starts_at,position,activity_votes(profile_id))").order("starts_at", { ascending: false });
  return (data ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description ?? undefined,
    startsAt: row.starts_at,
    status: normalizeDateStatus(String(row.status)),
    creatorId: row.creator_id,
    dressCode: row.dress_code ?? [],
    participants: (row.date_participants ?? []).filter((item) => item.response !== "declined").map((item) => ({ ...mapProfile((Array.isArray(item.profiles) ? item.profiles[0] : item.profiles) as Record<string, unknown>), participantResponse: item.response })),
    activities: (row.activities ?? []).sort((a: { position: number }, b: { position: number }) => a.position - b.position).map((item: { id: string; title: string; location_name?: string | null; reference_url?: string | null; starts_at?: string | null; activity_votes?: { profile_id: string }[] }) => ({ id: item.id, title: item.title, location: item.location_name ?? undefined, referenceUrl: item.reference_url ?? undefined, startTime: item.starts_at ? new Date(item.starts_at).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) : undefined, votes: item.activity_votes?.length ?? 0, hasVoted: item.activity_votes?.some((vote) => vote.profile_id === auth.user?.id) ?? false })),
  })) as DatePlan[];
}

export async function getProfilePhotos(limit = 8): Promise<ProfilePhoto[]> {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return [];
  let query = supabase.from("date_photos").select("id,date_id,storage_path,created_at,dates(title,starts_at)").order("created_at", { ascending: false });
  if (limit > 0) query = query.limit(limit);
  const { data, error } = await query;
  if (error || !data?.length) return [];
  const photos = await Promise.all(data.map(async (photo) => {
    const { data: signed } = await supabase.storage.from("date-photos").createSignedUrl(photo.storage_path, 3600);
    const date = Array.isArray(photo.dates) ? photo.dates[0] : photo.dates;
    return signed?.signedUrl ? { id: String(photo.id), dateId: String(photo.date_id), url: signed.signedUrl, name: photo.storage_path.split("/").pop() ?? "Ảnh kỷ niệm", dateTitle: date?.title ?? "Cuộc hẹn", dateStartsAt: date?.starts_at ?? photo.created_at } : undefined;
  }));
  return photos.filter((photo): photo is ProfilePhoto => Boolean(photo));
}

export async function getDatePlan(id: string): Promise<DatePlan | undefined> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    await supabase.rpc("refresh_date_status", { target_date_id: id });
  }
  const plans = await getDatePlans();
  return plans.find((item) => item.id === id);
}
