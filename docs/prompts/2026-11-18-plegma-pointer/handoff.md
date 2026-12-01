---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-18T13:30:00Z"
title: "Plegma pointer: phantom hover and stuck tooltips fixed locally, check script and lines still open"
summary: "Issues #187-#190 are filed; the fixes for #187 and #188 are committed on claude/plegma-pointer (not pushed); a Playwright pointer check is written but never run; the lines (#189) need the user's choice of look."
keywords: ["plegma", "pointer", "tooltip", "playwright", "stage-pointer", "issue-187", "issue-188", "issue-189", "issue-190", "handoff"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Continue here, locally (the user said: do not push now). Run and finish the Playwright pointer check (#190), validate the stage with Playwright, then #189 once the user has chosen how the lines should look."
repository: "apotypos-demo-redesign (github vaszafei/apotypos-demo-redesign)"
repo_root_sha: "84524173"
branch: "claude/plegma-pointer (local only, from main 51f6638; no push, no PR)"
head: "793a30b"
---

## What the user asked (their words, shortened)

1. Analyze the Plegma UX like a professional app, maybe file issues. Bugs they saw: the background Plegma reacts to the mouse in empty space (tooltip, and a click goes to a story). They want only the tooltip, no click. Same on the specific pages (story, theme), where tooltips are stuck and the lines look random and confused.
2. "create GitHub issues, and fix 1 and 2 now" (user).
3. Last message: "not push now lets continue the work here and continue, and validate with playright" and then "i meant locally to other session". So: no push; this handoff is for another local session; Playwright is the way to validate.

## Done (verified)

- Issues filed: #187 phantom hover/click, #188 stuck tooltips, #189 lines, #190 automated pointer check.
- Fix for #187 and #188 committed as 793a30b on `claude/plegma-pointer`. It touches:
  - `web/app/utils/plegma/stage/stage-core.ts`: new shared `BACK_Z`, `backFrame`, `backPoint` (where a background dot is on the screen).
  - `web/app/utils/plegma/stage/stage-draw.ts`: draws the background dots through `backPoint` (same pixels as before).
  - `web/app/utils/plegma/stage/stage-pointer.ts`: `pickBack` (the pointer finds a background dot where it is drawn, tooltip only, no `st.hover`, no click-to-open), `nearCamera`, and `tipOn`/`show`/`hide` so `leave()` hides the stage's own tooltip. The generic click-to-open at the end of `onClick` is removed; the Home hero click (explore) and the story nodes of a theme web still work.
  - `web/app/components/plegma/PlegmaStage.vue` (line 138): `leave()` when the focus changes. This was my own addition, not asked for.
- Measured with Playwright on a regenerated build, before to after:
  - Home under the hero: tooltips with no drawn pixel within 14px 7 of 28 to 0 of 36; clicks on such points opening a story 4 of 4 to 0 of 4.
  - Tooltips left after leaving a node: story 23 to 0, theme 37 to 0, outlet 0 to 0.
  - `npm run check:stage` against a build of main: all 20 scenes pixel-identical (40 canvases); the tooltip sweeps of story, theme and outlet differ, as intended (phantom ones gone, new ones on drawn dots). `npm run typecheck` exit 0.

## In progress (not run, not committed)

- `web/scripts/pointer-check.mjs` (untracked, machine-local working tree): a Playwright check for #190 with five checks (`phantom`, `stuck`, `window`, `scroll`, `navigate`), built on `web/scripts/lib/static-server.mjs` and the grid idea of `stage-check.mjs`. It has never been run, so it can have bugs. Not yet in `web/package.json` (needs `"check:pointer": "node scripts/pointer-check.mjs"`). The earlier ad hoc scripts (phantom grid, stuck test, click test) were in the old scratchpad and are gone; `pointer-check.mjs` is their rewrite.
- Cases never tested yet, and the reason `window`, `scroll`, `navigate` exist: leaving the browser window (`useEventListener(document, 'pointerleave', leave)` in `PlegmaStage.vue` may not fire on `document` in Chrome); scrolling under a still pointer; a click that changes the page with a tooltip up. If one of them fails, the fix belongs in `stage-pointer.ts` or `PlegmaStage.vue`, then re-run.

## Not started

- #189 lines. The user has not chosen a look. Findings: the story page lines (`SPOKES_MAX`, `stage-draw.ts` around lines 256-335) end at other stories of the same theme drawn at the camera zoom, so most end off screen or behind cards; the theme page has a fan of gray leader lines from the outlet names converging at the top of the ring (`stage-theme.ts`, around line 116 for the curves). The outlet page was not looked at. Options written in #189: remove the spokes; keep a few that end on a visible node and show them on hover only; spread the name leaders. Memory notes say the user wants options mocked with screenshots first and rejects unrequested changes (`feedback-plegma-web-look`, `feedback-prototype-workflow-no-ce-loop`).

## Constraints and decisions

- User's: no push for now; Plegma web should stay loose and light on info; buttons rectangular.
- Project rules (CLAUDE.md): one branch per task named `claude/<short-name>`, one PR per branch; read `docs/solutions/` before planning; prompt/report/handoff files go in `docs/prompts/<date>-<name>/`; `/ce-compound` for the lesson at the end (a lesson candidate: "a pointer that has to find what a frame draws must use the frame's own projection function").
- My call: background dots give a tooltip only (the user said "maybe just the tooltip").
- Branch note: the checked-out branch before this one, `claude/outlet-tabs`, is 9 commits ahead of main and unmerged; `claude/plegma-pointer` was made from main on purpose so the fix does not carry them.

## Wrong paths to avoid

- Do not run `npm run check:stage` against `.output/public` without regenerating first: the build in `web/.output/public` may be older than the branch (it was from Nov 14 at the start). Use `npm run generate` (about 25 s).
- My first "stuck tooltip" test used points that were not truly empty, so it gave false results. The valid test reaches the empty spot from the top-left corner first (so it has no hover to inherit) and only then counts a tooltip after leaving a node.
- My first claim that the story-page lines end "where there is no dot" was wrong (see #189 text).

## How to verify (commands)

- Build: `cd web && npm run generate`
- Pixel proof against main: generate main in the same way, copy its `.output/public` away, then `node scripts/stage-check.mjs --out <dir> --baseline <dir> --root <main public>`.
- Pointer check: `node scripts/pointer-check.mjs` (add `--only stuck` etc.). Chrome is at `/usr/bin/google-chrome`; `playwright-core` is in `web/node_modules`.

## Possible next path

One path: run `pointer-check.mjs` and fix it until it passes on this branch; if `window`, `scroll` or `navigate` fail, fix the stage; add the npm script; check that it fails on main (`--root` of a main build) so it proves something; commit. Then ask the user how they want the lines (#189), mock with screenshots, and only then change them. Push and PR only when the user says so.

Skills that may help: `ce-debug`, `ce-test-browser`, `ce-compound` (at the end), `ce-code-review` before a PR.
