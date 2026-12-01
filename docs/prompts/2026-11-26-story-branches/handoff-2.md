---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-26T15:17:18Z"
title: "New story web: #217 Κλαδιά done locally; next #218 Σύννεφα, then #216 switch, #222 zoom M"
summary: "Κλαδιά is drawn in the stage on every story page (commits f9a9339, 3ba7869 on claude/story-branches, local, no PR by user choice). Next: Σύννεφα (#218) as a second layout, then the switch (#216) and zoom M (#222)."
keywords: ["epic-221", "217", "218", "216", "222", "kladia", "synnefa", "branches", "clouds", "plegma-stage", "local-commits"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Continue here locally on claude/story-branches: build #218 Σύννεφα in the stage the way Κλαδιά was built, then #216 the switch"
repository: "vaszafei/apotypos-demo-redesign"
repo_root_sha: "845241736ed4"
branch: "claude/story-branches"
head: "3ba7869"
---

# Handoff 2: the new story web, after #217

"User" marks the user's own words. The rest is my reading or my own call, said as such.
Read first: `handoff.md` in this folder (the state before this session: #215, PR #223 merged, PR #224 open and not to be merged).

## User intent this session
- User: "no continue with commits here local" → **no push, no PR**; keep committing on `claude/story-branches`.
- User: "we have made the visual check, not needed, from the last screenshots" → the H/I mocks (`docs/prompts/2026-11-25-story-analytics-plegma/stance-story/H-529-1440-left-tabs.png`, `I-529-1440-left-tabs.png`) are the approved look; no new option mocks before building Κλαδιά/Σύννεφα.
- User asked for this handoff "to continue here locally".

## Done (verified 26 Nov)
Branch `claude/story-branches`, local only, HEAD `3ba7869`, on top of `31ff372` (#215) and the plan commits.
- `f9a9339` — pure layout `web/app/utils/plegma/plegma-branches.ts`: `buildBranchWeb` (port of mock H in `stance-story/mock3.mjs`: start node at left, x = 0.55 order + 0.45 clock, fan of group branches largest in the middle, grid relax, line to nearest earlier article of the group, Athens day/hour ticks), `placeBranchNames` (names placed clear of nodes and each other), `branchLag`, `branchRadius`, `BRANCH_AXIS`. Coordinates are **px of the region at the framing zoom, from the region center**; the stage scales by `cam.z / frameZ`.
  - Tests `web/scripts/plegma-branches.test.mjs` (9): five sample stories 8723, 8236, 7765, 8234, 7851; no two nodes nearer than 2r (measured: zero touch), inside area, line rule, ticks on Athens midnights/clock, names over nothing, edge cases, 740-article layout < 50 ms (31–43 ms cold after the grid relax; was 55–70 ms with a Map-based relax).
- `3ba7869` — wiring:
  - `stage/stage-articles.ts`: `branchOf` (cached per story + region size + locale), `layoutBranches` (early return in `layoutArticles` when articles have `time`), `drawBranchNames` (axis marks + names; the ring block is skipped in branch mode), helpers `nodeArticle`, `centerPoint`, `clearRadius`, `linkFrom`, `isBranch`, `lagText`. Intro order `i/(n-1)` → early articles appear first. One node per article (no 250 cap in branch mode).
  - `stage-draw.ts`: dive dot target = `centerPoint` (start node); push radius = `clearRadius`; related-story lines leave from `linkFrom` (the start node); **intro waits until `plegma.articles.length === story.n`**.
  - `stage-pointer.ts`: Κλαδιά tooltip (outlet/headline, group, Athens date + time, «Μετά το πρώτο» lag or «Πρώτο άρθρο»).
  - `stage-core.ts`: `StageDeps.t` takes params (without it `{n}` rendered empty).
  - `useStoryTimes.ts`: returns `{ times, pending }`, adds `athensClock`. `useStoryView.ts`: `articles` is `[]` while times are pending; exposes `timed`.
  - `usePlegmaRegion.ts`: option `fill: () => boolean` → region = whole map cell above `.plegma-nodes-note` (`FILL_GAP` 6 px). `PlegmaStoryView.vue` passes `fill: () => view.timed.value` and shows `story.branches.note`.
  - Messages `story.branches.*` (el/en) in `docs/redesign/prototypes/assets/messages-spread.js` (reach `web/i18n` via `npm run sync`).
- My calls, not the user's (cheap to change if they object): the dive dot becomes the start node (asked, not answered); lag wording `+N λ./ώρ./μ.` and «ίδιο λεπτό»; note text «Αριστερά το πρώτο άρθρο, κατά την ώρα δημοσίευσης…»; no store `spread` field yet (Κλαδιά is used whenever articles have times).

## Verification performed
- `npm test` (in `web/`): 204 pass, 5 fail — the known ones also failing on `main` (tab move ×1, plegma-articles sector ×1, visitor-script slides ×3). `npx nuxt typecheck`: clean.
- Playwright on the dev server: 8723, 8236, 7765, 8234, 7851 at 1440; 7765 at 1920; 8234 at 1100; tooltip hover; related-story hover line; a real dive from `/stories` into story 7831 (frames show the dot gliding to the start node, then branches growing left→right). No console errors.
- **Not checked:** English locale (the `/en/...` URL does not exist — find how EN is switched), reduced motion, card highlight lighting branch nodes (no card on the October page currently sets a highlight), leaving the page (names fade by `ringOut`; not looked at).
- Screenshots (machine-local, scratch, may vanish): `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/ecf845a0-38b8-42f4-9847-488ceaa689ca/scratchpad/k1`, `k2`, `k3`, `k4`.

## Not started
1. **#218 Σύννεφα** — layout I in `stance-story/mock3.mjs` (`opt === 'I'`): unit rule (5/10/30/60/180/360 min → ≤ 9 clouds, else day; ≥ 5 dates → day), clouds on one thread, groups side by side inside a cloud, uneven outline, cloud labels under each. Natural fit: a second pure builder next to `plegma-branches.ts` returning the same shape (x, y, edges, bow, names), plugged into the same branch path of `stage-articles.ts`. My reading.
2. **#216 switch** — on the left of the map cell, Κλαδιά (default) then Σύννεφα; no Κύκλος; ring tabs Μέσα/Όμιλοι/Στάση go (October has no stance, so the ring tabs already don't show). Needs a store field (plan KTD8 called it `spread`), reset in `syncRoute`. The switch must be excluded from the filled region (it sits in the cell).
3. **#222 zoom M** — numbers in `docs/prompts/2026-11-26-plegma-zoom/mock/zoom-overlay.js`; the branch layout already scales with `st.cam.z`, but names/ticks are placed once at the framing and would need re-placing per zoom level.
4. #219 / #220 — still to be confirmed with the user's screenshots.

## Open questions for the user
- Card titles "Ιστορίες και θέματα της ημέρας / της περιόδου": drop "και θέματα"? Asked twice, not answered.
- When to push / open the PR (user chose local for now).

## Workflow (memory `feedback-prototype-workflow-no-ce-loop`)
- Small commits; merge only on "lets merge". Commit trailer per session reminder.
- The plan `docs/plans/2026-11-25-1520-feat-story-spread-templates-plan.md`: its top "Changed 2026-11-26" section wins; KTD1 (SVG overlay) is superseded in practice — Κλαδιά is drawn in the stage, per the first handoff.

## Machine-local state
- Dev server on port 3100 (`npx nuxt dev --port 3100` in `web/`), started in the background this session; restart after `npm run sync`. Do not `pkill -f "nuxt dev"` from a compound shell command — it killed the calling shell here.
- Container `apotypos-scratch-pg` (port 54329) still running; not needed for #218/#216.
- Playwright chrome: `~/.cache/ms-playwright/chromium-1237/chrome-linux64/chrome`; `web/.shots-tmp.mjs` (untracked) screenshots routes at 1440: `node .shots-tmp.mjs <outdir> '/story?id=8234'`.
- Finding a story dot on `/stories` for a dive test: dispatch `pointermove` on `.plegma-day-canvas` in-page and look for a `.tooltip` containing «Μέσα» (a pixel scan with `page.mouse` was far too slow; `offsetParent` is null for the fixed tooltip).
- Untracked, not mine to commit: `web/.shots-tmp.mjs`, `docs/redesign/prototypes/scripts/__pycache__/`, the `docs/prompts/*` folders.
