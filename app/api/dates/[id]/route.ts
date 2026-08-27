import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const dateOnlySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày hẹn chưa hợp lệ.").refine((value) => {
  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
}, "Ngày hẹn chưa hợp lệ.");
const vietnamTimestamp = (date: string, time = "00:00") => `${date}T${time}:00+07:00`;

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("respond"), response: z.enum(["accepted", "declined"]) }),
  z.object({ action: z.literal("status"), status: z.enum(["completed", "cancelled"]), reason: z.string().trim().max(300).optional() }).superRefine((value, context) => { if (value.status === "cancelled" && !value.reason) context.addIssue({ code: "custom", path: ["reason"], message: "Lý do hủy là bắt buộc." }); }),
  z.object({
    action: z.literal("update"),
    title: z.string().trim().min(1).max(100),
    description: z.string().trim().max(500),
    startsAt: dateOnlySchema,
    dressCode: z.array(z.enum(["Đen", "Trắng", "Đỏ", "Xanh dương", "Xanh lá", "Vàng", "Hồng", "Cam", "Tím", "Nâu", "Xám", "Be", "Navy"])).max(3),
    participantIds: z.array(z.string().uuid()),
    activities: z.array(z.object({ id: z.string().uuid(), title: z.string().trim().min(1).max(120), location: z.string().trim().max(300).nullish(), referenceUrl: z.string().trim().url().or(z.literal("")).nullish(), startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).or(z.literal("")).nullish() })),
  }).superRefine((value, context) => {
    if (new Set(value.participantIds).size !== value.participantIds.length) context.addIssue({ code: "custom", path: ["participantIds"], message: "Danh sách thành viên bị trùng." });
    if (new Set(value.activities.map((item) => item.id)).size !== value.activities.length) context.addIssue({ code: "custom", path: ["activities"], message: "Danh sách hoạt động bị trùng." });
  }),
]);

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const [{ id }, body] = await Promise.all([params, request.json().then((value) => schema.parse(value))]);
    const supabase = await createClient();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return NextResponse.json({ message: "Bạn cần đăng nhập." }, { status: 401 });
    if (body.action === "respond") {
      const { error } = await supabase.from("date_participants").update({ response: body.response, responded_at: new Date().toISOString() }).eq("date_id", id).eq("profile_id", auth.user.id);
      if (error) throw error;
    } else if (body.action === "status") {
      const { data: date, error: dateError } = await supabase.from("dates").select("creator_id,status").eq("id", id).maybeSingle();
      if (dateError) throw dateError;
      if (!date) return NextResponse.json({ message: "Không tìm thấy cuộc hẹn." }, { status: 404 });
      if (date.creator_id !== auth.user.id) return NextResponse.json({ message: "Chỉ người tạo mới có thể cập nhật kết quả cuộc hẹn." }, { status: 403 });
      if (body.status === "completed" && date.status !== "upcoming" && date.status !== "awaiting_review") return NextResponse.json({ message: "Chỉ có thể hoàn thành cuộc hẹn đang sắp diễn ra hoặc chờ đánh giá." }, { status: 409 });
      if (body.status === "cancelled" && (date.status === "completed" || date.status === "cancelled")) return NextResponse.json({ message: "Cuộc hẹn đã kết thúc nên không thể hủy." }, { status: 409 });
      const { data: updatedDate, error } = await supabase.from("dates").update({ status: body.status, cancellation_reason: body.status === "cancelled" ? body.reason : null, updated_at: new Date().toISOString() }).eq("id", id).eq("creator_id", auth.user.id).eq("status", date.status).select("id").maybeSingle();
      if (error) throw error;
      if (!updatedDate) return NextResponse.json({ message: "Trạng thái cuộc hẹn vừa thay đổi. Vui lòng tải lại trang." }, { status: 409 });
    } else {
      const { data: date, error: dateError } = await supabase.from("dates").select("creator_id,status,starts_at").eq("id", id).maybeSingle();
      if (dateError) throw dateError;
      if (!date) return NextResponse.json({ message: "Không tìm thấy cuộc hẹn." }, { status: 404 });
      if (date.creator_id !== auth.user.id) return NextResponse.json({ message: "Chỉ người tạo mới có thể chỉnh sửa cuộc hẹn." }, { status: 403 });
      if (date.status !== "pending" && date.status !== "upcoming") return NextResponse.json({ message: "Cuộc hẹn ở trạng thái hiện tại không thể chỉnh sửa." }, { status: 409 });

      const [{ data: existingParticipants, error: participantReadError }, { data: existingActivities, error: activityReadError }] = await Promise.all([
        supabase.from("date_participants").select("profile_id,response").eq("date_id", id),
        supabase.from("activities").select("id").eq("date_id", id),
      ]);
      if (participantReadError || activityReadError) throw participantReadError ?? activityReadError;
      const requestedParticipantIds = new Set(body.participantIds);
      const acceptedIds = (existingParticipants ?? []).filter((item) => item.response === "accepted" && item.profile_id !== auth.user!.id).map((item) => item.profile_id);
      if (acceptedIds.some((profileId) => !requestedParticipantIds.has(profileId))) return NextResponse.json({ message: "Không thể xóa thành viên đã xác nhận tham gia." }, { status: 409 });

      const { error: updateError } = await supabase.from("dates").update({ title: body.title, description: body.description || null, starts_at: vietnamTimestamp(body.startsAt), ends_at: null, dress_code: body.dressCode, updated_at: new Date().toISOString() }).eq("id", id).eq("creator_id", auth.user.id).in("status", ["pending", "upcoming"]);
      if (updateError) throw updateError;

      const reinviteIds = (existingParticipants ?? []).filter((item) => item.response === "declined" && requestedParticipantIds.has(item.profile_id)).map((item) => item.profile_id);
      const removableIds = (existingParticipants ?? []).filter((item) => item.profile_id !== auth.user!.id && item.response !== "accepted" && (!requestedParticipantIds.has(item.profile_id) || reinviteIds.includes(item.profile_id))).map((item) => item.profile_id);
      const existingParticipantIds = new Set((existingParticipants ?? []).map((item) => item.profile_id));
      const addedIds = body.participantIds.filter((profileId) => !existingParticipantIds.has(profileId) || reinviteIds.includes(profileId));
      if (removableIds.length) { const { error } = await supabase.from("date_participants").delete().eq("date_id", id).in("profile_id", removableIds); if (error) throw error; }
      if (addedIds.length) { const { error } = await supabase.from("date_participants").insert(addedIds.map((profileId) => ({ date_id: id, profile_id: profileId, response: "pending" }))); if (error) throw error; }

      const existingActivityIds = new Set((existingActivities ?? []).map((item) => item.id));
      const requestedActivityIds = new Set(body.activities.map((item) => item.id));
      const removedActivityIds = [...existingActivityIds].filter((activityId) => !requestedActivityIds.has(activityId));
      if (removedActivityIds.length) { const { error } = await supabase.from("activities").delete().eq("date_id", id).in("id", removedActivityIds); if (error) throw error; }
      if (body.activities.length) {
        const rows = body.activities.map((item, position) => ({ id: item.id, date_id: id, title: item.title, location_name: item.location || null, reference_url: item.referenceUrl || null, starts_at: item.startTime ? vietnamTimestamp(body.startsAt, item.startTime) : null, position }));
        const { error } = await supabase.from("activities").upsert(rows, { onConflict: "id" }); if (error) throw error;
      }
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Thao tác chưa hợp lệ." }, { status: 400 });
  }
}
