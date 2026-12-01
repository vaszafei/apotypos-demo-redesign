---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-11T19:00:00Z"
title: "Plegma world as whole-page background: PR #149 open, outlets and groups in the world next"
summary: "PR #149 draws the world as a blurred whole-page background in story and theme views with a slow nebyss-like turn; the user wants outlets and groups in the same world next."
keywords: ["plegma", "background", "blur", "nebyss", "orbit", "outlets", "groups", "pr-149", "theme-view"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Continue the Plegma work: PR #149 (whole-page blurred world) is open; next outlets and groups in the world and the outlet/group pages"
repository: "vaszafei/apotypos-demo-redesign"
branch: "claude/plegma-background"
head: "2afcca0"
---

# Plegma: whole-page world (PR #149), then outlets and groups

Supersedes nothing: read `docs/prompts/2026-11-11-plegma-background/handoff.md` first for the user's original words. Two things in it were wrong and are corrected here.

## Corrections to handoff.md

- "How we use it is bad when we go to an outlet" meant the **thema page** (the user said so: "i never said outlet page, i said thema page"). `outlet.vue` was never the complaint.
- The user's phrase is "the world on the whole background" (said twice, the second time angrily). It is one world across the whole page, behind the cards, with a little blur. It is not a small cell, and not only a band of dots near the web.

## What the user wants (user's words, 2026-11-11)

1. The Plegma world is the background of the whole page, a little blurred, as before.
2. The "entropic" motion is bad. Use the moving of nebyss.netlify.app.
3. Same design for outlets: outlets are on the Plegma world, shown as part of the group they belong to, so the groups are in it too. (The user asked "right?"; I said yes. The layout is not decided, see below.)

## Done: PR #149 (not merged, not reviewed by the user)

https://github.com/vaszafei/apotypos-demo-redesign/pull/149, branch `claude/plegma-background`, one commit `2afcca0` on top of origin/main `231645c`. Pushed.

- `web/app/components/PlegmaStage.vue`:
  - `BACK_Z = 0.66` (the Home zoom). In a view, stories that are not `strong` (`back = !onHome && !strong` in `draw`) are drawn as level-0 dots at that zoom, around the world point under the map region's center (`rb`, `fx`, `fy`). The hole around the web (`clear` / `themeDisc` use in the dot loop) is gone; the push-out `placed()` is skipped for them.
  - Their alpha was `dim` 0.13 (theme) or 0.2 (story), which was why the dots looked gone. Now 0.55, or 0.7 for same-theme stories.
  - `visible(margin, zz)` takes a zoom, and the dot loop asks for `Math.min(z, bz)`, so the strong core stories at the camera's own zoom are still found.
  - `drift()` (per-story sine paths) is replaced by `orbit(dx, dy, sec)`: the whole field turns about a pivot, `ORBIT = 0.025` rad/s, slower farther out (`ORBIT_REACH = 420`). Pivot is the screen center on Home and the map region's center for background dots.
- `web/app/assets/css/plegma.css`: `.plegma-stage.is-view .plegma-canvas-back` has `filter: blur(1px)`. This overrides an older recorded comment ("stays sharp, a blur read as a haze"); the comment is changed to say the user asked for the blur on 2026-11-11. Mentioned in the PR body.
- Verified: `npm test` 160 pass, `nuxt typecheck` exit 0, headless screenshots at 1900x900 with the cards hidden show dots across the whole page on `/topic?i=0` and `/story?id=1`.

## Not verified / not done in PR #149

- The motion itself has not been seen by anyone (screenshots are static). The user has not looked at the PR or the dev server.
- Reduced motion, Safari, Firefox, frame rate with roughly 2000 background dots, Home before/after.
- The webs' own node wobble (`aw.speed/phase/reach` in `drawArticles`, `web.speed/phase/reach` in the theme web, and the per-dot circles in the Home web loop near `const amp = onHome ? 5 : 2.4`) is unchanged. The user may count it as part of "entropic". I asked whether those nodes should also turn steadily; no answer yet.
- The world is about 17000 units wide and narrow vertically; story 1 sits at its left edge, so the left of the page has no dots there (data fact, not a bug). Cards are translucent and cover most of the page, so the world shows in the map cell and gaps.
- The "mock 2 options on the real page first" rule from memory «Prototype workflow: no CE loop» was not followed for the motion: I built one version because the user was already frustrated. Offer an alternative only if they ask.

## Not started: outlets and groups in the world

Current facts (verified by reading code and screenshots this session):
- The world holds only stories (`web/app/utils/plegma-world.ts`, 7491 stories with x, y). Outlets exist only as nodes inside a story web (`utils/plegma-articles.ts`) or a theme web (`utils/plegma-theme.ts`, `PlegmaThemeOutlet` has `group` and `slot`). Groups exist only as sectors and a ring around a story web.
- `definePageMeta({ plegma: true })` is set only in `web/app/pages/index.vue`, `story.vue`, `topic.vue`. `outlet.vue` and `group.vue` have none, so they show plain cream with no world.
- The open design fork, put to the user and **not answered** (the user replied about the background instead): in the world, are groups (1) separate clusters of outlet dots next to the story map (my recommendation), or (2) spread across the same map as the stories, each outlet near the stories it writes most? I also said the data must be checked for which group each outlet belongs to; I have not checked.
- Intended outlet and group pages (my reading of "same design", not confirmed in detail): group page = group at the center with its outlets around; outlet page = outlet at the center inside its group's cluster, its stories around.

## Decisions and constraints to keep

- Plegma look: loose, little info (memory «Plegma web look»); cards show all their data and are never moved or stretched unasked.
- Never change a recorded decision silently (project CLAUDE.md): the blur reversal is the one case this session, flagged in the PR and the CSS comment.
- Project rules: one branch per task `claude/<short-name>`, one PR per branch; conventional commits; commit trailer `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`; the prototype workflow with the user sending screenshots.

## nebyss reference (local, read-only)

`/home/zafnitlab/Desktop/haris/nebyss/nebyss-nuxt/components/NbHero.vue` (machine-local) is the motion the user pointed to: 180 particles, each on its own orbit around one center with a steady angular speed (0.003 to 0.011 rad per frame), a start phase of wobbling radius that eases (smoothstep over about 2 s) into calm concentric rings that keep turning, a soft central glow, and `useCursorGlow.ts` (a glow that follows the mouse with lerp 0.06). `CLAUDE.md` in that repo: motion is restrained and gated on `prefers-reduced-motion`. I took only the steady turning; the glow and the chaos-to-rings start are not copied.

## Local state

- Checkout is on `claude/plegma-background` at `2afcca0`. Untracked and not part of any PR: `docs/prompts/2026-11-09-nav-icons/`, `docs/prompts/2026-11-09-nuxt-app/handoff-7..12.md` (some may now be tracked on main, check `git status`), `docs/prompts/2026-11-10-plegma-stage/`, `docs/prompts/2026-11-11-plegma-background/` (this folder), `docs/prompts/2026-11-11-story-page/`, `web/dev.log`. `gh` warned of 11 uncommitted changes at push time.
- A dev server may still run on port 3123 (`npx nuxt dev --port 3123` in `web/`). Screenshots: headless Chromium via `~/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` with `executablePath` (machine-local); the scratchpad scripts are gone with the session. `npm run sync` regenerates `web/i18n/locales`.
- The local main is behind origin/main (`git fetch` shows `231645c`).

## Plausible next steps

One path: (1) ask the user to look at PR #149 (Netlify preview) and say whether the motion and the blur are right, and whether the webs' own nodes should also turn steadily; (2) get the answer to the groups fork above and check the outlet-to-group data; (3) on a new branch from main (not stacked on #149 unless the user says), put groups and outlets into the world and give `outlet.vue` and `group.vue` the `plegma` page meta and a view, in small commits with screenshots to the user.
