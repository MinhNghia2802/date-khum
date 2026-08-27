import { PageHeading } from "@/components/common/page-heading";
import { DebtsManager } from "@/components/expenses/debts-manager";
import { getCurrentProfile } from "@/lib/data";
import { getDebts } from "@/lib/debts";

export const metadata = { title: "Quản lý sổ nợ" };

export default async function DebtsPage() {
  const [profile, result] = await Promise.all([getCurrentProfile(), getDebts("all")]);
  return <div className="animate-float-in"><PageHeading title="Quản lý sổ nợ" description="Theo dõi, chia sẻ và đối soát chi tiêu cùng bạn bè." /><DebtsManager initialDebts={result.debts} currentUserId={result.currentUserId ?? profile.id} /></div>;
}
