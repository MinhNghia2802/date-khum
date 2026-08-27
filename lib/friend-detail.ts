import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { DateStatus, FriendDetail, SharedDate } from "@/types";

export async function getFriendDetail(profileId: string, filter = "all", cursor?: string): Promise<FriendDetail | null> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user || auth.user.id === profileId) return null;
  const { data: relation } = await supabase.from("friendships").select("id,requester_id,addressee_id,responded_at")
    .eq("status", "accepted").or(`and(requester_id.eq.${auth.user.id},addressee_id.eq.${profileId}),and(requester_id.eq.${profileId},addressee_id.eq.${auth.user.id})`).maybeSingle();
  if (!relation) return null;

  const [profileResult, scoreResult, streakResult, myParticipantResult, friendParticipantResult] = await Promise.all([
    supabase.from("profiles").select("id,full_name,username,phone,avatar_url").eq("id", profileId).single(),
    supabase.from("friendship_scores").select("score").eq("user_low_id", [auth.user.id, profileId].sort()[0]).eq("user_high_id", [auth.user.id, profileId].sort()[1]).maybeSingle(),
    supabase.from("friendship_streaks").select("current_streak,longest_streak,last_qualified_week").eq("user_low_id", [auth.user.id, profileId].sort()[0]).eq("user_high_id", [auth.user.id, profileId].sort()[1]).maybeSingle(),
    supabase.from("date_participants").select("date_id,response").eq("profile_id", auth.user.id),
    supabase.from("date_participants").select("date_id,response").eq("profile_id", profileId),
  ]);
  if (!profileResult.data) return null;
  const myMap = new Map((myParticipantResult.data ?? []).map((row) => [row.date_id, row.response]));
  const friendMap = new Map((friendParticipantResult.data ?? []).map((row) => [row.date_id, row.response]));
  const commonIds = [...myMap.keys()].filter((id) => friendMap.has(id));
  let dates: Array<Record<string, unknown>> = [];
  if (commonIds.length) {
    let query = supabase.from("dates").select("id,title,starts_at,status,creator_id,date_participants(profile_id,response,profiles(id,full_name,username,avatar_url))").in("id", commonIds).order("starts_at", { ascending: false }).limit(11);
    if (filter !== "all") query = query.eq("status", filter);
    if (cursor) query = query.lt("starts_at", cursor);
    const { data } = await query;
    dates = (data ?? []) as unknown as Array<Record<string, unknown>>;
  }
  const { data: allCommonDates } = commonIds.length ? await supabase.from("dates").select("id,status,date_participants(profile_id,response)").in("id", commonIds) : { data: [] };
  const completed = (allCommonDates ?? []).filter((date) => date.status === "completed" && (date.date_participants ?? []).some((p) => p.profile_id === auth.user!.id && p.response === "accepted") && (date.date_participants ?? []).some((p) => p.profile_id === profileId && p.response === "accepted")).length;
  const hasMore = dates.length > 10;
  const visible = dates.slice(0, 10).map((date) => ({
    id: String(date.id), title: String(date.title), startsAt: String(date.starts_at), status: String(date.status) as DateStatus,
    creatorId: String(date.creator_id), currentResponse: myMap.get(String(date.id)) ?? "pending", friendResponse: friendMap.get(String(date.id)) ?? "pending",
    participantCount: Array.isArray(date.date_participants) ? date.date_participants.length : 0,
    participants: (Array.isArray(date.date_participants) ? date.date_participants : []).map((participant) => {
      const item = participant as Record<string, unknown>; const nested = Array.isArray(item.profiles) ? item.profiles[0] : item.profiles; const profile = nested as Record<string, unknown> | undefined;
      return { id: String(item.profile_id), fullName: String(profile?.full_name ?? "Thành viên"), username: String(profile?.username ?? "@thanhvien"), avatarUrl: profile?.avatar_url ? String(profile.avatar_url) : undefined };
    }),
  })) satisfies SharedDate[];
  const joined = relation.responded_at ?? new Date().toISOString();
  const vnDate = (value: string | Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(value));
  const friendshipDays = Math.max(0, Math.floor((Date.parse(`${vnDate(new Date())}T00:00:00Z`) - Date.parse(`${vnDate(joined)}T00:00:00Z`)) / 86400000));
  const streak = streakResult.data;
  const currentWeek = new Date(); currentWeek.setUTCDate(currentWeek.getUTCDate() - ((currentWeek.getUTCDay() + 6) % 7));
  const activeStreak = streak?.last_qualified_week && Date.parse(streak.last_qualified_week) >= currentWeek.getTime() - 7 * 86400000 ? streak.current_streak : 0;
  return {
    friend: { id: profileResult.data.id, fullName: profileResult.data.full_name, username: profileResult.data.username, phone: profileResult.data.phone, avatarUrl: profileResult.data.avatar_url ?? undefined },
    friendshipId: relation.id, friendsSince: joined, friendshipDays, friendshipScore: scoreResult.data?.score ?? 0,
    currentStreak: activeStreak, longestStreak: streak?.longest_streak ?? 0, totalSharedDates: commonIds.length, completedSharedDates: completed,
    sharedDates: visible, nextCursor: hasMore ? visible.at(-1)?.startsAt : undefined,
  };
}
