---
description: Summarize changes vs main and open (or update) a GitHub pull request with that summary as the body. Usage: /design-summary [base-branch]
allowed-tools: Bash
---

Generate a product-focused summary of all changes made on the current branch compared to a base branch (default: `main`), then **open a GitHub pull request** (or update the existing one) using that summary as the PR body. The audience is the **product team** — focus on what changed for the user, the business logic, and the visual/UX design. Avoid mentioning routes, database schema, or infrastructure details. Component names are fine when they help identify a screen or feature.

> **GitHub auth:** `gh` is not logged in on this machine. For any GitHub API operation (creating the merge request, fetching the preview URL), use the `GITHUB_TOKEN` stored in `.env.local` at the repo root:
>
> ```bash
> GH_TOKEN=$(grep '^GITHUB_TOKEN=' .env.local | cut -d= -f2-) gh <command>
> ```

## Step 1 — Determine branches

Get the current branch and the base branch (use the argument if provided, otherwise `main`):

```bash
git branch --show-current
```

If the current branch **is** the base branch, stop — there's nothing to open a PR for.

## Step 2 — Gather diff data

```bash
git fetch origin
git log origin/<base-branch>..HEAD --oneline --no-merges
git diff origin/<base-branch>...HEAD --stat
git diff origin/<base-branch>...HEAD
```

## Step 3 — Analyze and summarize

Read the diff carefully through the lens of a designer handing work to a product team. Compose a structured summary with these sections:

### Overview
Two or three sentences describing the purpose of the changes from a product perspective: what experience or feature is being introduced or improved, and why it matters to the user.

### What's new for the user
Bullet list of new capabilities, screens, or interactions the user now has access to. Be concrete — describe what the user can do, see, or feel. Avoid technical jargon.

### Visual & UX changes
Describe the visual and interaction design changes: layout shifts, new components, spacing/style updates, responsive behavior, animations, empty states, loading states. Group by screen or feature area if needed.

### User flows affected
List the user journeys or flows that are changed or impacted by this branch. For each, briefly describe what changed in the flow (e.g. "Opening an event no longer navigates to a new page — it now opens an overlay").

### For the developer handoff
A short, separate note for the frontend developer who will wire this up:
- The **preview URL** for this branch (so they can click through the real screens).
- Which **mock Route Handlers** under `src/app/api/**` were added or changed — these document the exact data contract (`{ data, meta }`) the real backend must return. The developer replaces the mock with real logic; the UI and contract are already validated.

## Step 4 — Write the summary to a file

Write the composed markdown (all the sections above) to a temp file so it can become the PR body. Do **not** print the token anywhere.

```bash
BODY_FILE="$(mktemp /tmp/design-summary.XXXXXX.md)"
cat > "$BODY_FILE" <<'EOF'
<the full markdown summary from Step 3 goes here>
EOF
```

## Step 5 — Open or update the GitHub pull request

The PR is created with the `gh` CLI, authenticated by a token read from the gitignored `.env.local`. Set up the token and branch:

```bash
BRANCH="$(git branch --show-current)"

# Load the GitHub token (stored unquoted as GITHUB_TOKEN=... in .env.local).
export GH_TOKEN="$(grep -E '^GITHUB_TOKEN=' .env.local 2>/dev/null | tail -n1 | cut -d= -f2-)"
if [ -z "$GH_TOKEN" ]; then
  echo "No GITHUB_TOKEN found in .env.local — add it (see the design-summary skill notes) and retry."
  exit 1
fi

# The PR head must exist on origin. If not, the branch hasn't been published.
if ! git rev-parse --verify --quiet "origin/$BRANCH" >/dev/null; then
  echo "Branch '$BRANCH' isn't on origin yet — run /publish first, then /design-summary."
  exit 1
fi
```

Then create the PR, or update its body if one already exists for this branch. Derive a concise, imperative `TITLE` from the Overview (fall back to the branch name):

```bash
if gh pr view "$BRANCH" --json url >/dev/null 2>&1; then
  gh pr edit "$BRANCH" --body-file "$BODY_FILE"
else
  gh pr create --base <base-branch> --head "$BRANCH" \
    --title "<TITLE>" --body-file "$BODY_FILE"
fi
```

Notes:
- Never `echo` `$GH_TOKEN` or paste it into a message. Never `git add` `.env.local`.
- If `gh` reports a permissions error, the token is missing **Pull requests: Read and write** on the `demo-paris-rb` repo.

## Step 6 — Report

Print the summary in the terminal in clean markdown (branch + base at the top), and finish with the PR URL:

```bash
gh pr view "$BRANCH" --json url --jq .url
```

Clean up the temp file: `rm -f "$BODY_FILE"`.
