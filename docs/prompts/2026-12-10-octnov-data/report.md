# Report: the 12 Oct – 24 Nov run in the fixtures

## What changed

- `docs/redesign/prototypes/scripts/make-octnov-fixtures.py` (new): cuts what make-db-fixtures.py appended (days from volumeFrom, topics from
  dbIssueFrom, stories from dbStoryFrom) and appends 1 Oct – 24 Nov instead, covered range 12 Oct – 24 Nov. Uses the same markers, so the
  app's trim-window starts at 12 Oct and keepWindowTopics keeps only the new topics. Reads the local vector cache, no database.
- Topics: the October and November Qwen lists (26 each) merged by hand into 28 shared topics (`MERGE`).
- Stories: running stories with 3+ articles of the 26 mapped outlets. Recurring service beats (15+ days, 60%+ of their span, name matches
  weather/markets/oil/payments/pensions/allowances) are `generic`, so the app treats them as buckets.
- Shards story-times, -titles, -core, -copies, -related rewritten; old keys from id 7448 removed from every shard folder, story-articles and
  story-claims included (the drawer has no data for the new stories).
- `data/search.js` story rows and `data/sources.json` "database" entry.
- `web/app/utils/similarity.ts`: 128 days (the full fixture has 116).
- `docs/redesign/prototypes/analysis-octnov/`: the explorer page (topics with issues, stories of 20+, analysis), served at `/analysis-octnov/`.

## Run

```
R=~/IdeaProjects/apotypos-research
$R/daily-pipeline-test/.venv/bin/python -I docs/redesign/prototypes/scripts/make-octnov-fixtures.py docs/redesign/prototypes $R/topics-stories-octnov/out $R/daily-pipeline-test/out/cache
```

Output: 61 base + 55 new days; 135,820 articles of 26 mapped outlets; 9,297 stories from id 7448 (11 recurring), largest 1,533 (weather,
recurring) and 1,051 (US midterms), median 5; 4,629 with copies, 7,313 with related.

## Checks

| Check | Result |
|---|---|
| `node docs/redesign/prototypes/scripts/fixtures-check.mjs` | ok |
| `node --test web/scripts/*.test.mjs` (Node 22.22) | 226 pass, 4 fail: three pinned to the October data (story 9858, SAMPLES ids, "window is 14 to 27 Oct"); one plegma-world theme test not investigated |
| `npm run dev -- --port 3013` | Home: 135,820 articles, 9,278 stories, day strip to 24 Nov. /media/topics shows the 28 topics. /story?id=14620 (Xi–Putin–Trump, 456 articles, 21 outlets) renders at desktop width. /analysis-octnov/ loads. |

## Limits

- Only the 26 outlets with a domain in outlet-domains.json count (10 of 36 have none).
- No stance, frame, claims or drawer data for the new stories.
- Topics are merged across months by hand; Qwen's own monthly lists and the 370 issues are on the analysis page.
- Not committed, not pushed, not deployed.

## Second step (same day): issues, novweek features, groups, Albania

Prompt: «do 1 2 3 and the new albania stuff research» — 1 issues inside each topic, 2 the redesign-novweek features, 3 topics by ownership group.

- **Issues + groups (1, 3):** `make-octnov-fixtures.py` also writes `data/topic-issues/<i>.json` (Qwen issues of the topic, each with its
  articles by ownership group and its 3 largest stories; each group's share of the topic against its share of all articles). New card
  `PlegmaIssuesCard.vue` («Τα ζητήματα μέσα στο θέμα») on every topic page. The group pages already show topics per group from `issueOutlet`.
- **novweek features (2):** its uncommitted app code applied with `git apply --3way` (home daily bars, day flow, topics pie, stance card,
  narratives/claims/analysis cards, story-analysis and topic-analysis pages, message strings). Its story-id lists point at other stories here,
  so STORY_ANALYSIS_IDS and TOPIC_ANALYSIS_IDS are empty. The stance card hides when there is no `weekStance`; week-only texts removed.
  Empty `story-claims/*.json` added so the app stops asking the router for them.
- **Albania (story 7700, 13–26 Oct, 448 articles):** Qwen 3.7 Flash narratives (`apotypos-research/story-narratives/qwen_narratives.py`,
  6 narratives + plain, self-agreement 88%, $0.0027), sides in `7700/camps.json`, 5 events each checked in a headline of this story that day
  (`7700/events.json`), metrics by `story_metrics.py` → `data/story-metrics/7700.json`. The card has all 8 tabs and links to the 9 Dec study,
  copied to `docs/redesign/prototypes/europe-unrest/{albania,italy}.html` (STORY_RESEARCH in plegma-story.ts).

Checks: fixtures-check ok; tests 226 pass / 4 fail (the same data-pinned ones); home, /topic?i=0, /story?id=7700 and
/europe-unrest/albania.html checked in the browser at desktop width, no console errors.

## Step 3 (11 Dec): deployed, plus the old tab icons

- `npm run generate` → `.output/public` rsynced to EC2 `~/static-demo/redesign/octnov/`; apotypos.org's Caddy block now file_servers it (backup `Caddyfile.static.before-octnov-20261211`).
- Nav icons: the Heroicons of the tabs of the earlier apotypos.org (`TAB_ICONS` in its `assets/shell.js`) replace the Material glyphs in `useNav.ts`; `default.vue` draws them as Heroicons (`class="icon nav-icon"`, no `glyph`); 5 missing paths (building-office-2, folder, users, chart-pie, map-pin) added to `utils/icons.ts`; `PREF_DEFAULTS.icons` is now `'all'` (was `'off'`). A visitor who once picked "off" in the footer switch keeps it (localStorage `proto-icons`).
- Checked on localhost:3013 and on apotypos.org/speeches: icons on the top nav, tabs and sub-tabs.
