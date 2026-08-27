import { notFound } from "next/navigation";
import { DateDetail } from "@/components/dates/date-detail";
import { getCurrentProfile, getDatePlan } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function DateDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [plan, currentUser] = await Promise.all([getDatePlan(id), getCurrentProfile()]);
  if (!plan) notFound();
  return <DateDetail plan={plan} currentUser={currentUser} />;
}
