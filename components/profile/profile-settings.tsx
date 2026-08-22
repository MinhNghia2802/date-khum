"use client";

import { useRef, useState } from "react";
import { Building2, Camera, Check, KeyRound, LogOut, Save, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/types";

export function ProfileSettings({ profile }: { profile: Profile }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [username, setUsername] = useState(profile.username);
  const [fullName, setFullName] = useState(profile.fullName);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl);
  const [changingPassword, setChangingPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [bankCode, setBankCode] = useState(profile.bankCode ?? "");
  const [bankAccountNumber, setBankAccountNumber] = useState(profile.bankAccountNumber ?? "");
  const [bankAccountName, setBankAccountName] = useState(profile.bankAccountName ?? "");

  async function saveProfile() {
    if (isSupabaseConfigured) {
      const response = await fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fullName, username, bankCode, bankAccountNumber, bankAccountName }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) { toast.error(data.message ?? "Chưa thể lưu thay đổi"); return; }
    }
    toast.success("Đã lưu thay đổi");
  }

  async function uploadAvatar(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) { toast.error("Ảnh cần nhỏ hơn 5 MB"); return; }
    if (!isSupabaseConfigured) { setAvatarUrl(URL.createObjectURL(file)); toast.success("Đã cập nhật ảnh minh họa"); return; }
    const supabase = createClient();
    const extension = file.name.split(".").pop() ?? "jpg";
    const path = `${profile.id}/avatar.${extension}`;
    const { error } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
    if (error) { toast.error("Chưa thể tải ảnh lên", { description: error.message }); return; }
    const { data } = supabase.storage.from("avatars").getPublicUrl(path);
    await fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fullName, username, avatarUrl: `${data.publicUrl}?v=${Date.now()}` }) });
    setAvatarUrl(`${data.publicUrl}?v=${Date.now()}`);
    toast.success("Đã đổi ảnh đại diện");
  }

  async function updatePassword() {
    if (!newPassword) { toast.error("Bạn chưa nhập mật khẩu mới"); return; }
    if (isSupabaseConfigured) {
      const { error } = await createClient().auth.updateUser({ password: newPassword });
      if (error) { toast.error("Chưa thể đổi mật khẩu", { description: error.message }); return; }
    }
    setNewPassword(""); setChangingPassword(false); toast.success("Đã đổi mật khẩu");
  }

  async function handleLogout() {
    if (isSupabaseConfigured) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    window.location.href = "/login";
  }

  return (
    <div className="grid auto-rows-fr gap-4 xl:grid-cols-[1.1fr_.9fr]">
      <Card className="h-full">
        <CardHeader><div><h2 className="font-bold">Thông tin cá nhân</h2><p className="mt-1 text-sm text-[#8f88a8]">Cập nhật cách bạn xuất hiện với hội bạn.</p></div></CardHeader>
        <CardContent>
          <div className="mb-6 flex items-center gap-4"><div className="relative"><Avatar name={profile.fullName} src={avatarUrl} className="size-20 text-lg" /><input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => uploadAvatar(event.target.files?.[0])} /><button onClick={() => fileRef.current?.click()} className="absolute -bottom-1 -right-1 flex size-8 items-center justify-center rounded-full border-2 border-[#2a2055] bg-[#ff61bf] text-[#1c1540]" aria-label="Đổi ảnh đại diện"><Camera className="size-4" /></button></div><div><p className="font-bold">{profile.fullName}</p><p className="mt-1 text-sm text-[#8f88a8]">Ảnh vuông, tối đa 5 MB</p></div></div>
          <div className="grid gap-4 sm:grid-cols-2"><label className="space-y-2 text-sm"><span className="font-medium">Tên hiển thị</span><Input value={fullName} onChange={(event) => setFullName(event.target.value)} /></label><label className="space-y-2 text-sm"><span className="font-medium">Username</span><Input value={username} onChange={(event) => setUsername(event.target.value)} /></label><label className="space-y-2 text-sm sm:col-span-2"><span className="font-medium">Số điện thoại</span><Input defaultValue={profile.phone} disabled /></label></div>
          <Button className="mt-5" onClick={saveProfile}><Save /> Lưu thay đổi</Button>
        </CardContent>
      </Card>
      <div className="grid h-full auto-rows-fr gap-4">
        <Card className="h-full p-5 sm:p-6"><div className="flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-[#ff61bf]/10 text-[#ff8bce]"><Building2 /></span><div><h2 className="font-bold">Tài khoản nhận tiền</h2><p className="mt-1 text-xs text-[#8f88a8]">Dùng để tạo QR đúng số tiền cho người đang nợ.</p></div></div><div className="mt-4 grid gap-3"><Input value={bankCode} onChange={(e) => setBankCode(e.target.value.toUpperCase())} placeholder="Mã ngân hàng, ví dụ MB" /><Input value={bankAccountNumber} onChange={(e) => setBankAccountNumber(e.target.value)} placeholder="Số tài khoản" /><Input value={bankAccountName} onChange={(e) => setBankAccountName(e.target.value.toUpperCase())} placeholder="Tên chủ tài khoản" /></div><Button className="mt-4" onClick={saveProfile}><Save /> Lưu tài khoản nhận tiền</Button></Card>
        <Card className="h-full p-5 sm:p-6"><div className="flex items-start gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-emerald-300/10 text-emerald-300"><ShieldCheck /></span><div><h2 className="font-bold">Tài khoản an toàn</h2><p className="mt-1 text-sm leading-6 text-[#8f88a8]">Số điện thoại của bạn chỉ hiển thị một phần với người khác.</p></div></div>{changingPassword ? <div className="mt-5 flex gap-2"><Input type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} placeholder="Mật khẩu mới" /><Button onClick={updatePassword}>Cập nhật</Button></div> : <Button variant="secondary" className="mt-5" onClick={() => setChangingPassword(true)}><KeyRound /> Đổi mật khẩu</Button>}</Card>
        <Card className="h-full p-5 sm:p-6"><h2 className="font-bold">Huy hiệu đã mở khóa</h2><div className="mt-4 flex items-center gap-3 rounded-xl border border-amber-300/15 bg-amber-300/[0.05] p-3"><span className="flex size-10 items-center justify-center rounded-xl bg-amber-300/10 text-amber-200"><Check /></span><div><p className="text-sm font-semibold">Cạ cứng</p><p className="text-xs text-[#8f88a8]">10 điểm cùng một người bạn</p></div></div></Card>
        <Button variant="danger" className="justify-start" onClick={() => void handleLogout()}><LogOut /> Đăng xuất khỏi tài khoản</Button>
      </div>
    </div>
  );
}
