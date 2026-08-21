import { CircleCheck, CircleDashed, CircleX, Clock3, Play, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { statusLabels } from "@/lib/demo-data";
import type { DateStatus } from "@/types";

const config = {
  pending: { variant: "yellow" as const, icon: CircleDashed },
  confirmed: { variant: "green" as const, icon: CircleCheck },
  in_progress: { variant: "pink" as const, icon: Play },
  completed: { variant: "green" as const, icon: CircleCheck },
  failed: { variant: "red" as const, icon: CircleX },
  cancelled: { variant: "neutral" as const, icon: X },
};

export function StatusBadge({ status }: { status: DateStatus }) {
  const item = config[status];
  const Icon = status === "confirmed" ? Clock3 : item.icon;
  return <Badge variant={item.variant}><Icon className="size-3" />{statusLabels[status]}</Badge>;
}
