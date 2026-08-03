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
