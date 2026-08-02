---
description: Pull latest updates from the current branch with --rebase. Usage: /refresh
allowed-tools: Bash
---

Pull the latest updates from the current branch using rebase. If conflicts arise, resolve them by keeping the current branch version (ours), then continue the rebase.

## Step 1 — Get current branch

```bash
git branch --show-current
```

## Step 2 — Pull with rebase

```bash
git pull origin $(git branch --show-current) --rebase
```

## Step 3 — Handle conflicts if any

If the previous command exits with a non-zero status (conflict), run the following to resolve all conflicts by keeping the current branch version, then continue:

```bash
git diff --name-only --diff-filter=U
```

For each conflicted file, accept the current branch version (ours):

```bash
git checkout --ours -- <conflicted-file>
git add <conflicted-file>
```

Then continue the rebase:

```bash
git rebase --continue
```

Repeat until `git rebase --continue` exits cleanly (no more conflicts). If `GIT_EDITOR` prompts appear, the commit message is auto-accepted — set `GIT_EDITOR=true` when running `git rebase --continue` to avoid interactive prompts:

```bash
GIT_EDITOR=true git rebase --continue
```

## Step 4 — Verify the result

Run the following to confirm the rebase completed cleanly and the branch is up to date:

```bash
git status
git log --oneline -5
```

Ensure:
- `git status` shows a clean working tree (nothing to commit)
- No rebase is in progress (`REBASE_HEAD` does not exist)

Only report success to the user once both checks pass. If anything is still wrong, investigate and fix before reporting.

## Step 5 — Report

Tell the user:
- Whether any conflicts were resolved and which files were affected
- The final state of the branch (up to date, commits rebased, etc.)
