# Handoff — 2026-12-14 — full examination of the current state, fill what is missing, optimize Plegma

Next session's focus (user's words): "a full examination for the now situation, remove any issues if we have, and create what is needed — like the pollsters' missing data that will be filled (for a deepseek task), that is only an example. I'm sure we have to optimize Plegma in every approach."

Repo: `apotypos-demo-redesign` (Nuxt app in `web/`, prototypes in `docs/redesign/prototypes/`). Read `CLAUDE.md` first. The user stopped the compound-engineering loop for prototype work (memory: `feedback-prototype-workflow-no-ce-loop`): small commits, their own screenshots, options mocked with screenshots before a visual change, no unrequested changes. Desktop only for now (no 390 px checks).

## State right now (verified 2026-12-14)

- `main` = `origin/main` = **4e31c26d**. Everything below is already on it.
- This session pushed to main (user said "merge and push to main", no PR):
  - `f7efbcc1` Home: sign-up banner (`web/app/components/home/HomeGate.vue`, black `--ink`, hidden when signed in via `ssr.css`), lanes data loads after the hero entrance (`HomeToday.vue`, `HomeHero.vue` sets `home-hero-done`), day change = lanes draw back then grow (`stage-lanes.ts` `dayOut`), title cut by halving, layout key in whole pixels, lanes warmed while the hero is in view (`stage-draw.ts`), `athensOffset` cached per UTC hour (`plegma-branches.ts`), «Φόρτωση…» line in the map.
  - `cc22f497` + `6be2b51b` merged all elections branches (polls, scandals.json, Κοινοβούλιο tab `/elections-parliament`, Jan–Jun 2023 polls). Conflict was only the generated `docs/redesign/prototypes/data/electionsWorld.js`, rebuilt with `node web/scripts/elections/build-fixture.mjs` (332 polls, 11 pollsters).
  - `4e31c26d` masthead capitals without tonos (part of old `claude/mast-no-tonos`).
- Cleanup done: 5 merged worktrees removed, 8 local merged branches deleted, 144 merged remote branches deleted (restorable by SHA). Kept `origin/claude/our-nav-icons` (merged, but authored by another person, `iniozas`).
- Worktrees left: main checkout `/home/zafnitlab/Documents/apotypos-demo-redesign` on `claude/elections-polls-2019-2023`, `clownfish` (this one, branch `vaszafei/claude-home-hygiene-banner` = main), `pilotfish` (`vaszafei/claude-deltypo-recall-mayors`, untracked `docs/prompts/2026-12-14-spitakia-parapolitika/`).
- **Main checkout is dirty and belongs to someone else's work: do not touch.** Uncommitted `web/scripts/elections/polls/marc.json` + `marc.notes.md`, untracked `web/scripts/elections/scandals.json` (now tracked in main: its next merge will stop on it), untracked prompts `docs/prompts/2026-12-09-elections-polls-gpo/`, `…/2026-12-11-elections-polls-2019-2023/prompt-deepseek.md` etc.
- Untracked in clownfish: `docs/prompts/2026-12-08-elections-plegma/handoff-polls.md` (rescued copy from the deleted elections worktree; user decides: commit or delete).
- Not merged, left on purpose (open PRs): #241 `octnov-data` (637 files, active), #224 `media-soon-tabs`, #181 `sankey-tooltip`, #107 `fortress-look` (**must stay unmerged**), #105 `media-groups-sankey`, #93, #86, #1. Also unmerged, no PR: `mast-no-tonos` (rest obsolete), `dreamy-ramanujan`, `press-theme`, `wide-layout-nav-icons`, `wizardly-pasteur`; local `home-explorer`, `dots-draw-intro-wip`; stash `plegma-transition`. Do not merge these without asking; #224/#181/#105 conflict with main and may be obsolete (`/media/topics` was revived since).

## Task 1 — full examination (suggested order)

