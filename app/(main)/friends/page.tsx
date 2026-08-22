import { PageHeading } from "@/components/common/page-heading";
import { FriendsManager } from "@/components/friends/friends-manager";
import { getFriendsData } from "@/lib/data";

export const metadata = { title: "Bạn bè" };

export default async function FriendsPage() {
  const data = await getFriendsData();
  return <div className="animate-float-in"><PageHeading title="Hội bạn thân" description="Tìm và kết nối bạn bè bằng số điện thoại hoặc username." /><FriendsManager initialFriends={data.friends} initialRequests={data.requests} /></div>;
}
