import { notFound, redirect } from "next/navigation";
import { PageHeading } from "@/components/common/page-heading";
import { EditDateForm } from "@/components/dates/edit-date-form";
import { getCurrentProfile, getDatePlan, getFriendsData } from "@/lib/data";

export const metadata = { title: "Chỉnh sửa cuộc hẹn" };

export default async function EditDatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [plan, profile, friendData] = await Promise.all([getDatePlan(id), getCurrentProfile(), getFriendsData()]);
  if (!plan) notFound();
  if (plan.creatorId !== profile.id || !["pending", "upcoming"].includes(plan.status)) redirect(`/dates/${id}`);
  return <div className="mx-auto max-w-4xl animate-float-in"><PageHeading eyebrow="Quản lý cuộc hẹn" title="Chỉnh sửa cuộc hẹn" description="Cập nhật kế hoạch mà không làm mất phản hồi của thành viên đã tham gia." /><EditDateForm plan={plan} friends={friendData.friends} /></div>;
}
