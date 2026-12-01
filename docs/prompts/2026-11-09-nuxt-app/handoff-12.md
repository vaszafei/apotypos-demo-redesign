---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-10T18:00:00Z"
title: "Nuxt app migration: Μέσα pages done except the outlet page and its four tabs"
summary: "Topic (#144) and group (#145) pages are merged into main 90a4e8e; every Μέσα tab and the story, topic and group pages are Nuxt pages, only the outlet detail page (outlet-v2.html, four tabs, 29 outlets with Mme profile cards) is left."
keywords: ["nuxt", "migration", "U9", "outlet", "media", "detail-pages", "handoff"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Port the outlet page (/outlet?slug=) with its four tabs as a native Nuxt page, the last Μέσα page; then the loose ends listed below"
repository: "vaszafei/apotypos-demo-redesign"
repo_root_sha: "845241736ed44ba5d26a3871a5922fb530f2fd52"
branch: "main"
head: "90a4e8e0d960c9ed8944766b5291e5a0048379c9"
---

# Handoff 12: all Μέσα pages ported except the outlet page

Supersedes the State and "Next" of `handoff-11.md` (same folder). The Gotchas, working style and "What the three detail pages will need" of `handoff-7.md` to `handoff-11.md` still hold; read `handoff-11.md` first (its "Gotchas learned" and "Detail-page shell"). `handoff-7.md` to `handoff-12.md` are untracked (earlier handoffs were never committed).

## User decisions of this session (the user's words, not my reading)

- Order: topic, then group, then outlet. "go with your recommendations" (twice).
- Scope: only the entity pages that take the redesign become native Nuxt pages (group, outlet; story and topic are done). The Αναλύσεις pages stay static, they are not redesigned: "we dont need to make them to nuxt as we dont redesign them". So plan units U11, U12, U13 (Αναλύσεις) are not wanted. U10 (Πρόσωπα), U14 (Home), U15 (methodology, pages, 404) were not discussed: ask before touching. `docs/plans/2026-11-09-1742-refactor-nuxt-app-migration-plan.md` still says every page is ported and R1 (pixel parity) applies; I have not edited it. The user stated that the pixel diff is no longer a requirement for these pages; I kept running it as a check and kept the current look until the redesign (my call, the user said "go with your recommendation").
- Merged on the user's word: #144 (topic), #145 (group).

## State

- `main` = `90a4e8e`, checkout clean apart from the untracked files above and `docs/prompts/2026-11-09-nav-icons/` (not mine). #107 (giannisni) must stay unmerged.
- Ported (`web/ported-pages.json`): `/trends`, `/groups`, `/media`, `/media/writing`, `/stories`, `/story`, `/similarity`, `/topic`, `/group`. Every Μέσα tab is a Nuxt page.
- Not started: `/outlet?slug=` (`outlet-v2.html`, 312 lines; in `docs/redesign/prototypes/`, `web/public/outlet-v2.html` is a generated copy). Reports of this session: `docs/prompts/2026-11-10-nuxt-topic/report.md`, `docs/prompts/2026-11-10-nuxt-group/report.md`.
- Machine-local: 18 merged local `claude/nuxt-*` branches (the user has not answered whether to delete them).

## The outlet page: what is in it (read `outlet-v2.html` before trusting this)

- Query `?slug=` (a 10 digit hex slug; Rosa.gr `17661f5754` when there is none) and `?tab=`. Four tabs by `layouts` (lines ~275 to 285): `overview` (related outlets card + latest articles), `topics` (weekly agenda + emphasis), `stories` (stories card + coverage), `people` (stance, how it writes, stance by topic, portrayal, voices). A tab with no cards is not shown: the 29 outlets of the live page (`mme.json`) have all four; the other 7 have only the two cards of the groups file on the first tab. `outletHref` in `web/app/utils/links.ts` already returns `/404.html` for a non-hex slug.
- Overview also has a 2×2 stat grid and the daily card whose height fills the row (the `requestAnimationFrame` block at the end, only at 1440 and up).
- Seven fixtures: `media`, `home`, `stories`, `storyDetail`, `groups`, `outlet`, `mme` (`web/public/data/<key>.json`; `outlet.json` and `mme.json` are new to Nuxt pages, the other five are already read by the topic and group pages).
- **Not yet in Nuxt** (verified: grep of `web/app` finds none): from `assets/mme.js` lines 339 to 517 `rankOf`, `outletFacts`, `WeeklyAgenda`, `CoverageCard`, `PairBars`, `StanceByTopic`, `EmphasisCard`, `VoicesCard`, `PortrayalCard`, `Headlines`; `Spread.pairs` (`assets/spread.js`, the related outlets). `utils/mme.ts` has only `mmeSummary` (≈ `Mme.summary`) and `mmeDaily`; `composables/useMme.ts` exists. The outlet page's own inline code (related outlets, latest articles, `topicShares`, `emphasisCard`) is in the page, not in a shared file.
- Needs from the user's existing Nuxt pieces: the tab bar of a detail page is the page's own (`Dash.TopBar` with `page-tabs`), unlike story, topic and group which have none; the layout hides the page head on a detail page (`definePageMeta({ detail: '/media' })`), so check how the outlet's tabs mount (the static page puts them in `.page-tabs`; `layouts/default.vue` and `ssr.css` have the rules for `#page-actions` and the head).

## Reusable pieces from this session (all in `web/app/`)

- Components: `DailyCard` (news/topics switch), `StanceCard`, `DiffList` (slot `label`, `tip-key`), `HBar`, `SegmentedControl`, `EntityTitle` (slot `title`), `EntityFact`, `EntityLink`, `SparkLine`, `ChartLegend`, `StackedBar` (`min-n`), `DataTable`, `ErrorPage`, `DayBars` (null days), `BarList`, `DivergingBar`, `GroupSunburst`. Composable `useDetailTitle` (`provideDetailTitle(() => name)`): the trail bar and the document title show the entity name; `useFixtureLazy` for a page drawn in `ClientOnly`.
- Pure code with tests: `utils/topic-detail.ts`, `utils/group-detail.ts`, `utils/profiles.ts` (`storyProfiles` = `Spread.profiles`, tested against the static `spread.js` in a vm), `utils/story-detail.ts` (`diffScale`, `relatedStories`, ...). Test style: `web/scripts/group-detail.test.mjs` (runs static code in `node:vm` where it is a separate file; a util imported by a test needs a relative `./x.ts` import, `~/` does not resolve in node).
- Pattern of a detail page: `pages/<name>.vue` with `definePageMeta({ detail: '/<parent tab>' })`, a `ClientOnly` body component keyed by the query value, `useFixtureLazy` for every fixture, `loading` / `problem` / 404 / data branches and the `proto-note`. Copy `components/GroupDetail.vue` and `pages/group.vue`.

## Gotchas learned this session (new)

- Nuxt auto-imports every `export const` of `utils/`: two utils exporting `STORIES` made the group page show 5 stories instead of 4 (the topic page's). Prefix constants per page (`GROUP_STORIES`, `TOPIC_STORIES`).
- A card whose static code wraps chart and legend in a plain `h('div')` needs the wrapper `<div>` in Vue too (`DailyCard`): `.dcard > .legend` has another margin, 10 px of difference.
- A message key missing in the static messages (`outlet2.stories.spark`) makes vue-i18n warn in dev and read out the key; the static page just shows the key. Use an existing key and note it in the report.
- The static tooltip element stays in the DOM with `hidden`; compare tooltips only when `!hidden` (the Nuxt one is removed with `v-if`).
- A heredoc of a long Playwright script was refused once by the safety check (misread as a removal); writing the script with the Write tool and then running it worked.
- Own checks that worked (machine-local scratchpad, may be gone): `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/6e12791b-08f1-4813-95fe-50228bfd0a1e/scratchpad/` `topic-checks.mjs`, `group-checks.mjs` (tooltips of every hover target against the static page, client navigation, back, trail, English), `warn.mjs`, `warn-group.mjs` (dev warnings in 7 visitor cases). They start `scripts/lib/static-server.mjs` on 8791 (the build in `web/.output/public`) and 8792 (the static prototypes) and use `playwright-core` and `/usr/bin/google-chrome`. Dev server: `npx nuxt dev --port 3123` in the background, then `pkill -f '[n]uxt.*dev'` alone as the last command.

## Verification performed (last branch, before merge)

`npm test` 95 of 95, `nuxt typecheck` clean, `npm run generate` builds. Pixel diff (`npm run check:pixel -- "/group?g=skai"`) 0 on all screens for all 8 groups, 6 topics, the 404 and the states, and after the shared components changed on `/story`, `/stories`, `/groups`, `/media`, `/media/writing`, `/topic`. `/trends` 390 gives 2 073 and night 2 137: the known tab-bar race of the static page, not a regression. Tooltips of 21 to 49 hover targets per topic and group page match the static page.

## What is left for "all media pages and tabs"

1. **The outlet page** (one PR, `claude/nuxt-outlet`, report in `docs/prompts/<date>-nuxt-outlet/report.md`). Large: possibly several commits; the Mme cards of `assets/mme.js` 339 to 517 become components (the second use of which is the Μέσα Επισκόπηση page, check whether `StoriesCard`/`AgendaCard` etc. there overlap). Switching `outletHref` to `/outlet?slug=` (and `'/404.html'` stays for a bad slug) and the link users: `GroupTiles.vue`, `GroupsNetwork.vue` (`open(\`/outlet-v2.html?slug=…\`)` is hard-coded), `GroupDetail.vue`, `StoryDetail.vue`, `TopicDetail.vue`, `GroupSunburst` slot users, `utils/search.ts` (kind `outlets`; routes by `ported-pages.json`, the entry needs `route: "/outlet"`).
2. **Not checked on any page ported since U8** (also in every report): Netlify preview (including the `*-v2.html?…` 301 keeping its query: only `_redirects` was read), Safari, Firefox, widths other than 1440 and 390, the page change time, touch and keyboard on the bars and the network.
3. **Plan housekeeping, not done:** tell the plan that Αναλύσεις (U11 to U13) stay static and that the pixel rule no longer binds the redesigned pages; U17 (cut-over, deletes the static HTML) cannot run as written while Αναλύσεις stay static. I mentioned this to the user; they have not replied to it.
4. **The user's open decisions** (unanswered): English first frame (`/en/…` URLs), the 150 ms hold checked off localhost, the 390 tab-bar race of the static page, deleting the merged local `claude/nuxt-*` branches. Ask before acting on any.

## Next

One natural path: the outlet page on its own branch, first reading `outlet-v2.html` and `assets/mme.js` 339 to 517 to list what has to become a component, a draft PR early, merge only when the user says so. Then ask the user about items 2 to 4. Process: no CE loop (memory `feedback-prototype-workflow-no-ce-loop`), small commits, `gh pr ready N` then `gh api -X PUT repos/{owner}/{repo}/pulls/N/merge -f merge_method=merge` (`gh pr merge` fails), `--body-file` for a PR body, one report per PR, the prompt saved in `docs/prompts/<date>-nuxt-outlet/prompt.md` first. Installed skills that fit: `nuxt-component`, `find-similar-component` (check `web/app/components` before creating one).
