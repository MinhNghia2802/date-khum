import Image from "next/image";
import { cn } from "@/lib/utils";
import type { DirectMessage } from "@/types";

export function MessageBubble({ message, mine }: { message: DirectMessage; mine: boolean }) {
  const time = new Intl.DateTimeFormat("vi-VN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(message.createdAt));
  return <div className={cn("flex", mine ? "justify-end" : "justify-start")}><div className={cn("max-w-[82%] sm:max-w-[70%]", mine && "text-right")}>
    <div className={cn("overflow-hidden rounded-2xl text-left text-sm leading-5", mine ? "rounded-br-md bg-[#ff61bf] text-[#1c1540]" : "rounded-bl-md bg-[#261c52] text-[#f2ede3]", message.optimistic && "opacity-65")}>
      {message.imageUrl && <div className="relative aspect-[4/5] w-[min(280px,68vw)] bg-[#171130]"><Image src={message.imageUrl} alt="Ảnh khoảnh khắc trong cuộc trò chuyện" fill unoptimized sizes="280px" className="object-cover" /></div>}
      {message.content && <p className="whitespace-pre-wrap break-words px-3.5 py-2.5">{message.content}</p>}
    </div><p className="mt-1 px-1 text-[10px] text-[#6f6888]">{time}{message.optimistic ? " · Đang gửi" : ""}</p>
  </div></div>;
}
