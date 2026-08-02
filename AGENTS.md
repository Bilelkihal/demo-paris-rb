<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# DevConf — project rules

Conference-management demo that demonstrates the Designer Workflow. To build new UI, run `/design` (see `.claude/commands/design.md`).

- **Design system:** shadcn/ui (Base UI preset) only. Install with `npx shadcn@latest add <name> --yes` → `src/components/ui/`. Never hand-write a button/input/select/modal.
- **Tokens:** semantic + chart tokens only (`bg-primary`, `text-muted-foreground`, `bg-chart-1…5`). No raw hex or arbitrary colors. Palette in `src/app/globals.css`.
- **Base UI polymorphism:** components use a `render` prop, **not** `asChild`. Link-as-button → `buttonVariants()` on `<Link>`; trigger-wrapping-button → `<Trigger render={<Button .../>} />`.
- **Dynamic Tailwind classes** (`chart-${n}`) don't compile — map them explicitly (see `src/lib/format.ts`).
- **Data:** client pages fetch over HTTP via `src/lib/api.ts` against a Route Handler returning `{ data, meta: { pagination } }`. Seed data in `src/lib/mock-data.ts`, types in `src/lib/types.ts`. Never import mock data into a client page.
- **i18n:** no hardcoded strings. Add keys to `messages/en.json`, read with `useTranslations()`.
- **States:** data-driven screens handle loading (skeleton) / empty / error / ready. Reference: `src/app/events/page.tsx`.
- **Verify:** `npm run build` must pass before checkpointing.
