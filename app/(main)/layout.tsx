import { AppShell } from "@/components/common/app-shell";
import { getCurrentProfile, getNotifications } from "@/lib/data";

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  const [currentUser, notifications] = await Promise.all([
    getCurrentProfile(),
    getNotifications(),
  ]);
  return <AppShell currentUser={currentUser} initialNotifications={notifications}>{children}</AppShell>;
}
