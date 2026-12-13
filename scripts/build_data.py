#!/usr/bin/env python3
"""Validate the CSV data and write _data.html, which index.qmd includes.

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

    if errors:
        print("\n".join(errors), file=sys.stderr)
        sys.exit(1)

    out["built"] = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    out["targets"] = {"organizations": 24, "contacts": 24}
    print(f"ok: {len(out['companies'])} organizations, {len(out['investments'])} investments, {len(out['news'])} news items")
    if "--check" in sys.argv:
        return
    payload = json.dumps(out, ensure_ascii=False).replace("</", "<\\/")
    (ROOT / "_data.html").write_text("<script>window.DASH_DATA = " + payload + ";</script>\n", encoding="utf-8")


if __name__ == "__main__":
    main()

