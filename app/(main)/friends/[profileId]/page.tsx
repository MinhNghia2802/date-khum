import { notFound } from "next/navigation";
import { FriendDetailView } from "@/components/friends/friend-detail-view";
import { getFriendDetail } from "@/lib/friend-detail";
import { getDebts } from "@/lib/debts";

export const metadata = { title: "Chi tiết bạn bè" };
export default async function FriendProfilePage({ params }: { params: Promise<{ profileId: string }> }) {
  const { profileId } = await params;
  const [detail, debtResult] = await Promise.all([getFriendDetail(profileId), getDebts("all", profileId)]);
  if (!detail) notFound();
  return <FriendDetailView initialDetail={detail} initialDebts={debtResult.debts} currentUserId={debtResult.currentUserId ?? ""} />;
}
