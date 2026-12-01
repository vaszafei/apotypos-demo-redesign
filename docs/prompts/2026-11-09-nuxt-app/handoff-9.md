---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-10T00:00:00Z"
title: "Nuxt app migration: U9 first pair merged (Επισκόπηση, Στάση); next Ιστορίες"
summary: "PR #140 (U9 first pair: /media and /media/writing) is merged into main ce20d6c with pixel 0; the other U9 pages (Ιστορίες, Ομοιότητα, four detail pages) have not started."
keywords: ["nuxt", "migration", "U9", "media", "stories", "handoff"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Continue U9: Ιστορίες next (a suggestion the user has not confirmed), then Ομοιότητα, then the four detail pages"
repository: "vaszafei/apotypos-demo-redesign"
repo_root_sha: "845241736ed44ba5d26a3871a5922fb530f2fd52"
branch: "main"
head: "ce20d6c4c0f899052690c02cfae58d2f75b8d349"
---

# Handoff 9: U1 to U8 and the first pair of U9 merged

Supersedes the State and "Next" of `handoff-8.md` (same folder). The Gotchas, "What U8 shows for the next page", working style and Open decisions of `handoff-8.md` (and `handoff-7.md` behind it) still hold; read them first.

## State

- Merged on the user's "merge": #140 (`claude/nuxt-media`), `origin/main` = `ce20d6c`. At the end of the session the local checkout was still on the merged branch `claude/nuxt-media`. Machine-local: switch to `main` and pull before starting.
- Ported pages in `web/ported-pages.json`: `/trends`, `/groups`, `/media` (`media-v2.html`), `/media/writing` (`media-v2.html` with `query: tab=writing`; the first entry that uses `query`, it worked with `sync-prototype.mjs` unchanged).
- Done: U1 to U8, and U9 for Επισκόπηση and Στάση. Not started: U9 for Ιστορίες (`stories-v2.html`, 132 lines), Ομοιότητα (`similarity-v2.html`, 192), `outlet-v2.html`, `group-v2.html`, `topic-v2.html`, `story-v2.html`; then U10 to U17.
- Untracked and not mine: `docs/prompts/2026-11-09-nav-icons/`. `handoff-7.md`, `handoff-8.md` and this file are untracked too (earlier handoffs were never committed). #107 (giannisni) must stay unmerged.

## What this session built

Report with the numbers: `docs/prompts/2026-11-10-nuxt-media/report.md` (read it for the measured table, the three bugs found and "Not checked").

- `web/app/composables/useMme.ts`: loads the `mme` and `groups` fixtures, the period, the sums of the chosen days (`mmeSummary`, a port of `assets/mme.js`, tested in `web/scripts/mme.test.mjs` against the static page), group colors and group slugs. Reuse it for any page of the `mme` set (Ιστορίες, Ομοιότητα, the detail pages).
- Components: `DayBars.vue` (stacked days, drag select), `GroupTiles.vue` (group treemap, uses `utils/squarify.ts`), `StanceMap.vue` (uses `utils/stance-labels.ts`). `DashCard.vue`, `TopicDonut.vue`, `useInk.ts`, `utils/ink.ts`, `utils/links.ts` changed and are shared with `/trends` and `/groups`.
- Pages: `web/app/pages/media/index.vue` and `media/writing.vue`.

## What the next page should know

- Links from `/media` list cards, `GroupTiles` (`outletHref`, `groupPageHref` in `utils/links.ts`), `BarList` rows and `TopicDonut` (`topicHref`) still point at the static detail pages. When a detail page is ported, change them (see handoff-8, "Links to a page that is not ported"). `searchTarget` already routes by `ported-pages.json`.
- A static `entity-link` has `min-height: 24px`; a Nuxt element that is an entity link in the static page needs the same class or small ones differ in height (found in `GroupTiles`).
- `?state=empty` on the static page returns the data with `kind: 'empty'`, and the page still uses the data of the other fixtures (only `failed` drops them). `useFixture` gives data for `ready` and `empty`; keep that when a page reads a second fixture.
- `useMediaQuery` gives the real value during hydration. A page that draws something different by width must gate it with `useMounted` (as `media/index.vue` `wide` and `media/writing.vue` `phone` do), or dev shows a hydration attribute mismatch.
- Checks that worked: `npm run generate`, then `npm run check:pixel -- /route` in `web/` for each page, and `/trends` and `/groups` again when a shared component changed; hydration warnings in dev (`npx nuxt dev --port 3123`) with a Playwright script for three visitors (signed out, `localStorage proto-user=lolovios`, same with `?theme=night&icons=all&lang=en`), where the first load after a cold start gives 503s that are only compile noise; a states script against the static page for `?state=empty|error|bad` at 1440 and 390. The scripts were in the machine-local scratchpad `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/361f0e48-e275-4c68-a647-acb23c344124/scratchpad/` (`states.mjs`, `warn.mjs`, `bands.mjs`); they may be gone and need `playwright-core` and `pngjs` from `web/node_modules` and `/usr/bin/google-chrome`.

## Open

- Residual from the report: `/media?state=empty` at 390 has 760 of 768 690 pixels (0.099%, limit 0.05%) in two text bands inside the group tiles. Tile rectangles and text boxes are equal to two decimals in both pages; the cause was not found. The static card is `m-wait` and the Nuxt card is `m-play` in that state, but forcing `m-play` on the static page did not change the number. Normal state is 0.
- Not checked for `/media` and `/media/writing`: Netlify preview, Safari, Firefox, English by pixels, widths other than 1440 and 390, the page change time.
- The user's open decisions from handoff-7 and handoff-8, still unanswered: English first frame (`/en/…` URLs), the 150 ms hold checked off localhost, the 390 tab-bar race of the static page (`/trends` at 390 gives 2 073, night 2 137; it flaked to 0 once), deleting the merged local `claude/nuxt-*` branches (now also `claude/nuxt-media`; asked several times, no answer). Ask before acting on any of them.

## Next

Another U9 page on its own branch `claude/nuxt-<name>`. I (the previous session) proposed Ιστορίες next, because it is the only list page left that does not depend on a detail page; the user has not answered that, so ask or confirm before building. The plan section is `docs/plans/2026-11-09-1742-refactor-nuxt-app-migration-plan.md` lines 360 to 373. Read the static page before trusting the plan's file list (U8 showed the plan's component reuse can be wrong). Process: no CE loop (memory `feedback-prototype-workflow-no-ce-loop`), small commits, early PR, merge only on the user's word with `gh pr ready N` and `gh api -X PUT repos/{owner}/{repo}/pulls/N/merge -f merge_method=merge`; one report per PR in `docs/prompts/<date>-nuxt-<name>/report.md`.
