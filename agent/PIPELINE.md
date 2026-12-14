# Update pipeline: AI proposes, a person verifies

This file describes how new data gets into the dashboard. It adds one rule to `agent/PLAYBOOK.md`:

> **An AI run never pushes to `main`.** It pushes a proposal branch and opens a pull request. A team member checks every new or changed row against its source and approves. Only then is it merged.

This keeps Dr. Ho's rule: AI may search and draft, but a person verifies every record.

## The flow

```mermaid
flowchart LR
  A[1. AI run<br>search and draft] --> B[2. Proposal branch<br>and pull request]
  B --> C[3. Automatic check<br>build_data.py --check]
  C --> D[4. Human review<br>open each source]
  D -->|approved| E[5. Merge to main<br>site rebuilds]
  D -->|wrong or unclear| F[Fix or drop the row]
  F --> D
```

| Step | Who | What happens |
|---|---|---|
| 1. AI run | AI | Follows `agent/daily-news.md` or `agent/weekly-companies.md` and the rules in `agent/PLAYBOOK.md`. Opens each page before recording anything from it. |
| 2. Proposal | AI | Commits to a branch named `proposal/YYYY-MM-DD-topic`, opens a pull request. The pull request lists every new or changed row with its source link. |
| 3. Automatic check | GitHub Actions | `.github/workflows/check-data.yml` runs `python scripts/build_data.py --check`. A red check means the data files are broken; fix before review. |
| 4. Human review | Team member | Follows `agent/REVIEW.md`: opens every source link and confirms the row says what the page says. |
| 5. Merge | Team member | Merges the pull request. The row is now part of the dashboard. For companies, the reviewer sets `verified` to `yes`; the AI run leaves it as `no`. |

## The review queue

Rows that an AI run proposes go into `data/pending/news.csv` and `data/pending/investments.csv`. These files are **not** read by the dashboard. `scripts/build_data.py` writes them to `agent/REVIEW_QUEUE.md`, a page on GitHub with every waiting row and its source link. Because the repository is private, only signed-in team members can open it. The public site does not contain these rows; its **Staff review** page (`review.qmd`) only has the sign-in button.

A team member opens the source, then runs one of:

```
python scripts/approve.py approve n015 --by "Your name"
python scripts/approve.py reject n015 --by "Your name" --reason "page does not load"
```

`approve` moves the row into the dashboard data. `reject` removes it. Both write the reviewer's name to `agent/RUNLOG.md`. The reviewer then commits and pushes with their own GitHub account. An AI run must never run `approve.py`.

## What changes for the AI run

Everything in `agent/PLAYBOOK.md` still applies, with these differences:

- Work on a new branch `proposal/YYYY-MM-DD-topic`, not on `main`.
- New news and investment rows go into `data/pending/`, never into `data/news.csv` or `data/investments.csv`.
- New company rows are written with `verified = no`. Only the human reviewer changes it to `yes`.
- Finish by opening a pull request that uses `.github/pull_request_template.md`.
- Never merge your own pull request.

## Status

| Part | Status |
|---|---|
| Rules and task prompts (`agent/`) | In place (from the prototype) |
| Data check script | In place |
| Automatic check on pull requests | Added in this branch |
| Review checklist and pull request template | Added in this branch |
| Review queue page and `scripts/approve.py` | Added in this branch |
| First proposal, run by hand | See the pull request that introduces this file |
| Schedule (daily and weekly runs start by themselves) | **Not set up yet** |

## What is needed to turn on the schedule

1. Decide who reviews and how often (for example: one reviewer per week, reviews within two days).
2. Give the scheduler access to this repository. Either:
   - grant the Claude GitHub app access to this repository, then create two scheduled tasks with the prompts in `agent/daily-news.md` and `agent/weekly-companies.md`, plus the branch and pull request rule above; or
   - store an API key as a repository secret and start the runs from a scheduled GitHub Actions workflow.
3. Protect `main` in the repository settings so that it only accepts merged pull requests with one approval and a green check.

Until then, a run can be started by hand: give an AI assistant the task prompt and this file, review its pull request, and merge.
