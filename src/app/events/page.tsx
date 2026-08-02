"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { AlertCircle, CalendarPlus, Plus, Search } from "lucide-react";
import { fetchEvents } from "@/lib/api";
import type { Event } from "@/lib/types";
import { formatDateRange, formatNumber } from "@/lib/format";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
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

  // Debounce search; refetch on status change immediately.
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
        title={t("title")}
        subtitle={t("subtitle")}
        actions={
          <Button>
            <Plus className="size-4" />
            {t("new")}
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="pl-9"
          />
        </div>
        <Select value={status} onValueChange={(v) => setStatus(v ?? "all")}>
          <SelectTrigger className="sm:w-48">
            <SelectValue placeholder={t("filterStatus")} />
          </SelectTrigger>
          <SelectContent>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {s === "all" ? t("allStatuses") : t(`status.${s}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {state === "ready" && events.length > 0 ? (
        <p className="mb-3 text-sm text-muted-foreground">
          {t("count", { count: total })}
        </p>
      ) : null}

      <Card className="overflow-hidden py-0">
        <CardContent className="p-0">
          {state === "error" ? (
            <ErrorState
              onRetry={() => load(search, status)}
              title={t("error.title")}
              description={t("error.description")}
              retry={t("error.retry")}
            />
          ) : state === "loading" ? (
            <EventsTableSkeleton />
          ) : events.length === 0 ? (
            <EmptyState
              onReset={resetFilters}
              title={t("empty.title")}
              description={t("empty.description")}
              reset={t("empty.reset")}
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("table.name")}</TableHead>
                  <TableHead className="hidden md:table-cell">
                    {t("table.date")}
                  </TableHead>
                  <TableHead className="hidden lg:table-cell">
                    {t("table.location")}
                  </TableHead>
                  <TableHead className="hidden lg:table-cell">
                    {t("table.format")}
                  </TableHead>
                  <TableHead className="hidden sm:table-cell text-right">
                    {t("table.attendees")}
                  </TableHead>
                  <TableHead className="text-right">{t("table.status")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {events.map((event) => (
                  <TableRow key={event.id} className="cursor-pointer">
                    <TableCell>
                      <Link
                        href={`/events/${event.slug}`}
                        className="block font-medium hover:underline"
                      >
                        {event.title}
                      </Link>
                      <span className="text-xs text-muted-foreground">
                        {event.track}
                      </span>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground">
                      {formatDateRange(event.startDate, event.endDate)}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-muted-foreground">
                      {event.location}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-muted-foreground">
                      {t(`format.${event.format}`)}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell text-right tabular-nums text-muted-foreground">
                      {formatNumber(event.registered)} / {formatNumber(event.capacity)}
                    </TableCell>
                    <TableCell className="text-right">
                      <StatusBadge status={event.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </>
  );
}

function EventsTableSkeleton() {
  return (
    <div className="divide-y">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-4">
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-3 w-24" />
          </div>
          <Skeleton className="hidden h-4 w-24 md:block" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({
  onReset,
  title,
  description,
  reset,
}: {
  onReset: () => void;
  title: string;
  description: string;
  reset: string;
}) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
        <CalendarPlus className="size-6" />
      </span>
      <div>
        <p className="font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Button variant="outline" size="sm" onClick={onReset}>
        {reset}
      </Button>
    </div>
  );
}

function ErrorState({
  onRetry,
  title,
  description,
  retry,
}: {
  onRetry: () => void;
  title: string;
  description: string;
  retry: string;
}) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-destructive/10 text-destructive">
        <AlertCircle className="size-6" />
      </span>
      <div>
        <p className="font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Button variant="outline" size="sm" onClick={onRetry}>
        {retry}
      </Button>
    </div>
  );
}
