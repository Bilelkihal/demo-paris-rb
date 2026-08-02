# DevConf — Designer Workflow Demo

A small but real conference-management app (events, speakers, dashboard) that exists to **demonstrate the Designer Workflow**: a designer uses Claude Code to build UI **directly in the production codebase** — real components, real tokens, real conventions — instead of drawing a throwaway mockup in Figma.

The mockup is no longer a disposable artifact. **What you see here is already the final interface code.**

## The stack

| Concern | Choice | Why |
| --- | --- | --- |
| Framework | **Next.js (App Router) + TypeScript** | One repo, serverless, deploys free |
| Design system | **shadcn/ui** (Base UI preset) + Tailwind v4 | Installed via CLI, semantic tokens only |
| Mock backend | **Route Handlers** (`src/app/api/**`) | Serverless functions on Vercel — no server to pay for |
| i18n | **next-intl** | Every string via `t()` |
| Deploy | **GitLab → Vercel (Hobby, free)** | A preview URL per branch on every push |

There is no separate backend to host. The API routes return the same
`{ data, meta: { pagination } }` envelope a real API would — so the front is
developed against a real HTTP response, and the data contract is documented for
whoever wires up the real logic later.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build + typecheck
```

## What's in here

```
src/
  app/
    page.tsx              Dashboard (server component, overview)
    events/page.tsx       Events list — filters, loading, empty, error states
    events/[id]/page.tsx  Event detail — fetches event + related speakers
    speakers/page.tsx     Speakers grid — search
    api/                  Mock Route Handlers (the "data contract")
  components/
    ui/                   shadcn components (CLI-generated, never hand-written)
    layout/app-shell.tsx  Sidebar + responsive nav + theme toggle
  lib/
    types.ts  mock-data.ts  api.ts  format.ts
messages/en.json          All UI copy
```

## The workflow this demonstrates

The `.claude/commands/` folder holds the encoded workflow — the discipline is in
the skill files, not in anyone's head:

| Command | What it does |
| --- | --- |
| `/design-project-start design-x` | Saves WIP, updates `main`, creates a `design-*` branch (refuses non-`design` names) |
| `/design <what to build>` | Builds UI: reads existing views first, DS via CLI, mock Route Handler, i18n, all states |
| `/checkpoint` | Auto-commits with a message conforming to `.commitlintrc.json` |
| `/publish` | Pushes once → Vercel CI/CD → per-branch preview URL |
| `/design-summary` | Product-focused summary of the branch vs `main`, for handoff |
| `/design-switch` | Switch between in-progress `design-*` branches |

### Typical loop

```
/design-project-start design-sponsors
"Add a sponsors page with a table and an empty state"   → /design
/checkpoint
/publish        → https://design-sponsors-<project>.vercel.app
/design-summary → paste into the merge request
```

## Deploying preview environments (free)

1. Push this repo to GitLab.
2. Import it in Vercel (Hobby plan — free, personal/non-commercial).
3. Vercel auto-detects Next.js. Every branch push then gets its own preview URL —
   no config, no server bill. (You must be the commit author for Hobby-team
   deploys to fire.)
