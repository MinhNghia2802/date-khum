import { AuthForm } from "@/components/auth/auth-form";
import { Card } from "@/components/ui/card";

export const metadata = { title: "Đăng nhập" };

export default function LoginPage() {
  return <Card className="animate-float-in p-6 sm:p-8"><div className="mb-7"><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#ff8bce]">Mừng bạn quay lại</p><h2 className="mt-2 text-2xl font-extrabold tracking-[-0.035em]">Đăng nhập vào Date khum?</h2><p className="mt-2 text-sm leading-6 text-[#8f88a8]">Nhập số điện thoại và mật khẩu để vào hội.</p></div><AuthForm mode="login" /></Card>;
}
