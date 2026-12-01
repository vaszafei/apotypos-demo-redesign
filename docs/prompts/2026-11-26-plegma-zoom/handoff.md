---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-26T16:00:00Z"
title: "Plegma zoom (#222), after the 26 Nov story-page layout and tab mocks"
summary: "Next session starts #222 (a real zoom in and out on the Plegma); the story page has an unpushed layout branch, and the tab decisions of 26 Nov contradict #216 and the spread plan."
keywords: ["plegma", "zoom", "222", "story-page", "stance-card", "tabs", "branches", "clouds", "narratives-db"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Issue #222: a real, professional zoom in and out on the Plegma. Ask the owner the four questions of the issue, research, then mock the feel on the real page; no repo code before a pick"
repository: "vaszafei/apotypos-demo-redesign"
repo_root_sha: "845241736ed44ba5d26a3871a5922fb530f2fd52"
branch: "claude/story-plegma-room"
head: "8f4f1c9a355e0a8b6b91d8fe5e0cca7563de620f"
---

# Handoff: Plegma zoom (#222)

"User" marks the user's own words or choices. Everything else is my reading or my own call.

## What the user wants next
- User: "so we have to work with 222". The issue is the brief: `gh issue view 222`. It quotes the user (2026-11-25): "the real wow effect would be to have proper and profational zoom and zoom out on the plegma". Everything under "Proposal" in the issue is the issue author's, not the user's.
- The issue lists **four questions for the owner** (pages; does zooming out of a story leave the page; wheel straight away or Ctrl/pinch; what the cards do while zoomed). None is answered. Its steps: research map tools, mock **the feel** on the real story page as 2-3 options (a recording), user picks, then build.
- Recorded decisions it touches, do not override silently: 2026-11-06 click-to-zoom was removed ("bare zoom with no cards and nothing to do there", `docs/prompts/2026-11-06-hero-field/report.md`); 2026-11-20 transitions (memory `feedback-plegma-transitions`: leave first, the dot is the story, story to story follows the line, "zoom out then a line from the center is not professional"); charts never zoom (memory `feedback-charts-and-controls`).
- The issue says it is best after #217/#218 (templates) and decided together with #194 (moving between pages). The templates are not built yet; the user chose to start #222 anyway (my reading of "we have to work with 222"; confirm the order with them).

## Done this session (26 Nov)
1. **Branch `claude/story-plegma-room`, 2 commits, not pushed, no PR** (user approved the result: "perfect"):
   - `ee368fb` story with a profile (Aug–Sep, `labelled`): «Πώς γράφτηκε» no longer shown (component kept, out of `plegmaStoryColumns`), «Σχετικές ιστορίες» moved to its place on the right, the map cell takes the left column (`no-left` class). October stories unchanged. Files: `web/app/utils/plegma/plegma-story.ts`, `web/app/components/plegma/PlegmaStoryView.vue`, `web/app/assets/css/plegma.css` (the `no-left` block), `web/scripts/plegma-story.test.mjs` (passes).
   - `8f4f1c9` stance card 40% narrower at ≥1280 px (columns `2fr 5.2fr 1.8fr 3fr`) with its legend at the bottom via a new `legend="bottom"` prop on `web/app/components/stance/StanceCard.vue` (outlet, group, theme pages keep the legend on top). Known: at 200 px the card title and row labels wrap to two lines.
   - Seen in screenshots at 1440, 1920 (and 1100 before the second commit) on story 529. `npm test` as a whole and the visual check were **not** run.
2. **Tab decisions, mocked only (not in code):** user chose the spread switch **on the left of the map cell**, order **Κλαδιά (default), Σύννεφα, Κύκλος**; the ring tabs Μέσα/Όμιλοι/Στάση sit **under** the switch and show **only on Κύκλος**. This contradicts issue #216 ("top right, the circle is the default") and `docs/plans/2026-11-25-1520-feat-story-spread-templates-plan.md` (R5, R7, the "circle stays the default" decision, A3). I told the user and offered to update both; **not updated yet**.
3. Mocks: `docs/prompts/2026-11-25-story-analytics-plegma/stance-story/` (untracked): `*-left-tabs.png` are the latest (H = Κλαδιά, I = Σύννεφα, C = Κύκλος); `mock3.mjs` draws them over the real page (`node mock3.mjs <id> <H|I|C> <width>`, run from a folder with write access; needs the dev server on 3100). Aug–Sep stories have counts per outlet per day only, so in these mocks **the days are real and the order inside a day is invented**; the user knows.
4. **Live database (colleague's VM):** see memory `reference-narratives-db-vm`. Read-only, 3 tables only (`articles` 299k with times/body, `sources` 71, `copy_runs`), days 14 Oct–24 Nov. No events, daily stories, story links or embeddings, so stories cannot be rebuilt from it yet; the user expects the colleague to add them ("he would add them in time"). The tunnel is closed. The October dump and container `apotypos-scratch-pg` stay the source for story data (#215).

## Open for the story page (not started)
- #219 click a day in «Ιστορία στον χρόνο» lights its dots; chart fitted to the story ("optimize" is the issue author's reading). #220 bars by group/outlet in the same card (reading, confirm with screenshots). I offered to mock both on story 529; the user picked #222 instead.
- Thin blue lines run from the story web across the right cards to the screen edge (visible in `today-529-1440.png` and later shots). Present before this session's change; not investigated, no issue. Possibly the related-story spokes of `project-plegma-pointer-audit` (my guess).
- Stale open PRs (#181, #105, #93, #86, #1) and 111 untracked docs files are covered by #208/#209.

## Read before deciding
- `gh issue view 222` (what exists in the camera: `plegma-camera.ts`, `plegma-world.ts` levels, the separate far zoom of the background in `stage-draw.ts`, `articleWorldRadius`).
- Memory: `feedback-plegma-transitions`, `feedback-plegma-web-look`, `feedback-prototype-workflow-no-ce-loop` (branch, small commits, early PR, options mocked on the real page first, user's own screenshots), `user-working-style`.
- `docs/plans/2026-11-10-1628-feat-plegma-world-map-plan.md` KTD7 (the flight is zoom-out-then-in) and its tests list (line 259).

## Machine-local state
- Nuxt dev server on port 3100 started this session from `web/` (`npx nuxt dev --port 3100`); stop it if it is still up.
- Session scratchpad (may be cleared): `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/079b85fc-4418-40f5-aadd-c3fd3258f865/scratchpad/` (`shot.mjs` takes a plain screenshot and prints card rects).
- DB password is in `~/.pgpass` (user's file); never paste it.

## Plausible next steps
One path: ask the user the four questions of #222 (and whether #216/the plan should be updated now and the branch pushed), then research map-tool zoom, then mock 2-3 feels on the real story page as recordings, user picks, then build on a new branch from `main` (or on top of `claude/story-plegma-room` once it is merged).
