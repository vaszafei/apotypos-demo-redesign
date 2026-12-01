---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-26T22:00:00Z"
title: "New story web: #215 done; next #217 Κλαδιά on the stage, then #218, #216, #222"
summary: "The app shows only 14–27 Oct (PR #223 merged). Article times of every October story exist and reach the story page (#215, commit 31ff372 on claude/story-branches, local). Next: build Κλαδιά (#217) in the real stage, no circle on any story page."
keywords: ["epic-221", "217", "218", "216", "222", "215", "branches", "kladia", "story-times", "october-only"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Build #217 Κλαδιά (the web uncurled by date) in the stage, from the article times, as the story page's default web"
repository: "vaszafei/apotypos-demo-redesign"
branch: "claude/story-branches"
head: "31ff372"
---

# Handoff: the new story web, after #215

"User" marks the user's own words. The rest is my reading.

## Where things stand (verified 26 Nov, late)
- **PR #223 merged** (`7eb5fa4`): the app shows only 14–27 Oct. User: "we drop august ... we keep only the data were we can have the new design ... from everywhere"; "dont consider that we loose stance for now".
  - The sync step cuts the daily fixtures (`web/scripts/trim-window.mjs`, start = `stories.dbCovered[0]`). The data in `docs/redesign/prototypes/data/` keeps Aug–Sep, so `make-db-fixtures.py` keeps its base. Tests read the full data through `web/scripts/lib/full-data.mjs`.
  - Hidden pages and the switches `analysedShown` and `topicsShown` are in `web/app/utils/window-pages.ts`. Πρόσωπα is removed.
  - The story webs show the stories alone (`:grouped="topicsShown"`). User: "lets just display the stories no topics".
- **PR #224 open, not merged** (user: "not merge"): Θέματα and Στάση back in the Μέσα menu as «Σύντομα» (`NavSection.menu` in `useNav.ts`). Branch `claude/media-soon-tabs`.
- **Branch `claude/story-branches`**, local and not pushed, rebased on `main`:
  - the plan `docs/plans/2026-11-25-1520-feat-story-spread-templates-plan.md`, with its "Changed 2026-11-26" section and the evening note. That note says **no story page has the circle**, and it wins over the rest of the plan.
  - **#215 done** (`31ff372`):
    - `docs/redesign/prototypes/scripts/make-article-times.py` writes `data/story-times/<id % 50>.json`. Each story row is `[t0, outlet, minutes, ...]`: t0 in minutes since 1970 UTC, outlet as an index into `storyDetail.outlets`, rows in time order.
    - Totals: 2,453 stories, 38,328 articles, 299 KB.
    - `web/scripts/story-times.test.mjs`: the counts by outlet and Athens day equal `storyDetail` for every story.
    - `web/app/composables/useStoryTimes.ts`: browser only, one file per story page.
    - `useStoryView` builds `articles` from the times when they exist: one per article, in time order, each with `time` (`PlegmaArticle.time`).
    - Checked on `/story?id=8234`: it fetched `story-times/34.json`, and the stage store has 157 articles, all with `time`.
  - To regenerate the times: `docker start apotypos-scratch-pg`, then `PGPASSWORD=<the container's POSTGRES_PASSWORD> python3 -I docs/redesign/prototypes/scripts/make-article-times.py docs/redesign/prototypes`.

## Next (user: "continue with next plegma")
1. **#217 Κλαδιά**: the story's web uncurled by date. It starts at the first article by publish time, with one loose branch per group and the group names and shares at the branch ends.
   - It is the default web, and no story page has the circle.
   - Look: `docs/prompts/2026-11-25-story-analytics-plegma/stance-story/H-529-1440-left-tabs.png` (a **mock**: `mock3.mjs` drew SVG over the page, and there is no Κλαδιά code in the app). Σύννεφα: `I-529-1440-left-tabs.png`.
   - Build it in the stage, not as an overlay: `web/app/utils/plegma/stage/`, `stage-articles.ts` (`articleWorldRadius` scales with `st.cam.z`), and the camera in `web/app/utils/plegma/plegma-camera.ts`.
   - The dot that arrives from a theme becomes Κλαδιά's start node. That is my reading, from the 20 Nov transitions ("the dot is the story").
2. **#218 Σύννεφα**: loose clouds by date.
3. **#216**: the switch on the left of the map cell, Κλαδιά (default) then Σύννεφα. The ring tabs Μέσα, Όμιλοι and Στάση go.
4. **#222 zoom, option M**: the numbers are in `docs/prompts/2026-11-26-plegma-zoom/mock/zoom-overlay.js`. One label per article; the first of a group reads "Outlet · date · +N μ.".
5. **#219 and #220**: still to be confirmed with the user's screenshots.

## Workflow (memory `feedback-prototype-workflow-no-ce-loop`)
- Branch, small commits, an early PR with a Netlify preview, the user's own screenshots.
- Options mocked on the real page before code.
- Merge only after the user writes "lets merge"; `gh pr merge <n> --merge`.

## Open questions for the user
- Push `claude/story-branches` and open its PR now (the plan and #215), or after Κλαδιά?
- The list cards are still titled "Ιστορίες και θέματα της ημέρας / της περιόδου". Should they drop "και θέματα"? Asked, not answered.

## Machine-local state
- The dev server runs on port 3100 (`npx nuxt dev --port 3100` in `web/`). Restart it after `npm run sync`, because it keeps the old fixtures in memory.
- Playwright: use `~/.cache/ms-playwright/chromium-1237/chrome-linux64/chrome`.
- The container `apotypos-scratch-pg` was started this session (port 54329). Stop it when not needed.
- Known test failures, also on `main`: 5 (move tabs, plegma-articles sector, 3 in visitor-script).
