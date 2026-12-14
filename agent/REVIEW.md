# Review checklist for a proposal

A proposal is a pull request opened by an AI run. Nothing in it is verified until a person has done the steps below.

## For every new or changed row

1. Open the `source_url` (or `url` for news) yourself. Do not rely on the AI's summary of it.
2. Check that the page loads and is the page the row claims.
3. Compare the row with the page:
   - **News:** source name, date, and that the title describes the article. Titles are our own short descriptions, not copied headlines.
   - **Investments:** company, city, amount, and that the summary says only what the page says.
   - **Companies:** address, general phone, general email, website. Organization-level details only. No personal names, direct lines or personal emails.
4. If the page does not show a detail, clear that field. Do not fill it from memory or from another site.
5. For companies, set `verified` to `yes` and `last_checked` to today only when the organization's own page confirms the row.

## Decide

- **Approve** when every row passed.
- **Request changes** (or edit the branch yourself) when a row is wrong.
- **Drop the row** when the source cannot be opened or does not support it.

Write in the pull request which rows you checked and what you changed. Then merge.

## Who may review

Any team member except the one who started the run. An AI may not approve a proposal.
