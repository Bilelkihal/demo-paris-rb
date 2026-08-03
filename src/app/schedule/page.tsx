"use client";

import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { AlertCircle, CalendarRange } from "lucide-react";
import { ApiError, fetchSchedule, fetchSpeakers } from "@/lib/api";
import type {
  EventSchedule,
  ScheduleSession,
  ScheduleTrack,
  Speaker,
} from "@/lib/types";
import {
  accentAvatar,
  accentBar,
  accentBorderL,
  accentText,
  formatDateRange,
  formatMonthDay,
  initials,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/page-header";
import { Ticket, Perforation, MonoLabel } from "@/components/ticket";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

type LoadState = "loading" | "empty" | "error" | "ready";

/** The timetable snaps to a 15-minute grid; one slot renders this tall. */
const SLOT_MIN = 15;
const SLOT_REM = 2.25;

function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export default function SchedulePage() {
  const t = useTranslations("schedule");
  const [schedule, setSchedule] = useState<EventSchedule | null>(null);
  const [speakers, setSpeakers] = useState<Speaker[]>([]);
  const [state, setState] = useState<LoadState>("loading");
  const [day, setDay] = useState(1);
  const [trackId, setTrackId] = useState<string>("all");
  const [selected, setSelected] = useState<ScheduleSession | null>(null);

  const load = useCallback(async () => {
    setState("loading");
    try {
      const [scheduleRes, speakersRes] = await Promise.all([
        fetchSchedule(),
        fetchSpeakers(),
      ]);
      setSchedule(scheduleRes.data);
      setSpeakers(speakersRes.data);
      setState("ready");
    } catch (err) {
      setState(err instanceof ApiError && err.status === 404 ? "empty" : "error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const speakerById = useMemo(
    () => new Map(speakers.map((s) => [s.id, s])),
    [speakers],
  );

  const trackById = useMemo(
    () => new Map((schedule?.tracks ?? []).map((tr) => [tr.id, tr])),
    [schedule],
  );

  const visibleTracks = useMemo(() => {
    if (!schedule) return [];
    return trackId === "all"
      ? schedule.tracks
      : schedule.tracks.filter((tr) => tr.id === trackId);
  }, [schedule, trackId]);

  // Sessions for the active day; full-width sessions (keynotes, breaks)
  // stay visible whatever the track filter says.
  const visibleSessions = useMemo(() => {
    if (!schedule) return [];
    return schedule.sessions
      .filter((s) => s.day === day)
      .filter((s) => !s.trackId || trackId === "all" || s.trackId === trackId)
      .sort((a, b) => toMinutes(a.start) - toMinutes(b.start));
  }, [schedule, day, trackId]);

  const sessionCount = visibleSessions.filter((s) => s.kind !== "break").length;

  const speakerNames = (session: ScheduleSession) =>
    session.speakerIds
      .map((id) => speakerById.get(id)?.name)
      .filter(Boolean)
      .join(" · ");

  const header = (
    <PageHeader
      kicker={t("kicker")}
      title={t("title")}
      subtitle={t("subtitle")}
      actions={
        state === "ready" && schedule ? (
          <Link
            href={`/events/${schedule.event.slug}`}
            className={buttonVariants({ variant: "outline" })}
          >
            {t("viewEvent")}
          </Link>
        ) : undefined
      }
    />
  );

  if (state === "loading") {
    return (
      <>
        {header}
        <ScheduleSkeleton />
      </>
    );
  }

  if (state === "error") {
    return (
      <>
        {header}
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
          <Button variant="outline" size="sm" onClick={load}>
            {t("error.retry")}
          </Button>
        </Ticket>
      </>
    );
  }

  if (state === "empty" || !schedule) {
    return (
      <>
        {header}
        <Ticket className="flex flex-col items-center gap-3 px-6 py-16 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
            <CalendarRange className="size-6" />
          </span>
          <div>
            <p className="font-display text-lg font-bold">
              {t("noSchedule.title")}
            </p>
            <p className="font-serif text-muted-foreground italic">
              {t("noSchedule.description")}
            </p>
          </div>
          <Link
            href="/events"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            {t("noSchedule.cta")}
          </Link>
        </Ticket>
      </>
    );
  }

  return (
    <>
      {header}

      {/* Day tabs + flagship context */}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b border-ticket-line">
        <div className="flex items-end gap-6">
          {schedule.days.map((date, i) => {
            const active = day === i + 1;
            return (
              <button
                key={date}
                onClick={() => setDay(i + 1)}
                className={cn(
                  "group -mb-px flex cursor-pointer flex-col gap-1.5 border-b-2 pb-3 text-left transition-colors",
                  active ? "border-primary" : "border-transparent",
                )}
              >
                <MonoLabel className={cn(active && "text-primary")}>
                  {t("dayTab", { day: i + 1 })}
                </MonoLabel>
                <span
                  className={cn(
                    "font-display text-2xl font-bold tracking-tight",
                    active
                      ? "text-foreground"
                      : "text-muted-foreground group-hover:text-foreground",
                  )}
                >
                  {formatMonthDay(date)}
                </span>
              </button>
            );
          })}
        </div>
        <MonoLabel className="hidden pb-3 sm:block">
          {schedule.event.title} · {schedule.event.location} ·{" "}
          {formatDateRange(schedule.event.startDate, schedule.event.endDate)}
        </MonoLabel>
      </div>

      {/* Track filter */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-2 pt-3">
        <div className="flex flex-wrap items-center gap-1">
          <button
            onClick={() => setTrackId("all")}
            className={cn(
              "label cursor-pointer border-b-2 px-2 py-1.5 transition-colors",
              trackId === "all"
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t("allTracks")}
          </button>
          {schedule.tracks.map((track) => (
            <button
              key={track.id}
              onClick={() => setTrackId(track.id)}
              className={cn(
                "label flex cursor-pointer items-center gap-1.5 border-b-2 px-2 py-1.5 transition-colors",
                trackId === track.id
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              <span className={cn("size-2", accentBar[track.accent])} />
              {track.name}
            </button>
          ))}
        </div>
        <MonoLabel>{t("count", { count: sessionCount })}</MonoLabel>
      </div>

      {visibleSessions.length === 0 ? (
        <Ticket className="flex flex-col items-center gap-3 px-6 py-16 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
            <CalendarRange className="size-6" />
          </span>
          <div>
            <p className="font-display text-lg font-bold">{t("empty.title")}</p>
            <p className="font-serif text-muted-foreground italic">
              {t("empty.description")}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setTrackId("all")}>
            {t("empty.reset")}
          </Button>
        </Ticket>
      ) : (
        <>
          <Timetable
            tracks={visibleTracks}
            sessions={visibleSessions}
            trackById={trackById}
            speakerNames={speakerNames}
            keynoteLabel={t("kind.keynote")}
            onSelect={setSelected}
          />
          <MobileTimeline
            sessions={visibleSessions}
            trackById={trackById}
            speakerNames={speakerNames}
            keynoteLabel={t("kind.keynote")}
            onSelect={setSelected}
          />
        </>
      )}

      {/* Session detail */}
      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        {selected ? (
          <DialogContent className="gap-0 overflow-hidden rounded-sm p-0 sm:max-w-lg">
            <div
              className={cn(
                "h-1.5 w-full",
                selected.kind === "keynote"
                  ? "bg-primary"
                  : accentBar[
                      trackById.get(selected.trackId ?? "")?.accent ?? 1
                    ],
              )}
            />
            <div className="space-y-3 p-6">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <MonoLabel
                  className={cn(selected.kind === "keynote" && "text-primary")}
                >
                  {t(`kind.${selected.kind}`)}
                </MonoLabel>
                {selected.trackId ? (
                  <MonoLabel
                    className={
                      accentText[trackById.get(selected.trackId)?.accent ?? 1]
                    }
                  >
                    {trackById.get(selected.trackId)?.name}
                  </MonoLabel>
                ) : null}
              </div>
              <DialogTitle className="font-display text-2xl font-extrabold leading-tight tracking-tight">
                {selected.title}
              </DialogTitle>
              <DialogDescription className="font-serif text-base leading-relaxed text-foreground/80">
                {selected.description}
              </DialogDescription>
            </div>
            <Perforation />
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 px-6 py-5">
              <div>
                <dt className="label text-muted-foreground">
                  {t("detail.day")}
                </dt>
                <dd className="mt-1.5 font-display font-semibold">
                  {t("dayTab", { day: selected.day })} ·{" "}
                  {formatMonthDay(schedule.days[selected.day - 1])}
                </dd>
              </div>
              <div>
                <dt className="label text-muted-foreground">
                  {t("detail.time")}
                </dt>
                <dd className="mt-1.5 font-display font-semibold">
                  {selected.start} – {selected.end}
                </dd>
              </div>
              <div>
                <dt className="label text-muted-foreground">
                  {t("detail.stage")}
                </dt>
                <dd className="mt-1.5 font-display font-semibold">
                  {selected.stage}
                </dd>
              </div>
              {selected.trackId ? (
                <div>
                  <dt className="label text-muted-foreground">
                    {t("detail.track")}
                  </dt>
                  <dd className="mt-1.5 font-display font-semibold">
                    {trackById.get(selected.trackId)?.name}
                  </dd>
                </div>
              ) : null}
            </dl>
            {selected.speakerIds.length > 0 ? (
              <div className="space-y-3 border-t border-border px-6 py-5">
                <MonoLabel>{t("detail.speakersTitle")}</MonoLabel>
                <div className="space-y-2">
                  {selected.speakerIds.map((id) => {
                    const speaker = speakerById.get(id);
                    if (!speaker) return null;
                    return (
                      <div key={id} className="flex items-center gap-3">
                        <span
                          className={cn(
                            "grid size-9 shrink-0 place-items-center rounded-full font-display text-xs font-bold",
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
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </DialogContent>
        ) : null}
      </Dialog>
    </>
  );
}

/** Desktop timetable: time axis left, one column per track, sessions placed
 *  proportionally on a 15-minute CSS grid. Keynotes and breaks span all tracks. */
function Timetable({
  tracks,
  sessions,
  trackById,
  speakerNames,
  keynoteLabel,
  onSelect,
}: {
  tracks: ScheduleTrack[];
  sessions: ScheduleSession[];
  trackById: Map<string, ScheduleTrack>;
  speakerNames: (s: ScheduleSession) => string;
  keynoteLabel: string;
  onSelect: (s: ScheduleSession) => void;
}) {
  const dayStart =
    Math.floor(Math.min(...sessions.map((s) => toMinutes(s.start))) / 60) * 60;
  const dayEnd =
    Math.ceil(Math.max(...sessions.map((s) => toMinutes(s.end))) / 60) * 60;
  const rows = (dayEnd - dayStart) / SLOT_MIN;
  const rowOf = (min: number) => (min - dayStart) / SLOT_MIN + 2;
  const hours = Array.from(
    { length: (dayEnd - dayStart) / 60 },
    (_, i) => dayStart / 60 + i,
  );

  return (
    <div
      className="hidden border-b border-border md:grid"
      style={{
        gridTemplateColumns: `3.5rem repeat(${tracks.length}, minmax(0, 1fr))`,
        gridTemplateRows: `auto repeat(${rows}, ${SLOT_REM}rem)`,
      }}
    >
      {/* Track column headers */}
      {tracks.map((track, i) => (
        <div
          key={track.id}
          className="px-1 pb-4"
          style={{ gridColumn: i + 2, gridRow: 1 }}
        >
          <div className={cn("mb-2 h-1 w-8", accentBar[track.accent])} />
          <MonoLabel className="text-foreground">{track.name}</MonoLabel>
        </div>
      ))}

      {/* Hour rules + time axis */}
      {hours.map((h) => (
        <Fragment key={h}>
          <div
            aria-hidden
            className="pointer-events-none border-t border-border"
            style={{ gridColumn: "1 / -1", gridRow: rowOf(h * 60) }}
          />
          <div
            className="pr-3 pt-1 text-right"
            style={{ gridColumn: 1, gridRow: `${rowOf(h * 60)} / span 2` }}
          >
            <MonoLabel className="text-[0.6rem]">
              {String(h).padStart(2, "0")}:00
            </MonoLabel>
          </div>
        </Fragment>
      ))}

      {/* Sessions */}
      {sessions.map((session) => {
        const gridRow = `${rowOf(toMinutes(session.start))} / ${rowOf(toMinutes(session.end))}`;

        if (session.kind === "break") {
          return (
            <div
              key={session.id}
              className="mx-1 mb-1 flex items-center justify-center gap-3 border border-dashed border-border bg-muted/40 px-3"
              style={{ gridColumn: "2 / -1", gridRow }}
            >
              <MonoLabel className="text-[0.6rem]">
                {session.start} – {session.end}
              </MonoLabel>
              <span className="truncate font-serif text-sm text-muted-foreground italic">
                {session.title}
              </span>
            </div>
          );
        }

        if (session.kind === "keynote") {
          return (
            <button
              key={session.id}
              onClick={() => onSelect(session)}
              className="mx-1 mb-1 flex cursor-pointer flex-col justify-center gap-1.5 bg-primary px-4 text-left text-primary-foreground transition-opacity hover:opacity-90"
              style={{ gridColumn: "2 / -1", gridRow }}
            >
              <div className="flex items-baseline justify-between gap-3">
                <span className="label opacity-85">
                  {keynoteLabel} · {session.stage}
                </span>
                <span className="label opacity-85">
                  {session.start} – {session.end}
                </span>
              </div>
              <span className="font-display text-lg font-bold leading-tight">
                {session.title}
              </span>
              <span className="label truncate opacity-85">
                {speakerNames(session)}
              </span>
            </button>
          );
        }

        const track = trackById.get(session.trackId ?? "");
        const col = tracks.findIndex((tr) => tr.id === session.trackId);
        if (!track || col < 0) return null;

        return (
          <button
            key={session.id}
            onClick={() => onSelect(session)}
            className={cn(
              "mx-1 mb-1 flex cursor-pointer flex-col gap-1 overflow-hidden border border-l-[3px] bg-card px-2.5 py-2 text-left transition-colors hover:bg-accent",
              accentBorderL[track.accent],
            )}
            style={{ gridColumn: col + 2, gridRow }}
          >
            <div className="flex items-baseline justify-between gap-2">
              <MonoLabel className="text-[0.6rem]">
                {session.start} – {session.end}
              </MonoLabel>
              <MonoLabel
                className={cn(
                  "hidden truncate text-[0.6rem] lg:block",
                  accentText[track.accent],
                )}
              >
                {track.name}
              </MonoLabel>
            </div>
            <p className="line-clamp-2 font-display text-sm font-semibold leading-tight">
              {session.title}
            </p>
            <p className="mt-auto truncate text-xs text-muted-foreground">
              {speakerNames(session)} · {session.stage}
            </p>
          </button>
        );
      })}
    </div>
  );
}

/** Mobile agenda: one vertical timeline, sessions grouped by start time. */
function MobileTimeline({
  sessions,
  trackById,
  speakerNames,
  keynoteLabel,
  onSelect,
}: {
  sessions: ScheduleSession[];
  trackById: Map<string, ScheduleTrack>;
  speakerNames: (s: ScheduleSession) => string;
  keynoteLabel: string;
  onSelect: (s: ScheduleSession) => void;
}) {
  const slots = [...new Set(sessions.map((s) => s.start))];

  return (
    <div className="space-y-7 md:hidden">
      {slots.map((slot) => (
        <div key={slot}>
          <div className="mb-3 flex items-center gap-3">
            <MonoLabel className="text-foreground">{slot}</MonoLabel>
            <div className="h-px flex-1 bg-border" />
          </div>
          <div className="space-y-2">
            {sessions
              .filter((s) => s.start === slot)
              .map((session) => {
                if (session.kind === "break") {
                  return (
                    <div
                      key={session.id}
                      className="flex items-center justify-center gap-3 border border-dashed border-border bg-muted/40 px-3 py-3"
                    >
                      <MonoLabel className="text-[0.6rem]">
                        {session.start} – {session.end}
                      </MonoLabel>
                      <span className="font-serif text-sm text-muted-foreground italic">
                        {session.title}
                      </span>
                    </div>
                  );
                }

                if (session.kind === "keynote") {
                  return (
                    <button
                      key={session.id}
                      onClick={() => onSelect(session)}
                      className="flex w-full cursor-pointer flex-col gap-1.5 bg-primary p-4 text-left text-primary-foreground"
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="label opacity-85">
                          {keynoteLabel} · {session.stage}
                        </span>
                        <span className="label opacity-85">
                          {session.start} – {session.end}
                        </span>
                      </div>
                      <span className="font-display text-lg font-bold leading-tight">
                        {session.title}
                      </span>
                      <span className="label opacity-85">
                        {speakerNames(session)}
                      </span>
                    </button>
                  );
                }

                const track = trackById.get(session.trackId ?? "");
                return (
                  <button
                    key={session.id}
                    onClick={() => onSelect(session)}
                    className={cn(
                      "flex w-full cursor-pointer flex-col gap-1.5 border border-l-[3px] bg-card p-3 text-left transition-colors hover:bg-accent",
                      accentBorderL[track?.accent ?? 1],
                    )}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <MonoLabel className="text-[0.6rem]">
                        {session.start} – {session.end}
                      </MonoLabel>
                      <MonoLabel
                        className={cn(
                          "text-[0.6rem]",
                          accentText[track?.accent ?? 1],
                        )}
                      >
                        {track?.name}
                      </MonoLabel>
                    </div>
                    <p className="font-display font-semibold leading-tight">
                      {session.title}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {speakerNames(session)} · {session.stage}
                    </p>
                  </button>
                );
              })}
          </div>
        </div>
      ))}
    </div>
  );
}

function ScheduleSkeleton() {
  return (
    <div>
      <div className="flex items-end gap-6 border-b border-ticket-line pb-3">
        <div className="space-y-2">
          <Skeleton className="h-3 w-12" />
          <Skeleton className="h-7 w-20" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-3 w-12" />
          <Skeleton className="h-7 w-20" />
        </div>
      </div>
      <div className="flex items-center gap-2 border-b border-border py-3">
        <Skeleton className="h-5 w-20" />
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-5 w-24" />
      </div>
      <div className="mt-8 space-y-2">
        <Skeleton className="h-10 w-full" />
        <div className="grid gap-2 md:grid-cols-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  );
}
