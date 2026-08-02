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

Analyze the diff and status output from Step 1 to write a commit message that strictly follows the rules defined in `.commitlintrc.json` at the root of the project. Read that file to determine the allowed types, allowed scopes, and formatting constraints before generating the message.

Prefix the commit subject line with the current branch name (from Step 1) in the form `[<branch>] <message>`. Use the exact branch name returned by `git branch --show-current`.

## Step 4 — Commit

Run the commit using the generated message. Prefix the subject with the current branch name. Pass the message via a heredoc:

```bash
git commit -m "$(cat <<'EOF'
[<current-branch-name>] <generated commit message here>

<Jira-ID: TICKET-123 — only include this line if a Jira ticket ID was mentioned in the conversation>
EOF
)"
```

## Step 5 — Report

Print the commit hash and message.

## IMPORTANT

Do NOT push to the remote repository. Do NOT run `git push` or any variant of it. The checkpoint skill commits only — pushing is a separate, explicit action.
