import { NextResponse } from "next/server";
import { getFriendDetail } from "@/lib/friend-detail";

export async function GET(request: Request, { params }: { params: Promise<{ profileId: string }> }) {
  const { profileId } = await params;
  const url = new URL(request.url);
  const filter = url.searchParams.get("filter") ?? "all";
  if (!["all","upcoming","awaiting_review","completed","cancelled"].includes(filter)) return NextResponse.json({ message: "Bộ lọc không hợp lệ." }, { status: 400 });
  const detail = await getFriendDetail(profileId, filter, url.searchParams.get("cursor") ?? undefined);
  if (!detail) return NextResponse.json({ message: "Không tìm thấy quan hệ bạn bè hoặc bạn không có quyền truy cập." }, { status: 404 });
  return NextResponse.json(detail);
}
