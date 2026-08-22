import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getDebts } from "@/lib/debts";
import { previewDisabledMessage, previewFeatures } from "@/lib/preview-features";

export async function GET(request: Request) {
  if (!previewFeatures.debts) return NextResponse.json({ message: previewDisabledMessage }, { status: 503 });
  const url = new URL(request.url); return NextResponse.json(await getDebts(url.searchParams.get("filter") ?? "all", url.searchParams.get("profileId") ?? undefined));
}
const schema = z.object({ debtId: z.string().uuid(), expectedStatus: z.enum(["unpaid","submitted","rejected"]), nextStatus: z.enum(["submitted","confirmed","rejected"]), idempotencyKey: z.string().min(8), reason: z.string().trim().max(300).optional(), transactionReference: z.string().trim().max(100).optional(), note: z.string().trim().max(300).optional() });
export async function PATCH(request: Request) {
  if (!previewFeatures.debts) return NextResponse.json({ message: previewDisabledMessage }, { status: 503 });
  try {
    const body = schema.parse(await request.json());
    if (body.nextStatus === "rejected" && !body.reason) return NextResponse.json({ message: "Lý do từ chối là bắt buộc." }, { status: 400 });
    const supabase = await createClient(); const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return NextResponse.json({ message: "Bạn cần đăng nhập." }, { status: 401 });
    const { data, error } = await supabase.rpc("transition_debt", { target_debt_id: body.debtId, expected_status: body.expectedStatus, next_status: body.nextStatus, request_key: body.idempotencyKey, transition_reason: body.reason ?? null, transaction_ref: body.transactionReference ?? null, note: body.note ?? null });
    if (error) return NextResponse.json({ message: error.message }, { status: error.code === "40001" ? 409 : 400 });
    return NextResponse.json({ debt: data });
  } catch (error) { return NextResponse.json({ message: error instanceof Error ? error.message : "Dữ liệu chưa hợp lệ." }, { status: 400 }); }
}
