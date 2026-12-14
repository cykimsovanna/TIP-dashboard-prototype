# Review queue / 待審核清單

This file is written by `scripts/build_data.py`. Do not edit it by hand.

Rows below were proposed by an AI run. They are **not** in the dashboard. A team member opens each source, then approves or rejects the row.

以下是 AI 搜尋後提出的資料，**尚未**放進儀表板。團隊成員開啟來源核對後，再核准或退回。

**2 waiting for review / 2 筆待審核**

| ID | Type | Date | Proposed row | 提案內容 | Source | AI note | Proposed |
|---|---|---|---|---|---|---|---|
| `n015` | News | 2026-11-28 | TSMC considers Texas for a new plant of about US$22 billion; the decision depends on tax incentives | 台積電評估在德州興建約220億美元新廠，是否成案取決於租稅優惠 | [Arizona Daily Star](https://tucson.com/news/local/business/article_b6848d95-ddbb-41f0-892a-a4bdef1e6dde.html) | Says about US$22 billion; other sources say US$22.6 billion. Decision depends on tax incentives. | 2026-12-13, AI run (by hand) |
| `n018` | News | 2026-10-16 | Economics minister says Taiwan plans several US industrial parks, the first in Texas | 經濟部長：台灣計畫在美設多座產業園區，首座選在德州 | [PTS News](https://news.pts.org.tw/article/831750) | Park plan: several US parks, the first in Texas. | 2026-12-13, AI run (by hand) |

## How to approve or reject / 如何核准或退回

1. Open the source link and compare the row with the page (see `agent/REVIEW.md`).
2. Run one of these in the project folder:

```
python scripts/approve.py approve n015 --by "Your name"
python scripts/approve.py reject n015 --by "Your name" --reason "page does not load"
```

3. Commit and push with your own GitHub account. Your name is recorded in `agent/RUNLOG.md`.
