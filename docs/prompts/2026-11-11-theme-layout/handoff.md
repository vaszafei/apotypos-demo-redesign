---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-11T19:30:00Z"
title: "Θέμα page: bring the story page's layout and hover changes to it"
summary: "PRs #149 and #150 are merged (story page re-laid, ring tabs, ring tooltips, days card spanning, headline titles in the dot tooltip); the user wants the same styling and repositioning on the theme page, and the article-title work left open."
keywords: ["plegma", "theme-page", "topic", "layout", "story-page", "pr-150", "article-titles"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Apply the story page's layout and styling changes (PRs #149/#150) to the theme page (web/app/components/plegma/PlegmaThemeView.vue)"
repository: "vaszafei/apotypos-demo-redesign"
branch: "claude/story-stance-ring"
head: "98afb20"
---

# Θέμα page: the same layout and styling as the story page

Written for the next agent. "User" marks the user's own words; the rest is my reading or my call.

## What the user asked (user, 2026-11-11)

- "make those styling and repositioning on thema page like we did on stories on that and previous commit". The user did not list the changes. I read "that and previous commit" as the story-page work of this and the earlier session (the list below). Confirm that reading before building.
- The article-title work (option 2 below) is left open for a later session, not this one (user: "lets leave that open, not for the next session").
- Merge was requested and done: PR #150 merged as `c8bfe03`; #149 shows merged too (its commit was the first of #150's seven).

## What the story page has now (merged to `main`, `c8bfe03`)

Read these in `web/app/` (paths relative to it):

- Layout, `assets/css/plegma.css`, the `.is-story` rules: a narrow left column for the other stories (2 of 12 parts), the map, the cards beside it, and the days card under. From 1280px up the page grid has four columns (2fr 4fr 3fr 3fr) with areas `"title…" "left map one two" "under under under ."`, and `.orbit-right`/`.orbit-subs` are `display: contents`, so the days card runs from the left edge to the end of the first card column. Below 1280 it spans all three columns. `.no-right` is for stories with no profile.
- `components/plegma/PlegmaStoryView.vue`: the child order `.orbit-left`, `.orbit-map`, `.orbit-right`, `.orbit-under`, and the `no-right` class from `plegmaStoryColumns` (`utils/plegma-story.ts`).
- Cards stop at their data (`flex: 0 1 auto`, no `max-height`), user rule from the earlier session.
- The ring tabs (Όμιλοι | Στάση) sit in `.orbit-map` (`.orbit-ring-tabs`); `stores/plegma.ts` has `ring` and `stance`.
- Ring hover, `components/PlegmaStage.vue`: `ringAt` (hit-test of an arc), `hoverRing`, `ringHot` (eased 0..1 per arc, width 2 to 4.5px), tooltip for a group arc (name, articles, share) and a stance arc. A click on the ring no longer opens the story.
- Dot tooltip, `PlegmaStage.vue` pointermove: shows the article title when the sample has it, otherwise the outlet and date. `composables/useStoryView.ts` attaches `title`/`url` to `PlegmaArticle` (`utils/plegma-articles.ts`) from `mme.json` `sets.gr.headlines` by story name, outlet name and day.

## What the theme page has today (not changed)

- `components/plegma/PlegmaThemeView.vue` (about 220 lines) with class `plegma-orbit is-theme`. Children: `.orbit-left` (the map cell `.orbit-map` first, then the stories card `card-stories`), `.orbit-middle` (`card-outlets-diff`, `card-groups-diff`), `.orbit-right` (`card-days` on top, then `.orbit-subs` with `card-stance`+`card-similar` and `card-how`). So the theme page still has the old three-column layout (0.85fr 0.85fr 1.5fr) that the story page had before #150, and the days card is in the right column, not under.
- CSS for it: `.plegma-orbit.is-theme …` rules in `assets/css/plegma.css` (the block "The theme view … has the layout of the story view"). The base `.plegma-orbit` grid areas are `"title title title" "left mid right"`.
- The theme web is drawn by `drawTheme` in `PlegmaStage.vue` (theme at the center, its stories on a first circle, outlets around each story). Its nodes already have hover and a tooltip (`themeNodeAt`, `hoverNode`): a story (name, articles, outlets) or an outlet of a story. Its ring is one plain thin circle (`disc`), not arcs, so the story page's arc tooltips and ring tabs have nothing to attach to there.
- The map region of both pages comes from `usePlegmaRegion` (a 380px square in the `.orbit-map` cell), so moving the cell changes the web's size and position; the story page's map cell is 4 of 12 parts wide.

## Open questions for the user (not decided)

- Which story-page changes to copy: the layout (a narrow left column plus map, cards beside, the days card under and wide) is the clear one; the ring tabs and the ring/arc tooltips depend on arcs that the theme web does not have. Whether to give the theme web arcs (for example per story) is a design call I did not make.
- Which cards go in the narrow left column on the theme page (the stories card is the natural one, like «Άλλες ιστορίες»), and whether the days card spans like the story's.
- Keep the user's rules: options mocked on the real page first, small commits, nothing moved or stretched unasked, compact rectangular controls (memory notes "Card layout preferences", "Prototype workflow: no CE loop").

## Left open on purpose: article titles for every node

The user wants it kept open, not for the next session. Facts so it does not get lost:

- The sampled headlines cover little: 326 of 420 in `mme.json` match a story, over 171 of 5,062 stories (story 529 has 12 titled nodes of 175; story 24 has none). The sample ends 2026-09-30.
- The dump `manual-20261028T155347Z.dump` (5.4 GB, git-ignored, repo root) has `public.articles` with `title`, `canonical_url`, `published_at`; per `docs/prompts/2026-11-04-db-fixtures/report.md` it covers 14-27 Oct only, so Aug-Sep stories have no titles there (not verified by restoring). `docs/redesign/prototypes/scripts/make-db-fixtures.py` already builds the October stories from it (scratch container `pgvector/pgvector:pg18`, restore with a list that skips the vector tables, 1.3 GB; the host `pg_restore` is v14 and cannot read the dump's v1.16 header, use the container's).
- Option 2 was to add a fixture of article titles for October stories; nothing was started.
- Separate bug, not fixed: `/story?id=211` shows the 404 page because story 211 has no row in `storyDetail.json` (how many others is not measured).

## Local state (machine-local)

- Branch `claude/story-stance-ring` is merged; the next change should be a new branch from `main`, `claude/theme-layout`, with an early PR.
- `git stash@{0}`: "wip plegma-transition dots-draw intro (recruit step missing)", unrelated unfinished work.
- Untracked and in no PR: `docs/prompts/2026-11-09-nav-icons/`, `docs/prompts/2026-11-09-nuxt-app/handoff-7..12.md`, `docs/prompts/2026-11-10-plegma-stage/`, `docs/prompts/2026-11-11-plegma-background/`, `docs/prompts/2026-11-11-story-layout/`, `docs/prompts/2026-11-11-story-page/`, this folder, `web/dev.log`.
- Screenshots: headless Chromium through `web/node_modules/playwright-core` with `executablePath` `~/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`; dev server `npx nuxt dev --port 3123` in `web/`, stop it with `lsof -ti :3123 | xargs kill`. A theme page is `/topic?...` (`web/app/pages/topic.vue`); a story with headlines for testing is `/story?id=529`.

## Verification state

On `98afb20`: `npm test` 160 pass, `nuxt typecheck` exit 0, screenshots at 1918x960 of the story page (layout, group-arc and stance-arc tooltips, a headline tooltip). Not verified: widths under 1280, Safari, Firefox, the hover transition watched live, the Netlify preview.

## Plausible next steps

One path: confirm with the user which story-page changes to copy, mock the theme layout on the real page (screenshot at 1918x960 and 1440), then commit in small steps on `claude/theme-layout` and open the PR early. Article titles stay parked.
