import { PageHeading } from "@/components/common/page-heading";
import { HistoryBrowser } from "@/components/dates/history-browser";
import { getProfilePhotos } from "@/lib/data";

export const metadata = { title: "Kỷ niệm" };

export default async function HistoryPage() {
  const photos = await getProfilePhotos(0);
  return <div className="animate-float-in"><PageHeading title="Kỷ niệm" description="Gom lại những khoảnh khắc đáng nhớ theo từng cuộc hẹn." /><HistoryBrowser photos={photos} /></div>;
}
