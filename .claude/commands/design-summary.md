---
description: Summarize changes between the current branch and dev (or an optional base branch). Usage: /design-summary [base-branch]
allowed-tools: Bash
---

Generate a product-focused summary of all changes made on the current branch compared to a base branch (default: `main`). The audience is the **product team** — focus on what changed for the user, the business logic, and the visual/UX design. Avoid mentioning routes, database schema, or infrastructure details. Component names are fine when they help identify a screen or feature.

## Step 1 — Determine branches

Get the current branch and the base branch (use the argument if provided, otherwise `main`):

```bash
git branch --show-current
```

## Step 2 — Gather diff data

Run the following to collect the full picture of what changed:

```bash
git fetch origin
git log origin/<base-branch>..HEAD --oneline --no-merges
git diff origin/<base-branch>...HEAD --stat
git diff origin/<base-branch>...HEAD
```

## Step 3 — Analyze and summarize

Read the diff carefully through the lens of a designer handing work to a product team. Write a structured summary with these sections:

### Overview
Two or three sentences describing the purpose of the changes from a product perspective: what experience or feature is being introduced or improved, and why it matters to the user.

### What's new for the user
Bullet list of new capabilities, screens, or interactions the user now has access to. Be concrete — describe what the user can do, see, or feel. Avoid technical jargon.

### Visual & UX changes
Describe the visual and interaction design changes: layout shifts, new components, spacing/style updates, responsive behavior, animations, empty states, loading states. Group by screen or feature area if needed.

### User flows affected
List the user journeys or flows that are changed or impacted by this branch. For each, briefly describe what changed in the flow (e.g. "Opening a training no longer navigates to a new page — it now opens an overlay").

## Step 4 — Report

Print the summary directly in the terminal in clean, readable markdown. Include the current branch name and the base branch at the top.