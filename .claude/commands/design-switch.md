---
description: List all branches starting with "design", let the user pick one, and check it out. Usage: /design-switch
allowed-tools: Bash
---

Help a designer switch to an existing design branch.

## Step 1 — Fetch and list design branches

Run the following to get all local and remote branches that start with `design`:

```bash
git fetch --prune
git branch -a | grep -E '(^|\s)(\*\s+)?([a-zA-Z0-9/_-]*remotes/[a-zA-Z0-9/_-]*/)?design' | sed 's|remotes/origin/||' | sed 's/^\s*//' | sed 's/^\* //' | sort -u
```

## Step 2 — Present the list

Display the branches clearly, numbered, to the user. Example:

```
Available design branches:
  1. design-dashboard
  2. design-onboarding
  3. design-scoring
```

If no branches are found, tell the user and stop.

## Step 3 — Ask the user to choose

Ask: "Which branch would you like to check out? (enter the number or branch name)"

Wait for the user's answer before proceeding.

## Step 4 — Handle unstaged changes

Before checking out, run:

```bash
git status --porcelain
```

If there are any unstaged or uncommitted changes, apply the `/checkpoint` skill to stage and commit them before switching (checkpoint commits only — it does not push). Do not proceed to checkout until checkpoint is complete.

## Step 5 — Checkout

Once the user picks a branch, check it out:

- If the branch exists locally: `git checkout <branch>`
- If it only exists on the remote: `git checkout -b <branch> origin/<branch>`

## Step 6 — Report

Confirm the branch that was checked out and any relevant status.
