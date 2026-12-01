---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-10T00:00:00Z"
title: "Nuxt app migration: story page and Ομοιότητα merged; outlet, group, topic detail pages left"
summary: "PR #142 (story page /story?id=) and #143 (Ομοιότητα /similarity) are merged into main d97e154 with pixel 0; the outlet, group and topic detail pages of U9 have not started and the order is not chosen."
keywords: ["nuxt", "migration", "U9", "detail-pages", "outlet", "group", "topic", "handoff"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Continue U9: the outlet, group and topic detail pages (the user has not chosen the order); ask before building"
repository: "vaszafei/apotypos-demo-redesign"
repo_root_sha: "845241736ed44ba5d26a3871a5922fb530f2fd52"
branch: "main"
head: "d97e1544e696bd34367a947c06d03b0577b52f9e"
---

# Handoff 11: U1 to U8 and U9 except three detail pages merged

Supersedes the State and "Next" of `handoff-10.md` (same folder). Gotchas, working style and Open decisions of `handoff-7.md` to `handoff-10.md` still hold; read `handoff-8.md` ("What U8 shows for the next page") and `handoff-10.md` ("What the next page should know") first.

## State

- Merged on the user's "merge" / "merge and continue": #142 (`claude/nuxt-story`) and #143 (`claude/nuxt-similarity`). `origin/main` = `d97e154`. The checkout is on `main`, clean apart from untracked files (below). The user chose the order "story, then Ομοιότητα" ("2 then 1"); both are done.
- Ported pages in `web/ported-pages.json`: `/trends`, `/groups`, `/media`, `/media/writing`, `/stories`, `/story`, `/similarity`.
- Not started in U9: `outlet-v2.html` (312 lines), `group-v2.html` (203), `topic-v2.html` (212). Then U10 to U17 (`docs/plans/2026-11-09-1742-refactor-nuxt-app-migration-plan.md`, U9 at lines 360 to 373).
- Untracked and not mine: `docs/prompts/2026-11-09-nav-icons/`. `handoff-7.md` to `handoff-11.md` are untracked too (earlier handoffs were never committed). #107 (giannisni) must stay unmerged.
- Machine-local: local branches `claude/nuxt-*` are all merged (now also `-stories`, `-story`, `-similarity`); the user was asked several times whether to delete them and has not answered.

## What this session built

Reports with the numbers: `docs/prompts/2026-11-10-nuxt-story/report.md`, `docs/prompts/2026-11-10-nuxt-similarity/report.md` (each has "Differences from the static page" and "Not checked").

The first detail page, so the pieces the other three need now exist:

- **Detail-page shell.** `definePageMeta({ detail: '/stories' })` in `web/app/pages/story.vue`. `web/app/composables/useNav.ts` takes the section from `detail`; `web/app/layouts/default.vue` then shows the back button (header and trail bar), the trail bar, marks the parent tab with `aria-current="true"`, and hides the page head with `v-show` (it must stay in the DOM: the page that is left teleports its controls to `#page-actions` before the layout learns the route changed; with `v-if` Vue threw). The back button uses `history.state.back` (the router), then the referrer.
- **Id in the query.** The page is rendered inside `ClientOnly` (`pages/story.vue`), the body is `components/StoryDetail.vue` with `useFixtureLazy` (`composables/useFixture.ts`). Reason: the prerendered page has no query and `storyDetail.json` is 1.4 MB. An async setup under `ClientOnly` threw `Cannot read properties of null (reading 'emitsOptions')` on back and fast leave; do not go back to it. Key the body with `String(id)` (a NaN key warns).
- **Components for entity pages:** `EntityTitle`, `EntityFact`, `EntityLink` (router link for a ported page, `<a>` for a static one, via `portedPath` in `utils/links.ts`), `SparkLine`, `ChartLegend` (`tick` item), `StackedBar` (`marker`, `label`), `DataTable` (first rows and "show all"; no sorting, no `moreStep`), `ErrorPage` (404), `DotMap`. Extended: `BarList` (slots `label`, `bar`; generic rows), `DivergingBar` (`colors`), `DayBars` (`selectable`), `GroupSunburst` (slots `name`, `sub`).
- **Pure code with tests:** `web/app/utils/story-detail.ts` (rows, window, people, reach, related stories, difference rows), tested against the inline code of `story-v2.html` in `web/scripts/story-detail.test.mjs`. `utils/mme.ts` now also has `cbKnown`, `cbYes`.
- **`check:pixel` takes a query:** `npm run check:pixel -- "/story?id=100"`.

## What the three detail pages will need (my reading, not checked by building)

- Links: `outletHref`, `groupPageHref`, `topicHref` in `web/app/utils/links.ts` still return static URLs (`/outlet-v2.html?slug=`, `/group-v2.html?g=`, `/topic-v2.html?i=`). Porting a page means changing its helper to the Nuxt route (`/outlet?slug=`, `/group?g=`, `/topic?i=`; the query names differ per page) and the link users: `StoryDetail.vue` (topic, group, outlet links), `GroupTiles.vue`, `GroupsNetwork.vue`, `GroupSunburst.vue` (default slot link), `TopicDonut.vue`, `LinesChart.vue` (default `topicHref`), `pages/trends.vue`, `utils/search.ts` (the story kind already goes through `searchTarget`, which keeps the query of an entity of a ported page). The `/outlet`, `/group`, `/topic` entries in `PAGE_TREE` (`utils/search.ts`) and `details` in `assets/shell.js` already name the parent tab (`/media`, `/groups`, `/trends`).
- `definePageMeta({ detail: '/media' })` for the outlet, `'/groups'` for the group, `'/trends'` for the topic. The trail text is `t('tab.<section>.<key>')` of that tab.
- Data: outlet reads `media`, `home`, `stories`, `storyDetail`, `groups`, `outlet`, `mme` (`outlet-v2.html` lines 29 to 49); group reads `media`, `stories`, `storyDetail`, `groups`; topic reads `home`, `stories`, `storyDetail`, `groups`. Fixtures are `web/public/data/<key>.json`. Several of these pages use `Entity.DailyCard`, `Entity.StanceCard`, `Entity.GroupsCard`, `Entity.DiffRow` of `assets/entity-cards.js`: of these only the daily columns with the news/topic switch (`DailyCard`) and the stance card are not yet Vue components (the story page built the groups card from `GroupSunburst` and the daily chart from `DayBars`). Read `assets/entity-cards.js` and each static page before trusting this list.
- The plan says an unknown id shows the not-found card (`ErrorPage` does). The outlet key is a 10-digit hex slug; `outletHref` already returns `/404.html` for anything else.

## Gotchas learned (new)

- `check:pixel` hovers only the middle of the first chart. A dimmed hovered dot in `StanceMap` (and the new `DotMap`) was found only by a script that hovers a `circle.pt`: a `ref` holding a prop object compares unequal to the prop (reactive copy), so compare by a key (name). Check dot, bar and slice hovers of a new chart by an own script (machine-local, may be gone: `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/dd008401-15df-4298-aa99-377bb09f44b6/scratchpad/hover.mjs`, `nav.mjs`, `warn.mjs`; they import `compareImages` from `web/scripts/pixel-diff.mjs` and `playwright-core` via `createRequire` of `web/package.json`).
- `defineProps` in `<script setup>` cannot reference a local `const` (build error, but `nuxt typecheck` passes): inline the default.
- `useFixture` is awaited (prerendered with the fixture in the payload); a page drawn only in the browser uses `useFixtureLazy` and treats status `loading` as nothing to draw.
- `pkill -f '[n]uxt.*dev'` ends the shell with exit 144 even when it works; put it last in a command or alone. Foreground `sleep` is blocked: use a bounded `for ... curl` loop to wait for the dev server.
- `gh pr merge` fails; use `gh pr ready N` and `gh api -X PUT repos/{owner}/{repo}/pulls/N/merge -f merge_method=merge`; `--body-file` for a PR body with backticks.

## Verification performed

`npm test` 82 of 82 and `nuxt typecheck` clean on the last branch; `npm run generate` builds; pixel diff 0 on all six screens for `/story?id=` 100, 4502, 9858, the 404 and the three `?state=` values, for `/similarity` and its states, and for `/stories`, `/groups`, `/media`, `/media/writing` after the shared components changed. `/trends` night at 390 gives 2 137: the known tab-bar race of the static page (not a regression).

## Open

- Not checked on any page ported since U8: Netlify preview (including the `story-v2.html?id=` 301 keeping its query), Safari, Firefox, widths other than 1440 and 390, the page change time. `/story` with no id shows the 404 where the static page shows story 0 (my call, stated in the report).
- The user's open decisions, still unanswered: English first frame (`/en/…` URLs; it is the only source of dev hydration warnings with `?lang=en`), the 150 ms hold checked off localhost, the 390 tab-bar race, deleting the merged local `claude/nuxt-*` branches. Ask before acting on any.

## Next

Another U9 detail page on its own branch `claude/nuxt-<name>`, one report per PR in `docs/prompts/<date>-nuxt-<name>/report.md`, one draft PR early, merge only on the user's word. The user has not chosen which page or the order. One path, my suggestion: topic first (smallest static file, and `TopicDonut`, `LinesChart` and the story page already link to it), then group, then outlet (largest, 7 fixtures, `outlet.json` and `mme.json` profile cards); or take them as one PR per page in the order the user names. Process: no CE loop (memory `feedback-prototype-workflow-no-ce-loop`), small commits. Installed skills that fit: `nuxt-component`, `find-similar-component` (before creating a component, check `web/app/components`).
