---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-16T13:10:14Z"
title: "Πρόσωπα in the Plegma world (Nuxt) and ways to show outlets, groups and persons"
summary: "Μέσα › Ομοιότητα mock was rejected and its tab hidden (PR #173 merged); next session ports Πρόσωπα to Nuxt as a Plegma screen and explores how outlets, groups and persons data can be shown in the Plegma world."
keywords: ["prosopa", "people", "fingerprints", "plegma", "nuxt", "similarity", "pr-173", "handoff"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Add the Πρόσωπα page to the Plegma world as a Nuxt page (route /fingerprints, tab ?tab=spread /fingerprints/spread), and discover ways to display outlets/groups and persons data in the Plegma world: options mocked on the real page with screenshots, nothing built before the user picks."
repository: "vaszafei/apotypos-demo-redesign"
repo_root_sha: "845241736ed44ba5d26a3871a5922fb530f2fd52"
branch: "main"
head: "332eecee47f61d170f812286f5514b4e82344240"
---

# Next: Πρόσωπα in the Plegma world, and how to show outlets/groups/persons

"User" marks the user's own words. Everything else is my reading or my own call.

## What the user asked for the next session

- User: add the **Πρόσωπα (people) page on the Plegma world, and in Nuxt**.
- User: "we also have to discover ways to display the outlets/groups and the persons data on plegma world". This is a design search, not a build order: suggest options, mock them on the real page with screenshots, and build only the one the user picks. Do not start building before they choose.

## State of the repo

- PR #173 is **merged** into `main` (merge commit `332eece`, 2026-11-16) on the user's word ("hide the tab and merge"). Local `main` is fast-forwarded. Untracked and in no commit: many `docs/prompts/*` folders (including this one) and `web/dev.log`.
- The previous branch `claude/media-similarity` is merged and stale. The next task needs a new branch from main (`claude/people-plegma` or similar).
- Dev server: `npm run dev` in `web/` on port 3000 (log `web/dev.log`). It was running at the end of this session; do not `pkill -f "nuxt dev"`.
- Screenshot tooling is machine-local: `web/node_modules/playwright-core` + `/usr/bin/google-chrome`. The scripts of this session lived in a cleaned scratchpad; recreate them.

## What happened to Μέσα › Ομοιότητα (do not redo it unasked)

- I mocked "A + B + C" on `/similarity` after the user chose from my suggestions: A = the outlets as a web pulled together by the stories they share, B = a card «Μεγάλες ιστορίες που δεν έγραψε», C = the originality card of the 5 API outlets. User: "no i dont like that, the dots are too big". They asked to **hide the tab** and merge. They did not ask to delete the code or to try again.
- Done in #173: tab removed from `web/app/composables/useNav.ts`, `web/app/utils/search.ts` (PAGE_TREE) and `docs/redesign/prototypes/assets/shell.js` (NAV line 54; `shell.js?v=73` → `v=74` on the 26 static pages). The test `scripts/search.test.mjs` compares the page tree with shell.js NAV, so the three must stay in step.
- The code is still in main and reachable at `/similarity`: `web/app/utils/similarity.ts` (pair scores on common days, the big stories each outlet skipped, a deterministic SMACOF layout), `web/app/components/similarity/SimilarityNetwork.vue`, the `'similarity'` variant in `web/app/components/plegma/MediaPlegma.vue` and `plegma.css` (`.is-similarity`, `.sim-*`), `web/scripts/similarity.test.mjs` (5 tests), the `sim.web.*` and `sim.missed.*` keys in `docs/redesign/prototypes/assets/messages-spread.js`.
- Left open, not asked: the two scatters that used to be on that page (originality vs bylines, news vs clickbait, `DotMap`) were dropped from it and not moved anywhere; the tab was not renamed (it is still «Ομοιότητα και πρωτοτυπία» in the messages).
- Lesson for the next design search: circles sized by articles and 24 of them in a wide box read as "too big" for this user. A web of outlets needs small dots, or fewer; check the dot size against Ιδιοκτησία and Στάση before showing screenshots.

## Data findings from the similarity work (useful for outlets/groups on the Plegma)

All measured on `web/public/data/storyDetail.json` (7.491 stories, 36 outlets, 1 Aug – 27 Oct 2026).

- Outlets with gaps in the data: News247 stops after week 8, Makedonia is present weeks 4 to 8, CNN Greece weeks 8 and 10–11, Newsit is sparse. Any outlet-to-outlet measure needs a common-days rule or those outlets look "different" for a data reason. `similarity.ts` uses: a day counts for an outlet at 20 or more articles; an outlet needs 28 or more days and 300 or more stories (CNN Greece is out).
- Pair overlap (Jaccard of story sets) is high among the big six (Proto Thema–Iefimerida 45%, Parapolitika–Iefimerida 44%, Ta Nea–In.gr 44%) and for Capital–Insider.gr (46%). Group does not predict similarity (older measure: same-group pairs 28,8% against 25,5%).
- 394 big stories (written by 20 outlets or more). Share skipped on the days an outlet is in the data: Rosa.gr 43%, ThePressProject 37%, TVXS 22%, Alpha 20%, Capital 18%.
- Theme mix is almost the same for every outlet (cosine 0,90 on average): not a useful similarity.
- Older research with more numbers: `docs/prompts/2026-11-06-similarity/research.md`.

## Πρόσωπα today (what exists, what is not ported)

- Nav: section `people` in `web/app/composables/useNav.ts:15` has `to: '/fingerprints'` and **no tabs array entries**; `shell.js` knows `/fingerprints` (`fingerprints-v2.html`) and `/fingerprints/spread` (`fingerprints-v2.html?tab=spread`). `web/ported-pages.json` has **no** `/fingerprints` or `/person` entry, so both are still static pages (not Nuxt) and the nav links to them as static files.
- Static prototypes: `docs/redesign/prototypes/fingerprints-v2.html` (Πρόσωπα overview, plus a "Στάση" tab `?tab=spread`, issue #62: the 15 persons of the API and their stance in each outlet; a list of the most supportive cells, a table with a row per person, a scatter of persons the press disagrees on) and `persons-v2.html` (a person's page, route `/person/<slug>`, loads `personFile`).
- Data in `web/public/data/` (each also as `.js` for the static pages): `fingerprints.json` (keys `days, referenceDate, entities, sources`; 15 entities, e.g. Ντόναλντ Τραμπ), `peopleMatrix.json` (`window` 2026-08-01 to 2026-09-30, 7 persons × 36 outlets), `personFile.json` (158 KB: `person, summary, videos, claimsByMonth, kinds, pairs, checks, checked, themes`). `storyDetail.json` also carries `people` (name, role, party) with a portrayal (critical/neutral/supportive) per story and outlet.
- I did not open these pages or the data in depth in this session; the above comes from keys, file names and header comments only. Read the static pages and look at them in the browser before proposing anything.

## Patterns the user already approved for Μέσα (reuse, do not re-invent)

- Each Μέσα tab is a **Plegma screen**: the world dim behind (`definePageMeta({ backdrop: true })`), the web in a free area, glass cards beside it; **never the Plegma inside a card**; every page fits one screen height with no scroll; a little ambient motion while in view. `web/app/components/plegma/MediaPlegma.vue` has the variants (`topics`, `stories`, `groups`, `un`, `similarity`, `full`) and `web/app/assets/css/plegma.css` has their grids (10 : 2 for Ιδιοκτησία; 2 : 5 : 3 for Θέματα).
- Outlets and groups already shown in the Plegma: Ιδιοκτησία (`web/app/pages/groups.vue`, `components/group/GroupsNetwork.vue`, `utils/net-layout.ts`: groups as hubs with their outlets, a Στάση button moves nodes onto three stance zones), Στάση (`pages/media/writing.vue`, `components/stance/StanceWeb.vue`: one dot per outlet, a player over 30-day windows), Ιστορίες (outlet ring), Θέματα (`TopicWeb`). A Πρόσωπα design should say how persons relate to these (same web language?), not invent a new one.
- Controls are rectangular (6px, like Σύνδεση / Εγγραφή); no floating pills; no new period picker where the page has a date control; use the app's own type scale.
- The user wants options **mocked on the real page with screenshots** (behind a query param, only the chosen one kept), one decision at a time, and takes numbers literally ("flex 2" = 2 of 12 columns). They type Greek letters for Latin on a Greek keyboard layout ("prosopa" = πρόσωπα, "stasi" = στάση): decode first.
- The user rejects unrequested changes (earlier: a "pick a topic" feature, a moved date picker, a removed button). Do only what is asked.
- Process (memory, the user's own): no CE loop for this prototype work; one branch `claude/<name>`, small commits, push, open the PR early so the Netlify preview exists, fix from their screenshots, merge only on their word.

## Things easy to get wrong

- **Auto-import name clashes**: `web/app/utils/*.ts` exports are auto-imported; `MIN_DAYS` already exists in `utils/story-detail.ts`, so my first constants collided (fixed by the `SIM_` prefix). Grep an exported name before adding one.
- **Hydration**: a lazy fixture can already be in the payload on the client while the server rendered "loading"; a computed that depends on it needs `useMounted()` so the first client render equals the server render (`pages/similarity.vue`).
- **Messages**: add keys to `docs/redesign/prototypes/assets/messages-spread.js` (el block and en block; the two blocks are far apart in the file, insert each after its own last key), then `node web/scripts/build-messages.mjs` in `web/` (generated `web/i18n/locales` are not tracked). When a shared asset such as `shell.js` or a messages file changes, bump its `?v=` on the static pages that load it.
- **Opacity vs animation**: `.net-fill .net-outlet` plays `net-grow ... both`, which holds `opacity: 1`, so a dim class on the circle itself does nothing; dim a wrapper `<g>` instead (`.sim-node`).
- Payload warnings: `fixture:storyDetail` is 2,3 MB and `fixture:stories` 1,3 MB when loaded with `useFixtureLazy`; a page that needs pair data should use a small precomputed fixture, not compute in the browser (`similarityOf` takes about 360 ms).

## Verification performed in this session

- `npm test` in `web/`: 188 of 188 pass after the nav change. `npx nuxt typecheck`: clean.
- `npm run check` (prototype checks): **1 failure, not from this work**: `assets/mme.css: .chart .q-label has font-size 11px, below 12px`.
- Playwright at 1920×960 and 1440×800: no console errors on `/similarity` (before it was hidden).
- Not checked: English text, phone widths, Safari/Firefox, the Netlify preview of #173.

## Plausible next step (one path)

1. Branch from `main`. Open `/fingerprints` and `/fingerprints/spread` (static) and `/person/<slug>` and screenshot them as they are; open `peopleMatrix.json`, `fingerprints.json` and the `people` rows of `storyDetail.json` to see what can be drawn.
2. Suggest 3 to 5 ways to show persons, and how outlets and groups can sit with them in the Plegma world, each with a sketch or a screenshot mock on the real page; ask the user to choose (the user said that if they dislike all options the tab is removed, as with Ομοιότητα).
3. Only then port the chosen Πρόσωπα page to Nuxt (route in `web/app/pages`, entry in `web/ported-pages.json`, nav in `useNav.ts`, `MediaPlegma`-style screen or a new variant), keeping the tests green.

Related memory notes: [[project-media-plegma]], [[feedback-plegma-never-in-a-card]], [[feedback-plegma-web-look]], [[feedback-prototype-workflow-no-ce-loop]], [[project-similarity-cleanup]].
