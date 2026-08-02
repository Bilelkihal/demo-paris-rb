"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  CalendarDays,
  Layers,
  MapPin,
  Radio,
  Users,
} from "lucide-react";
import { fetchEvent, fetchSpeakers } from "@/lib/api";
import type { Event, Speaker } from "@/lib/types";
import {
  accentAvatar,
  accentCover,
  formatDateRange,
  formatNumber,
  initials,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";

type LoadState = "loading" | "notfound" | "ready";

export default function EventDetailPage() {
  const t = useTranslations("eventDetail");
  const params = useParams<{ id: string }>();
  const [event, setEvent] = useState<Event | null>(null);
  const [speakers, setSpeakers] = useState<Speaker[]>([]);
  const [state, setState] = useState<LoadState>("loading");

  useEffect(() => {
    let active = true;
    (async () => {
      setState("loading");
      try {
        const [eventRes, speakersRes] = await Promise.all([
          fetchEvent(params.id),
          fetchSpeakers(),
        ]);
        if (!active) return;
        const found = eventRes.data;
        setEvent(found);
        setSpeakers(
          speakersRes.data.filter((s) => found.speakerIds.includes(s.id)),
        );
        setState("ready");
      } catch {
        if (active) setState("notfound");
      }
    })();
    return () => {
      active = false;
    };
  }, [params.id]);

  const backLink = (
    <Link
      href="/events"
      className={cn(
        buttonVariants({ variant: "ghost", size: "sm" }),
        "-ml-2 mb-2",
      )}
    >
      <ArrowLeft className="size-4" />
      {t("back")}
    </Link>
  );

  if (state === "loading") {
    return (
      <>
        {backLink}
        <Skeleton className="h-40 w-full rounded-xl" />
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            <Skeleton className="h-6 w-64" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
          <Skeleton className="h-52 w-full rounded-xl" />
        </div>
      </>
    );
  }

  if (state === "notfound" || !event) {
    return (
      <>
        {backLink}
        <Card>
          <CardContent className="py-16 text-center">
            <p className="font-heading text-lg font-semibold">
              {t("notFound")}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("notFoundDescription")}
            </p>
          </CardContent>
        </Card>
      </>
    );
  }

  const details = [
    {
      icon: CalendarDays,
      label: t("when"),
      value: formatDateRange(event.startDate, event.endDate),
    },
    { icon: MapPin, label: t("where"), value: event.location },
    { icon: Radio, label: t("format"), value: event.format.replace("_", " ") },
    { icon: Layers, label: t("track"), value: event.track },
    {
      icon: Users,
      label: t("capacity"),
      value: t("capacityValue", {
        registered: formatNumber(event.registered),
        capacity: formatNumber(event.capacity),
      }),
    },
  ];

  return (
    <>
      {backLink}

      <div
        className={cn(
          "relative overflow-hidden rounded-xl bg-gradient-to-br p-6 md:p-8",
          accentCover[event.accent],
        )}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground">
            {event.track}
          </span>
          <StatusBadge status={event.status} />
        </div>
        <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight md:text-4xl">
          {event.title}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {formatDateRange(event.startDate, event.endDate)} · {event.location}
        </p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section>
            <h2 className="font-heading text-lg font-semibold">
              {t("aboutTitle")}
            </h2>
            <p className="mt-2 leading-relaxed text-muted-foreground">
              {event.description}
            </p>
          </section>

          <section>
            <h2 className="font-heading text-lg font-semibold">
              {t("speakersTitle")}
            </h2>
            {speakers.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">
                {t("noSpeakers")}
              </p>
            ) : (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {speakers.map((speaker) => (
                  <div
                    key={speaker.id}
                    className="flex items-center gap-3 rounded-lg border p-3"
                  >
                    <span
                      className={cn(
                        "grid size-11 shrink-0 place-items-center rounded-full font-heading text-sm font-semibold",
                        accentAvatar[speaker.accent],
                      )}
                    >
                      {initials(speaker.name)}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-medium">{speaker.name}</div>
                      <div className="truncate text-xs text-muted-foreground">
                        {speaker.role} · {speaker.company}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="font-heading text-base">
              {t("detailsTitle")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {details.map((detail, i) => {
              const Icon = detail.icon;
              return (
                <div key={detail.label}>
                  <div className="flex items-start gap-3">
                    <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <div className="min-w-0">
                      <div className="text-xs text-muted-foreground">
                        {detail.label}
                      </div>
                      <div className="font-medium capitalize">
                        {detail.value}
                      </div>
                    </div>
                  </div>
                  {i < details.length - 1 ? (
                    <Separator className="mt-4" />
                  ) : null}
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
