import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { statusTextClass } from "@/lib/format";
import type { EventStatus } from "@/lib/types";

export function StatusBadge({
  status,
  className,
}: {
  status: EventStatus;
  className?: string;
}) {
  const t = useTranslations("events.status");
  return (
    <span
      className={cn(
        "label inline-flex items-center gap-1.5",
        statusTextClass[status],
        className,
      )}
    >
      <span className="relative flex size-1.5">
        {status === "live" ? (
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-current opacity-75" />
        ) : null}
        <span className="relative inline-flex size-1.5 rounded-full bg-current" />
      </span>
      {t(status)}
    </span>
  );
}
