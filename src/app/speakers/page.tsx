"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Search, UserRound } from "lucide-react";
import { fetchSpeakers } from "@/lib/api";
import type { Speaker } from "@/lib/types";
import { accentAvatar, initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/page-header";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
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
      <PageHeader title={t("title")} subtitle={t("subtitle")} />

      <div className="relative mb-6 max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("searchPlaceholder")}
          className="pl-9"
        />
      </div>

      {state === "loading" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="flex gap-4">
                <Skeleton className="size-12 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-3 w-full" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : speakers.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
              <UserRound className="size-6" />
            </span>
            <div>
              <p className="font-medium">{t("empty.title")}</p>
              <p className="text-sm text-muted-foreground">
                {t("empty.description")}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {speakers.map((speaker) => (
            <Card key={speaker.id} className="h-full">
              <CardContent className="flex flex-col gap-4">
                <div className="flex items-center gap-4">
                  <span
                    className={cn(
                      "grid size-12 shrink-0 place-items-center rounded-full font-heading text-base font-semibold",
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
                <p className="line-clamp-3 text-sm text-muted-foreground">
                  {speaker.bio}
                </p>
                <div className="mt-auto flex flex-wrap gap-1.5">
                  {speaker.topics.map((topic) => (
                    <Badge key={topic} variant="secondary" className="font-normal">
                      {topic}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
