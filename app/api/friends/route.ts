import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { normalizeVietnamPhone, toVietnamLocalPhone } from "@/lib/utils";

function maskPhone(phone: string) {
  const localPhone = toVietnamLocalPhone(phone);
  return localPhone.length >= 7 ? `${localPhone.slice(0, 4)} ••• ${localPhone.slice(-3)}` : localPhone;
}

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim();
  if (!query || query.length < 3) return NextResponse.json({ message: "Từ khóa phải có ít nhất 3 ký tự." }, { status: 400 });
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ message: "Bạn cần đăng nhập." }, { status: 401 });
  const phoneDigits = query.replace(/\D/g, "");
  const isPhoneQuery = phoneDigits.length >= 9;
  const baseQuery = supabase.from("profiles").select("id,full_name,username,phone,avatar_url").neq("id", auth.user.id);
  const result = isPhoneQuery
    ? await baseQuery.in("phone", Array.from(new Set([
        toVietnamLocalPhone(query),
        normalizeVietnamPhone(query),
        normalizeVietnamPhone(query).replace(/^\+/, ""),
        phoneDigits.replace(/^0/, ""),
      ]))).limit(1).maybeSingle()
    : await baseQuery.ilike("username", `%${query.toLowerCase()}%`).limit(1).maybeSingle();
  const { data, error } = result;
  if (error) return NextResponse.json({ message: error.message }, { status: 400 });
  if (!data) return NextResponse.json({ profile: null });
  const { data: relation } = await supabase.from("friendships").select("id,status").or(`and(requester_id.eq.${auth.user.id},addressee_id.eq.${data.id}),and(requester_id.eq.${data.id},addressee_id.eq.${auth.user.id})`).maybeSingle();
  const pair = [auth.user.id, data.id].sort();
  const { data: score } = await supabase.from("friendship_scores").select("score").eq("user_low_id", pair[0]).eq("user_high_id", pair[1]).maybeSingle();
  return NextResponse.json({ profile: { id: data.id, fullName: data.full_name, username: data.username, phone: maskPhone(data.phone), avatarUrl: data.avatar_url, friendshipScore: score?.score ?? 0, friendshipId: relation?.id, status: relation?.status === "accepted" ? "friend" : relation?.status === "pending" ? "pending" : "none" } });
}

export async function POST(request: Request) {
  const body = z.object({ profileId: z.string().uuid() }).parse(await request.json());
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ message: "Bạn cần đăng nhập." }, { status: 401 });
  const { error } = await supabase.from("friendships").insert({ requester_id: auth.user.id, addressee_id: body.profileId, status: "pending" });
  if (error) return NextResponse.json({ message: error.message }, { status: 400 });
  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function PATCH(request: Request) {
  const body = z.object({ friendshipId: z.string().uuid(), response: z.enum(["accepted", "declined"]) }).parse(await request.json());
  const supabase = await createClient();
  const { error } = await supabase.from("friendships").update({ status: body.response, responded_at: new Date().toISOString() }).eq("id", body.friendshipId);
  if (error) return NextResponse.json({ message: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ message: "Thiếu mã quan hệ bạn bè." }, { status: 400 });
  const supabase = await createClient();
  const { error } = await supabase.from("friendships").delete().eq("id", id);
  if (error) return NextResponse.json({ message: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
