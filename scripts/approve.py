#!/usr/bin/env python3
"""Approve or reject rows in the review queue (data/pending/).

A person runs this after opening the source page and checking the row
(see agent/REVIEW.md). An AI run must never call it.

  python scripts/approve.py approve n015 n018 --by "Your name"
  python scripts/approve.py reject n015 --by "Your name" --reason "page does not load"

approve: moves the row from data/pending/<file> to data/<file>.
reject:  removes the row from data/pending/<file>.
Both add a line to agent/RUNLOG.md. Standard library only.
"""
import argparse
import csv
import datetime
import io
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
FILES = ["news.csv", "investments.csv"]


def load(path):
    raw = path.read_bytes().decode("utf-8")
    newline = "\r\n" if "\r\n" in raw else "\n"
    reader = csv.DictReader(io.StringIO(raw))
    return list(reader), list(reader.fieldnames or []), newline


def save(path, rows, cols, newline):
    out = io.StringIO()
    writer = csv.DictWriter(out, fieldnames=cols, lineterminator=newline, extrasaction="ignore")
    writer.writeheader()
    writer.writerows(rows)
    path.write_bytes(out.getvalue().encode("utf-8"))


def main():
    parser = argparse.ArgumentParser(description="Approve or reject rows in the review queue.")
    parser.add_argument("action", choices=["approve", "reject"])
    parser.add_argument("ids", nargs="+", help="row ids, for example n015")
    parser.add_argument("--by", required=True, help="name of the person who checked the source")
    parser.add_argument("--reason", default="", help="why the row is rejected")
    args = parser.parse_args()
    if args.action == "reject" and not args.reason:
        sys.exit("reject needs --reason")

    wanted = list(dict.fromkeys(args.ids))
    done = []
    for name in FILES:
        pending_path = DATA / "pending" / name
        if not pending_path.exists():
            continue
        pending, pcols, pnl = load(pending_path)
        hits = [r for r in pending if r["id"] in wanted]
        if not hits:
            continue
        if args.action == "approve":
            live, lcols, lnl = load(DATA / name)
            have = {r["id"] for r in live}
            for row in hits:
                if row["id"] in have:
                    sys.exit(f"{row['id']} is already in data/{name}")
                live.append({c: row.get(c, "") for c in lcols})
            save(DATA / name, live, lcols, lnl)
        save(pending_path, [r for r in pending if r["id"] not in wanted], pcols, pnl)
        done += [r["id"] for r in hits]

    missing = [i for i in wanted if i not in done]
    if missing:
        print("not found in the review queue: " + ", ".join(missing), file=sys.stderr)
    if not done:
        sys.exit(1)

    today = datetime.date.today().isoformat()
    log = ROOT / "agent" / "RUNLOG.md"
    raw = log.read_bytes().decode("utf-8")
    newline = "\r\n" if "\r\n" in raw else "\n"
    if args.action == "approve":
        line = f"- {today} review ({args.by}): approved {', '.join(done)} after opening the source pages."
    else:
        line = f"- {today} review ({args.by}): rejected {', '.join(done)}. Reason: {args.reason}"
    log.write_bytes((raw.rstrip("\r\n") + newline + line + newline).encode("utf-8"))
    print(line)
    subprocess.run([sys.executable, str(ROOT / "scripts" / "build_data.py")], check=False)
    print("Next: commit data/, agent/RUNLOG.md and agent/REVIEW_QUEUE.md, then push.")


if __name__ == "__main__":
    main()
