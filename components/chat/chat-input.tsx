"use client";

import { useRef, useState } from "react";
import { ImagePlus, SendHorizonal, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ChatInput({ disabled, onSend }: { disabled?: boolean; onSend: (content: string, image?: File) => Promise<boolean> }) {
  const [content, setContent] = useState("");
  const [image, setImage] = useState<File>();
  const [sending, setSending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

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
      {image && (
        <div className="mb-2 flex min-w-0 max-w-full items-center gap-2 overflow-hidden rounded-xl border border-[#ff61bf]/20 bg-[#ff61bf]/[0.06] px-3 py-2 text-xs">
          <span className="flex min-w-0 flex-1 items-center gap-1">
            <span className="shrink-0 font-semibold">Ảnh đã chọn:</span>
            <span className="min-w-0 flex-1 truncate" title={image.name}>{image.name}</span>
          </span>
          <button type="button" onClick={removeImage} className="flex size-7 shrink-0 items-center justify-center rounded-lg text-[#aaa3c3] outline-none transition-[background-color,color] duration-200 ease-out hover:bg-white/[0.06] hover:text-[#f2ede3] focus-visible:ring-2 focus-visible:ring-[#ff61bf] motion-reduce:transition-none" aria-label="Bỏ ảnh đã chọn">
            <X className="size-4" />
          </button>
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
