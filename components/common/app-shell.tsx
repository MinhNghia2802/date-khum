"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  Bell,
  CalendarDays,
  ChevronDown,
  Clock3,
  Home,
  LogOut,
  Plus,
  Search,
  Settings,
  Sparkles,
  UserRound,
  UsersRound,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Profile } from "@/types";
import type { AppNotification } from "@/lib/data";
import { useNotifications } from "@/hooks/use-notifications";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Logo } from "./logo";

const navigation = [
  { href: "/dashboard", label: "Tổng quan", icon: Home },
  { href: "/dates", label: "Cuộc hẹn", icon: CalendarDays },
  { href: "/friends", label: "Bạn bè", icon: UsersRound },
  { href: "/history", label: "Kỷ niệm", icon: Clock3 },
  { href: "/profile", label: "Cá nhân", icon: UserRound },
];

function isActive(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === href;
  return pathname.startsWith(href);
}

export function AppShell({ children, currentUser, initialNotifications }: { children: React.ReactNode; currentUser: Profile; initialNotifications: AppNotification[] }) {
  const pathname = usePathname();
  const { notifications, markRead } = useNotifications(currentUser.id, initialNotifications);
  const unreadCount = notifications.filter((item) => item.unread).length;

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="glass fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col rounded-none border-y-0 border-l-0 lg:flex">
        <div className="px-6 py-6">
          <Logo />
        </div>
        <nav className="flex flex-1 flex-col gap-1 px-3" aria-label="Điều hướng chính">
          {navigation.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group relative flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium",
                  active ? "bg-[#ff61bf]/12 text-[#ff8bce]" : "text-[#aaa3c3] hover:bg-white/[0.05] hover:text-[#f2ede3]",
                )}
              >
                {active && <span className="absolute -left-3 h-6 w-1 rounded-r-full bg-[#ff61bf]" />}
                <item.icon className="size-5" strokeWidth={active ? 2.3 : 1.8} />
                {item.label}
              </Link>
            );
          })}
          <div className="my-3 border-t border-white/[0.07]" />
          <Button asChild className="w-full">
            <Link href="/dates/create"><Plus /> Tạo cuộc hẹn</Link>
          </Button>
        </nav>
        <div className="m-3 rounded-2xl border border-[#ff61bf]/15 bg-[#ff61bf]/[0.07] p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#f2ede3]"><Sparkles className="size-4 text-[#ff61bf]" /> Mẹo nhỏ</div>
          <p className="text-xs leading-5 text-[#aaa3c3]">Hoàn thành cuộc hẹn để cùng nhau mở khóa huy hiệu mới.</p>
        </div>
      </aside>

      <div className="min-w-0 lg:col-start-2">
        <header className="sticky top-0 z-30 flex h-17 items-center justify-between border-b border-white/[0.07] bg-[#1c1540]/80 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="lg:hidden"><Logo compact /></div>
          <div className="hidden max-w-sm flex-1 items-center lg:flex">
            <Search className="pointer-events-none absolute ml-3 size-4 text-[#77708f]" />
            <input aria-label="Tìm kiếm" placeholder="Tìm cuộc hẹn, bạn bè..." className="h-10 w-full rounded-xl border border-white/[0.08] bg-white/[0.045] pl-10 pr-4 text-sm placeholder:text-[#77708f] focus:border-[#ff61bf]/40" />
          </div>
          <div className="flex items-center gap-2">
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button className="relative flex size-10 items-center justify-center rounded-xl text-[#aaa3c3] hover:bg-white/[0.06] hover:text-[#f2ede3]" aria-label="Mở thông báo">
                  <Bell className="size-5" />
                  {unreadCount > 0 && <span className="absolute right-2 top-2 size-2 rounded-full border-2 border-[#1c1540] bg-[#ff61bf]" />}
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content align="end" sideOffset={8} className="glass z-50 w-[min(360px,calc(100vw-24px))] rounded-2xl p-2 shadow-2xl">
                  <div className="flex items-center justify-between px-3 py-2"><p className="font-semibold">Thông báo</p><span className="text-xs text-[#ff8bce]">{unreadCount} tin mới</span></div>
                  {notifications.map((item) => (
                    <DropdownMenu.Item key={item.id} onSelect={() => void markRead(item.id)} className="flex cursor-pointer gap-3 rounded-xl px-3 py-3 outline-none hover:bg-white/[0.06]">
                      <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", item.unread ? "bg-[#ff61bf]" : "bg-transparent")} />
                      <span><span className="block text-sm font-medium text-[#f2ede3]">{item.title}</span><span className="mt-1 block text-xs text-[#8f88a8]">{item.detail}</span></span>
                    </DropdownMenu.Item>
                  ))}
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>

            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-white/[0.06]" aria-label="Mở menu cá nhân">
                  <Avatar name={currentUser.fullName} src={currentUser.avatarUrl} className="size-8" />
                  <span className="hidden text-left sm:block"><span className="block text-xs font-semibold">{currentUser.fullName}</span><span className="block text-[11px] text-[#8f88a8]">{currentUser.username}</span></span>
                  <ChevronDown className="hidden size-4 text-[#77708f] sm:block" />
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content align="end" sideOffset={8} className="glass z-50 w-52 rounded-xl p-1.5 shadow-2xl">
                  <DropdownMenu.Item asChild><Link href="/profile" className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm outline-none hover:bg-white/[0.06]"><Settings /> Cài đặt tài khoản</Link></DropdownMenu.Item>
                  <DropdownMenu.Separator className="my-1 border-t border-white/[0.08]" />
                  <DropdownMenu.Item asChild><Link href="/login" className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-300 outline-none hover:bg-red-400/10"><LogOut /> Đăng xuất</Link></DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1480px] px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-10 lg:pt-8">{children}</main>
      </div>

      <nav className="glass fixed inset-x-3 bottom-3 z-40 grid h-16 grid-cols-5 rounded-2xl px-1 lg:hidden" aria-label="Điều hướng di động">
        {navigation.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link key={item.href} href={item.href} className={cn("flex flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium", active ? "text-[#ff8bce]" : "text-[#8f88a8]")}>
              <item.icon className="size-5" strokeWidth={active ? 2.4 : 1.8} />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
