import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { events, speakers } from "@/lib/mock-data";
import { PageHeader } from "@/components/page-header";
import { EventTicket } from "@/components/event-ticket";
import { Ticket, MonoLabel } from "@/components/ticket";
import { buttonVariants } from "@/components/ui/button";
import { formatNumber } from "@/lib/format";

export default function DashboardPage() {
  const t = useTranslations("dashboard");

  const upcoming = events
    .filter((e) => e.status === "upcoming")
    .sort((a, b) => (a.startDate < b.startDate ? -1 : 1));
  const totalRegistered = events.reduce((sum, e) => sum + e.registered, 0);

  const stats = [
    { key: "events", value: events.length },
    { key: "upcoming", value: upcoming.length },
    { key: "speakers", value: speakers.length },
    { key: "attendees", value: totalRegistered },
  ] as const;

  return (
    <>
      <PageHeader
        kicker={t("kicker")}
        title={t("title")}
        subtitle={t("subtitle")}
      />

      <Ticket className="overflow-hidden">
        <div className="grid grid-cols-2 gap-px bg-border sm:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.key} className="bg-card p-5">
              <MonoLabel>{t(`stats.${stat.key}`)}</MonoLabel>
              <div className="mt-3 font-display text-4xl font-extrabold tabular-nums md:text-5xl">
                {formatNumber(stat.value)}
              </div>
            </div>
          ))}
        </div>
      </Ticket>

      <div className="mt-14 mb-6 flex items-end justify-between border-b border-border pb-3">
        <div className="space-y-1">
          <MonoLabel>{t("upcomingSubtitle")}</MonoLabel>
          <h2 className="font-display text-2xl font-bold tracking-tight">
            {t("upcomingTitle")}
          </h2>
        </div>
        <Link
          href="/events"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          {t("viewAll")}
          <ArrowRight className="size-4" />
        </Link>
      </div>

      {upcoming.length === 0 ? (
        <Ticket className="p-10 text-center font-serif text-muted-foreground italic">
          {t("emptyUpcoming")}
        </Ticket>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {upcoming.slice(0, 3).map((event) => (
            <EventTicket key={event.id} event={event} />
          ))}
        </div>
      )}
    </>
  );
}
