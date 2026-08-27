import { UserRoundX } from "lucide-react";

export function UnfriendBanner() {
  return <div className="mx-4 mt-3 flex items-start gap-3 rounded-xl border border-amber-300/20 bg-amber-300/[0.06] p-3 text-sm text-amber-100"><UserRoundX className="mt-0.5 size-4 shrink-0" /><p>Hai bạn hiện không còn là bạn bè. Hãy kết bạn lại để tiếp tục trò chuyện.</p></div>;
}
