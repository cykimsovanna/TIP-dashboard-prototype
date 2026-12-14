#!/usr/bin/env python3
"""Validate the CSV data and write _data.html, which index.qmd includes,
and agent/REVIEW_QUEUE.md (the review queue, visible to the team on GitHub).

Runs automatically before `quarto render` (see _quarto.yml, project.pre-render).
Run `python3 scripts/build_data.py --check` to validate without writing.
Standard library only.
"""
import csv
import datetime
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "data"

CATEGORIES = [
    "gov",
    "legal",
    "realestate",
    "engineering",
    "infra",
    "talent",
    "logistics",
    "texas_agencies",
    "taiwan_agencies"
]
TIERS = ["core", "other"]
LEVELS = ["L1", "L2", "L3", "L4", "L5"]
TOPICS = ["park", "investment", "policy", "partnership", "services"]

# Columns that must never appear in this public repository (member tier only).
FORBIDDEN_COLUMNS = {"contact_name", "contact_title", "contact_email", "contact_phone", "interview_notes"}

REQUIRED = {
    "companies.csv": ["id", "name", "category", "tier", "city", "state", "level", "verified"],
    "investments.csv": ["id", "company", "state", "summary_en", "source_url"],
    "news.csv": ["id", "source", "topic", "title_en", "url"],
}

def read(name):
    if name == "companies.csv":
        path = DATA / "data_companies" / "companies_compiled.csv"
    else:
        path = DATA / name

    with open(path, newline="", encoding="utf-8") as fh:
        rows = list(csv.DictReader(fh))
    return rows




def read_pending(name):
    """Rows an AI run proposed that no person has approved yet."""
    path = DATA / "pending" / name
    if not path.exists():
        return []
    with open(path, newline="", encoding="utf-8") as fh:
        return list(csv.DictReader(fh))


def check_pending(out, errors):
    pending = {"news": read_pending("news.csv"), "investments": read_pending("investments.csv")}
    live_ids = {r["id"] for r in out["news"]} | {r["id"] for r in out["investments"]}
    live_urls = {r["url"] for r in out["news"]}
    seen = set()
    for kind, rows in pending.items():
        link = "url" if kind == "news" else "source_url"
        for i, row in enumerate(rows, start=2):
            where = f"pending/{kind}.csv line {i}"
            for col in ("id", link, "proposed_on"):
                if not (row.get(col) or "").strip():
                    errors.append(f"{where}: missing {col}")
            if not (row.get(link) or "").startswith(("http://", "https://")):
                errors.append(f"{where}: {link} must be a web address")
            if row.get("id") in live_ids or row.get("id") in seen:
                errors.append(f"{where}: id {row.get('id')} is already used")
            seen.add(row.get("id"))
            if kind == "news":
                if row.get("topic") not in TOPICS:
                    errors.append(f"{where}: unknown topic {row.get('topic')}")
                if row.get("url") in live_urls:
                    errors.append(f"{where}: this url is already in news.csv")
    return pending


