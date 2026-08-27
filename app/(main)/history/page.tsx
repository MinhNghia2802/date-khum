import { PageHeading } from "@/components/common/page-heading";
import { HistoryBrowser } from "@/components/dates/history-browser";
import { getDatePlans, getProfilePhotos } from "@/lib/data";

export const metadata = { title: "Kỷ niệm" };

export default async function HistoryPage() {
  const [dates, photos] = await Promise.all([getDatePlans(), getProfilePhotos(24)]);
  return <div className="animate-float-in"><PageHeading title="Kỷ niệm & Lịch sử" description="Xem lại những khoảnh khắc và các cuộc hẹn đáng nhớ cùng hội bạn." /><HistoryBrowser dates={dates} photos={photos} /></div>;
}
