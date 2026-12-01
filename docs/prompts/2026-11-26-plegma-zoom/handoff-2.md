---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-26T18:30:00Z"
title: "Story spread epic #221: the remaining issues after the 26 Nov decisions (circle only without times, zoom M)"
summary: "Zoom #222 was picked (option M) and the story-page layout merged; next session continues the epic's open issues, starting with #215 (October article times), then #217 Κλαδιά, #218 Σύννεφα, #219/#220, then the zoom."
keywords: ["epic-221", "215", "217", "218", "219", "220", "222", "story-spread", "branches", "clouds", "zoom", "circle", "article-times"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Continue with the other issues of epic #221 (#215, #217, #218, #219, #220), then build the zoom #222 (option M) on Κλαδιά"
repository: "vaszafei/apotypos-demo-redesign"
repo_root_sha: "845241736ed44ba5d26a3871a5922fb530f2fd52"
branch: "claude/story-branches"
head: "ce483b3c653c2a257bee699de59e6f93e3fad138"
---

# Handoff 2: the rest of epic #221, after the 26 Nov decisions

"User" marks the user's own words or choices. Everything else is my reading or my own call.

## What the user wants next
- User (invoking this handoff): "to continue with the others issues", meaning the open issues of epic #221: #215, #217, #218, #219, #220, then #222. All are open (checked).
- The order is my reading. Κλαδιά (#217) and Σύννεφα (#218) need per-article times, which only #215 brings into the app. The zoom M is built on Κλαδιά, so it comes after #217.
- User's workflow (memory `feedback-prototype-workflow-no-ce-loop`): branch, small commits, options mocked on the real page before code, the user's own screenshots. New this session, user: "merge with once dont open preview". Read narrowly, this applied to merging `claude/story-plegma-room` straight into main with no PR or preview. Ask before assuming it holds for every branch.

## Decisions made on 26 Nov (all the user's, quoted)
1. **Zoom #222, story page only for now** (user: "story page only for now"). The user agreed to my proposed answers for the issue's other three questions ("yes lets go and see that"):
   - the zoom never goes farther out than the whole web;
   - the wheel or a pinch zooms straight away over the map at 1280 px and wider;
   - the cards stay;
   - zooming in shows more (names, then each article).
2. **Zoom feel: option M** (user picked B first, then "or actually the mixed is better"):
   - a mouse notch glides one level (1, 2.4, 5), and notches during a glide add up;
   - a trackpad or a pinch is smooth, then settles on the next level in the direction it went;
   - the point under the pointer stays where it is; drag pans; double-click goes back to the whole web.
3. **Labels** (user: "make it outlet date and plus days"): one label per article. The first article of a group reads "Outlet · date · +N μ.", the others "Outlet · date".
4. **The circle** (user: "drop the circle entirely from this page", then "lets just keep the circle for the non article dates"):
   - a story **with** article times (October) gets Κλαδιά (default) and Σύννεφα, with the switch on the left of the map cell, and no circle or ring tabs;
   - a story **without** times (August, September) keeps the circle as today, with its ring tabs Μέσα / Όμιλοι / Στάση and no switch.
5. **August and September are not dropped.** The user asked to drop them, then chose decision 4 instead.

## Done this session
- **Merged:** `claude/story-plegma-room` into main as `9dbd13a`, pushed (user approved). It contains the story-page layout: the web takes the left column, and the stance card is 40% narrower with its legend at the bottom.
- **Branch `claude/story-branches`** from main: 2 commits, local, not pushed.
  - Both commits change only the plan, `docs/plans/2026-11-25-1520-feat-story-spread-templates-plan.md`.
  - Its section **"Changed 2026-11-26"** at the top wins over the rest. **The plan below that section is NOT rewritten**: it still says "circle default", "templates temporary", "switch top right". Read the change section first.
  - My readings recorded there: the templates are no longer temporary; the dot that arrives from a theme becomes Κλαδιά's start node.
- **Issues:**
  - #216: retitled, with 2 comments (the switch, and the circle only without times).
  - #222: commented with the answers and the pick of M.
- **Zoom mocks**, untracked, in `docs/prompts/2026-11-26-plegma-zoom/mock/`:
  - `zoom-overlay.js` holds A, B and M as a console overlay (`__zoomMock('M')` on `/story?id=529`) and is the reference for the zoom's numbers: levels, label bands at 1.6–1.9 and 3.1–3.4, the settle wait of 240 ms, the clamp.
  - `zoom.mjs` records the videos; `A/B/M-529.webm` plus stills.
  - It draws Κλαδιά in SVG over the page. The real build must use the stage camera (`web/app/utils/plegma/plegma-camera.ts`). The web's radius already scales with `st.cam.z` (`stage-articles.ts` `articleWorldRadius`).

## Data facts found this session (verified)
- **No story data for 1–13 Oct.** Articles per day stop on 30 Sep and resume on 14 Oct; October in the app means 14–27 Oct (2,453 stories).
- **The app has no article times yet, even for October.** `storyDetail.json` has counts per outlet per day only. October times are in the October dump (container `apotypos-scratch-pg`, currently Exited; #210, #215).
- **October stories have no stance, frames, clickbait, sections or people.**
  - In `storyDetail.json`, fields `s`, `f`, `c` and `k` are null for all 2,453 October stories, and `p` is empty. August–September has them.
  - So on an October story the stance and people cards have nothing.
- **August–September times cannot be recovered here.**
  - The crawl ran on someone else's Mac, M1 with Docker Desktop (user: "no its not me"). Stack `apotypos-topics`, Postgres on port 5435. See `apotypos/research` → `crawl-validation/`.
  - `media_lens.py` (deltypo) kept only the day: `published_at::date`.
  - Not on the AWS box (its database has June–July 2026 only), the colleague's VM (only 36 Aug and 130 Sep stray rows), `old_corpus.tar` (ends 9 Jul) or this machine.
  - Memory: `reference-aws-box-aug-sep`.
- **Colleague's VM** (memory `reference-narratives-db-vm`): articles with times and body for 14 Oct – 24 Nov, 71 outlets, no stories or stance. Useful later for November and article-level views. Not needed for #215, because the dump has the October times.
- **Re-tagging October** (stance, people) would mean adapting `~/Desktop/Projects/deltypo/services/interview/media_lens.py` (it reads the deltypo layout).
  - My estimate: about $2–3 for October, a few hours to run, about half a day to adapt.
  - Blocked: no OpenRouter key with credit on this machine. Not asked for; the user chose decision 4.

## Verification and known failures
- `npm test` in `web/`: 185/190 pass. The 5 failures also fail on main: `move.test.mjs` (tab moves), `plegma-articles.test.mjs` (sector check), and 3 in `visitor-script.test.mjs`. They are not from this session. No issue was filed.
- The zoom mock was checked in screenshots and videos only (Playwright, chromium-1237).

## Machine-local state (warnings)
- **Dev server** on port 3100 (started this session with `npx nuxt dev --port 3100` in `web/`) has stopped (exit 144). Start it again for mocks or screenshots.
- **Playwright browsers:** `npx playwright-core install ffmpeg` ran a cleanup that deleted `chromium-1243` and `chromium_headless_shell-1243` from `~/.cache/ms-playwright`.
  - Use `~/.cache/ms-playwright/chromium-1237/chrome-linux64/chrome`.
  - `docs/prompts/2026-11-25-story-analytics-plegma/stance-story/mock3.mjs` still points at 1243 and fails until edited.
  - The web's own playwright-core 1.65 wants 1254, which is not installed.
- **Untracked files:** the mock folder, and many older prompt folders (#208/#209 cover the cleanup).

## Read before deciding
- The plan's "Changed 2026-11-26" section (top of the file), then its units for #215–#220. Its other parts are stale where they mention the circle default or temporary templates.
- `gh issue view 215`, `217`, `218`, and the comments on #216 and #222.
- Memory: `project-story-analytics-plegma` (the full trail of 25–26 Nov), `feedback-plegma-transitions`, `feedback-plegma-web-look`, `feedback-charts-and-controls`, `feedback-prototype-workflow-no-ce-loop`.
- `docs/solutions/` before planning (project rule).

## Plausible next steps (one path)
1. #215: a small lazy fixture of October article times from the dump (start `apotypos-scratch-pg`).
2. #217 Κλαδιά from real times, with the switch on the left for stories with times. Stories without times keep the circle unchanged.
3. #218 Σύννεφα.
4. #219 and #220 (both still to be confirmed with the user's screenshots).
5. The zoom M on Κλαδιά (#222).

Ask the user whether `claude/story-branches` should be pushed, and whether the plan body should be rewritten to match the change section before the build starts.