def queue_markdown(pending):
    """agent/REVIEW_QUEUE.md: the review queue as a page on GitHub.

    The repository is private, so only signed-in team members can open it.
    The public site does not contain these rows.
    """
    def cell(text):
        return (text or "").replace("|", "/").replace("\n", " ").strip()

    items = []
    for row in pending["news"]:
        items.append((row.get("date", ""), row["id"], "News", cell(row.get("title_en")), cell(row.get("title_zh")), cell(row.get("source")), row.get("url", ""), row))
    for row in pending["investments"]:
        items.append((row.get("date", ""), row["id"], "Investment", cell(row.get("company")) + ": " + cell(row.get("summary_en")), cell(row.get("summary_zh")), cell(row.get("source_name")), row.get("source_url", ""), row))
    lines = [
        "# Review queue / 待審核清單",
        "",
        "This file is written by `scripts/build_data.py`. Do not edit it by hand.",
        "",
        "Rows below were proposed by an AI run. They are **not** in the dashboard. A team member opens each source, then approves or rejects the row.",
        "",
        "以下是 AI 搜尋後提出的資料，**尚未**放進儀表板。團隊成員開啟來源核對後，再核准或退回。",
        "",
    ]
    if not items:
        lines += ["**Nothing is waiting for review. 目前沒有待審核的資料。**", ""]
    else:
        lines += [f"**{len(items)} waiting for review / {len(items)} 筆待審核**", "",
                  "| ID | Type | Date | Proposed row | 提案內容 | Source | AI note | Proposed |",
                  "|---|---|---|---|---|---|---|---|"]
        for date, rid, kind, en, zh, source, url, row in sorted(items, reverse=True):
            lines.append(f"| `{rid}` | {kind} | {date} | {en} | {zh} | [{source}]({url}) | {cell(row.get('note'))} | {cell(row.get('proposed_on'))}, {cell(row.get('proposed_by'))} |")
        lines.append("")
    lines += [
        "## How to approve or reject / 如何核准或退回",
        "",
        "1. Open the source link and compare the row with the page (see `agent/REVIEW.md`).",
        "2. Run one of these in the project folder:",
        "",
        "```",
        'python scripts/approve.py approve n015 --by "Your name"',
        'python scripts/approve.py reject n015 --by "Your name" --reason "page does not load"',
        "```",
        "",
        "3. Commit and push with your own GitHub account. Your name is recorded in `agent/RUNLOG.md`.",
        "",
    ]
    return "\n".join(lines)


def num(value):
    value = (value or "").strip()
    return float(value) if value else None


def main():
    errors = []
    out = {}
    for name, required in REQUIRED.items():
        rows = read(name)
        if rows and FORBIDDEN_COLUMNS & set(rows[0].keys()):
            errors.append(f"{name}: member-only columns found: {sorted(FORBIDDEN_COLUMNS & set(rows[0].keys()))}")
        seen = set()
        for i, row in enumerate(rows, start=2):
            for col in required:
                if not (row.get(col) or "").strip():
                    errors.append(f"{name} line {i}: missing {col}")
            if row.get("id") in seen:
                errors.append(f"{name} line {i}: duplicate id {row.get('id')}")
            seen.add(row.get("id"))
        out[name.split(".")[0]] = rows

    for i, row in enumerate(out["companies"], start=2):
        if row["category"] not in CATEGORIES:
            errors.append(f"companies.csv line {i}: unknown category {row['category']}")
        if row["tier"] not in TIERS:
            errors.append(f"companies.csv line {i}: unknown tier {row['tier']}")
        if row["level"] not in LEVELS:
            errors.append(f"companies.csv line {i}: unknown level {row['level']}")
        if row["verified"] not in ("yes", "no"):
            errors.append(f"companies.csv line {i}: verified must be yes or no")
        if row["verified"] == "yes" and not (row.get("source_url") and row.get("last_checked")):
            errors.append(f"companies.csv line {i}: verified rows need source_url and last_checked")
        row["lat"], row["lon"] = num(row.get("lat")), num(row.get("lon"))
    for row in out["investments"]:
        row["lat"], row["lon"] = num(row.get("lat")), num(row.get("lon"))
        row["amount_usd_m"] = num(row.get("amount_usd_m"))
    urls = set()
    for i, row in enumerate(out["news"], start=2):
        if row["topic"] not in TOPICS:
            errors.append(f"news.csv line {i}: unknown topic {row['topic']}")
        if row["url"] in urls:
            errors.append(f"news.csv line {i}: duplicate url")
        urls.add(row["url"])

    pending = check_pending(out, errors)

    if errors:
        print("\n".join(errors), file=sys.stderr)
        sys.exit(1)

    out["built"] = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    out["targets"] = {"organizations": 24, "contacts": 24}
    print(f"ok: {len(out['companies'])} organizations, {len(out['investments'])} investments, {len(out['news'])} news items")
    print(f"review queue: {len(pending['news'])} news items, {len(pending['investments'])} investments waiting")
    if "--check" in sys.argv:
        return
    payload = json.dumps(out, ensure_ascii=False).replace("</", "<\\/")
    (ROOT / "_data.html").write_text("<script>window.DASH_DATA = " + payload + ";</script>\n", encoding="utf-8")
    (ROOT / "agent" / "REVIEW_QUEUE.md").write_text(queue_markdown(pending), encoding="utf-8")


if __name__ == "__main__":
    main()
