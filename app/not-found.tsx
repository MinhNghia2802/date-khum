import Link from "next/link";
import { CalendarX2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return <main className="flex min-h-screen flex-col items-center justify-center p-6 text-center"><span className="flex size-16 items-center justify-center rounded-2xl bg-[#ff61bf]/10 text-[#ff8bce]"><CalendarX2 className="size-8" /></span><h1 className="mt-5 text-2xl font-extrabold">Không tìm thấy chiếc kèo này</h1><p className="mt-2 text-sm text-[#8f88a8]">Có thể cuộc hẹn đã bị hủy hoặc đường dẫn chưa đúng.</p><Button asChild className="mt-5"><Link href="/dashboard">Về trang tổng quan</Link></Button></main>;
}
