---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-18T14:42:00Z"
title: "Plegma pointer: fixes and pointer check committed locally; #189 lines was a wrong guess, user must confirm what they saw"
summary: "claude/plegma-pointer has the #187/#188 fix and the #190 check (not pushed); the user's screenshot matches the unfixed main build; #189 is probably mis-specified and open."
keywords: ["plegma", "pointer", "phantom-hover", "lit-web", "check-pointer", "issue-187", "issue-188", "issue-189", "issue-190", "handoff"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Continue locally (no push until the user says). First find out whether the user still sees a problem on the branch build; then #189 only after they say which lines they mean."
repository: "apotypos-demo-redesign (github vaszafei/apotypos-demo-redesign)"
repo_root_sha: "84524173"
branch: "claude/plegma-pointer (local only, from main 51f6638; no push, no PR)"
head: "befd872"
---

Supersedes nothing: it continues `handoff.md` in this folder (read that for the first part of the story).

## State of the issues

| Issue | State |
|---|---|
| #187 phantom hover/click on the background | fixed in 793a30b, local |
| #188 tooltips stay after leaving a node | fixed in 793a30b, local |
| #190 automated pointer check | done in befd872, local |
| #189 "lines look random" | open, not started; its text is wrong (below) |

All four GitHub issues are still open (nothing pushed or merged). No PR exists.

## What happened this session

- Resumed from `handoff.md`. Regenerated the build, ran `web/scripts/pointer-check.mjs` for the first time. It had two false failures: `phantom` measured the drawn pixels after the whole survey, when the background dots had drifted; `navigate` guessed a story node from the tooltip rows and clicked the page header. Fixed both (see the file: `survey(page, grid, probe)`; `navigate` clicks tooltip points until one opens a story). `scroll` was moved to Home, because the theme page does not scroll. The `stuck` grid was cut to 36x18.
- Added `"check:pointer"` to `web/package.json`. Committed as befd872.
- Verified (my commands, this session): on this branch all 5 checks pass (`phantom`: 31 tooltip points, 0 with nothing drawn near, 0 clicks opened a story; `stuck`: story 99 / theme 61 / outlet 51 points, 0 left a tooltip; `window` ok; `scroll`: 6 scrolls, 0 kept a tooltip; `navigate`: 700,229 opens `/story?id=419`, no tooltip after). On a build of main (51f6638) `phantom` fails (8 of 25 with nothing drawn near, 1 click opened a story), `stuck` fails (story 51, theme 38, outlet 18) and `window` fails (theme). `scroll` and `navigate` pass on both, so they are regression guards only.
- Timing: the full run takes about 10 minutes (stuck alone about 5.5). Run one check at a time: `node scripts/pointer-check.mjs --only <name>`. A `--root <public dir>` runs it against another build.
- The `window` check passes, so the worry in `handoff.md` about `pointerleave` on `document` did not materialise; no stage change was needed.

## The #189 mistake (read this)

- The user's own words, as far as this handoff and the session know them, are "the lines look random and confused" on the story and theme pages (from `handoff.md`). The reading "story-page spokes end off screen" and "theme-page ring-label leaders fan in at the top" is the earlier session's guess, written into issue #189 as if it were fact.
- I mocked three options (remove spokes / spokes on hover / fainter leaders) with a temporary `window.__lines` switch. The user rejected it twice: they want the story-page lines kept ("i fucking want that lines"), and they never meant the ring-label lines. The mock code was reverted (`git checkout`), nothing of it is committed, and `web/.output/public` was regenerated from the branch afterwards.
- The user then sent a screenshot: Home, pointer in empty space, a story tooltip (Θέμα / Άρθρα rows), a small ring of dots at the pointer and dotted curves running from it, and said it is on the whole world background, not only Home. I reproduced exactly that on a build of main (a lit web of a far-off story, `st.hover = best` in the old `stage-pointer.ts`); on this branch the same hover shows the tooltip only. My reading (not confirmed by the user): the "random, confused lines" were these dotted curves of the phantom hover, so #187 may already cover #189. The user has not answered whether the branch build looks right to them.
- Do not remove, hide or fade the story-page spokes or the ring-label leaders, and do not touch the "Ιστορίες του θέματος" card. Memory note: `feedback-plegma-lines-and-handoff-guesses` (machine-local, in `~/.claude/projects/.../memory/`).
- Issue #189 text was not edited. Whether to edit or close it is the user's call.

## Not yet covered

- A sweep I ran by hand (script was in the machine-local scratchpad: `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/308089e9-b72b-4c78-9f49-f1d235513163/scratchpad/sweep.mjs`, may be gone) over 15 routes at 1440x900 and 810x940, with about 100 points each, found no tooltip without a drawn dot near on the branch, except three flags: `/groups` ("Kathimerini · Όμιλος ΣΚΑΪ"), `/trends` ("Συμφέροντα Μελισσανίδη"), `/similarity` ("Efsyn"). I think these are the pages' own chart tooltips (my pixel test only looks at the stage canvases), but I did not confirm it. `/speeches` threw a navigation error (redirect) and was not swept.
- `pointer-check.mjs` `phantom` runs on Home at 1440x900 only. The user says the problem is the whole world background; extending the check to other routes and the 810 px width would match that (my idea, not asked).
- The Plegma mouse behaviour on the touch/phone path was not looked at.

## Constraints that stand

- User: no push for now; Plegma web stays loose and light on info; controls rectangular; options with screenshots only after the user has named what is wrong.
- Project `CLAUDE.md`: one branch per task, `docs/solutions/` read before planning, `/ce-compound` at the end. Lesson candidate: "a pointer that has to find what a frame draws must use the frame's own projection function".

## Wrong paths to avoid

- Mocking line changes before the user has said which lines (see above).
- Running the check against `web/.output/public` without `npm run generate` first.
- Trusting `phantom` numbers measured after the survey (dots drift): measure at the moment the tooltip is read.

## Machine-local state

- `web/.output/public`: a build of this branch (regenerated after the mock was reverted, this session).
- Scratchpad (under `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/308089e9-b72b-4c78-9f49-f1d235513163/scratchpad/`): `main-public/` (build of main 51f6638), `shots/` (base, A, B, C1, C2 mock screenshots, `main-hover2.png` = the user's symptom on main, `cur2-hover3.png` = the same hover on the branch), `sweep.mjs`, `narrow.mjs`, `shoot.mjs`. All disposable.
- Many untracked `docs/prompts/*` folders were already in the working tree before this session; this file is one more. Nothing here was committed.

## Plausible next path

One path: ask the user to run the branch build (`cd web && npm run dev` on `claude/plegma-pointer`) and hover the spots that bothered them. If something still looks wrong, get the page and a screenshot, then fix it in `stage-pointer.ts` / `stage-draw.ts` and extend `pointer-check.mjs` to cover it. If it looks right, ask whether #189 can be closed or rewritten around what they actually saw. Push and PR only when they say so; `ce-code-review` before the PR, `ce-compound` after.
