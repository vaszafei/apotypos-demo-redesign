---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-25T18:30:00Z"
title: "Story analytics in the Plegma, round 1 rejected: research popular sites, understand the product, design a correct Plegma display"
summary: "Seven mock layouts of the October story analytics were drawn on the real story page and none was accepted; the user wants the next session to research popular news-spread displays, learn what apotypos actually does, and make a correct Plegma display."
keywords: ["plegma", "story", "analytics", "mockups", "rejected", "research", "popular-sites", "date-axis", "first-mover"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Search popular sites for ideas, actually understand what apotypos does, then propose a correct Plegma story display (options on the real page, user picks, no repo code before a pick)"
repository: "vaszafei/apotypos-demo-redesign"
repo_root_sha: "845241736ed44ba5d26a3871a5922fb530f2fd52"
branch: "main"
head: "5deb9d72b68639eeefb522cb6a2a29d49d4053fb"
---

# Handoff 2: the story Plegma, after round 1

"User" marks the user's own words. Everything else is my reading or my own call. This continues `docs/prompts/2026-11-25-story-analytics-plegma/handoff.md` (read it first: data facts, caveats, the analytics list).

## What the user asked for now
- User, for the next session: "to search and create something better, to take ideas from popular sites, actually understand what we do here, and create a correct plegma display".
- My reading of "actually understand what we do here": the user feels my mocks drew generic charts and did not fit the product. I have not confirmed what they think I misunderstood. Ask them, and read the product docs before drawing anything.

## What the user said during round 1 (their words, in order)
1. Confirmed: **drop AE5** (outlets may be dots on the map) and start with my sample stories.
2. Picked option C (outlets as dots) "but better".
3. "maybe stacked articles drawing bars by date?", then "no, I meant the dots of articles to be stacked and draw bar charts by itself, forget bar chart it confused".
4. "not a circle, to spread by date".
5. "forget dots drawing bars. We have to make it readable, well user experienced and pretty, this is not. We just want to change the circular plegma with spread date."
6. Then ended the session with the instruction above. They did **not** answer my last two questions (soft time scale vs zoom for stories whose articles pile up on day one; whether outlet shares need a place now that the ring is gone) and did **not** accept option G.

## Decisions and rejections
- User decision: AE5 dropped. Code comment `web/app/components/plegma/PlegmaOutletsCard.vue:4` and the plan line `docs/plans/2026-11-10-1628-feat-plegma-world-map-plan.md:97` still say "outlets in cards only"; not edited.
- Rejected by the user: the circular layout for this analytic; stacked article dots / bars / outlet lanes (options E, F); anything that "confused". Do not propose bars, stacks or lanes again.
- Not rejected, not accepted (my output): G, the existing web (one hollow group-coloured node per article, big first node with halo, thin curved line only for real `neighbor_article_id` links, app tooltip showing the headline) laid along a real date axis. Weaknesses I saw: stories with most articles on day one (8234: 140 of 157) crush into one column on a linear axis; the tooltip covers the start cluster; the outlet-share arcs of the circle are lost.
- My own calls, not the user's: the 5 sample stories, the log/piecewise time axes in B, C, D, F (the piecewise axis in F confused them), using `published_at` rather than first-seen for "first".

## Mocks drawn (machine-local, may be cleared)
Scratchpad `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/2c197ccc-7e0c-410a-8318-f194ddb8a32a/scratchpad/ana/` (machine-local):
- `mock.mjs <id> <A|B|C|D|E|F|G> <width> <out.png>` injects an SVG over the real story page at `http://localhost:3100/story?id=<id>` (hides the stage canvases, keeps the real cards, uses the app's own `.tooltip` box). `m-<id>-<option>.png` are the outputs; `real-7765.png` is the unmodified page.
- `chains.py` rebuilds the demo's October story chains from the DB and asserts all 2,453 ids equal `stories.js` ids (done, passed); `samples.json` holds the 5 stories' articles (outlet, group, title, published/first-seen, join cosine, in-story neighbour, author, body length, section); `lib.py` helpers.
- Option summary: A disc in arrival order; B loose time axis; C/D outlets as dots (D radial by lag, group direction); E stacked dots per outlet; F date columns with an opened first-hours zone; G article web on a date axis.

## Sample stories (demo ids)
7765 (62 articles, Alter Ego Media outlets post the same headline, two bursts 15 and 20 Oct), 8723 (8, one day), 8236 (28, 22 outlets within minutes), 8234 (157, Vardinogiannis death, 140 on day one), 7851 (740, 14 days).

## Facts found this session (verified by me on the restored DB or the mocks)
- "First" by published time differs from first seen by the crawler in 3 of 5 samples (7851: Ethnos published first on 14 Oct, crawler saw CNN Greece first on 15 Oct 06:04, because the covered range starts 14 Oct).
- Only about 30% of articles have an in-story `neighbor_article_id` (5/8, 13/28, 27/62, 53/157, 220/740), so "who followed whom" lines are sparse by nature.
- The demo's 26 mapped outlets contain no regional sites, so regional-to-national flow cannot be shown on demo story pages.
- Real story page today (`real-7765.png`): sunflower disc, outlet arcs with share labels, left card "Σχετικές ιστορίες", bottom card "Ιστορία στον χρόνο" (already a per-day curve), caption line. Stage DOM: `.plegma-stage`, two `canvas.plegma-canvas`, `.plegma-title`, `.card-related`, `.card-days`, `.plegma-nodes-note`.

## Existing rules that bind the new display (from memory files; read them)
`feedback-plegma-web-look` (loose, entropic, few nodes, few labels, curved lines; strict radial or row designs were rejected 2026-11-11), `feedback-plegma-never-in-a-card`, `feedback-plegma-transitions` (leave first, the dot is the story, staggered reveals, lines arrive with their card), `feedback-prototype-workflow-no-ce-loop`, `feedback-charts-and-controls`, `user-working-style` (read literally, show options with screenshots on the real page, small iterations), `feedback-use-app-type-scale`, `project-story-analytics-plegma` (updated this session). Memory dir is machine-local: `/home/zafnitlab/.claude/projects/-home-zafnitlab-Documents-apotypos-demo-redesign/memory/`.

## Current state
- Repo: no tracked file changed; `main` at `5deb9d7`. This file and `handoff.md` are untracked in `docs/prompts/2026-11-25-story-analytics-plegma/`.
- Running on this machine (started by me, not stopped): Nuxt dev server `npx nuxt dev --port 3100` in `web/`; Docker container `apotypos-scratch-pg` (DB `ta_blepo`, user `postgres`, host port 54329). Stop both when finished (`docker stop apotypos-scratch-pg`).
- Not done: the next analytics (spread curve, copy detection, group adoption …), any fixture, any branch, any GitHub issue for the story analytics (user never answered).

## Suggested path (my suggestion, one path)
1. Read the product itself before drawing: `README.md`, `docs/plans/2026-11-10-1628-feat-plegma-world-map-plan.md` (what the Plegma is for), `docs/solutions/`, the memory files above, and open the live pages (home, story, theme, outlet) at 1440 to see how the Plegma behaves.
2. Ask the user the short question that settles "what we do here": what should a reader understand about a story in the first seconds, and what is the Plegma meant to feel like for it.
3. Research popular sites for how they show a story spreading across outlets over time (my unverified candidates: Google News Full Coverage, Ground News, Event Registry, GDELT, NewsWhip, Chartbeat, Parse.ly, Hoaxy, Our World in Data style timelines); take ideas, do not copy generic charts, and keep to the Plegma look.
4. Mock 2 to 3 options of a date-spread story web on the real page (the scratchpad `mock.mjs` approach works), starting from G's idea and the two open questions in "What the user said", screenshots at 1440 and 1920, user picks.
5. Only after a pick: branch `claude/<name>`, lazy small per-story fixture (see `handoff.md`), small commits, early PR.

## Installed skills that may help
`mattpocock-skills:research` (primary-source reading), `mattpocock-skills:prototype`, `ce-prototype`, `deep-research` (anthropic-skills), `run`.
