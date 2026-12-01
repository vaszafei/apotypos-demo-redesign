---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-10T00:00:00Z"
title: "Nuxt app migration: U1 to U8 merged; next U9 (Μέσα pages)"
summary: "PR #139 (U8, Ιδιοκτησία as /groups) is merged; main is 964c857 with 68 tests. U9 (Επισκόπηση, Στάση, Ιστορίες, Ομοιότητα and the four detail pages) has not started."
keywords: ["nuxt", "migration", "U9", "media", "detail-pages", "handoff"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Start U9: the Μέσα pages as Nuxt pages, one pull request per page or pair of pages, in the order the user picks"
repository: "vaszafei/apotypos-demo-redesign"
repo_root_sha: "845241736ed44ba5d26a3871a5922fb530f2fd52"
branch: "main"
head: "964c857819a292df4c8fbd2b8d12660211f598fa"
---

# Handoff 8: U1 to U8 merged, U9 next

Supersedes the State and "Next" of `handoff-7.md` (same folder). Its Gotchas, "What a new page has to respect" and Open decisions still hold. U8's numbers and what was tried are in `docs/prompts/2026-11-10-nuxt-groups/report.md`.

## State

- Merged on the user's "merge": #139 (U8, `/groups`). `origin/main` is `964c857`; `npm test` 68 of 68, typecheck clean at the branch head before the merge.
- Machine-local: the checkout was still on the merged branch `claude/nuxt-groups` (HEAD `31585ac`) when this was written. Switch to `main` and pull before starting.
- Ported pages: `/trends` and `/groups` (`web/ported-pages.json`). Done: U1 to U8. Not started: U9 to U17. This handoff is for U9 only; the user chose to hand off only U9 (they first named U9 and U15, then said "only u9").
- Untracked and not mine: `docs/prompts/2026-11-09-nav-icons/`. `handoff-7.md` and this file are untracked too. #107 (giannisni) must stay unmerged.

## U9 (not started)

Plan: `docs/plans/2026-11-09-1742-refactor-nuxt-app-migration-plan.md`, section U9 (lines 360 to 373).

- Pages: Επισκόπηση (`media-v2.html`, 401 lines), Στάση (`?tab=writing` of `media-v2.html`), Ιστορίες (`stories-v2.html`, 132), Ομοιότητα (`similarity-v2.html`, 192), and the detail pages `outlet-v2.html` (312), `group-v2.html` (203), `topic-v2.html` (212), `story-v2.html` (242). Shared code in `assets/mme.js` (517), `assets/entity-cards.js` (146), `assets/parts.js` (147).
- The plan's files: `media.vue`, `media/writing.vue`, `stories.vue`, `similarity.vue`, `outlet.vue`, `group.vue`, `topic.vue`, `story.vue`. Detail pages keep the `?id=` form of the static URLs (the plan says `?id=`; the static pages use `?g=` for a group and `?slug=` for an outlet, so check each static page before naming the query).
- Plan approach: one pull request per page or per pair of pages that share a component, in the order the user picks (the order is not chosen). Build shared pieces once, in the first page that needs them: the live `Mme` cards (grep first), the three donuts as one typed `Donut`, the entity cards. The tab query page gets an entry with a `query` in `ported-pages.json` (KTD2; `scripts/lib/ported.mjs` and `sync-prototype.mjs` already handle `query`, no existing entry uses it yet).
- Test scenarios beyond U8's: an unknown id shows the not-found card as the static page does; a link from a list card opens the Nuxt detail page, not the static one; the pixel diff of an earlier ported page is rerun after a shared component changes. Verification: one report per pull request, listing the components shared with Home (U14).
- Plan pattern to read: `docs/solutions/workflow/verify-dead-exports-before-deleting.md`.

## What U8 shows for the next page

- The static page's own chart is often not the Nuxt `LinesChart`. In U8 the plan said to reuse it, the static `VolumeChart` was different (square-root scale, gap bands), so a new component was written. Read the static page before trusting the plan's file list.
- Links to a page that is not ported go to its static URL with a plain `<a href="/x-v2.html?…">` (the network and the group list in `/groups` link to `group-v2.html?g=` and `outlet-v2.html?slug=`). When a detail page is ported, those links (in `GroupsNetwork.vue`, `GroupSunburst.vue`, `utils/links.ts` `topicHref`, `LinesChart.vue`, `TopicDonut.vue`, `BarList` rows) need the Nuxt route; `searchTarget` in `utils/links.ts` already routes by `ported-pages.json`.
- Colors: group colors are `var(--cat-N)` (`utils/groups.ts` `groupColors`); a text color on a colored fill needs `composables/useInk.ts` (set after mount, because a token value is only known in the browser).
- Anything computed with `Math.sin`, `Math.cos` and printed in an attribute must be rounded (`utils/net-layout.ts` `round`), or dev shows hydration attribute mismatches (server and Chrome differ in the last digit).
- The layout always renders an empty `#page-actions`. `app/assets/css/ssr.css` has two rules so a page with no controls gets the static head; a page that does teleport controls (as `/trends` does) is unaffected.
- A new tooltip content with a note: the tooltip store takes `note`.
- Checks that worked: `npm run generate` then `npm run check:pixel -- /route` in `web/` (0 on all screens for `/groups`); for the states, a script comparing `?state=empty|error|bad` against the static page with `compareImages` of `scripts/pixel-diff.mjs`; dev server hydration warnings in three visitor cases (signed out, signed in, signed in with `?theme=night&icons=all&lang=en`). The scripts of that session were in the machine-local scratchpad `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/bb2d49c2-01ce-49e3-a67f-2845d796de6d/scratchpad/` (`states.mjs`, `nav.mjs`, `warn.mjs`, `measure.mjs`); they may be gone and need `playwright-core` from `web/node_modules` and `/usr/bin/google-chrome`.
- Page-change measurement of U8 (median of 7): Nuxt 324 ms, static 238 ms (static bimodal, 167 to 461); at 4× CPU Nuxt 960 ms, static 1 243 ms. The Nuxt page reached the final chart width later than the static one at 4× (1 875 against 1 069 ms); the cause was not profiled.

## Working style and process

- The user stopped the CE loop (memory `feedback-prototype-workflow-no-ce-loop`): one branch `claude/<name>`, small commits, early PR, merge only on "lets merge" (this session the user said "merge" and it was merged with `gh pr ready N` then `gh api -X PUT repos/{owner}/{repo}/pulls/N/merge -f merge_method=merge`; `gh pr merge` fails with a Projects (classic) error). Use `--body-file` for a PR body with backticks.
- `pkill -f 'nuxt dev'` kills the Bash tool's own shell; use `pkill -f '[n]uxt.*dev'`, and put nothing after it in the same command whose output you need.

## Open decisions (the user's; still not decided)

As in `handoff-7.md`: English first frame (`/en/…` URLs), the 150 ms hold checked only on localhost, the 390 tab-bar race of the static page (`/trends` at 390 still gives 2 073, night 2 137), deleting the merged local `claude/nuxt-*` branches (now also `claude/nuxt-groups`; asked three times, no answer). Ask before acting on any of them.

## Not checked

Netlify preview, Safari, Firefox, the slide by eye, touch and keyboard on the network chart, `/groups` in English by pixels, widths other than 1440 and 390.

## Next

U9 on its own branch per page or pair of pages. The user has not said which page comes first; the plan leaves the order to them. Ask which, or propose one with a reason, before building.
