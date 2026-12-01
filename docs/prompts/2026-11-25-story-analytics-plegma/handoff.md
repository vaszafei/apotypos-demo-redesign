---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-25T14:00:00Z"
title: "Story analytics from article-level data, tried step by step inside the Plegma"
summary: "October dump holds per-article timing, text and join links that no page shows; the user wants each analytic mocked as options on the real Plegma story page, one step at a time, possibly replacing the circular story web with dots by date and similarity."
keywords: ["plegma", "story", "analytics", "first-mover", "copy-detection", "embeddings", "ta_blepo", "october", "mockups"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Mock the story analytics as options on the real Plegma story page, one analytic per round, the user picks; no code in the repo before a pick"
repository: "vaszafei/apotypos-demo-redesign"
repo_root_sha: "845241736ed44ba5d26a3871a5922fb530f2fd52"
branch: "main"
head: "5deb9d72b68639eeefb522cb6a2a29d49d4053fb"
---

# Handoff: story analytics inside the Plegma

"User" marks the user's own words. Everything else is my reading or my own call.

## What the user wants
- User: most of the story analytics "have to incorporate to the plegma world"; in the next session "try all of them step by step, to incorporate to the plegma as much we can".
- User, as an idea only: change the circular story web and have it "well documented with animation and dots by date and similarity the articles with dots, an outlet now has to be a dot etc". "This is an idea only, we can find others, make mockups options to choose step by step."
- User's own analytics examples: which outlet started a story; whether outlets of the same group just adopted an article and posted it as is. "You need to find more and to have for every story that."
- The user asked for **no code changes** in the session before this one; none were made. This handoff is the only file written.

## Rules that already apply (from the user's earlier feedback, memory files)
Read these first: `feedback-plegma-web-look`, `feedback-plegma-never-in-a-card`, `feedback-plegma-transitions`, `feedback-prototype-workflow-no-ce-loop`, `feedback-charts-and-controls`, `user-working-style`.
- Plegma is a picture first: loose, entropic, few nodes, few labels, curved lines, slow motion; numbers live in cards and tooltips. Two strict radial/row designs were rejected on 2026-11-11.
- The Plegma is never inside a card; webs are screens with glass cards beside them. New hints/controls reuse the app's own pieces (sidebar tab, card title, 1px rule), no floating pills.
- Show **options with screenshots on the real page** (mock in the scratchpad, not in the repo), with real data, and let the user choose before any PR. One branch `claude/<name>`, small commits, merge only on the user's word. No CE loop.
- Transitions: leave first, stagger reveals, the dot is the story (no zoom), lines appear with their card.
- Read requests literally; don't move or restyle what was not named.
- `/ce-*` workflow in the project CLAUDE.md is overridden by the user for prototype work (memory: `feedback-prototype-workflow-no-ce-loop`).

## Conflict with a recorded decision (tell the user)
- `web/app/components/plegma/PlegmaOutletsCard.vue` line 1 states "outlets appear in cards only (AE5)". The user's idea "an outlet now has to be a dot" reverses that. The decision is AE5 (covers R9) in `docs/plans/2026-11-10-1628-feat-plegma-world-map-plan.md` line 97 and its task at lines 328 to 341: "outlets are listed in the card and no outlet appears as a dot or colour" on the stage. Ask the user whether they now want to change AE5 before mocking outlets as dots.
- Ομοιότητα (similarity tab) is **hidden because "dots too big"** (`project-open-threads`). "Dots by similarity" in the story web must not repeat that: show a mock at the real dot size.

## What the story web is today (read before mocking)
- `web/app/utils/plegma/plegma-articles.ts`: one node per article. Nodes know only their **day** and, once `storyDetail` is read, their **outlet and group**; no headline, no time of day. Layout is a sunflower disc in day order, first article at the center, a growth tree joining each node to the nearest earlier one, groups cut as sectors.
- `web/app/utils/plegma/plegma-ring.ts`, `plegma-story.ts` (which cards a story has), `components/plegma/PlegmaStoryView.vue`, `PlegmaStage.vue` (the web itself), `PlegmaRelatedCard.vue`, `PlegmaDaysCard.vue`, `PlegmaOutletsCard.vue`. Home day web: `plegma-day.ts`, `PlegmaDayWeb.vue` (handoff `docs/prompts/2026-11-20-home-day-web/handoff.md`).
- A story from 1 Oct has no stance/framing/sections/people (`plegma-story.ts` line 4): the labelled cards are empty for October. The new analytics need none of those labels.
- Fixture sizes matter: `stories.json` 1.4 MB, `storyDetail.json` 1.4 MB. Payload epic #211 and issue #198 ask for lighter pages. A per-story article fixture must be **lazy and small**, not another whole-file payload (my suggestion, not a user decision).

## The data (tested on real October rows, read-only)
Source: the October dump `manual-20261028T155347Z.dump` (pg 18, 5.4 GB, in the repo root, git-ignored; issue #210 asks to move it). Machine-local restore: Docker container `apotypos-scratch-pg` (stopped), DB `ta_blepo`, user `postgres` (password in the container env, do not paste). Embedding rows were **skipped** in that restore.

Tables worth reading: `articles` (title, body, author, section, published_at, first_seen_at, date_source, canonical_url, moved_to_id), `article_events` (article_time, time_source, late, join_cosine, **neighbor_article_id** = the earlier article it joined), `events`, `event_finals`, `daily_stories` (+ `daily_story_events`), `story_links` (kind `continues`), `article_embeddings` (bge-m3 1024-d, chunked, halfvec; in the dump only), `sources` (domain only; group mapping comes from the demo's own fixtures, 26 of 36 outlets map, see `docs/prompts/2026-11-04-db-fixtures/report.md`). Generator already used: `docs/redesign/prototypes/scripts/make-db-fixtures.py`.

Measured:
- 296,836 articles; 293,416 with body; 259,079 with author; 292k article_events (all `time_source = first_seen`, mean join cosine 0.908, 945 late, 210k with a neighbor).
- One story checked by hand (daily story 13440, 22 Oct, 59 articles): first article thestival.gr at 06:06, cretaone.gr +18 min, seleo.gr +25 min with the **same headline**; nationals (protothema, newsit, tanea, kathimerini) at +57 to +61 min; 53 distinct lead paragraphs among 59 articles (copies exist).
- 22.0% of Oct 14–27 articles (63,291 of 287,806) share an identical title with another outlet.
- First-mover share (events with 5+ articles, 10,887 events): businessdaily.gr 15.7%, ertnews.gr 14.0%, newsbomb.gr 11.6%, protothema.gr 11.1%, capital.gr 11.0%.

## Caveats the next agent must not drop
- **"First" means first seen by our crawler, not published.** `first_seen_at − published_at` has median about 38 min, p90 about 3.8 h (for rows where it is positive). Compare with `published_at` and show lags in tens of minutes; do not claim minute precision.
- **October only.** Aug–Sep stories have counts per outlet per day, nothing per article. Events cover about 14–27 Oct (earlier October is warm-up). Cards for other stories must show nothing, not zero.
- Same-group adoption needs the outlet-to-group mapping and covers 26 of 36 outlets.
- Embedding-based analytics need the bge-m3 rows loaded from the dump (`pg_restore -a -t article_embeddings` in `pgvector/pgvector:pg18`; it reads the whole 5.4 GB file). Not done.
- All numbers above come from my queries and one hand-read story; no fixture or page was built from them.

## The analytics list (my proposal; the user asked me to find more)
1. Who started it and the order of arrival (timeline of lags).
2. Spread curve: outlets by minute 10/30/60, burn-out.
3. Regional → national flow (needs an outlet tier; my guess from one story).
4. Copy and adoption: identical headline/lead, who copied whom.
5. Same-group adoption (4 plus the group mapping).
6. Who followed whom: the `neighbor_article_id` chain as a tree.
7. Original vs copied share per outlet (outlet page).
8. Byline vs "Newsroom/Admin"/agency copy.
9. Depth: article length per outlet.
10. Headline divergence and clickbait style (title embeddings).
11. Who skipped the story.
12. Edited/renamed articles (759 rows; edge case).
13. Section where each outlet filed it.
14. Story chain over days with each day's first mover.
Ideas not yet checked against data: bursts by hour of day, weekend/night coverage, which outlet is "late joiner" most often, quote/number reuse, outlet pairs that move together (needs a pair table).

## How the Plegma could carry them (seeds, not decisions)
- The user's idea: story web as dots **placed by date (one axis) and by similarity (distance)**, animated in arrival order; an **outlet as a dot**; connect an article to the one it joined (`neighbor_article_id`) with the lit curve already used for story lines.
- My seeds to mock as separate options: (A) the current disc but nodes appear in true arrival order with their lag as a ring; (B) a loose time axis (left to right) with dots drifting vertically by similarity; (C) outlets as dots, articles orbit their outlet dot, copy lines between dots; (D) keep the web and put analytics only in cards (tooltip on a dot shows lag, copy, byline).
- A good first round: analytics 1, 2 and 6 (arrival order, spread, follow chain), because they need no group mapping or embeddings.

## Plausible next steps
One path, in the user's order: (1) read the memory files and the files listed above; (2) ask the two open questions below; (3) build a small **scratchpad fixture** for 3 to 5 real October stories of different sizes (a regional-to-national one, a one-group one, a big one) from the restored DB; (4) mock options for analytic 1 on the real story page, screenshots at 1440 and 1920, user picks; (5) repeat per analytic; (6) only after picks, branch `claude/<name>`, a lazy per-story fixture, small commits, early PR.

Open questions for the user (do not guess):
- Do they mean to drop AE5 (outlets only in cards) and put outlets on the map?
- Which stories first? (the sample stories in step 3)
- Should the story analytics epic be created as GitHub issues now? I offered ("one epic, one issue per group of analytics") and they have not answered.

## GitHub state
Created this session on the public repo: epics #211 (payload), #212 (data), #213 (housekeeping); issues #198–#202, #203–#207, #208–#210, #214 (October topics spike). Labels `epic`, `performance`, `data`, `housekeeping` added. #204 has the answer comment but is **still open** (the close command failed). #203 has the VM inventory comment. No issue exists yet for the story analytics.

## Not checked
No page or fixture was changed. The Plegma pages were not opened or screenshotted this session. The VM was read (AWS box); it is stale and not needed for this work. Memory notes `project-open-threads` is from 2026-11-18 and may be out of date (open PRs listed there were not re-verified).

## Machine-local
- Dump: `/home/zafnitlab/Documents/apotypos-demo-redesign/manual-20261028T155347Z.dump` (git-ignored).
- Container `apotypos-scratch-pg` (volume `apotypos_scratch_pg`), stopped; `docker start apotypos-scratch-pg` to query.
- Old platform DB (980k articles, to 2026-07-09): container `deltypo-postgres-1`, volume `deltypo_pgdata`. Not needed for October analytics.
- Platform code: `~/Desktop/Projects/deltypo` (clone stops at 2026-08-09), pipeline notes `~/Desktop/Projects/apotypos/demo_redesign/knowledge_base/`.
- Scratchpad scripts of this session: `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/65da1bbd-bed8-4169-8045-09b657223a3f/scratchpad/` (issue bodies only).
