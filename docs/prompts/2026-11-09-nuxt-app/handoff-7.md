---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-10T00:00:00Z"
title: "Nuxt app migration: U1 to U7 merged; next U8 (Ιδιοκτησία and the page-change measurement)"
summary: "PRs #135 to #138 are merged (motion, ssr: true prerender, global search, hydration fix). main is c647c5f with 61 tests passing. U8 has not started."
keywords: ["nuxt", "migration", "U8", "groups", "ssr", "search", "handoff"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Start U8: port Ιδιοκτησία (/groups) as a Nuxt page and measure the page change Θέματα to Ιδιοκτησία in both worlds"
repository: "vaszafei/apotypos-demo-redesign"
repo_root_sha: "845241736ed44ba5d26a3871a5922fb530f2fd52"
branch: "main"
head: "c647c5fc4baf82677a1100b6f99fa17667eb450f"
---

# Handoff 7: U1 to U7 merged, U8 next

Supersedes the State and "Next" of `handoff-6.md`. Its Gotchas and Working style still hold. Numbers and what was tried are in `report.md` (this folder, sections U6 and U7) and `docs/prompts/2026-11-09-nuxt-ssr/report.md`.

## State

- Merged on the user's "merge and continue": #135 (motion and the page slide), #136 (`ssr: true`, prerender, 150 ms hold), #137 (global search, U7), #138 (the visitor is read at `app:suspense:resolve`, which fixed the signed-in hydration mismatch in `AuthLinks` and `UserMenu`). `main` is `c647c5f`, `npm test` 61 of 61, typecheck clean.
- Done: U1 to U7. Not started: U8 to U17. The user picks the order of U9 to U15.
- The only ported page is `/trends` (`web/ported-pages.json`, `web/app/pages/trends.vue`). The plan says to delete the trial's stub `web/app/pages/groups.vue`; it is not on `main`, so there is nothing to delete.
- Working tree: untracked `docs/prompts/2026-11-09-nav-icons/` is not mine. #107 (giannisni) must stay unmerged.

## U8 (not started)

Plan: `docs/plans/2026-11-09-1742-refactor-nuxt-app-migration-plan.md`, section U8 (lines 344 to 360). It names `groups.vue`, `GroupsNetwork.vue`, `GroupLines.vue`, `DashTable.vue` if needed, `ported-pages.json`, and the report in `docs/prompts/<date>-nuxt-groups/report.md`. The branch name in my plan reading is `claude/nuxt-groups`; the plan does not fix it.

- Static source: `docs/redesign/prototypes/groups-v2.html`. Fixtures `groups` and `media` through `useFixture`. `LinesChart.vue` exists for the daily articles; `Dash.groupColors`, the network and the table of shares still have to be ported.
- The measurement the plan asks for: the page change Θέματα to Ιδιοκτησία in both worlds (median of 7, normal and 4× CPU) and the first load. The method is in `docs/prompts/2026-11-10-nuxt-spike/report.md`.
- Test scenarios in the plan: pixel diff at 1440 and 390 (picker open, hover on the lines, night), `?state=empty` and `?state=error`, the `GAP` rule, the slide to and from `/trends`, and `groups-v2.html` redirecting to `/groups`.

## What a new page has to respect

- `ssr: true` is on, so a page is prerendered. It must not read `location` or `localStorage` at setup, and must not use a store after an `await` (the two crashes in the ssr report, section "What `ssr: true` broke").
- Anything that changes the first render of the visitor goes in `app:suspense:resolve`, not `app:mounted`: a page with an async setup (`useFixture`) is still being hydrated at `app:mounted`.
- A newly ported page has to be in both `web/ported-pages.json` and `NAV` in `web/app/composables/useNav.ts`. Nuxt's `NAV` is a partial copy and drives the slide order. `PAGE_TREE` in `web/app/utils/search.ts` is the full tree for the search and has a test against `shell.js`.
- An unported page opens its static URL (`NavLink`, `searchTarget` in `web/app/utils/links.ts`).
- Pixel check: `npm run generate`, then `npm run check:pixel -- /groups` in `web/`.

## Open decisions (the user's; not decided)

1. English first frame: an English visitor sees an empty shell for about one frame and the first HTML is Greek. Removing it needs `/en/…` URLs, which changes KTD4 and every link. Left as it is.
2. The 150 ms hold was kept when the user merged. It is a busy wait measured on localhost only. Not checked on the Netlify preview, Safari or Firefox.
3. The 390 tab-bar race of the static page: fix `centerTabs` in `shell.js` or make `check:pixel` tolerate it. 390 gives 0 or 2 073 (night 0 or 2 137). In a run of #138 the night screen gave 2 137 four times in a row, and on `main` 0, 0, 2 137; the values are the same either way.
4. Delete the merged local branches `claude/nuxt-spike`, `-app`, `-pixel-diff`, `-tailwind`, `-fixtures`, `-i18n`, `-shell-session`, `-motion`, `-ssr`, `-search`, `-hydrate-visitor`. Asked three times, no answer.

## Gotchas (new)

- `pkill -f 'nuxt dev'` kills the Bash tool's own shell (its command line matches). Use a bracket pattern such as `pkill -f '[n]uxt.*dev'`.
- `gh pr merge` fails with a Projects (classic) GraphQL error. What worked: `gh pr ready N`, then `gh api -X PUT repos/{owner}/{repo}/pulls/N/merge -f merge_method=merge`. Retarget a stacked PR with `gh api -X PATCH .../pulls/N -f base=main`.
- A heredoc PR body with `\`` leaves backslashes in the text; use a file and `--body-file`.
- Machine-local scripts of the last session, in `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/7366ca33-7ada-4363-a021-1f9828d0d8a6/scratchpad/`: `search.mjs` (static against Nuxt search, five queries), `inter.mjs` (search interactions), `warn2.mjs` (hydration warnings: signed out, signed in, signed in with `?theme=night&icons=all&lang=en`), `built.mjs` (serves `.output/public` on 8793). They need `playwright-core` from `web/node_modules` and `/usr/bin/google-chrome`.

## Verification of the last session

- `npm test` 61 of 61 on `main`, typecheck clean, `npm run generate` builds.
- Search: same first two results as the static page for five queries; `search.json` requested only after the open; choosing a ported page kept the document, an unported one loaded the static URL. Looked at one screenshot of the panel at 1440. Not looked at: the open and close motion, the night theme.
- Pixel diff `/trends` at 1440: 0 on all four screens. Hydration warnings: none in the three visitor cases above (dev).
- Not checked: Netlify production, Safari, Firefox, the slide at phone width, a move from one Nuxt page to another (U8 will be the first second page).

## Next

U8 as above, on its own branch with one PR, then the user's order for U9 to U15. The decisions in the list above are for the user; ask before acting on any of them. Memory index entries for the Nuxt work were stale and were updated in the same session.
