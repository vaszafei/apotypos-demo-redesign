---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-16T00:00:00Z"
title: "Theme Plegma page: bring over the story-page changes (PR #170)"
summary: "The story page Plegma was reworked and merged in PR #170; the next session decides with the user which of those changes the theme page (/topic?i=) gets, mocks them, and builds them."
keywords: ["plegma", "theme-page", "topic", "PlegmaThemeView", "story-page", "pr-170", "handoff"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Apply the same modifications to the theme Plegma page (/topic?i=, web/app/components/plegma/PlegmaThemeView.vue) that were done on the story page. Ask which ones first and show screenshots."
repository: "apotypos-demo-redesign (github vaszafei/apotypos-demo-redesign)"
repo_root_sha: "84524173"
branch: "claude/story-plegma-polish (merged; local checkout, not main)"
head: "2a78e17 (merged into origin/main as d87ada7)"
---

# Handoff: the theme page gets the story page's Plegma changes

## Objective and user intent

The user (2026-11-16) wants the **same modifications** that were made on the story page's Plegma applied to the **theme** Plegma page (`/topic?i=`, `web/app/components/plegma/PlegmaThemeView.vue`). The user said this in one line and did not list which changes. That is my reading of "same modifications": all of the list below. Treat it as an open question and ask before building.

## State of the repo (verifiable)

- PR #170 is **merged** into `origin/main` as `d87ada7` (the last PR commit is `2a78e17`). The local checkout is still on branch `claude/story-plegma-polish` and the local `main` is behind: `git checkout main && git pull` first, then a new branch `claude/<short-name>` (project CLAUDE.md: one branch, one PR per task).
- `docs/prompts/*` handoffs are untracked in this repo by habit (see `git status`); do not stage them unless asked.
- Tests: `cd web && node --test scripts/*.test.mjs` = 183 pass, 0 fail (run after the last commit).
- The theme page was **not touched** by PR #170 except by the shared `.plegma-card` hover fix (see below).

## What was done on the story page (PR #170), and where

All paths are repo-relative, under `web/app/`.

| Change | Where | Story-only or shared |
|---|---|---|
| Web placed as the biggest circle that touches **no card, tab, title or note** (the user: "the Plegma cannot have a card over it") | `composables/usePlegmaRegion.ts`: `clearEllipse` (line ~16), options `clear`, `lean`, `top`, `bottom`, `names`, `aspect`; called from `components/plegma/PlegmaStoryView.vue` (`STORY_MAP_SIDE = 455`, `STORY_ASPECT = 1`) | Composable is shared; only the story view passes the options. The theme view still calls `usePlegmaRegion(orbit, map)` with the old square, max 380 px (`PlegmaThemeView.vue:68`) |
| Names on the ring arcs, every arc that fits, nudged along the ring with a leader line, never dropped for lack of a free angle | `utils/plegma/stage/stage-articles.ts`: `drawNames` (~149), `ringNames` (~216), `stanceNames` (~232), `NUDGES`, `ALONG` | **Story web only.** The theme web is drawn by `utils/plegma/stage/stage-theme.ts` (`drawTheme`, line ~75), which has its own ring code; none of the names code runs there |
| Room for the names: `plegma.labelRoom` = the free cell + boxes to avoid (tabs, title card, note) | `stores/plegma.ts` (`labelRoom`, `setLabelRoom`), set by `usePlegmaRegion` when `names: true` | Shared store field, story sets it |
| Dots: smaller (`NODE_SCALE = 0.82`), **transparent**, border in the group color; ring 3 px | `stage-articles.ts` (~141 and the node loop) | Story web only |
| Center = the story, a disc in the story's theme color (hover tooltip: its name and article count); first article is not drawn on its own | `stage-articles.ts` (center block), `stage-pointer.ts` (`i === 0` branch) | Story only |
| Ring default tab is **Μέσα** (outlets) on a story; themes and outlets keep Όμιλοι | `stores/plegma.ts` (`ring.value = next?.kind === 'story' ? 'outlets' : 'groups'`) | Story only |
| Ring switch (Μέσα / Όμιλοι / Στάση) **beside the title card**, on its right, bottom edges aligned | `PlegmaStoryView.vue` (SegmentedControl inside `.plegma-title`), `assets/css/plegma.css` (`.plegma-orbit.is-story .plegma-title { display:flex; align-items:flex-end }`) | Story only; the theme page keeps its switch in the map cell (`PlegmaThemeView.vue:126`) |
| Outlets bar card (`.card-strip`) hidden for now | `plegma.css`: `.plegma-orbit.is-story .card-strip { display: none }`; grid areas without `strip` | Story only |
| Wider left column, narrower right columns from 1600 px; story names 12 px without subtitle | `plegma.css` (`@media (min-width: 1600px)` block, story-only) and `components/plegma/PlegmaRelatedCard.vue` | Story only (theme uses `PlegmaStoriesCard`-type cards, check) |
| 1024–1279 px: days and people side by side, right column scrolls | `plegma.css` (`@media (min-width: 1024px) and (max-width: 1279px)`, story-only) | Story only |
| No second edge/glow on card hover (global `.dcard:hover` in `public/assets/app.css` drew one inside the Plegma card) | `plegma.css`: `.plegma-card .plegma-card-body > .dcard...` rule | **Shared**: already applies to the theme and outlet pages |
| «Χωρίς όμιλο» / "No group" → «Ανεξάρτητα» / "Independent" (keys `story.nogroup`, `spread.none`, `home.day.nogroup`, `media2.groups.none.short`) | Source: `docs/redesign/prototypes/assets/messages-{spread,home,v2}.js`, then `cd web && node scripts/build-messages.mjs` (`i18n/locales/*.json` are generated and git-ignored) | Shared, already done everywhere |

## The user's decisions and rejections (they said these; do not re-offer)

- **Web is a circle.** An ellipse (wider than tall) was built and the user said "i dont like the eclipse on the plegma"; `STORY_ASPECT` is 1 and the ellipse code path (`aspect`, `kx`, `articleAspect`) is still in place but unused. The user's earlier word "eclipse" meant the ellipse shape; I misread it once as the center disc.
- **No black**: black-filled dots ("remove the black, lets go with transparent") and a black center were both rejected. Dots are transparent with a group-color border; the center is the story's theme color.
- **No card may cover the web**, at any width.
- **The ring switch must be outside the title card**, beside it, bottom-aligned. I once put it inside the card and the user was angry ("are you kidding? i picked A"). Read their option picks literally.
- The outlets bar card is **hidden for now**, not deleted ("better hide that card for now"). Moving it under the web was tried and made the web too small (about 400 px at 1912, about 190 px at 1440).
- Style cues from earlier sessions still apply: rectangular controls (6 px), compact, show **options with screenshots at 1912×905 before building** a layout change, no unrequested changes, do not commit or push unasked, merge only on an explicit word. See memory notes `feedback-rectangular-controls`, `feedback-prototype-workflow-no-ce-loop`, `feedback-plegma-web-look`, `feedback-plegma-never-in-a-card`.

## What the theme page has now (verify before assuming)

- `PlegmaThemeView.vue`: web of the theme's stories (center = the theme, first circle = stories, then articles by outlets), drawn by `stage-theme.ts`; ring tabs Όμιλοι / Στάση in the map cell (`orbit-ring-tabs`, line ~126); `usePlegmaRegion(orbit, map)` with defaults (square, max 380 px, 44 px top gap).
- It uses the same card layout rules as the story (`.plegma-orbit:is(.is-story, .is-theme, .is-outlet)` in `plegma.css`), so the grid is shared, but all new rules from PR #170 are `.is-story` only.
- Not yet checked: what the theme web's dots, ring thickness and labels look like next to the new story web, and whether the region search (`clear`) works for the theme's different card set (`card-stories`, `card-stance`, etc.).

## Plausible next steps

One path: (1) ask the user which of the story changes they want on the theme page, in one short question with the table above as the menu: bigger web that clears every card; names on the ring arcs; transparent bordered dots; thicker rings; ring switch beside the title card; the Μέσα-style default; hiding a card. (2) Mock the chosen ones on the real page in the scratchpad (not in the repo) and show screenshots at 1912×905 and 1440×810. (3) Build the approved ones on a new branch `claude/<name>`, small commits, check no card covers the web, open a PR, wait for the user's word.

Things the next agent is likely to get wrong: the names code lives in the **story** stage file only, so copying it needs the theme web's ring geometry from `stage-theme.ts`; `plegma.labelRoom` is cleared on unmount only for views that pass `names: true`; `ring.value` resets in `stores/plegma.ts` `syncRoute` when the focus changes, so a default tab must be set there, not in the view's unmount (an earlier attempt in `onBeforeUnmount` was overwritten by the route sync).

## How to run and check

- Dev server: `cd web && npx nuxt dev --port 3100` (about 25 s to start). Generated, git-ignored folders it needs: `web/public/`, `web/app/generated/`, `web/i18n/locales/` (regenerate messages with `node scripts/build-messages.mjs`).
- Screenshots: `playwright-core` is in `web/node_modules`. Its default browser build is not installed; launch with `executablePath` of `~/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` (machine-local). Viewport **1912×905** (the user's screen), wait for `.plegma-orbit.is-in`, then about 3.5 s. Story used for checks: `/story?id=134`; a theme: `/topic?i=19`. The scripts used this session lived in the old session's scratchpad and are gone; recreate them (about 15 lines).
- **Do not run `pkill -f` with a pattern that appears in your own command**: it killed the shell twice. Stop dev servers with `ps -eo pid,args | awk '/[n]uxt.*--port 3100/{print $1}' | xargs -r kill`.
- `gh pr merge` fails here with a "Projects (classic)" GraphQL error and does not merge. Merge with `gh api -X PUT repos/vaszafei/apotypos-demo-redesign/pulls/<n>/merge -f merge_method=merge` (only on the user's explicit word).

## Verification done this session

Playwright screenshots of the story page at 1912×905, 1440×810 and 1100×800, console errors checked (none on the story page; a hydration-mismatch warning at 390 px was seen and looks pre-existing); the theme page was screenshot once after the title-card change and looked unchanged. `node --test scripts/*.test.mjs`: 183 pass. No automated visual test covers the story web; `npm run check:pixel` and `check:stage` were **not** run this session.

## Known open points

- Phones and widths below 1024 px were not touched or re-checked after the story changes.
- Date rings (a time guide inside the web) were mocked and not built.
- Unused message keys `story.related.shared` / `story.related.days` remain in the message files.
- The strip card's hover link to the web (lighting an outlet or group) is gone while the card is hidden.
