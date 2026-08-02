import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight, CalendarClock, CalendarDays, Users } from "lucide-react";
import { events, speakers } from "@/lib/mock-data";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { accentCover, formatDateRange, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const t = useTranslations("dashboard");

  const upcoming = events
    .filter((e) => e.status === "upcoming")
    .sort((a, b) => (a.startDate < b.startDate ? -1 : 1));
  const totalRegistered = events.reduce((sum, e) => sum + e.registered, 0);

  const stats = [
    { key: "events", value: events.length, icon: CalendarDays },
    { key: "upcoming", value: upcoming.length, icon: CalendarClock },
    { key: "speakers", value: speakers.length, icon: Users },
    { key: "attendees", value: totalRegistered, icon: Users },
  ] as const;

  return (
    <>
      <PageHeader title={t("title")} subtitle={t("subtitle")} />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.key}>
              <CardContent className="flex items-center gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </span>
                <div className="min-w-0">
                  <div className="font-heading text-2xl font-bold tabular-nums">
                    {formatNumber(stat.value)}
                  </div>
                  <div className="truncate text-xs text-muted-foreground">
                    {t(`stats.${stat.key}`)}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="mt-10 mb-4 flex items-end justify-between">
        <div>
          <h2 className="font-heading text-lg font-semibold">
            {t("upcomingTitle")}
          </h2>
          <p className="text-sm text-muted-foreground">{t("upcomingSubtitle")}</p>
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
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            {t("emptyUpcoming")}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {upcoming.slice(0, 3).map((event) => (
            <Link key={event.id} href={`/events/${event.slug}`} className="group">
              <Card className="h-full overflow-hidden pt-0 transition-shadow group-hover:shadow-md">
                <div
                  className={cn(
                    "h-24 bg-gradient-to-br",
                    accentCover[event.accent],
                  )}
                />
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-muted-foreground">
                      {event.track}
                    </span>
                    <StatusBadge status={event.status} />
                  </div>
                  <CardTitle className="font-heading">{event.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  <div>{formatDateRange(event.startDate, event.endDate)}</div>
                  <div>{event.location}</div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
