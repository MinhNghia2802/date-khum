import { PageHeading } from "@/components/common/page-heading";
import { ProfileSettings } from "@/components/profile/profile-settings";
import { getCurrentProfile } from "@/lib/data";

export const metadata = { title: "Cài đặt tài khoản" };

export default async function SettingsPage() {
  const profile = await getCurrentProfile();
  return <div className="animate-float-in"><PageHeading title="Cài đặt tài khoản" description="Quản lý thông tin, bảo mật và tài khoản nhận tiền của bạn." /><ProfileSettings profile={profile} /></div>;
}
