import "server-only";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { currentUser, dates as demoDates, friends as demoFriends, pendingRequests } from "@/lib/demo-data";
import type { DatePlan, Profile } from "@/types";

export type AppNotification = { id: string; title: string; detail: string; unread: boolean };

function mapProfile(row: Record<string, unknown>): Profile {
  return {
    id: String(row.id),
    fullName: String(row.full_name ?? "Người dùng Date khum?"),
    username: String(row.username ?? "@banmoi"),
    phone: row.phone ? String(row.phone) : undefined,
    avatarUrl: row.avatar_url ? String(row.avatar_url) : undefined,
  };
}

export async function getCurrentProfile(): Promise<Profile> {
  if (!isSupabaseConfigured) return currentUser;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return currentUser;
  const { data } = await supabase.from("profiles").select("id, full_name, username, phone, avatar_url").eq("id", auth.user.id).maybeSingle();
  return data ? mapProfile(data) : currentUser;
}

export async function getNotifications(): Promise<AppNotification[]> {
  if (!isSupabaseConfigured) return (await import("@/lib/demo-data")).notifications;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return [];
  const { data } = await supabase.from("notifications").select("id,title,body,read_at,created_at").order("created_at", { ascending: false }).limit(20);
  return (data ?? []).map((item) => ({ id: item.id, title: item.title, detail: item.body ?? new Intl.DateTimeFormat("vi-VN", { hour: "2-digit", minute: "2-digit" }).format(new Date(item.created_at)), unread: !item.read_at }));
}

export async function getFriendsData(): Promise<{ friends: Profile[]; requests: Profile[] }> {
  if (!isSupabaseConfigured) return { friends: demoFriends, requests: pendingRequests };
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { friends: [], requests: [] };
  const { data: relations } = await supabase.from("friendships").select("id, requester_id, addressee_id, status").or(`requester_id.eq.${auth.user.id},addressee_id.eq.${auth.user.id}`);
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

export async function getDatePlans(): Promise<DatePlan[]> {
  if (!isSupabaseConfigured) return demoDates;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const { data } = await supabase.from("dates").select("id,title,description,starts_at,ends_at,status,creator_id,dress_code,date_participants(profile_id,response,profiles(id,full_name,username,phone,avatar_url)),activities(id,title,location_name,reference_url,starts_at,position,activity_votes(profile_id))").order("starts_at", { ascending: false });
  return (data ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description ?? undefined,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    status: row.status,
    creatorId: row.creator_id,
    dressCode: row.dress_code ?? [],
    participants: (row.date_participants ?? []).filter((item) => item.response !== "declined").map((item) => mapProfile((Array.isArray(item.profiles) ? item.profiles[0] : item.profiles) as Record<string, unknown>)),
    activities: (row.activities ?? []).sort((a: { position: number }, b: { position: number }) => a.position - b.position).map((item: { id: string; title: string; location_name?: string; reference_url?: string; starts_at?: string; activity_votes?: { profile_id: string }[] }) => ({ id: item.id, title: item.title, location: item.location_name, referenceUrl: item.reference_url, startTime: item.starts_at ? new Date(item.starts_at).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) : undefined, votes: item.activity_votes?.length ?? 0, hasVoted: item.activity_votes?.some((vote) => vote.profile_id === auth.user?.id) ?? false })),
  })) as DatePlan[];
}

export async function getDatePlan(id: string): Promise<DatePlan | undefined> {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    await supabase.rpc("refresh_date_status", { target_date_id: id });
  }
  const plans = await getDatePlans();
  return plans.find((item) => item.id === id);
}
