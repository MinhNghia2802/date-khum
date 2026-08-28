"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ImagePlus, SendHorizonal, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ChatInput({ disabled, onSend }: { disabled?: boolean; onSend: (content: string, image?: File) => Promise<boolean> }) {
  const [content, setContent] = useState("");
  const [image, setImage] = useState<File>();
  const [previewUrl, setPreviewUrl] = useState<string>();
  const [sending, setSending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!image) {
      setPreviewUrl(undefined);
      return;
    }
    const objectUrl = URL.createObjectURL(image);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [image]);

  async function submit() {
    if (sending || (!content.trim() && !image)) return;
    setSending(true);
    const ok = await onSend(content, image);
    setSending(false);
    if (ok) {
      setContent("");
      setImage(undefined);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function removeImage() {
    setImage(undefined);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="min-w-0 max-w-full border-t border-white/[0.07] p-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] sm:p-4">
      {image && previewUrl && (
        <div className="mb-2 flex min-w-0 items-center">
          <div className="relative size-16 shrink-0 rounded-xl border border-[#ff61bf]/25 bg-[#171130] shadow-[0_8px_24px_rgba(8,4,30,.28)]">
            <Image src={previewUrl} alt="Ảnh chuẩn bị gửi" fill unoptimized sizes="64px" className="rounded-xl object-cover" />
            <button type="button" onClick={removeImage} className="absolute right-1 top-1 z-10 flex size-6 items-center justify-center rounded-full border border-white/15 bg-[#1c1540]/95 text-[#f2ede3] outline-none backdrop-blur transition-[background-color,border-color,color] duration-200 ease-out hover:border-[#ff61bf]/50 hover:bg-[#2a2055] focus-visible:ring-2 focus-visible:ring-[#ff61bf] motion-reduce:transition-none" aria-label="Bỏ ảnh đã chọn">
              <X className="size-3.5" />
            </button>
          </div>
          <span className="sr-only">Ảnh đã chọn: {image.name}</span>
        </div>
      )}

      <div className="flex w-full min-w-0 items-end gap-1.5 overflow-hidden rounded-2xl border border-white/[0.09] bg-[#171130]/70 p-1.5 sm:gap-2">
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => setImage(event.target.files?.[0])} />
        <Button variant="ghost" size="icon" className="size-9 sm:size-10" disabled={disabled || sending} onClick={() => inputRef.current?.click()} aria-label="Gửi ảnh khoảnh khắc">
          <ImagePlus />
        </Button>
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              void submit();
            }
          }}
          disabled={disabled || sending}
          maxLength={1000}
          rows={1}
          placeholder={disabled ? "Cuộc trò chuyện đang ở chế độ chỉ đọc" : "Nhắn điều gì đó..."}
          className="max-h-28 min-h-9 w-0 min-w-0 flex-1 resize-none bg-transparent px-1 py-2 text-sm outline-none placeholder:text-[#6f6888] disabled:cursor-not-allowed disabled:opacity-60"
        />
        <Button size="icon" className="size-9 sm:size-10" disabled={disabled || sending || (!content.trim() && !image)} onClick={() => void submit()} aria-label="Gửi tin nhắn">
          <SendHorizonal />
        </Button>
      </div>
      <p className="mt-1.5 px-1 text-right text-[10px] text-[#6f6888]">{content.length}/1.000 ký tự</p>
    </div>
  );
}
