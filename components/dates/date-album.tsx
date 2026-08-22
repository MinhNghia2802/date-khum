"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Camera, ImagePlus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";

type Photo = { id: string; url: string; name: string; storagePath?: string; uploaderId?: string };

export function DateAlbum({ dateId, currentUserId }: { dateId: string; currentUserId: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const supabase = createClient();
    void (async () => {
      const { data } = await supabase.from("date_photos").select("id,storage_path,uploader_id").eq("date_id", dateId).order("created_at");
      if (!data?.length) return;
      const loaded = await Promise.all(data.map(async (item) => { const { data: signed } = await supabase.storage.from("date-photos").createSignedUrl(item.storage_path, 3600); return { id: item.id, storagePath: item.storage_path, uploaderId: item.uploader_id, name: item.storage_path.split("/").pop() ?? "Ảnh kỷ niệm", url: signed?.signedUrl ?? "" }; }));
      setPhotos(loaded.filter((item) => item.url));
    })();
  }, [dateId]);

  async function addPhotos(files: FileList | null) {
    if (!files) return;
    const valid = Array.from(files).filter((file) => file.type.startsWith("image/") && file.size <= 10 * 1024 * 1024);
    if (!isSupabaseConfigured) {
      setPhotos((items) => [...items, ...valid.map((file) => ({ id: crypto.randomUUID(), url: URL.createObjectURL(file), name: file.name }))]);
      if (valid.length) toast.success(`Đã thêm ${valid.length} ảnh vào album`);
      return;
    }
    const supabase = createClient();
    let uploaded = 0;
    for (const file of valid) {
      const path = `${currentUserId}/${dateId}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
      const { error } = await supabase.storage.from("date-photos").upload(path, file);
      if (error) continue;
      const { data: row } = await supabase.from("date_photos").insert({ date_id: dateId, uploader_id: currentUserId, storage_path: path }).select("id").single();
      const { data: signed } = await supabase.storage.from("date-photos").createSignedUrl(path, 3600);
      if (row && signed?.signedUrl) { setPhotos((items) => [...items, { id: row.id, url: signed.signedUrl, name: file.name, storagePath: path, uploaderId: currentUserId }]); uploaded++; }
    }
    if (uploaded) toast.success(`Đã thêm ${uploaded} ảnh vào album`); else toast.error("Chưa thể tải ảnh lên");
  }

  async function removePhoto(photo: Photo) {
    if (isSupabaseConfigured && photo.storagePath) {
      const supabase = createClient();
      const { error } = await supabase.from("date_photos").delete().eq("id", photo.id);
      if (error) { toast.error("Bạn chỉ có thể xóa ảnh do mình tải lên"); return; }
      await supabase.storage.from("date-photos").remove([photo.storagePath]);
    } else if (photo.url.startsWith("blob:")) URL.revokeObjectURL(photo.url);
    setPhotos((items) => items.filter((item) => item.id !== photo.id));
  }
  return (
    <div>
      <div className="mb-4 flex items-center justify-between"><div><h3 className="font-bold">Album của tụi mình</h3><p className="mt-1 text-sm text-[#8f88a8]">Cùng góp ảnh để giữ trọn mọi khoảnh khắc.</p></div><input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={(event) => addPhotos(event.target.files)} /><Button onClick={() => inputRef.current?.click()}><Upload /> Tải ảnh lên</Button></div>
      {photos.length === 0 ? <Card className="flex min-h-80 flex-col items-center justify-center border-dashed p-6 text-center"><span className="flex size-14 items-center justify-center rounded-2xl bg-[#ff61bf]/10 text-[#ff8bce]"><Camera className="size-7" /></span><h4 className="mt-4 font-bold">Album đang chờ những bức ảnh đầu tiên</h4><p className="mt-2 max-w-sm text-sm leading-6 text-[#8f88a8]">Sau cuộc hẹn, mỗi thành viên đều có thể tải ảnh lên album chung.</p><Button variant="secondary" className="mt-4" onClick={() => inputRef.current?.click()}><ImagePlus /> Chọn ảnh</Button></Card> : <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">{photos.map((photo) => <div key={photo.id} className="group relative aspect-square overflow-hidden rounded-2xl border border-white/[0.08] transition-[border-color,box-shadow] duration-200 ease-out hover:border-[#ff61bf]/30 hover:shadow-[0_12px_36px_rgba(8,4,30,.3)]"><Image src={photo.url} alt={photo.name} fill unoptimized sizes="(max-width: 640px) 50vw, 25vw" className="object-cover transition-[filter] duration-200 ease-out group-hover:brightness-110" /><button onClick={() => removePhoto(photo)} className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-lg bg-[#1c1540]/80 text-red-300 opacity-0 backdrop-blur group-hover:opacity-100" aria-label={`Xóa ${photo.name}`}><Trash2 className="size-4" /></button></div>)}</div>}
    </div>
  );
}
