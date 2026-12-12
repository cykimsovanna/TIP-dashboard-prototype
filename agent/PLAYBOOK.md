# Collection agent playbook

This repository is maintained by scheduled Claude sessions. Every run starts with no memory of earlier runs, so this file and the data files are the only shared state. Read this whole file before changing anything.

## What the project is

A public dashboard for Taiwanese companies planning a plant or branch in the Taiwan Science and Technology Park in US (美國產業園區), starting with Houston, Texas. TEEMA leads the initiative, MIRDC implements it, and the Bureau of Industrial Parks (MOEA) part-funds it. Always translate 美國產業園區 as "Taiwan Science and Technology Park in US".

## Files you may change

| File | Contents | Who updates it |
|---|---|---|
| `data/companies.csv` | Service organizations in the seven categories | Weekly run |
| `data/investments.csv` | Taiwanese company investments in Texas and the US | Daily run |
| `data/news.csv` | News and public posts about the park, investors and service providers | Daily run |
| `agent/RUNLOG.md` | One line per run: date, what changed, what failed | Every run |

Do not edit `assets/`, `index.qmd`, `scripts/` or the workflow unless the run was asked to. `_data.html` and `_site/` are generated; never commit them.

## Rules that apply to every run

1. **Sources.** Record a fact only when a page you opened in this run states it. Never fill a field from memory or by guessing. Prefer the organization's own site, government pages and established news outlets. Skip forums, anonymous posts and content farms.
2. **Citations.** Every new or changed row carries the `source_url` it came from. For companies, also set `last_checked` to today's date (YYYY-MM-DD).
3. **Your own words.** `title_en`, `title_zh`, `summary_en` and `summary_zh` are short descriptions you write (under 20 words). Do not copy headlines or sentences from articles.
4. **Both languages.** Fill the English and Traditional Chinese fields for every news and investment row.
5. **Public data only.** This repository is public. Company rows hold organization-level contact details only: main phone, general email, street address, website. Named people, direct lines, personal emails and interview notes belong to the member tier and must never be written here. `scripts/build_data.py` rejects those columns.
6. **No deletions.** Do not delete rows. If an organization closed or an article was retracted, say so in `notes` and leave the row.
7. **Dedupe.** Before adding a news row, check that its URL is not already in `data/news.csv`. Before adding a company, search the file for the name and its common short forms.
8. **Validate, then commit.** Run `python3 scripts/build_data.py --check`. Commit only if it prints `ok`. Use one commit per run with a message like `data: daily news 2026-12-11 (+3 news, +1 investment)`. Push to `main`; the Pages workflow publishes the site.
9. **When blocked.** If a site refuses access or needs a login, skip it and note it in `agent/RUNLOG.md`. Do not try other routes to the same content.
10. **Nothing to add is a valid result.** Log it and stop; do not pad the data.

## Field reference

### companies.csv

- `category`: one of `gov`, `legal`, `realestate`, `engineering`, `infra`, `talent`, `logistics`.
- `tier`: `core` or `other`, as on MIRDC's list. New organizations you add are `other`.
- `geo_precision`: `exact` (street address geocoded from the official address), `area` (district) or `city`.
- `level`: `L1` initial survey, `L2` contact obtained, `L3` interview done, `L4` referral mechanism set up, `L5` plant setup facilitated. The agent may move a row from L1 to L2 only in the member repository workflow; in this file leave `level` as it is unless MIRDC supplied the change.
- `verified`: `yes` only when address, phone or general email, and website were all confirmed on the organization's own pages in this run.

### investments.csv

One row per announced project. `amount_usd_m` is the announced figure in millions of US dollars, blank if not disclosed. Leave `lat`/`lon` blank when the site is not public.

### news.csv

- `date`: publication date (YYYY-MM-DD), or YYYY-MM if only the month is known, or blank.
- `topic`: `park` (the park plan itself), `investment` (Taiwanese companies investing), `policy` (government positions and rules), `partnership` (Taiwan–Texas ties), `services` (news about local service providers).
- `lang`: language of the source, `en` or `zh`.

## Member tier (not in this repository)

Named contacts and in-depth data live in a separate private repository. Runs that touch it get its name in their task prompt. Collect a named contact only from the organization's own published pages (for example a business-development or economic-development team page) and record the page URL beside it.
