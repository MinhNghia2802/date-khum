import { CircleCheck, CircleDashed, Clock3, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { statusLabels } from "@/lib/demo-data";
import type { DateStatus } from "@/types";

const config = {
  pending: { variant: "yellow" as const, icon: CircleDashed },
  upcoming: { variant: "green" as const, icon: Clock3 },
  awaiting_review: { variant: "pink" as const, icon: CircleDashed },
  completed: { variant: "green" as const, icon: CircleCheck },
  cancelled: { variant: "neutral" as const, icon: X },
};

export function StatusBadge({ status }: { status: DateStatus }) {
  const item = config[status] ?? config.pending;
  const Icon = item.icon;
  const label = statusLabels[status] ?? statusLabels.pending;
  return <Badge variant={item.variant}><Icon className="size-3" />{label}</Badge>;
}
