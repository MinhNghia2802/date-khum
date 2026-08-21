import { PageHeading } from "@/components/common/page-heading";
import { CreateDateForm } from "@/components/dates/create-date-form";
import { getFriendsData } from "@/lib/data";

export const metadata = { title: "Tạo cuộc hẹn" };

export default async function CreateDatePage() {
  const { friends } = await getFriendsData();
  return <div className="animate-float-in"><PageHeading eyebrow="Lên kèo mới" title="Hẹn nhau đi đâu khum?" description="Chỉ cần vài bước để cả hội có một kế hoạch thật chỉnh chu." /><CreateDateForm friends={friends} /></div>;
}
