import { notFound } from "next/navigation";
import { FriendDetailView } from "@/components/friends/friend-detail-view";
import { getFriendDetail } from "@/lib/friend-detail";

export const metadata = { title: "Chi tiết bạn bè" };
export default async function FriendProfilePage({ params }: { params: Promise<{ profileId: string }> }) {
  const { profileId } = await params;
  const detail = await getFriendDetail(profileId);
  if (!detail) notFound();
  return <FriendDetailView initialDetail={detail} />;
}
