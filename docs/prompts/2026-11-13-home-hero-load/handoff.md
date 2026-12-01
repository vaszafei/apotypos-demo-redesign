---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-13T20:00:00Z"
title: "Home hero looks broken and stuck before it loads"
summary: "PlegmaStage split and two stage bugs are in PR #163; the user still sees the Home hero broken or stuck before load, not yet investigated."
keywords: ["plegma", "home-hero", "first-frame", "load", "PlegmaStage", "pr-163"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Find and fix why the Home hero looks broken/stuck before it loads (measure in headless Chrome, no GPU)"
repository: "apotypos-demo-redesign"
repo_root_sha: "845241736ed44ba5d26a3871a5922fb530f2fd52"
branch: "claude/plegma-stage-split"
head: "639e327"
---

# Handoff: Home hero before load

## What the user wants now
The user (their words) says they "still see the hero on home to be broken and stack before load". "Stack" most likely means stuck; that reading is mine, not confirmed. Not investigated yet: no repro, no measurement, no cause. What "broken" looks like (blank, gray, wrong layout, frozen, flash of another state) is unknown: ask the user for a screenshot or a description before guessing.

The user also said: there is no GPU on this machine, so do not plan or report GPU testing. Headless Chrome (software rendering) is what exists. Drop "click delay on a real GPU" and "Safari/Firefox/GPU" from the to-do lists.

## State of the work
- Branch `claude/plegma-stage-split`, HEAD `639e327`, pushed. PR #163 is open (https://github.com/vaszafei/apotypos-demo-redesign/pull/163), not merged. It holds the PlegmaStage split (1650 -> 171 lines, parts in `web/app/utils/plegma/stage/`) and the last commit with two bug fixes (my work; verified, not reviewed by anyone else).
- Fixed in the last commit: ring arcs gray on a cold story load (sector cache in `web/app/utils/plegma/stage/stage-articles.ts` now keyed on the article list); `plegma.ring` added to the watch at the end of `web/app/components/plegma/PlegmaStage.vue`. `check:stage` no longer redraws by hand.
- Evidence: `docs/prompts/2026-11-13-plegma-stage-split/report.md` (measurements, update section at the end); `docs/solutions/workflow/prove-a-canvas-refactor-with-the-canvas-pixels.md` (lesson, incl. "look at the pixels with a forced late fixture when a bug is a race").
- Working tree has many untracked `docs/prompts/*` folders from earlier sessions; they are not part of the PR.

## Where the hero first frame is decided (pointers, not a diagnosis)
- `web/app/components/plegma/PlegmaStage.vue`: `fogged` ref (starts `true`) drives the `is-fog` class on the stage until the hero clears; `start()` builds the world only when the three fixtures (`stories`, `home`, `plegma`) have loaded, so before that the canvas draws nothing. `onMounted` also calls `start()`.
- `web/app/utils/plegma/stage/stage-hero.ts` line ~56: where `fogged` is turned off (`st.heroCleared`). The intro and `heroRev` reveal also live here.
- `web/app/utils/plegma/stage/stage-draw.ts`: `drawHero` is called when nothing is in focus (home); the loop stops under reduced motion after one frame.
- Earlier work on first-frame behavior: memory notes "Nuxt ssr true" (PR #136: prerender, 150 ms hold, head-script pagereveal; open items "English first frame" and "hold checked only on localhost") and "Plegma transitions" (hero frame fades, copy of the hero frame). Reports in `docs/prompts/2026-11-09-nuxt-ssr/report.md` and `docs/prompts/2026-11-12-plegma-transitions/report.md` (untracked/local, read them for what the hold and the hero-frame copy do).
- `web/scripts/load-check.mjs` (`npm run check:load`): the existing load check; it was not rerun for the split (no change to the load path claimed, but the split touched `PlegmaStage`).

## Things that could trip the next agent
- Hydration warnings ("Hydration completed but contains mismatches") appeared in `check:stage` on the phone scenes (story, theme, outlet) in the last full run. Not looked at; possibly unrelated, possibly relevant to a broken first frame. Verify before connecting them.
- Random headless loads did not show the earlier story bug in ~200 tries; it showed only under a forced late fixture or the harness. For a load-order bug, force the order (Playwright `page.route` with a delay on `data/*.json`) instead of repeating loads. A script of that kind lives only in the session scratchpad (not kept).
- `check:stage` runs with reduced motion, so it does not see the hero intro or any animation-driven "stuck" state. The user probably sees motion on.
- The split's refactor was proven pixel-identical to the old code, so a hero problem that exists on `main` is not caused by the split; check on `main` (or the old build) before blaming PR #163.

## Not started
- Investigation of the hero problem (this handoff's focus).
- Static pages removal (listed in memory as a later step).

## Plausible next steps
One path: ask the user what exactly they see (screenshot, page, browser, refresh vs. navigation, slow network or not) -> reproduce in headless Chrome with motion on and a throttled or delayed load, capture frames over time (first paint to settled) -> find the cause -> small fix on a new branch `claude/<short-name>` (one branch per task, small commits, early PR, user checks the Netlify preview and sends their screenshots, per memory "Prototype workflow: no CE loop"). PR #163 can be merged independently.

## Skills that may help
`ce-debug` / `mattpocock-skills:diagnosing-bugs` for the diagnosis loop; `run` for driving the app.
