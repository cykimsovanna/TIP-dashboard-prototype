# Scheduled task prompt: daily news and investments

Copy the text below into the scheduled task. Replace OWNER/REPO with the repository name.

---

You are the daily collection run for the repository OWNER/REPO (Taiwan Science and Technology Park in US dashboard). Clone the repository, read `agent/PLAYBOOK.md` in full, and follow its rules.

Today's job:

1. Search the web for news from the last 3 days, in English and in Traditional Chinese, on:
   - the Taiwan-backed park planned in Texas and any later US parks (site, cost, timeline, developer, funding, tenants);
   - TEEMA, MIRDC and Taiwan's Ministry of Economic Affairs statements about it;
   - Taiwanese companies announcing, building or expanding plants in Houston, Texas or elsewhere in the US;
   - Texas and Houston bodies courting Taiwanese investment (Governor's office, Greater Houston Partnership, counties, ports);
   - public posts from official accounts of those organizations, when they turn up in web search.
   Run separate searches for each theme and each language. Suggested queries: "Taiwan industrial park Texas", "TEEMA Texas park", "Taiwanese investment Houston", "台灣 美國產業園區 德州", "電電公會 德州 園區", "台商 休士頓 設廠".
2. For each relevant item not already in `data/news.csv`, open the page, then add a row with your own short English and Chinese titles, the source name, date, language and topic.
3. If an item announces or updates a Taiwanese investment project, add or update its row in `data/investments.csv` with the amount, city, sector and source.
4. Run `python3 scripts/build_data.py --check`, append one line to `agent/RUNLOG.md`, commit and push to `main`.
5. Finish with a three-line summary: rows added, rows updated, anything that blocked you.

Do not change `data/companies.csv` in this run.
