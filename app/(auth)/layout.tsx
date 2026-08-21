import { Heart, MapPin, MessageCircleHeart, Sparkles } from "lucide-react";
import { Logo } from "@/components/common/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="soft-grid grid min-h-screen lg:grid-cols-[1.05fr_.95fr]">
      <section className="relative hidden overflow-hidden border-r border-white/[0.07] p-12 lg:flex lg:flex-col">
        <div className="absolute -left-32 top-1/4 size-96 rounded-full bg-[#ff61bf]/10 blur-[100px]" />
        <Logo />
        <div className="relative my-auto max-w-xl">
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#ff61bf]/20 bg-[#ff61bf]/10 px-3 py-1.5 text-xs font-semibold text-[#ff8bce]"><Sparkles className="size-3.5" /> Mỗi cuộc hẹn, một kỷ niệm</span>
          <h1 className="text-balance text-5xl font-extrabold leading-[1.1] tracking-[-0.05em]">Hội bạn thân,<br /><span className="text-[#ff61bf]">hẹn nhau khum?</span></h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-[#aaa3c3]">Lên lịch, cùng chọn nơi đi, trò chuyện và giữ trọn mọi khoảnh khắc trong một không gian riêng của tụi mình.</p>
          <div className="mt-10 grid grid-cols-3 gap-3">
            {[{ icon: MapPin, label: "Chốt địa điểm" }, { icon: MessageCircleHeart, label: "Chat cùng nhau" }, { icon: Heart, label: "Giữ kỷ niệm" }].map((item) => <div key={item.label} className="glass rounded-2xl p-4"><item.icon className="size-5 text-[#ff8bce]" /><p className="mt-3 text-xs font-medium text-[#c3bdd4]">{item.label}</p></div>)}
          </div>
        </div>
        <p className="relative text-xs text-[#6f6888]">Được làm bằng thật nhiều tình bạn 💗</p>
      </section>
      <section className="flex min-h-screen items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex justify-center lg:hidden"><Logo /></div>
          {children}
        </div>
      </section>
    </main>
  );
}