1. `git fetch`, `git status`, `gh pr list`; confirm the list above still holds.
2. Build and check: `cd web`, then `rm -rf node_modules/.cache/nuxt/.nuxt/dist .nuxt .output && npx nuxt generate` (see gotchas), `npx nuxt prepare && npx vue-tsc --noEmit -p .`, `npm test` (230 pass last time), `npm run check:load -- /` (CLS 0.000 on Home last time), `node scripts/stage-check.mjs`, `scripts/pointer-check.mjs`. Smoke every route for console errors/4xx (a Playwright loop over the prerendered routes; this session's `smoke.mjs` did 6 routes, all clean).
3. Look at each page in a real browser, signed out and signed in (`localStorage['proto-user']='lolovios'`, password `typosapo`): Home, Μέσα pages, story/topic/outlet/group, Αναλύσεις (ΟΗΕ, Εκλογές ×3 tabs incl. the freshly merged Κοινοβούλιο and scandals timeline — **the merged elections UI was only smoke-tested for console errors, never looked at**).
4. Known open items from memory (`project-open-threads`, `project-elections-plegma`, `project-un-israel-tab-mocks`): GPO/MRB/Marc leads in polls; UN attacks 178 vs 377; note under Ιστορίες lanes still says one dot = one article; double-click on a lane opens the story.
5. Report findings as a list with severity; fix what is a clear defect; ask before anything visual or removal.

## Task 2 — create what is missing (example: pollsters' data)

- Poll gaps: `docs/prompts/2026-12-09-elections-polls-gaps/report.md` (merged, lists remaining gaps), `docs/prompts/2026-12-08-elections-plegma/handoff-polls.md`, `web/scripts/elections/polls/*.json` + `*.notes.md` + `coverage.json`/`leads.json`, `docs/prompts/2026-12-11-elections-polls-2019-2023/` (`prompt.md` merged; `prompt-deepseek.md` exists only untracked in the main checkout).
- The user will run a **DeepSeek** task to fill the missing poll data. Your job: from the gaps report + `coverage.json`, write a self-contained prompt/brief for it (what to fetch, record format = the existing `polls/<pollster>.json` schema, sources, how to mark estimated/intention/group, what NOT to guess), save it under `docs/prompts/<date>-<name>/prompt-deepseek.md`, and a checker (run `build-fixture.mjs`, `npm test`) to validate what comes back. Do not invent poll numbers.
- The user said this is "only an example": during the examination also list other missing data/pages/tests and propose them; don't build them unasked.

## Task 3 — optimize Plegma "in every approach"

Measured this session (headless Chrome, `scripts/load-check.mjs`-style probes; CPU ×1 unless noted):
- Home idle after load: `drawHero` ≈ 330 ms per 8 s of profile; ~4.3 s of "(program)" native time in 8 s (raster/compositing of the canvas?) — unexplained, worth a trace (`Tracing`/`Profiler`) with a real GPU if possible.
- ~150 small requests (`story-times|copies|related/<0..49>.json`) + `storyDetail.json` 341 KB + `stories.json` 594 KB for «Η επικαιρότητα»; `useThemeTimes` fetches all 50 shards × 3 files even though Home shows one day. Ideas: merge shards at build (`make-article-times.py`), per-day index, or only the stories of the picked day.
- Lane layout still measures all 2,453 titles once (~0.45 s long task, now moved to idle while the hero shows); could be computed at build time or only for stories inside the window.
- On 4G + CPU ×4 the hero is blank ~4 s (the deliberate logo entrance waits for a quiet main thread, `HomeHero.vue`); not changed, ask before touching.
- Each theme/outlet/story page has its own draw path in `web/app/utils/plegma/stage/*` (stage-lanes 900+ lines, stage-articles, stage-theme, stage-draw). The user's rule: "optimize = match the story page" (parity, one go, compared side by side) and "never drop a working interaction (zoom)". Headless frame time was ~85 ms (software rendering), not measured on a real GPU.
- Approach: profile per page (Home hero, Home lanes, theme lanes, story branches, outlet/group web, UN map, elections), rank by cost, fix the top item, re-measure, repeat. Report measured vs. seen honestly. Show options with screenshots before any visual change.

## Gotchas (cost time this session)

- `web/node_modules`, `web/public`, `web/app/generated` and `web/i18n/locales` are **symlinks into the main checkout** (`/home/zafnitlab/Documents/apotypos-demo-redesign/web/...`), so builds write into its `node_modules/.cache` and generated files. Skip `npm run sync`; use `npx nuxt generate` / `npx nuxt dev`.
- `nuxt generate` fails the second time with `#internal/nuxt/paths is not defined` (stale cache). Always `rm -rf node_modules/.cache/nuxt/.nuxt/dist .nuxt .output` first. After a merge that adds auto-imported types, run `npx nuxt prepare` before `vue-tsc` or you get phantom "Cannot find name" errors.
- New messages: add to `docs/redesign/prototypes/assets/messages-*.js`, then regenerate `web/i18n/locales/{el,en}.json` with `node web/scripts/build-messages.mjs <prototypes dir>/ <out dir>/`. Diff the key sets first (writes through the symlink to the main checkout's generated files).
- Generated fixtures are committed (`docs/redesign/prototypes/data/*.js`): on merge conflicts regenerate, don't hand-merge.
- A `.dash .button { border-radius: var(--pill) }` rule overrides plain button classes; scope new controls (`.home-gate .home-gate-register`). Rectangular 6 px controls are the user's rule.
- The user's CLAUDE.md says commit/push only when asked. This session the user explicitly asked for merge + push to main, branch/worktree/remote deletion.
- Probe scripts from this session (scratchpad, may be gone): `/tmp/claude-1000/-home-zafnitlab-orca-workspaces-apotypos-demo-redesign-clownfish/a20d7b91-e5e6-4f95-bcf8-6d2e8f170c5a/scratchpad/{probe3,prof,shots,smoke}.mjs` (throttled load probe, CDP CPU profile of load and scroll, screenshots + day-change frames, route smoke test). Rewrite if missing.

## Suggested skills for the next agent

- `mattpocock-skills:diagnosing-bugs` (or `compound-engineering:ce-debug`) for each issue found in the examination.
- `compound-engineering:ce-optimize` for the Plegma measured loop (attribute cost, change one thing, re-measure). Keep the user's no-CE-loop workflow for everything else.
- `compound-engineering:ce-test-browser` / `run` to drive the app and look at pages.
- `mattpocock-skills:research` or `compound-engineering:ce-plan` only if the DeepSeek brief needs source research; the plan must be shown and approved before work.
- `compound-engineering:ce-code-review` on the merged elections code (23 commits nobody has reviewed in this session).
- `compound-engineering:ce-compound` to record lessons in `docs/solutions/` after fixes.
