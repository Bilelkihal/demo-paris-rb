"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme-toggle";
import { MonoLabel } from "@/components/ticket";
import { useState } from "react";

const navItems = [
  { href: "/", key: "dashboard", exact: true },
  { href: "/events", key: "events", exact: false },
  { href: "/schedule", key: "schedule", exact: false },
  { href: "/speakers", key: "speakers", exact: false },
] as const;

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const t = useTranslations("nav");
  const pathname = usePathname();

  return (
    <nav className="flex flex-col">
      {navItems.map((item, i) => {
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "group relative flex items-baseline gap-3 border-t border-border py-3.5 pl-4 transition-colors",
              active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <span
              className={cn(
                "absolute top-0 bottom-0 left-0 w-[3px] bg-primary transition-transform",
                active ? "scale-y-100" : "scale-y-0 group-hover:scale-y-100",
              )}
            />
            <span className="label w-6 text-muted-foreground">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="font-display text-xl font-semibold tracking-tight">
              {t(item.key)}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

function Brand() {
  const t = useTranslations("app");
  return (
    <Link href="/" className="block">
      <div className="flex items-center gap-2">
        <span className="grid size-7 place-items-center bg-primary font-display text-sm font-extrabold text-primary-foreground">
          D
        </span>
        <span className="font-display text-2xl font-extrabold tracking-tight">
          {t("name")}
        </span>
      </div>
      <p className="mt-2 font-serif text-sm text-muted-foreground italic">
        {t("tagline")}
      </p>
    </Link>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations("nav");
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-ticket-line bg-sidebar md:flex">
        <div className="border-b border-ticket-line px-5 py-6">
          <Brand />
        </div>
        <div className="px-5 pt-2">
          <NavLinks />
        </div>
        <div className="mt-auto border-t border-ticket-line px-5 py-4">
          <MonoLabel className="text-[0.6rem]">
            Nº 2026 · Admit one
          </MonoLabel>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-ticket-line bg-background/85 px-4 backdrop-blur md:px-10">
          <div className="flex items-center gap-2 md:hidden">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger
                render={
                  <Button variant="ghost" size="icon" aria-label={t("openMenu")}>
                    <Menu className="size-5" />
                  </Button>
                }
              />
              <SheetContent side="left" className="w-72 border-ticket-line p-0">
                <SheetTitle className="sr-only">{t("openMenu")}</SheetTitle>
                <div className="border-b border-ticket-line px-5 py-6">
                  <Brand />
                </div>
                <div className="px-5 pt-2">
                  <NavLinks onNavigate={() => setOpen(false)} />
                </div>
              </SheetContent>
            </Sheet>
          </div>
          <div className="md:hidden">
            <span className="font-display text-lg font-extrabold tracking-tight">
              DevConf
            </span>
          </div>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 px-4 py-10 md:px-10 md:py-14">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
