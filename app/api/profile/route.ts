import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({ fullName: z.string().trim().min(1).max(80), username: z.string().regex(/^@[a-zA-Z0-9._]{3,}$/), avatarUrl: z.string().url().optional() });

export async function PATCH(request: Request) {
  try {
    const body = schema.parse(await request.json());
    const supabase = await createClient();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return NextResponse.json({ message: "Bạn cần đăng nhập." }, { status: 401 });
    const values: Record<string, string> = { full_name: body.fullName, username: body.username.toLowerCase(), updated_at: new Date().toISOString() };
    if (body.avatarUrl) values.avatar_url = body.avatarUrl;
    const { error } = await supabase.from("profiles").update(values).eq("id", auth.user.id);
    if (error) return NextResponse.json({ message: error.code === "23505" ? "Username này đã có người sử dụng." : error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Thông tin chưa hợp lệ." }, { status: 400 });
  }
}
