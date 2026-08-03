---
description: Stage all changes, generate an automatic commit message, and commit. Usage: /checkpoint
allowed-tools: Bash
---

Stage all current changes, generate a meaningful commit message based on the diff, and commit.

## Step 1 — Gather context

Get the current branch name and the staged/unstaged diff:

```bash
git branch --show-current
git diff HEAD
git status --short
```

## Step 2 — Stage all changes

```bash
git add -A
```

## Step 3 — Generate commit message

Analyze the diff and status from Step 1 and write a **Conventional Commits** message that satisfies `.commitlintrc.json` at the project root. Read that file first to get the allowed `type`s and `scope`s.

Format: `type(scope): subject`
- `type` — one of the allowed types (`feat`, `fix`, `refactor`, `style`, `chore`, `docs`, `test`, `perf`).
- `scope` — one of the allowed scopes (`events`, `speakers`, `dashboard`, `layout`, `api`, `i18n`, `ui`, `design`). Pick the one that best matches the changed area.
- `subject` — short, imperative, no trailing period.

Example: `feat(events): add sponsors table with empty state`

Do **not** prefix the subject with the branch name and do **not** add a Jira/ticket line — both break this project's conventional-commit lint.

## Step 4 — Commit

Commit with the generated one-line message:

```bash
git commit -m "type(scope): subject"
```

Only add a body when the change genuinely needs explanation; if so, pass it via a heredoc with a blank line after the subject.

## Step 5 — Report

Print the commit hash and message.

## IMPORTANT

Do NOT push to the remote repository. Do NOT run `git push` or any variant of it. The checkpoint skill commits only — pushing is a separate, explicit action.
