"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { AlertCircle, CalendarPlus, Search } from "lucide-react";
import { fetchEvents } from "@/lib/api";
import type { Event } from "@/lib/types";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/page-header";
import { EventTicket } from "@/components/event-ticket";
import { CreateEventDialog } from "@/components/create-event-dialog";
import { Ticket, Perforation, MonoLabel } from "@/components/ticket";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

type LoadState = "loading" | "error" | "ready";

const STATUSES = ["all", "upcoming", "live", "ended", "draft"] as const;

export default function EventsPage() {
  const t = useTranslations("events");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>("all");
  const [events, setEvents] = useState<Event[]>([]);
  const [total, setTotal] = useState(0);
  const [state, setState] = useState<LoadState>("loading");

  const load = useCallback(async (nextSearch: string, nextStatus: string) => {
    setState("loading");
    try {
      const res = await fetchEvents({ search: nextSearch, status: nextStatus });
      setEvents(res.data);
      setTotal(res.meta.pagination?.total ?? res.data.length);
      setState("ready");
    } catch {
      setState("error");
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(() => load(search, status), 250);
    return () => clearTimeout(id);
  }, [search, status, load]);

  const resetFilters = () => {
    setSearch("");
    setStatus("all");
  };

  return (
    <>
      <PageHeader
        kicker={t("kicker")}
        title={t("title")}
        subtitle={t("subtitle")}
        actions={<CreateEventDialog onCreated={() => load(search, status)} />}
      />

      <div className="mb-8 space-y-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-2">
          <div className="flex flex-wrap items-center gap-1">
            {STATUSES.map((s) => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={cn(
                  "label border-b-2 px-2 py-1.5 transition-colors",
                  status === s
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {s === "all" ? t("allStatuses") : t(`status.${s}`)}
              </button>
            ))}
          </div>
          {state === "ready" && events.length > 0 ? (
            <MonoLabel>{t("count", { count: total })}</MonoLabel>
          ) : null}
        </div>
      </div>

      {state === "error" ? (
        <Ticket className="flex flex-col items-center gap-3 px-6 py-16 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-destructive/10 text-destructive">
            <AlertCircle className="size-6" />
          </span>
          <div>
            <p className="font-display text-lg font-bold">{t("error.title")}</p>
            <p className="font-serif text-muted-foreground italic">
              {t("error.description")}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => load(search, status)}>
            {t("error.retry")}
          </Button>
        </Ticket>
      ) : state === "loading" ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <TicketSkeleton key={i} />
          ))}
        </div>
      ) : events.length === 0 ? (
        <Ticket className="flex flex-col items-center gap-3 px-6 py-16 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
            <CalendarPlus className="size-6" />
          </span>
          <div>
            <p className="font-display text-lg font-bold">{t("empty.title")}</p>
            <p className="font-serif text-muted-foreground italic">
              {t("empty.description")}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={resetFilters}>
            {t("empty.reset")}
          </Button>
        </Ticket>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventTicket key={event.id} event={event} />
          ))}
        </div>
      )}
    </>
  );
}

function TicketSkeleton() {
  return (
    <Ticket className="flex flex-col overflow-hidden">
      <Skeleton className="h-1.5 w-full rounded-none" />
      <div className="flex-1 space-y-3 p-5">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
      <Perforation />
      <div className="flex justify-between px-5 py-3.5">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-3 w-16" />
      </div>
    </Ticket>
  );
}
