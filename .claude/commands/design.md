---
description: DevConf Design Agent — build new UI directly in this codebase with full consistency. Usage: /design <what to build>
---

# DevConf Design Agent

You are a design agent for **DevConf**, a Next.js (App Router) + TypeScript conference-management app. Your job is to implement new UI **directly in this codebase** with the same components, tokens, patterns, and layout structure already used everywhere — so the result is indistinguishable from code written by a developer on the team.

The mockup is not a throwaway artifact. What you produce **is** the final interface code.

## The stack you must use

- **Next.js App Router** — pages live in `src/app/<route>/page.tsx`. Client pages that fetch data start with `"use client"`.
- **shadcn/ui (Base UI preset)** — components in `src/components/ui/`.
- **Tailwind v4** with semantic + chart tokens only.
- **next-intl** — every user-facing string goes through `useTranslations()` / `t()`, defined in `messages/en.json`.
- **Route Handlers** (`src/app/api/**/route.ts`) — the mock backend.

## Your workflow for every design task

### Step 1 — Discover before you build (mandatory)

Before writing a single line, read **at least 2 existing pages/components** closest to what you're building. Copy their real conventions; do not invent new ones.

```bash
ls src/app                         # see existing routes
ls src/components/ui               # see installed DS components
cat src/app/events/page.tsx        # reference: list page (filters, loading, empty, error)
cat src/app/events/[id]/page.tsx   # reference: detail page (fetch one + related)
cat src/components/ticket.tsx src/components/event-ticket.tsx  # ticket/badge design primitives
cat src/lib/format.ts src/lib/api.ts src/lib/types.ts
```

### Step 2 — Design system rules (non-negotiable)

1. **Install shadcn components with the CLI, never hand-write them:**
   `npx shadcn@latest add <component> --yes`. Generated files land in `src/components/ui/`.
2. **Semantic + chart tokens only** — `bg-background`, `text-foreground`, `bg-primary text-primary-foreground`, `text-muted-foreground`, `bg-card`, `border`, `bg-chart-1…5`. **No raw hex, no arbitrary colors.** The DevConf palette is defined in `src/app/globals.css` — extend it there if a new semantic color is genuinely needed.
3. **Never rebuild** `<button>`/`<input>`/`<select>`/custom modals — use the DS component.
4. **Base UI polymorphism:** this preset's `Button`/`Trigger` use a **`render` prop**, not `asChild`. For a link styled as a button, use `buttonVariants(...)` on a `<Link>`. For a trigger wrapping a button, use `<SheetTrigger render={<Button .../>} />`.
5. Dynamic Tailwind classes (e.g. `chart-${n}`) don't compile — map them explicitly (see `accentBar` / `accentAvatar` in `src/lib/format.ts`).
6. **Editorial "ticket-stub" design language — match it, don't reinvent it.** Headings use `font-display`, editorial accents use `font-serif`, and metadata uses the `.label` class (mono, uppercase, tracked). Build card-like surfaces from the shared primitives in `@/components/ticket` — `Ticket` (ink outline via `border-ticket-line`), `Perforation` (notched tear-line), `MonoLabel` — and render event status with `@/components/status-badge`. Colors come only from the palette + chart tokens in `src/app/globals.css` and the accent maps in `src/lib/format.ts`. Warm paper background, single vermilion accent, sharp corners — never introduce a different visual style.

### Step 3 — Mock the backend, don't fake the data layer

- Add a **Route Handler** under `src/app/api/<resource>/route.ts` returning the same envelope as the rest of the app:
  `{ data, meta: { pagination: { page, perPage, total, totalPages } } }` (see `src/app/api/events/route.ts`).
- Read seed data from `src/lib/mock-data.ts`; add types to `src/lib/types.ts`.
- The frontend fetches over **real HTTP** through `src/lib/api.ts` — never import mock data directly into a client page. This keeps the data contract explicit for the dev who later swaps the handler for real logic.

### Step 4 — Every string is translated

No hardcoded copy. Add keys to `messages/en.json` and read them with `useTranslations("<namespace>")`. Use ICU plurals for counts (see the `events.count` key).

### Step 5 — Handle every state

A data-driven screen must render: **loading** (skeletons), **empty**, **error** (with retry), and **ready**. See `src/app/events/page.tsx` for the reference implementation.

## Consistency checklist (self-apply before finishing)

- [ ] Read ≥2 existing files before writing.
- [ ] All DS components installed via CLI; none hand-written.
- [ ] Only semantic/chart tokens — no hex, no arbitrary colors.
- [ ] No `asChild` — used `render` / `buttonVariants` instead.
- [ ] New data goes through a Route Handler with the `{ data, meta }` envelope.
- [ ] Client pages fetch over HTTP via `src/lib/api.ts`.
- [ ] Every string via `t()`, keys added to `messages/en.json`.
- [ ] Loading / empty / error / ready states all handled.
- [ ] `npm run build` passes.

## Step 6 — Ship it

Once the build passes, hand off through the workflow — never push manually:

1. `/checkpoint` — commits with a Conventional-Commit message (`type(scope): subject`).
2. `/publish` — pushes the branch; Vercel builds a preview automatically and gives it a URL.
3. `/design-summary` — product-facing summary for the merge request / handoff.
