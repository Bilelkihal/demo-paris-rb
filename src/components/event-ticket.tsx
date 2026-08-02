import Link from "next/link";
import { useTranslations } from "next-intl";
import { Ticket, Perforation, MonoLabel } from "@/components/ticket";
import { StatusBadge } from "@/components/status-badge";
import { accentBar, accentText, formatDateRange, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Event } from "@/lib/types";

export function EventTicket({ event }: { event: Event }) {
  const t = useTranslations("events");

  return (
    <Link href={`/events/${event.slug}`} className="group block">
      <Ticket className="flex h-full flex-col overflow-hidden transition-all duration-200 group-hover:-translate-y-1 group-hover:border-primary">
        <div className={cn("h-1.5 w-full", accentBar[event.accent])} />
        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center justify-between gap-2">
            <MonoLabel className={accentText[event.accent]}>
              {event.track}
            </MonoLabel>
            <StatusBadge status={event.status} />
          </div>
          <h3 className="mt-3 font-display text-2xl font-bold leading-[1.05] tracking-tight">
            {event.title}
          </h3>
          <p className="mt-2 line-clamp-2 font-serif text-[0.95rem] text-muted-foreground">
            {event.description}
          </p>
        </div>
        <Perforation />
        <div className="flex items-center justify-between gap-3 px-5 py-3.5">
          <MonoLabel>{formatDateRange(event.startDate, event.endDate)}</MonoLabel>
          <MonoLabel>
            {event.registered > 0
              ? t("going", { count: formatNumber(event.registered) })
              : event.location}
          </MonoLabel>
        </div>
      </Ticket>
    </Link>
  );
}
