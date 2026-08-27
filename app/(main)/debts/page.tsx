import { PageHeading } from "@/components/common/page-heading";
import { DebtsManager } from "@/components/expenses/debts-manager";
import { getCurrentProfile } from "@/lib/data";
import { getDebts } from "@/lib/debts";

export const metadata = { title: "Quản lý công nợ" };

export default async function DebtsPage() {
  const [profile, result] = await Promise.all([getCurrentProfile(), getDebts("all")]);
  return <div className="animate-float-in"><PageHeading title="Quản lý công nợ" description="Theo dõi, chia sẻ và đối soát công nợ chi tiêu cùng bạn bè." /><DebtsManager initialDebts={result.debts} currentUserId={result.currentUserId ?? profile.id} /></div>;
}
