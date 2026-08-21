import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

function maskPhone(phone: string) {
  return phone.length >= 7 ? `${phone.slice(0, 4)} ••• ${phone.slice(-3)}` : phone;
}

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim();
  if (!query || query.length < 3) return NextResponse.json({ message: "Từ khóa phải có ít nhất 3 ký tự." }, { status: 400 });
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ message: "Bạn cần đăng nhập." }, { status: 401 });
  const normalized = query.startsWith("@") ? query.toLowerCase() : query;
  const { data, error } = await supabase.from("profiles").select("id,full_name,username,phone,avatar_url").neq("id", auth.user.id).or(`username.ilike.%${normalized}%,phone.ilike.%${query.replace(/\s/g, "")}%`).limit(1).maybeSingle();
  if (error) return NextResponse.json({ message: error.message }, { status: 400 });
  return NextResponse.json({ profile: data ? { id: data.id, fullName: data.full_name, username: data.username, phone: maskPhone(data.phone), avatarUrl: data.avatar_url, status: "none" } : null });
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
