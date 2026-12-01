---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-11T16:00:00Z"
title: "Plegma world: whole-page blurred background, outlet page use, animation like nebyss"
summary: "PR #148 (story + theme views on the Plegma) is merged; the user rejects the small-dots background, the animation, and how an outlet page uses the Plegma."
keywords: ["plegma", "background", "blur", "animation", "nebyss", "outlet", "theme-view", "story-view"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Bring back the Plegma as the whole page background with a little blur, replace the entropic animation with the nebyss moving, fix how the outlet page uses it"
repository: "vaszafei/apotypos-demo-redesign"
branch: "claude/story-articles"
head: "cabd5d6"
---

# Plegma world: background, animation, outlet page

## What the user wants (the user's words, 2026-11-11, with two screenshots of the merged theme page and story page)

1. The Plegma is no longer **on the whole page background with a little blur, as we had before**. Now it shows as **really small dots only inside the Plegma sections** (the map cell).
2. **When we go to an outlet, how we use the Plegma is bad.**
3. **The entropic animation I picked is very bad.**
4. Look at what was done in **nebyss.netlify.app** for the moving, and take it as the reference.

Items 1-3 are the user's judgement from the screenshots. I did not investigate any of them after the merge: the causes below are my reading of the code, not verified.

## State

- PR #148 is merged into main (merge commit `231645c`). The local checkout is still on `claude/story-articles` (head `cabd5d6`, already merged). Start the next task on a new branch from main: `claude/<short-name>`, one PR.
- Untracked files in the repo that are not part of any PR: `docs/prompts/2026-11-09-nav-icons/`, `docs/prompts/2026-11-09-nuxt-app/handoff-7..12.md`, `docs/prompts/2026-11-10-plegma-stage/`, `docs/prompts/2026-11-11-story-page/`, this folder, and `web/dev.log`.
- What PR #148 changed that touches the complaints (the last commit, `cabd5d6`, is the one in the screenshots):
  - The theme page has the story page's layout and the same square map region (`web/app/composables/usePlegmaRegion.ts`, 380 px max, 44 px gaps), so both webs are the same size.
  - The strip of the days under the theme web was removed from `web/app/components/PlegmaStage.vue` (`drawTheme`, the pointer code, the camera). `PLEGMA_STRIP`, `dayX`, `dayW`, `codedLast` are gone.
  - In a theme view the camera is `frameTheme(coreOf(issue), …)` (the stage still frames the theme's largest stories behind the web).
  - Theme web names around the ring were removed except the story pointed at.
  - `LinesChart` has an `opacity` prop; «Θέμα στον χρόνο» uses 0.9 and a square-root axis.

## Where to look (my reading, unverified)

- **The background**: in `PlegmaStage.vue` the draw loop has, for a view, "the story, its pair, the stories of the theme and the one under the pointer are crisp; the rest is a blurred background of dots with no lines" and, for a theme, "Under the web of a theme in view there are no dots: the web is read on the page's own color" (search `crisp`, `clear = issue !== null ? themeDisc()`, `push =`). The camera frames the small map region, so the rest of the world is far from the camera and may draw as faint dots. In the screenshots the dots are visible only near the web (left of the map cell). Earlier handoffs describe how the "blurred background" looked before the story view work: `docs/prompts/2026-11-10-plegma-stage/handoff.md` and `handoff-2.md`, and `docs/prompts/2026-11-11-story-page/handoff.md`.
- **The animation**: Home drifts every story and wanders the dots (`drift`, `PlegmaStage.vue:85-91`, "the static hero's motion"); the webs breathe in a view; the theme web has `phase/speed/reach` wobble per node (`web/app/utils/plegma-theme.ts`, `layoutTheme` in the stage). The user calls this "entropic" and wants it replaced.
- **The outlet page**: `web/app/pages/outlet.vue` has no `plegma` page meta (only `index.vue`, `story.vue`, `topic.vue` set `definePageMeta({ plegma: true })`). So I do not know what the user means by "how we use it is bad" on an outlet: it could be the flight to/from the Plegma, the camera held on the last focus, or the missing background. Ask the user, with a screenshot, before changing it. Outlet page notes: `docs/prompts/2026-11-10-nuxt-outlet/report.md`.
- **nebyss**: the user named nebyss.netlify.app (and its repo) as the source of the moving. It is not in this repo. The only trace is `docs/prompts/2026-11-06-hero-field/prompt.md`, where the user first pointed at it for the Home hero ("articles represent a point like in nebyss"). I have not opened the site or its repo in this session. The next agent has to look at it (browser or repo) and describe the motion before copying anything. Note that the user also said, at that earlier time, to keep it moving; `docs/prompts/2026-11-06-hero-field/` and memory «Hero field» say zoom was tried and removed.

## Related decisions to keep (the user's, from earlier sessions and this one)

- Plegma look: loose and little info; two stricter designs rejected on 2026-11-11 (memory «Plegma web look»).
- Cards show all their data, never stretched or moved unasked; compact one-line labels; no duplicate controls.
- Prototype workflow, not the CE loop: branch, small commits, early PR, Netlify preview, the user sends screenshots; options mocked on the real page first (memory «Prototype workflow: no CE loop»). For the animation and background, show 2 options on the real page before choosing, per that memory.
- Never change a recorded decision silently. The background "with a little blur as we had before" is a request to restore a look that existed; find the commit where it was (git log on `PlegmaStage.vue`, `docs/prompts/2026-11-10-plegma-stage/`) and compare.

## Verification done this session

- `npm test` (160 pass) and `nuxt typecheck` pass on `cabd5d6`.
- Headless Chromium screenshots at 1900×900 of `/topic?i=0` and `/story?id=1` (script was a scratchpad file, gone). Playwright browsers: `~/.cache/ms-playwright/chromium_headless_shell-1243` works with `executablePath` (the bundled 1254 is missing); start `npx nuxt dev --port 3123` in `web/`. `npm run sync` regenerates `web/i18n/locales` from `docs/redesign/prototypes/assets/messages-spread.js` (the locale JSON is git-ignored: edit the source).

## Plausible next steps

One path: (1) ask the user which outlet-page behaviour is bad and what the background should be on each page; (2) open nebyss and write down its motion; (3) mock the background and the motion as options on the real page, with screenshots; (4) implement the chosen one in small commits on a new branch and open an early PR.
