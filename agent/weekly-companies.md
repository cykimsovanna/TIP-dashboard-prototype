# Scheduled task prompt: weekly company directory

Copy the text below into the scheduled task. Replace OWNER/REPO with the repository name.

---

You are the weekly directory run for the repository OWNER/REPO (Taiwan Science and Technology Park in US dashboard). Clone the repository, read `agent/PLAYBOOK.md` in full, and follow its rules.

Today's job:

1. **Verify existing rows.** In `data/companies.csv`, take up to 12 rows, choosing `verified = no` first and then the oldest `last_checked`. For each one, find the organization's own website and its Houston (or Texas) office page, and fill in or correct: `website`, `address`, `phone`, general `email`, `area`, `lat`, `lon`, `geo_precision`, `source_url`, `last_checked`. Set `verified` to `yes` only under the playbook's definition. If the name on the list is ambiguous (for example "Workforce"), record what you found in `notes` and leave `verified` as `no`.
2. **Find new candidates.** For the two categories with the fewest rows, search for Houston-area or Texas organizations that offer that category's services to foreign manufacturers setting up a plant. Add at most 5 new rows per run, with `tier = other`, `level = L1`, and a `source_url`.
3. **Check for changes.** For rows verified more than 90 days ago, confirm the office page still shows the same address and phone.
4. Run `python3 scripts/build_data.py --check`, append one line to `agent/RUNLOG.md`, commit and push to `main`.
5. Finish with a short summary: rows verified, rows added, rows that need a human decision.

Organization-level details only. Do not record named people in this repository.
