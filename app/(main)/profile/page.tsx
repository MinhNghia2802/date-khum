import { PageHeading } from "@/components/common/page-heading";
import { ProfileSettings } from "@/components/profile/profile-settings";
import { getCurrentProfile } from "@/lib/data";

export const metadata = { title: "Cá nhân" };

export default async function ProfilePage() {
  const profile = await getCurrentProfile();
  return <div className="animate-float-in"><PageHeading title="Trang cá nhân" description="Quản lý thông tin và bảo mật tài khoản của bạn." /><ProfileSettings profile={profile} /></div>;
}
