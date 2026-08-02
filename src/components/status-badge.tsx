import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { statusBadgeClass } from "@/lib/format";
import type { EventStatus } from "@/lib/types";

export function StatusBadge({ status }: { status: EventStatus }) {
  const t = useTranslations("events.status");
  return (
    <Badge className={cn("gap-1.5", statusBadgeClass[status])}>
      {status === "live" ? (
        <span className="relative flex size-1.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-current opacity-75" />
          <span className="relative inline-flex size-1.5 rounded-full bg-current" />
        </span>
      ) : null}
      {t(status)}
    </Badge>
  );
}
