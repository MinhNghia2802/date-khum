import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const activitySchema = z.object({ title: z.string().min(1), location: z.string().optional(), referenceUrl: z.string().optional(), startTime: z.string().optional() });
const dressColors = ["Đen","Trắng","Đỏ","Xanh dương","Xanh lá","Vàng","Hồng","Cam","Tím","Nâu","Xám","Be","Navy"] as const;
const dateSchema = z.object({ title: z.string().trim().min(1).max(80), description: z.string().max(500), startsAt: z.string().datetime({ local: true }), endsAt: z.string().datetime({ local: true }), participantIds: z.array(z.string().uuid()).min(1), dressCode: z.array(z.enum(dressColors)).max(3), activities: z.array(activitySchema) }).superRefine((value, context) => {
  if (new Date(value.endsAt) <= new Date(value.startsAt)) context.addIssue({ code: "custom", path: ["endsAt"], message: "Thời gian kết thúc phải sau thời gian bắt đầu." });
  if (new Set(value.participantIds).size !== value.participantIds.length) context.addIssue({ code: "custom", path: ["participantIds"], message: "Danh sách người tham gia bị trùng." });
});

export async function POST(request: Request) {
  try {
    const body = dateSchema.parse(await request.json());
    const supabase = await createClient();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return NextResponse.json({ message: "Bạn cần đăng nhập để tạo cuộc hẹn." }, { status: 401 });

    const { data: plan, error } = await supabase.from("dates").insert({ creator_id: auth.user.id, title: body.title, description: body.description || null, starts_at: body.startsAt, ends_at: body.endsAt, dress_code: body.dressCode }).select("id").single();
    if (error || !plan) throw error ?? new Error("Không tạo được cuộc hẹn");

    const participantRows = [auth.user.id, ...body.participantIds].map((profileId) => ({ date_id: plan.id, profile_id: profileId, response: profileId === auth.user!.id ? "accepted" : "pending" }));
    const activityRows = body.activities.map((item, index) => ({ date_id: plan.id, title: item.title, location_name: item.location || null, reference_url: item.referenceUrl || null, starts_at: item.startTime ? `${body.startsAt.slice(0, 10)}T${item.startTime}:00` : null, position: index }));
    const [{ error: participantsError }, { error: activitiesError }] = await Promise.all([supabase.from("date_participants").insert(participantRows), activityRows.length ? supabase.from("activities").insert(activityRows) : Promise.resolve({ error: null })]);
    if (participantsError || activitiesError) throw participantsError ?? activitiesError;
    return NextResponse.json({ id: plan.id }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Dữ liệu cuộc hẹn chưa hợp lệ.";
    return NextResponse.json({ message }, { status: 400 });
  }
}
