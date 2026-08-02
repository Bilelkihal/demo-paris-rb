"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Search, UserRound } from "lucide-react";
import { fetchSpeakers } from "@/lib/api";
import type { Speaker } from "@/lib/types";
import { accentAvatar, accentBar, initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/page-header";
import { Ticket, Perforation, MonoLabel } from "@/components/ticket";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

type LoadState = "loading" | "ready";

export default function SpeakersPage() {
  const t = useTranslations("speakers");
  const [search, setSearch] = useState("");
  const [speakers, setSpeakers] = useState<Speaker[]>([]);
  const [state, setState] = useState<LoadState>("loading");

  useEffect(() => {
    let active = true;
    const id = setTimeout(async () => {
      setState("loading");
      try {
        const res = await fetchSpeakers(search);
        if (active) {
          setSpeakers(res.data);
          setState("ready");
        }
      } catch {
        if (active) setState("ready");
      }
    }, 250);
    return () => {
      active = false;
      clearTimeout(id);
    };
  }, [search]);

  return (
    <>
      <PageHeader
        kicker={t("kicker")}
        title={t("title")}
        subtitle={t("subtitle")}
      />

      <div className="relative mb-8 max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("searchPlaceholder")}
          className="pl-9"
        />
      </div>

      {state === "loading" ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <BadgeSkeleton key={i} />
          ))}
        </div>
      ) : speakers.length === 0 ? (
        <Ticket className="flex flex-col items-center gap-3 px-6 py-16 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
            <UserRound className="size-6" />
          </span>
          <div>
            <p className="font-display text-lg font-bold">{t("empty.title")}</p>
            <p className="font-serif text-muted-foreground italic">
              {t("empty.description")}
            </p>
          </div>
        </Ticket>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {speakers.map((speaker) => (
            <Ticket key={speaker.id} className="flex flex-col overflow-hidden">
              <div className={cn("h-2 w-full", accentBar[speaker.accent])} />
              {/* lanyard slot */}
              <div className="flex justify-center pt-4">
                <span className="h-2.5 w-12 rounded-full border border-ticket-line bg-background" />
              </div>
              <div className="flex flex-col items-center gap-3 px-5 pt-4 pb-6 text-center">
                <MonoLabel>{t("badge")}</MonoLabel>
                <span
                  className={cn(
                    "grid size-16 place-items-center rounded-full font-display text-xl font-bold",
                    accentAvatar[speaker.accent],
                  )}
                >
                  {initials(speaker.name)}
                </span>
                <div>
                  <div className="font-display text-xl font-bold tracking-tight">
                    {speaker.name}
                  </div>
                  <div className="mt-0.5 text-sm text-muted-foreground">
                    {speaker.role} · {speaker.company}
                  </div>
                </div>
                <p className="line-clamp-3 font-serif text-[0.95rem] text-muted-foreground">
                  {speaker.bio}
                </p>
              </div>
              <Perforation />
              <div className="flex flex-wrap justify-center gap-1.5 px-5 py-4">
                {speaker.topics.map((topic) => (
                  <span
                    key={topic}
                    className="label border border-border px-2 py-1 text-[0.6rem] text-muted-foreground"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </Ticket>
          ))}
        </div>
      )}
    </>
  );
}

function BadgeSkeleton() {
  return (
    <Ticket className="flex flex-col items-center gap-3 overflow-hidden px-5 pb-6">
      <Skeleton className="h-2 w-full rounded-none" />
      <Skeleton className="mt-4 size-16 rounded-full" />
      <Skeleton className="h-5 w-32" />
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-3 w-full" />
    </Ticket>
  );
}
