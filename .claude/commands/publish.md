---
description: Push the current branch to origin. Usage: /publish
allowed-tools: Bash
---

Push the current branch to origin **once and only once**.

## IMPORTANT — no repeat pushes

- Run `git push` exactly one time when `/publish` is explicitly invoked.
- After this skill completes, do NOT push again for any reason — not after subsequent commits, not after `/checkpoint`, not after any other prompt in this session.
- If the user asks you to push again later in the same session, inform them to run `/publish` again explicitly — do not push on your own initiative.

## Step 1 — Get current branch

```bash
git branch --show-current
```

## Step 2 — Push

```bash
git push origin $(git branch --show-current)
```

## Step 3 — Report

Confirm the push succeeded and report the remote branch URL if available.

## Step 4 — Preview deployment (Vercel)

Pushing to GitHub automatically triggers a **Vercel preview deployment** for this branch (no CI config needed). Tell the user:

- A preview build is now running on Vercel. The default preview URL looks like
  `demo-paris-rb-git-<branch>-bilel-perso.vercel.app` and refreshes on every push to this branch.
- **Pretty per-branch URL (free, one-time per branch):** for a clean `https://<branch>.bilelkihal.online`, go to Vercel → project **demo-paris-rb** → **Domains → Add** `<branch>.bilelkihal.online` → connect to **Preview** → pick this git branch. If the `*.bilelkihal.online` wildcard DNS record exists at Namecheap it verifies instantly; otherwise add the single CNAME Vercel shows.

Domain setup is a dashboard step — don't try to automate it. Just surface the URLs and this one-time instruction.
