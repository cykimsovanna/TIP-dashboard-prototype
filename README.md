# Taiwan Science and Technology Park in US: Houston setup resource dashboard

Bilingual (English / 繁體中文) dashboard for Taiwanese companies planning a plant or branch in Texas. It is a Quarto website published with GitHub Pages; the data lives in CSV files that scheduled Claude sessions keep up to date.

> **Status (December 2026).** The scheduled, automatic collection described below and in `agent/` is a plan. It has **not** been implemented or run yet. The data currently in this repository was collected and verified by hand by the project team: a team member opened each organization's own website (or the original press release or news report) and recorded what the page showed. See "Method and data" on the site.

## What is in here

```
index.qmd            dashboard page (map, charts, directory, news)
about.qmd            method and data notes
assets/              app.js, app.css, vendored Leaflet and Plotly
data/                companies.csv, investments.csv, news.csv
scripts/build_data.py  validates the CSVs and writes _data.html before each render
agent/               playbook and prompts for the scheduled collection runs
.github/workflows/   builds and deploys the site on every push to main
```

## Run it locally

```bash
quarto preview        # or: quarto render, then open _site/index.html
```

Needs Quarto 1.4 or later and Python 3 (standard library only).

## Publish on GitHub Pages

1. Create a repository and push this folder to `main`.
2. In the repository settings, open Pages and set the source to "GitHub Actions".
3. The "Publish dashboard" workflow renders the site and deploys it. Every later push, including the agent's data commits, republishes it.

## Always-on collection

Two scheduled tasks drive the data. Their prompts are in `agent/daily-news.md` and `agent/weekly-companies.md`; the shared rules are in `agent/PLAYBOOK.md`.

| Task | Schedule | Writes |
|---|---|---|
| Daily news and investments | Every day | `data/news.csv`, `data/investments.csv` |
| Weekly company directory | Once a week | `data/companies.csv` |

The tasks need push access to this repository.

## Public and member data

This repository is public, so it holds general data only. `scripts/build_data.py` fails the build if member-only columns (named contacts, interview notes) appear in any CSV.

Member data goes in a separate private repository. GitHub Pages cannot protect pages with a login, so the production member area needs one of:

| Option | How members log in | Notes |
|---|---|---|
| Access proxy in front of a private static site (for example Cloudflare Access) | Email one-time code or company SSO | Keeps this Quarto build; smallest change |
| Shiny app on Posit Connect or shinyapps.io | Accounts managed by the host | Server-side filtering and member-only views |
| Small web app with its own accounts | Email and password or SSO | Most flexible, most work |

A password box built in JavaScript on a public page is not protection: the data would still be downloadable.

## Seed data status

The 38 organizations, their categories and core/other status come from MIRDC's first-edition list. Their map positions are approximate and their contact details are blank until the weekly run verifies each one against the organization's own pages. Investments and news rows link to the report they were taken from.
