"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { fetchEvent, fetchSpeakers } from "@/lib/api";
import type { Event, Speaker } from "@/lib/types";
import {
  accentAvatar,
  accentBar,
  accentText,
  formatDateRange,
  formatNumber,
  initials,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/status-badge";
import { Ticket, Perforation, MonoLabel } from "@/components/ticket";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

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
        "-ml-2 mb-4",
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
        <Skeleton className="h-48 w-full rounded-sm" />
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            <Skeleton className="h-6 w-64" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
          <Skeleton className="h-56 w-full rounded-sm" />
        </div>
      </>
    );
  }

  if (state === "notfound" || !event) {
    return (
      <>
        {backLink}
        <Ticket className="px-6 py-16 text-center">
          <p className="font-display text-2xl font-bold">{t("notFound")}</p>
          <p className="mt-1 font-serif text-muted-foreground italic">
            {t("notFoundDescription")}
          </p>
        </Ticket>
      </>
    );
  }

  const details = [
    { label: t("when"), value: formatDateRange(event.startDate, event.endDate) },
    { label: t("where"), value: event.location },
    { label: t("format"), value: event.format.replace("_", " ") },
    { label: t("track"), value: event.track },
    {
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

      {/* Hero ticket */}
      <Ticket className="overflow-hidden">
        <div className={cn("h-2 w-full", accentBar[event.accent])} />
        <div className="flex flex-col gap-4 p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <MonoLabel className={accentText[event.accent]}>
              {event.track}
            </MonoLabel>
            <StatusBadge status={event.status} />
          </div>
          <h1 className="font-display text-4xl font-extrabold leading-[0.95] tracking-tight md:text-6xl">
            {event.title}
          </h1>
        </div>
        <Perforation />
        <div className="flex flex-wrap gap-x-8 gap-y-2 px-6 py-4 md:px-8">
          <MonoLabel>{formatDateRange(event.startDate, event.endDate)}</MonoLabel>
          <MonoLabel>{event.location}</MonoLabel>
          <MonoLabel>{t("kicker")} · Nº {event.id.slice(-3)}</MonoLabel>
        </div>
      </Ticket>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-10 lg:col-span-2">
          <section>
            <MonoLabel>{t("aboutTitle")}</MonoLabel>
            <p className="mt-3 max-w-prose font-serif text-xl leading-relaxed text-foreground/90">
              {event.description}
            </p>
          </section>

          <section>
            <div className="mb-4 flex items-center justify-between border-b border-border pb-2">
              <MonoLabel>{t("speakersTitle")}</MonoLabel>
              <MonoLabel>{String(speakers.length).padStart(2, "0")}</MonoLabel>
            </div>
            {speakers.length === 0 ? (
              <p className="font-serif text-muted-foreground italic">
                {t("noSpeakers")}
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {speakers.map((speaker) => (
                  <Ticket
                    key={speaker.id}
                    className="flex items-center gap-3 p-3"
                  >
                    <span
                      className={cn("h-11 w-1 shrink-0", accentBar[speaker.accent])}
                    />
                    <span
                      className={cn(
                        "grid size-11 shrink-0 place-items-center rounded-full font-display text-sm font-bold",
                        accentAvatar[speaker.accent],
                      )}
                    >
                      {initials(speaker.name)}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-display font-semibold">
                        {speaker.name}
                      </div>
                      <div className="truncate text-xs text-muted-foreground">
                        {speaker.role} · {speaker.company}
                      </div>
                    </div>
                  </Ticket>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Spec sheet */}
        <Ticket className="h-fit overflow-hidden">
          <div className="border-b border-ticket-line px-5 py-3">
            <MonoLabel>{t("detailsTitle")}</MonoLabel>
          </div>
          <dl>
            {details.map((detail) => (
              <div
                key={detail.label}
                className="flex items-baseline justify-between gap-4 border-b border-border px-5 py-3.5 last:border-b-0"
              >
                <dt className="label text-muted-foreground">{detail.label}</dt>
                <dd className="text-right font-display font-semibold capitalize">
                  {detail.value}
                </dd>
              </div>
            ))}
          </dl>
        </Ticket>
      </div>
    </>
  );
}
