Checkout to a base branch, pull latest code with rebase, then create a new branch.

Usage: `/design-project-start <new-branch> [base-branch]`

- `$1` — name of the new branch to create (required)
- `$2` — base branch to start from (optional, defaults to `main`)

Run these steps in sequence, using `main` as the base branch if `$2` is not provided:

0. Validate that `$1` starts with `design`. If it does not, stop immediately and ask the user to provide a branch name that starts with `design` before proceeding.
1. Check for unstaged or uncommitted changes with `git status --porcelain`. If any exist, apply the `/checkpoint` skill to stage and commit them before continuing (checkpoint commits only — it does not push).
2. `git checkout <base-branch>`
3. `git pull --rebase origin <base-branch>`
4. `git checkout -b $1`

Report the result of each step. If any step fails, stop and report the error clearly.
