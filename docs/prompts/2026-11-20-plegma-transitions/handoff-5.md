---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-20T19:30:00Z"
title: "Plegma transitions, part 5: the user says the navigation is bad (not specified); story-to-story web kept, related stories now of the same theme"
summary: "Branch claude/plegma-dive-transition has 2 new local commits since handoff-4 (starting web stays on story to story flights; related stories of the same theme); the user then said 'the navigation is bad' and asked for a handoff to fix it next session, without saying which navigation."
keywords: ["plegma", "navigation", "transitions", "story-to-story", "camera", "arc", "related-stories", "nuxt", "handoff"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Fix the navigation the user finds bad. First ask the user (one short question) which navigation: story to story travel, or the page-to-page navigation in general; then look at it on the real page with frames before changing code."
repository: "apotypos-demo-redesign (github vaszafei/apotypos-demo-redesign)"
repo_root_sha: "84524173"
branch: "claude/plegma-dive-transition (checked out)"
head: "a7fcac9"
---

## What the user asked, in order (this session)

Resumed `handoff-4.md` (same folder). The user, in short English messages:
1. Clarified that "with the others in line" in the handoff-4 message meant **the other open work, which comes after** the story → story fix (my first reading, stories along the arc, was wrong).
2. Mid-turn: "you keep removing the starting plegma though" → the web of the story the camera leaves must not vanish.
3. Asked: on a story page, the left card is described as stories of the theme: "do we display the truth?"
4. "lets display the related stories of the same thema".
5. Last: "i can see that the navigation is bad so [handoff] to next session to fix it". **No detail was given about which navigation or what is bad.** My inference (not confirmed): the story → story travel is still not good on their screen, or the page-to-page navigation in general (leave, dive, travel). Ask before acting.

## Work done and committed (local, not pushed, no PR)

- `103f3fb` fix: story → story keeps the starting web. In `web/app/components/plegma/PlegmaStage.vue` `fly(was)`: for every story → story flight (not a running flight, no compare) a picture of the focus canvas is stored as `st.ghost` (`utils/plegma/stage/stage-state.ts`); `stage-draw.ts` `drawGhost` draws it with the camera of the flight (it stays in the world, shrinks and fades between 30% and 75% of the flight); the intro of the next story's web waits until 55% of the flight when a ghost exists (`INTRO_AT_ARC`), 30% otherwise. Arc routes (`arcRoute`, same theme, both on the chain) are as in `a3197c4`.
- `a7fcac9` fix: related stories of a story page are of the same theme. `relatedStories` (`web/app/utils/story-detail.ts` ~line 22-45) takes `only: { issue, words }`; `useStoryView.ts` ~line 139 passes the story's issue and `words: true` for a catch-all theme (days rule off). Info text updated in `docs/redesign/prototypes/assets/messages-spread.js` (`story.related.info`, el and en); `node scripts/build-messages.mjs` in `web/` regenerated the locales (not tracked).
- Earlier commits of the branch (`4d1ce67`, `7d4b519`, `d5d061b`, `1a8f4d8`, `a3197c4`) are described in `handoff-4.md`.

## What I saw and measured

- `npx nuxt typecheck` in `web/`: exit 0 after both commits.
- Headless Chromium 1474×887, story 7931 → 9771 (not on the arc chain, so a straight flight): frames show the starting web staying, shrinking up and to the left while the camera moves, then the new web growing in on arrival, no page errors. Frame timing from screenshots has 150-400 ms latency: do not read speed from it.
- Related stories: story 127 (a coded theme, issue 4) shows "no related stories"; story 7931 (catch-all, issue 12) still lists 6 stories, 2 real (Χαμάς) and 4 noise from a single shared stem (`βασικός`, `υπόσχεται`, `νικήσει`); the real and the noise score 0.21 vs 0.20, no threshold separates them. The matching rule (stem of 6 letters, one shared rare word, df ≤ 12) is the weakness. I asked the user whether to require two or more shared words; **no answer yet**.
- `node --test scripts/*.test.mjs` was not run this session (5 known failures before: tab-slide tests and one article-sector test).

## Not checked

- The arc-route case (both stories on the chain) after `103f3fb`; the user has not seen `103f3fb` on their screen.
- Click during a running flight; compare pair; reverse direction; 60 fps; phone; Firefox/Safari; `check:pointer`, `check:stage`, `npm run generate`.
- The cards swap at once on story → story (new title and lists) while the web travels: not judged by the user.
- The in-between stories on the arc are still dim background dots, not lit webs.
- The story page leave (cards fade, ring empties) is skipped for story → story (`web/app/plugins/plegma-leave.client.ts`).

## Where to look for "navigation"

- Route change and flight: `web/app/components/plegma/PlegmaStage.vue` (`fly`, the focus watcher ~line 150), `web/app/utils/plegma/plegma-camera.ts` (`poseAt`, `poseOnPath`, `flightAlong`, `flightDuration`), `web/app/utils/plegma/plegma-world.ts` (`arcRoute`), `web/app/plugins/plegma-leave.client.ts` (which route changes hold for a leave), `web/app/utils/plegma/plegma-dive.ts` (Home and Ιστορίες dot dive).
- Earlier navigation work and decisions: `handoff.md`, `handoff-2.md`, `handoff-3.md`, `handoff-4.md` in this folder; memory `feedback-plegma-transitions.md` (leave first; the dot is the story, no zoom; staggered reveals; local build, then the user evaluates) and `feedback-prototype-workflow-no-ce-loop.md`.
- Possible meaning of "navigation" outside the stage: the top nav and search (`docs/prompts/2026-11-18-nav-search/`, `2026-11-09-nav-icons/`), which are untracked prompt folders from other work.

## Open from earlier, not done

- Dive from a group to a story/outlet is still a dissolve; theme ring arcs fade in on arrival; some theme stories get no name when there is no room; group page: no phone web, cards clip at 1440, Στάση card cut at the 46% max height; unused model fields in `GroupDetail.vue` / `utils/group-detail.ts` and unused `group2.stories.*` keys.
- Related stories matching rule (above): the user decides.
- Push / merge: the branch is local and stacked on unmerged branches and carries PR #185's group page; PR #185 is open and does not have this branch's conflict fixes. Merge only on the user's word.
- `git stash@{0}: On plegma-transition: wip plegma-transition dots-draw intro (recruit step missing)` is from other work; do not drop or apply it without asking.

## Wrong paths / time costs

- I tested story → story with a pair that is not on the arc chain and believed the arc route was running; it was a straight flight. Pair that works for the chain: pick two coded stories of one theme (`arcsOf` in `plegma-world.ts`); `/story?id=7931` → `9771` is NOT on it (both in catch-all issue 12, `coded: false`).
- Debug hook trick that worked: temporarily `window.__st = st` in `PlegmaStage.vue`, log `st.flight`, `st.ghost`, `st.cam.z` per `requestAnimationFrame` (removed again; verify none left with `grep -n __st`).
- Headless Chromium: `~/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` as `executablePath`, Playwright from `web/node_modules/playwright-core`; dev server was on `localhost:3000`. Scripts from this session are machine-local in `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/50294bb2-e9c2-49ed-9dc3-c772a7fc1f8e/scratchpad/` (`travel.mjs`, `dbg.mjs`, `rel.mjs`), may be gone.
- `scripts/build-messages.mjs` is in `web/scripts/`; do not edit `web/i18n/locales/*.json`.

## Plausible next step (one path)

Ask the user one short question: which navigation is bad (story → story travel, or the page-to-page moves in general, or the top nav), and what they saw. Then reproduce it on the real page with frames and in-page `requestAnimationFrame` timing, change it in a small commit, and let the user judge on their own screen. The push / PR decision and the related-stories rule stay separate questions.
