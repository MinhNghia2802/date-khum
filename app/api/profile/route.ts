import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({ fullName: z.string().trim().min(1).max(80), username: z.string().regex(/^@[a-zA-Z0-9._]{3,}$/), avatarUrl: z.string().url().optional(), bankQrUrl: z.string().url().optional(), bankCode: z.string().trim().max(20).optional(), bankAccountNumber: z.string().trim().max(30).optional(), bankAccountName: z.string().trim().max(100).optional() });

export async function PATCH(request: Request) {
  try {
    const body = schema.parse(await request.json());
    const supabase = await createClient();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return NextResponse.json({ message: "Bạn cần đăng nhập." }, { status: 401 });
    const values: Record<string, string> = { full_name: body.fullName, username: body.username.toLowerCase(), updated_at: new Date().toISOString() };
    if (body.avatarUrl) values.avatar_url = body.avatarUrl;
    if (body.bankQrUrl) values.bank_qr_url = body.bankQrUrl;
    const { error } = await supabase.from("profiles").update(values).eq("id", auth.user.id);
    if (error) return NextResponse.json({ message: error.code === "23505" ? "Username này đã có người sử dụng." : error.message }, { status: 400 });
    const bankValues = [body.bankCode, body.bankAccountNumber, body.bankAccountName];
    if (bankValues.some((value) => value !== undefined)) {
      if (bankValues.every((value) => value?.trim())) {
        const { error: bankError } = await supabase.from("bank_accounts").upsert({ profile_id: auth.user.id, bank_code: body.bankCode!.trim().toUpperCase(), account_number: body.bankAccountNumber!.trim(), account_name: body.bankAccountName!.trim().toUpperCase(), updated_at: new Date().toISOString() });
        if (bankError) return NextResponse.json({ message: bankError.message }, { status: 400 });
      } else if (bankValues.some((value) => value?.trim())) return NextResponse.json({ message: "Vui lòng nhập đủ ngân hàng, số tài khoản và tên chủ tài khoản." }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Thông tin chưa hợp lệ." }, { status: 400 });
  }
}
