"use client";

import { useEffect, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Camera, ImagePlus, Info, LoaderCircle, Trash2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/utils";

type Photo = { id: string; url: string; name: string; caption?: string; storagePath?: string; uploaderId?: string; createdAt?: string };
type PendingPhoto = { id: string; file: File; previewUrl: string; caption: string };

const acceptedTypes = ["image/jpeg", "image/png", "image/webp"];
const maximumFileSize = 10 * 1024 * 1024;

export function DateAlbum({ dateId, currentUserId, canUpload }: { dateId: string; currentUserId: string; canUpload: boolean }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingRef = useRef<PendingPhoto[]>([]);
  const photosRef = useRef<Photo[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [pendingPhotos, setPendingPhotos] = useState<PendingPhoto[]>([]);
  const [uploading, setUploading] = useState(false);
  const [lightboxPhotoId, setLightboxPhotoId] = useState<string | null>(null);
  const activePhotoIndex = photos.findIndex((photo) => photo.id === lightboxPhotoId);
  const activePhoto = activePhotoIndex >= 0 ? photos[activePhotoIndex] : null;

  useEffect(() => { pendingRef.current = pendingPhotos; }, [pendingPhotos]);
  useEffect(() => { photosRef.current = photos; }, [photos]);
  useEffect(() => () => {
    pendingRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    photosRef.current.filter((item) => item.url.startsWith("blob:")).forEach((item) => URL.revokeObjectURL(item.url));
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const supabase = createClient();
    let active = true;
    void (async () => {
      const { data, error } = await supabase.from("date_photos").select("id,storage_path,uploader_id,caption,created_at").eq("date_id", dateId).order("created_at");
      if (error) { toast.error("Chưa thể tải album ảnh"); return; }
      const loaded = await Promise.all((data ?? []).map(async (item) => {
        const { data: signed } = await supabase.storage.from("date-photos").createSignedUrl(item.storage_path, 3600);
        return { id: item.id, storagePath: item.storage_path, uploaderId: item.uploader_id, caption: item.caption ?? undefined, createdAt: item.created_at, name: item.storage_path.split("/").pop() ?? "Ảnh kỷ niệm", url: signed?.signedUrl ?? "" } satisfies Photo;
      }));
      if (active) setPhotos(loaded.filter((item) => item.url));
    })();
    return () => { active = false; };
  }, [dateId]);

  useEffect(() => {
    if (!activePhoto) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightboxPhotoId(null);
      if (event.key === "ArrowLeft") setLightboxPhotoId(photos[(activePhotoIndex - 1 + photos.length) % photos.length]?.id ?? null);
      if (event.key === "ArrowRight") setLightboxPhotoId(photos[(activePhotoIndex + 1) % photos.length]?.id ?? null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => { window.removeEventListener("keydown", onKeyDown); document.body.style.overflow = previousOverflow; };
  }, [activePhoto, activePhotoIndex, photos]);

  useEffect(() => {
    if (!pendingPhotos.length) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [pendingPhotos.length]);

  function selectPhotos(files: FileList | null) {
    if (!files?.length) return;
    if (!canUpload) { toast.info("Bạn có thể tải ảnh sau khi cuộc hẹn hoàn thành"); return; }
    const selectedFiles = Array.from(files);
    const validFiles = selectedFiles.filter((file) => acceptedTypes.includes(file.type) && file.size <= maximumFileSize);
    if (validFiles.length !== selectedFiles.length) toast.warning("Một số ảnh đã bị bỏ qua vì sai định dạng hoặc vượt quá 10MB");
    if (!validFiles.length) { toast.error("Ảnh phải là JPG, PNG hoặc WebP và không vượt quá 10MB"); return; }
    pendingPhotos.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    setPendingPhotos(validFiles.map((file) => ({ id: crypto.randomUUID(), file, previewUrl: URL.createObjectURL(file), caption: "" })));
    if (inputRef.current) inputRef.current.value = "";
  }

  function closePreview() {
    if (uploading) return;
    pendingPhotos.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    setPendingPhotos([]);
  }

  function removePendingPhoto(id: string) {
    setPendingPhotos((items) => {
      const removed = items.find((item) => item.id === id);
      if (removed) URL.revokeObjectURL(removed.previewUrl);
      return items.filter((item) => item.id !== id);
    });
  }

  async function uploadPhotos() {
    if (!pendingPhotos.length || uploading) return;
    setUploading(true);
    if (!isSupabaseConfigured) {
      const createdAt = new Date().toISOString();
      setPhotos((items) => [...items, ...pendingPhotos.map((item) => ({ id: item.id, url: item.previewUrl, name: item.file.name, caption: item.caption.trim() || undefined, uploaderId: currentUserId, createdAt }))]);
      const count = pendingPhotos.length;
      setPendingPhotos([]);
      setUploading(false);
      toast.success(`Đã thêm ${count} ảnh vào album demo`);
      return;
    }
    const supabase = createClient();
    const uploadedPhotos: Photo[] = [];
    for (const item of pendingPhotos) {
      const path = `${currentUserId}/${dateId}/${crypto.randomUUID()}-${item.file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
      const { error: storageError } = await supabase.storage.from("date-photos").upload(path, item.file, { contentType: item.file.type });
      if (storageError) continue;
      const { data: row, error: insertError } = await supabase.from("date_photos").insert({ date_id: dateId, uploader_id: currentUserId, storage_path: path, caption: item.caption.trim() || null }).select("id,created_at").single();
      if (insertError || !row) { await supabase.storage.from("date-photos").remove([path]); continue; }
      const { data: signed } = await supabase.storage.from("date-photos").createSignedUrl(path, 3600);
      if (signed?.signedUrl) uploadedPhotos.push({ id: row.id, url: signed.signedUrl, name: item.file.name, caption: item.caption.trim() || undefined, storagePath: path, uploaderId: currentUserId, createdAt: row.created_at });
    }
    const total = pendingPhotos.length;
    pendingPhotos.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    setPendingPhotos([]);
    setPhotos((items) => [...items, ...uploadedPhotos]);
    setUploading(false);
    if (!uploadedPhotos.length) toast.error("Chưa thể tải ảnh lên");
    else if (uploadedPhotos.length < total) toast.warning(`Đã tải lên ${uploadedPhotos.length}/${total} ảnh`);
    else toast.success(`Đã tải lên ${uploadedPhotos.length} ảnh kỷ niệm`);
  }

  async function removePhoto(photo: Photo) {
    if (photo.uploaderId !== currentUserId) { toast.error("Bạn chỉ có thể xóa ảnh do mình tải lên"); return; }
    if (isSupabaseConfigured && photo.storagePath) {
      const supabase = createClient();
      const { error } = await supabase.from("date_photos").delete().eq("id", photo.id).eq("uploader_id", currentUserId);
      if (error) { toast.error("Chưa thể xóa ảnh lúc này"); return; }
      const { error: storageError } = await supabase.storage.from("date-photos").remove([photo.storagePath]);
      if (storageError) toast.warning("Đã xóa ảnh khỏi album nhưng chưa thể dọn tệp lưu trữ");
    } else if (photo.url.startsWith("blob:")) URL.revokeObjectURL(photo.url);
    setPhotos((items) => items.filter((item) => item.id !== photo.id));
    if (lightboxPhotoId === photo.id) setLightboxPhotoId(null);
    toast.success("Đã xóa ảnh khỏi album");
  }

  function showRelativePhoto(direction: -1 | 1) {
    if (!photos.length || activePhotoIndex < 0) return;
    setLightboxPhotoId(photos[(activePhotoIndex + direction + photos.length) % photos.length].id);
  }

  return <div>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-bold">Album của tụi mình</h3><p className="mt-1 text-sm text-[#8f88a8]">Cùng góp ảnh để giữ trọn mọi khoảnh khắc.</p></div><input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={(event) => selectPhotos(event.target.files)} /><Button disabled={!canUpload} onClick={() => inputRef.current?.click()}><Upload /> Tải ảnh lên</Button></div>
    {!canUpload && <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-300/20 bg-amber-300/[0.06] p-3 text-sm text-amber-100"><Info className="mt-0.5 size-4 shrink-0" /><p>Bạn có thể xem ảnh hiện có. Tính năng tải ảnh sẽ mở sau khi cuộc hẹn được đánh dấu hoàn thành.</p></div>}
    {photos.length === 0 ? <EmptyAlbum canUpload={canUpload} onSelect={() => inputRef.current?.click()} /> : <PhotoGrid photos={photos} currentUserId={currentUserId} onOpen={setLightboxPhotoId} onRemove={removePhoto} />}
    {pendingPhotos.length > 0 && <UploadPreview photos={pendingPhotos} uploading={uploading} onChange={setPendingPhotos} onRemove={removePendingPhoto} onClose={closePreview} onUpload={uploadPhotos} />}
    {activePhoto && <Lightbox photo={activePhoto} index={activePhotoIndex} total={photos.length} canRemove={activePhoto.uploaderId === currentUserId} onClose={() => setLightboxPhotoId(null)} onPrevious={() => showRelativePhoto(-1)} onNext={() => showRelativePhoto(1)} onRemove={() => removePhoto(activePhoto)} />}
  </div>;
}

function EmptyAlbum({ canUpload, onSelect }: { canUpload: boolean; onSelect: () => void }) {
  return <Card className="flex min-h-80 flex-col items-center justify-center border-dashed p-6 text-center"><span className="flex size-14 items-center justify-center rounded-2xl bg-[#ff61bf]/10 text-[#ff8bce]"><Camera className="size-7" /></span><h4 className="mt-4 font-bold">Album đang chờ những bức ảnh đầu tiên</h4><p className="mt-2 max-w-sm text-sm leading-6 text-[#8f88a8]">Sau cuộc hẹn, mỗi thành viên đều có thể tải ảnh lên album chung.</p><Button variant="secondary" className="mt-4" disabled={!canUpload} onClick={onSelect}><ImagePlus /> Chọn ảnh</Button></Card>;
}

function PhotoGrid({ photos, currentUserId, onOpen, onRemove }: { photos: Photo[]; currentUserId: string; onOpen: (id: string) => void; onRemove: (photo: Photo) => Promise<void> }) {
  return <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">{photos.map((photo) => <div key={photo.id} className="group relative aspect-square overflow-hidden rounded-2xl border border-white/[0.08] transition-[border-color,box-shadow] duration-200 ease-out hover:border-[#ff61bf]/30 hover:shadow-[0_12px_36px_rgba(8,4,30,.3)] motion-reduce:transition-none"><button type="button" onClick={() => onOpen(photo.id)} className="absolute inset-0 z-10 cursor-zoom-in rounded-2xl focus-visible:outline-2 focus-visible:outline-[#ff61bf]" aria-label={`Xem ảnh ${photo.name}`}><span className="sr-only">Xem ảnh phóng to</span></button><Image src={photo.url} alt={photo.caption || photo.name} fill unoptimized sizes="(max-width: 640px) 50vw, 25vw" className="object-cover transition-[filter] duration-200 ease-out group-hover:brightness-110 motion-reduce:transition-none" />{photo.caption && <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-3 pb-3 pt-10"><p className="line-clamp-2 text-left text-sm leading-5 text-[#f2ede3]">{photo.caption}</p></div>}{photo.uploaderId === currentUserId && <button type="button" onClick={() => void onRemove(photo)} className="absolute right-2 top-2 z-30 flex size-8 items-center justify-center rounded-lg bg-[#1c1540]/85 text-red-300 opacity-100 backdrop-blur transition-[background-color,opacity] duration-200 ease-out hover:bg-red-950/80 focus-visible:outline-2 focus-visible:outline-[#ff61bf] sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100 motion-reduce:transition-none" aria-label={`Xóa ${photo.name}`}><Trash2 className="size-4" /></button>}</div>)}</div>;
}

function UploadPreview({ photos, uploading, onChange, onRemove, onClose, onUpload }: { photos: PendingPhoto[]; uploading: boolean; onChange: Dispatch<SetStateAction<PendingPhoto[]>>; onRemove: (id: string) => void; onClose: () => void; onUpload: () => Promise<void> }) {
  return <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-fade-in" role="dialog" aria-modal="true" aria-labelledby="upload-preview-title" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#1c1540] shadow-[0_24px_80px_rgba(0,0,0,.55)]"><div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4"><div><h2 id="upload-preview-title" className="font-bold text-[#f2ede3]">Tải ảnh kỷ niệm</h2><p className="mt-1 text-xs text-[#8f88a8]">Đã chọn {photos.length} ảnh</p></div><Button size="icon" variant="ghost" disabled={uploading} onClick={onClose} aria-label="Đóng cửa sổ tải ảnh"><X /></Button></div><div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">{photos.map((item) => <div key={item.id} className="grid gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-3 sm:grid-cols-[112px_1fr_auto]"><div className="relative aspect-square overflow-hidden rounded-xl bg-black/20"><Image src={item.previewUrl} alt={`Xem trước ${item.file.name}`} fill unoptimized className="object-cover" /></div><div className="min-w-0"><p className="truncate text-sm font-semibold text-[#f2ede3]">{item.file.name}</p><p className="mt-1 text-xs text-[#8f88a8]">{(item.file.size / 1024 / 1024).toFixed(1)} MB</p><Textarea value={item.caption} maxLength={300} disabled={uploading} onChange={(event) => onChange((items) => items.map((photo) => photo.id === item.id ? { ...photo, caption: event.target.value } : photo))} placeholder="Viết chú thích cho khoảnh khắc này..." className="mt-3 min-h-20" /><p className="mt-1 text-right text-xs text-[#8f88a8]">{item.caption.length}/300</p></div><Button size="icon" variant="ghost" disabled={uploading} onClick={() => onRemove(item.id)} className="text-red-300" aria-label={`Bỏ chọn ${item.file.name}`}><Trash2 /></Button></div>)}</div><div className="flex flex-wrap justify-end gap-2 border-t border-white/[0.08] px-5 py-4"><Button variant="secondary" disabled={uploading} onClick={onClose}>Hủy</Button><Button disabled={uploading || !photos.length} onClick={() => void onUpload()}>{uploading ? <LoaderCircle className="animate-spin" /> : <Upload />}{uploading ? "Đang tải lên..." : `Tải lên (${photos.length} ảnh)`}</Button></div></div></div>;
}

function Lightbox({ photo, index, total, canRemove, onClose, onPrevious, onNext, onRemove }: { photo: Photo; index: number; total: number; canRemove: boolean; onClose: () => void; onPrevious: () => void; onNext: () => void; onRemove: () => Promise<void> }) {
  return <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-3 backdrop-blur-sm animate-fade-in sm:p-6" role="dialog" aria-modal="true" aria-label="Xem ảnh kỷ niệm" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><div className="flex h-full max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#120d2b] shadow-[0_24px_90px_rgba(0,0,0,.65)]"><div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3"><p className="text-sm text-[#aaa3c3]">Ảnh {index + 1}/{total}</p><div className="flex gap-1">{canRemove && <Button size="icon" variant="ghost" className="text-red-300" onClick={() => void onRemove()} aria-label="Xóa ảnh đang xem"><Trash2 /></Button>}<Button size="icon" variant="ghost" onClick={onClose} aria-label="Đóng trình xem ảnh"><X /></Button></div></div><div className="relative min-h-0 flex-1 bg-black/30"><Image src={photo.url} alt={photo.caption || photo.name} fill unoptimized sizes="100vw" className="object-contain" />{total > 1 && <><Button size="icon" variant="secondary" onClick={onPrevious} className="absolute left-3 top-1/2 z-10" aria-label="Ảnh trước"><ArrowLeft /></Button><Button size="icon" variant="secondary" onClick={onNext} className="absolute right-3 top-1/2 z-10" aria-label="Ảnh tiếp theo"><ArrowRight /></Button></>}</div>{(photo.caption || photo.createdAt) && <div className="border-t border-white/[0.08] px-5 py-4"><p className="whitespace-pre-wrap text-sm leading-6 text-[#f2ede3]">{photo.caption || "Không có chú thích"}</p>{photo.createdAt && <p className="mt-2 text-xs text-[#8f88a8]">Tải lên lúc {formatDate(photo.createdAt, true)}</p>}</div>}</div></div>;
}
