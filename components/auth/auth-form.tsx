"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LoaderCircle, LockKeyhole, Phone, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";
import { normalizeUsername, normalizeVietnamPhone } from "@/lib/utils";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const isRegister = mode === "register";
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!/^0\d{9}$/.test(phone.replace(/\s/g, ""))) {
      toast.error("Số điện thoại chưa đúng", { description: "Hãy nhập số điện thoại Việt Nam gồm 10 chữ số." });
      return;
    }
    if (!password) {
      toast.error("Bạn chưa nhập mật khẩu");
      return;
    }
    if (isRegister && !/^@?[a-zA-Z0-9._]{3,}$/.test(username)) {
      toast.error("Username chưa hợp lệ", { description: "Cần ít nhất 3 ký tự và chỉ gồm chữ, số, dấu chấm hoặc gạch dưới." });
      return;
    }
    if (!isSupabaseConfigured) {
      toast.success(isRegister ? "Đã tạo tài khoản minh họa" : "Đăng nhập thành công", { description: "Đang mở không gian của hội bạn..." });
      router.push("/dashboard");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const cleanPhone = normalizeVietnamPhone(phone);
    let result = isRegister
      ? await supabase.auth.signUp({ phone: cleanPhone, password, options: { data: { username: normalizeUsername(username), full_name: fullName.trim() } } })
      : await supabase.auth.signInWithPassword({ phone: cleanPhone, password });

    let signedInExistingAccount = false;
    if (isRegister && result.error?.code === "user_already_exists") {
      const signInResult = await supabase.auth.signInWithPassword({ phone: cleanPhone, password });
      if (!signInResult.error && signInResult.data.session) {
        result = signInResult;
        signedInExistingAccount = true;
      }
    } else if (isRegister && !result.error && !result.data.session) {
      result = await supabase.auth.signInWithPassword({ phone: cleanPhone, password });
    }
    setLoading(false);
    if (result.error) {
      const existingAccountMessage = isRegister && result.error.code === "invalid_credentials"
        ? "Số điện thoại đã được đăng ký. Vui lòng dùng mật khẩu hiện tại để đăng nhập."
        : result.error.message;
      toast.error(isRegister ? "Chưa thể tạo hoặc đăng nhập tài khoản" : "Đăng nhập chưa thành công", { description: existingAccountMessage });
      return;
    }
    if (!result.data.session) {
      toast.error("Chưa thể bắt đầu phiên đăng nhập", { description: "Vui lòng kiểm tra cấu hình xác nhận số điện thoại trên Supabase." });
      return;
    }
    toast.success(signedInExistingAccount ? "Tài khoản đã tồn tại, bạn đã được đăng nhập!" : isRegister ? "Tạo tài khoản thành công!" : "Chào mừng bạn quay lại!");
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {isRegister && (
        <>
          <label className="block space-y-2 text-sm"><span className="font-medium">Tên của bạn</span><div className="relative"><UserRound className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#77708f]" /><Input value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Ví dụ: Minh Anh" className="pl-10" required /></div></label>
          <label className="block space-y-2 text-sm"><span className="font-medium">Username</span><div className="relative"><span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#77708f]">@</span><Input value={username.replace(/^@/, "")} onChange={(event) => setUsername(event.target.value)} placeholder="minhanh" className="pl-9" required /></div><span className="block text-xs text-[#77708f]">Ít nhất 3 ký tự; dùng chữ, số, dấu chấm hoặc gạch dưới.</span></label>
        </>
      )}
      <label className="block space-y-2 text-sm"><span className="font-medium">Số điện thoại</span><div className="relative"><Phone className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#77708f]" /><Input inputMode="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="0987 654 321" className="pl-10" required /></div></label>
      <label className="block space-y-2 text-sm"><span className="flex items-center justify-between"><span className="font-medium">Mật khẩu</span>{!isRegister && <Link href="/profile" className="text-xs text-[#ff8bce] hover:text-[#ff61bf]">Quên mật khẩu?</Link>}</span><div className="relative"><LockKeyhole className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#77708f]" /><Input type={showPassword ? "text" : "password"} autoComplete={isRegister ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Nhập mật khẩu" className="px-10" required /><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#77708f] hover:text-[#f2ede3]" aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}>{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></div></label>
      <Button className="w-full" size="lg" disabled={loading}>{loading && <LoaderCircle className="animate-spin" />}{isRegister ? "Tạo tài khoản" : "Đăng nhập"}</Button>
      <p className="text-center text-sm text-[#8f88a8]">{isRegister ? "Đã có tài khoản?" : "Chưa có tài khoản?"} <Link href={isRegister ? "/login" : "/register"} className="font-semibold text-[#ff8bce] hover:text-[#ff61bf]">{isRegister ? "Đăng nhập" : "Đăng ký ngay"}</Link></p>
    </form>
  );
}
