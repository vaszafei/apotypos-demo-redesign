---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-18T16:30:00Z"
title: "Start #192: top-bar search left of Μεθοδολογία, remove the flying body search (then #193, #194)"
summary: "Pointer fixes are merged (#191); three new issues #192-#194 are open and nothing is started; #192 comes first and has two unanswered questions for the user."
keywords: ["plegma", "search", "home-leave", "body-search", "top-bar", "issue-192", "issue-193", "issue-194", "navigation", "handoff"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Start #192 (search field in the top bar left of Μεθοδολογία; remove the flying/floating body search). #193 and #194 follow; #194 shares home-leave.ts with #192."
repository: "apotypos-demo-redesign (github vaszafei/apotypos-demo-redesign)"
repo_root_sha: "84524173"
branch: "claude/plegma-pointer (merged; the working tree is still on it, new work needs a new branch from main)"
head: "befd872"
---

Continues `docs/prompts/2026-11-18-plegma-pointer/handoff-2.md` (the pointer work; that story is finished, read it only for the Plegma stage background).

## State

- PR #191 (pointer fixes) is merged into main as `ba45687`. #187, #188, #190 are closed. #189 was closed by me with a note (the "random lines" were the dotted arcs of the phantom hover; your screenshots were from Netlify on main, i.e. the old behaviour). The user then wrote "perfect" after seeing the fix on Netlify.
- The local checkout is still on `claude/plegma-pointer` at `befd872`; `origin/main` is `ba45687`. Not verified: that local `main` is up to date.
- Open issues, all created this session from the user's words, nothing started:
  - **#192** search field: remove the flying hero search and the floating body search; new field in the top bar, left of «Μεθοδολογία».
  - **#193** the tooltip repeats what the Plegma already shows on hover (same title/data twice). Which of the two keeps the data is undecided.
  - **#194** navigation into the world (dive into a story/theme, story to story, hero search to a story) is not smooth. Where exactly it is rough is not known yet.
- User order: "first 192".

## #192: what exists in the code (verified by reading)

- `web/app/utils/home-leave.ts`: `leaveHome(pill, go, reduced)` clones the hero field into a `.search-fly` ghost, flies it to just under the top bar (middle of the body, `LAND_GAP/WIDTH/HEIGHT`), and calls `go()` (the route change) after `HOME_LEAVE_FADE`. Called from `web/app/components/shell/GlobalSearch.vue:168`.
- `web/app/layouts/default.vue:17` `bodySearch` = Plegma page, not hero, not backdrop, not a small screen. `:124` renders `<GlobalSearch v-if="!bodySearch" :disabled="route.meta.hero === true" />` in the top bar (so a field in the top bar already exists on non-Plegma pages and on small screens). `:130` renders `.body-search` with a second `<GlobalSearch />` under a `search-swap` transition. `:123` is the `.method-link` (Μεθοδολογία).
- `web/app/assets/css/plegma.css:165-194`: the rules for `.body-search`, `.is-body-search`, `html[data-search-fly]`, `.search-fly`; line 182 `.shell.is-body-search .plegma-orbit { padding-top: 48px }` reserves space for the floating field.
- This is the user's "bad transition" and "global floating on the body": the ghost flight plus the floating `.body-search`.

## What the user said (their words, via the session)

"the search bar, transition, where is bad, and we can remove it and create a new one that will disappear after the change and not go up on the body global floating, but appearing in the top bar left to methodology".

My reading, not confirmed (two open questions, put to the user in the last turn and unanswered):
1. Does the top-bar field show on every page, or only after leaving Home?
2. Does it go away again on Home (where the hero has its own large field; `.is-hero-page .header-bar .global-search` is already hidden by CSS at `plegma.css:165`)?
Also unknown: whether the fly animation is removed entirely or replaced by something else; and how the field looks in the bar (use the app's sizes, rectangular controls).

## Constraints that stand

- Project `CLAUDE.md`: one branch per task, `claude/<short-name>`, one PR per branch; new session prompt saved under `docs/prompts/<date>-<name>/`; `report.md` at the end with real commands/measurements; read `docs/solutions/` before planning (candidates: `conventions/layout-requests-are-literal.md`, `conventions/match-existing-type-and-controls.md`, `design-patterns/cross-document-view-transitions-on-script-drawn-pages.md`, `workflow/pr-and-merge-flow.md`).
- User working style (memory notes in `~/.claude/projects/.../memory/`, machine-local): no CE work loop for prototypes; branch, small commits, early PR, Netlify preview, the user's own screenshots; options mocked on the real page, but only after they have named what is wrong; controls rectangular (6px), not pills; no duplicate controls; read the request literally. The Netlify preview is how they review, so push the branch early when they agree.
- Do not guess what the user meant and write it into an issue as fact (that was the #189 mistake).

## Wrong paths to avoid

- Editing or fading Plegma story spokes / ring-label leaders (settled, unrelated).
- Running the Plegma checks against `web/.output/public` without `npm run generate`. `npm run check:pointer` takes ~10 minutes; run `--only <name>` one at a time.
- Building #192 before the two questions above are answered; ask first.

## Plausible next path

One path: start from main on a new branch (`claude/nav-search`), get the two answers from the user, then change `layouts/default.vue`, `GlobalSearch.vue`, `home-leave.ts` and `plegma.css` so the hero search goes to the page by the existing route change and the top bar field sits left of Μεθοδολογία; show the user a Netlify preview. Then #194 (it touches the same hero-to-story path) and #193.
