import { AuthForm } from "@/components/auth/auth-form";
import { Card } from "@/components/ui/card";

export const metadata = { title: "Đăng ký" };

export default function RegisterPage() {
  return <Card className="animate-float-in p-6 sm:p-8"><div className="mb-7"><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#ff8bce]">Vào hội thôi</p><h2 className="mt-2 text-2xl font-extrabold tracking-[-0.035em]">Tạo tài khoản mới</h2><p className="mt-2 text-sm leading-6 text-[#8f88a8]">Không OTP, không rườm rà. Chỉ vài bước là xong.</p></div><AuthForm mode="register" /></Card>;
}
