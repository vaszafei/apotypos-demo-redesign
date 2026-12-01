---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-14T20:30:00Z"
title: "Home first load: payload fix in PR #165, user check pending"
summary: "PRs #163 and #164 merged; PR #165 (Home payload 1.7 MB to 34 KB) is open and unconfirmed by the user; the stuck feeling at first open may not be gone."
keywords: ["home", "first-load", "payload", "hydration", "pr-165", "plegma-stage"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Find out from the user whether Home still feels stuck at the first open after PR #165; merge it if it is fine"
repository: "apotypos-demo-redesign"
repo_root_sha: "845241736ed44ba5d26a3871a5922fb530f2fd52"
branch: "claude/home-payload"
head: "a2ab2bf"
---

# Handoff: Home first load, after PR #165

## What the user wants
Home should not feel stuck when it is opened for the first time. User's words this session: "i think the situation improved, but its still a little stuck when we open first time". No screenshot, no description of when. "First time" read as a cold load (nothing cached): that is my reading, not confirmed. The user has no GPU on this machine, so do not plan GPU tests; headless Chrome (software) is what exists.

## State
- Done and merged this session (user said "may we have to merge and continue fixing", then "why not all?"): PR #164 (Home hero no longer vanishes and fades back in; `web/app/plugins/motion.client.ts`) and PR #163 (PlegmaStage split, two stage bugs). Main was at 8c47e3a after both. On that main: `npm test` 174 pass, `npm run typecheck` exit 0. `check:stage` was not rerun after merging.
- In progress: PR #165, branch `claude/home-payload`, HEAD `a2ab2bf`, pushed, open, Netlify checks green. Not merged. The user has not looked at the preview.
- Not started: the same payload problem on other pages; any user-visible check of the result.

## What PR #165 changes (my own work, not reviewed by anyone else)
- `web/app/components/home/HomeHero.vue`: the story count comes from `useAsyncData('fixture:stories-count', …, { transform })`, so the prerendered payload holds a number, not the 1.4 MB `stories.json`. `web/.output/public/_payload.json` went 1.7 MB to 34 KB. The prerendered HTML still shows 7.491.
- `web/app/pages/index.vue`: `<link rel="preload" as="fetch">` for `stories`, `plegma`, `home` (the stage reads them).
- `web/app/components/home/HomeToday.vue` + `web/app/composables/useFixture.ts`: `useFixtureLazy` got an `immediate` option; `storyDetail.json` (1.4 MB) is refreshed only after the stories list is in.
- Evidence and the table: `docs/prompts/2026-11-14-home-payload/report.md`.

## Measured (headless Chrome, 5 cold runs, median, gzip server; main to branch)
- Web first drawn: 1335 to 1250 ms (fast, CPU x2); 2001 to 2085 ms (10 Mbps, x2); 4571 to 4381 ms (4 Mbps, x4). So about equal, not faster.
- Longest main-thread task: 297 to 186 ms; 302 to 250 ms; 768 to 387 ms. The hydration freeze is shorter.
- `check:load` `/` `/media` `/stories` at x4: 0.000 / 0.010 / 0.000. No console warnings on `/`.

## Findings worth knowing
- Nuxt waits for `_payload.json` before it hydrates. Payloads still large on `/media`, `/media/writing` (2.1 MB), `/similarity` (2.1 MB), `/stories` (1.7 MB), `/groups` (0.4 MB). Same kind of cause is likely (a lazy fetch in a server-rendered component), not verified per page. `HomeToday.vue:16` already says the stories data should not be carried by the prerendered page.
- The headless frame rate is about 15 fps on every page, also `/media` and `/stories`. Not a Home signal; do not chase it.
- Remaining Home cost at first open: one hydration task (about 190 ms at x2, 390 ms at x4) in `__asyncHydrate`, then client-only mounts (`HomeToday`, `PlegmaStage`) and the stage's first draws. Not profiled further.
- Wrong paths: the static server in `web/scripts/lib/static-server.mjs` does not gzip, so network throttling with it overstates bytes about 4 times (Netlify gzips). Compare with a gzip server. Preload plus payload removal alone, without the fetch ordering, made the web appear later at 10 Mbps (6.0 s vs 3.7 s uncompressed).
- In-app page moves play no entrance because the view transition slides the page instead (`motion.client.ts:92`, `view-transition.client.ts`). This looks intentional; I did not run it in a browser.

## Not checked
The user's own browser, Netlify preview, Safari, Firefox. Whether PR #165 removes the stuck feeling the user means.

## Plausible next steps
One path: ask what the user sees on the preview (hard refresh, cold cache); if fine, merge #165, then apply the same payload fix to the other pages with 1.7 to 2.1 MB payloads, one PR. If still stuck, ask when (before the name, before the web, on click), then profile that moment, starting from `web/app/utils/plegma/stage/stage-hero.ts` and `PlegmaStage.vue` first draws.

## Machine-local
Scratch scripts (jank, prof, trace, phases, cmp, cold) are in `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/7a954fc3-5285-493f-bfe4-30a4741d0534/scratchpad/` and may be cleared. Many untracked `docs/prompts/*` folders from earlier sessions are not part of any PR.

## Skills that may help
`mattpocock-skills:diagnosing-bugs`, `compound-engineering:ce-debug`, `run`.
