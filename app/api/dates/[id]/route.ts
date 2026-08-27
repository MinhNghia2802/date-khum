import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("respond"), response: z.enum(["accepted", "declined"]) }),
  z.object({ action: z.literal("status"), status: z.enum(["completed", "cancelled"]), reason: z.string().trim().max(300).optional() }).superRefine((value, context) => { if (value.status === "cancelled" && !value.reason) context.addIssue({ code: "custom", path: ["reason"], message: "Lý do hủy là bắt buộc." }); }),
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
    } else {
      const { data: date, error: dateError } = await supabase.from("dates").select("creator_id,status").eq("id", id).maybeSingle();
      if (dateError) throw dateError;
      if (!date) return NextResponse.json({ message: "Không tìm thấy cuộc hẹn." }, { status: 404 });
      if (date.creator_id !== auth.user.id) return NextResponse.json({ message: "Chỉ người tạo mới có thể cập nhật kết quả cuộc hẹn." }, { status: 403 });
      if (body.status === "completed" && date.status !== "upcoming" && date.status !== "awaiting_review") return NextResponse.json({ message: "Chỉ có thể hoàn thành cuộc hẹn đang sắp diễn ra hoặc chờ đánh giá." }, { status: 409 });
      const { data: updatedDate, error } = await supabase.from("dates").update({ status: body.status, cancellation_reason: body.status === "cancelled" ? body.reason : null, updated_at: new Date().toISOString() }).eq("id", id).eq("creator_id", auth.user.id).eq("status", date.status).select("id").maybeSingle();
      if (error) throw error;
      if (!updatedDate) return NextResponse.json({ message: "Trạng thái cuộc hẹn vừa thay đổi. Vui lòng tải lại trang." }, { status: 409 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Thao tác chưa hợp lệ." }, { status: 400 });
  }
}
