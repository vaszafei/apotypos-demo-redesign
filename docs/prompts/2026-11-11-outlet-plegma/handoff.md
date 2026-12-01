---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-11T21:00:00Z"
title: "Outlet page: adopt the Plegma style of the story and theme pages"
summary: "PR #151 (theme page: story layout, Όμιλοι/Στάση ring tabs with group and stance arcs) is merged; the user wants the outlet page (/outlet?slug=) moved to the same Plegma style, and it is still the old dashboard grid."
keywords: ["plegma", "outlet-page", "media", "layout", "orbit", "ring-tabs", "pr-151"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Adopt the Plegma style (full-screen orbit layout, title card, web in the stage, cards around it) on the outlet page, as the story and theme pages have it"
repository: "vaszafei/apotypos-demo-redesign"
branch: "claude/theme-layout"
head: "ba1738a"
---

# Outlet page in the Plegma style

Written for the next agent. "User" marks the user's own words; the rest is my reading or my call.

## What the user asked (user, 2026-11-11)

- "adopt the plegma style to the outlet page, where is now like that" with a screenshot of the current page (Alpha: left sidebar Επισκόπηση / Ιδιοκτησία / Θέματα / Ιστορίες / Στάση / Ομοιότητα και πρωτοτυπία, an «ALPHA» card with the group and owner, two KPI pairs (Άρθρα, Ιστορίες, Ειδήσεις, Clickbait τίτλοι), the daily bar chart, a pie with the related outlets and a list, and the latest articles).
- The user did not say which Plegma elements to copy, which web the outlet should have, or what happens to the sidebar tabs. That is for the next session to settle with them (see open questions). Before PR #151 merged they said "merge" and "when done open pr" for the earlier work: one PR per task, opened early.

## Done this session (merged, main `628e45a`)

PR #151 `claude/theme-layout` (3 commits, `cac7c25`, `42f0ed8`, `ba1738a`):

- The theme page `/topic?i=` has the story page's layout; the CSS is shared as `.plegma-orbit:is(.is-story, .is-theme)` in `web/app/assets/css/plegma.css` (about lines 26-41). Read it: a narrow left column, the map cell, two card columns (`.orbit-right > .orbit-subs > .orbit-sub` ×2, which become page-grid columns `one` and `two` from 1280px), and `.orbit-under` for the wide card under.
- The card of similar themes, the peak and the stories sparkline of the theme title are removed.
- The theme web's ring has the tabs Όμιλοι | Στάση: `PlegmaThemeView.vue` (`themeGroups`, `ring`, `STANCE_MIN = 30`), `stores/plegma.ts` (`themeGroups`, `setThemeGroups`), `components/PlegmaStage.vue` (`shareArcs`, `themeRingAt`, the arcs in `drawTheme`).
- Same fix for narrow cards: `.plegma-card .how-panel .dbar { min-width: 0 }`.

## How a Plegma page is built (read these before planning)

- Route to focus: `web/app/utils/plegma-route.ts` `plegmaFocusOf` knows only `/story?id=` and `/topic?i=`; `PlegmaFocus` is `story | theme | null`. Pages opt in with `definePageMeta({ detail, plegma: true })` (`pages/story.vue`, `pages/topic.vue`). `pages/outlet.vue` has `definePageMeta({ detail: '/media' })` and no `plegma`, so the stage is hidden there. A third focus kind would touch `plegma-route.ts`, `stores/plegma.ts` (`syncRoute` resets), `PlegmaStage.vue` (a draw function like `drawTheme`, a hover/tooltip branch in the `pointermove` handler, a `focusX()` helper) and the Home flight code that uses `PLEGMA_VIEW`. I did not read those flights; check before adding a kind.
- A page can also use the layout without a web (the stage empty): not tried.
- View components: `components/plegma/PlegmaStoryView.vue` and `PlegmaThemeView.vue` (title card via `EntityTitle`/`EntityFact`, `PlegmaCard` with `:at` (where it slides in from) and `:order`, `usePlegmaRegion(orbit, map)` for the 380px map cell, `.orbit-map` with `.orbit-ring-tabs`).
- Stage draws everything on a canvas; the story web is `drawArticles`, the theme web `drawTheme` and `utils/plegma-theme.ts` (`buildThemeWeb`). The user's look for webs: loose, entropic, little info (memory note "Plegma web look").

## What the outlet page has today (not changed)

- `web/app/pages/outlet.vue` (15 lines) renders `components/OutletDetail.vue` (226 lines) in a `ClientOnly`, keyed by the slug.
- `OutletDetail.vue`: a `page-head` with the name and `section-tabs` (four tabs: overview, topics, stories, people; `LAYOUTS`, `tabKeys`, `tabTo`, `?tab=`), then `dash-grid` columns. The overview has `.outlet-card` (group, owner, KPIs), the daily card (`DailyCard`, height fitted by `fitDaily`), `OutletRelated` (rose/pie chart of related outlets and the list), `outlet-latest` (latest articles), then the other tabs' cards: `OutletWeekly`, `OutletEmphasis`, `OutletCoverage`, `OutletStanceByTopic`, `OutletPortrayal`, `OutletVoices`, a «how» card.
- Decision on record (earlier session, `docs/prompts/2026-11-10-nuxt-outlet/report.md`, memory "Outlet page PR #146"): on a desktop the four tabs are hidden by CSS (`.page-tabs .section-tabs` display none at 1024+); only `?tab=` URLs reach them. The left sidebar in the screenshot is the Μέσα sidebar (Επισκόπηση is the section, not the outlet's tab).
- The page is also in the static prototypes (`docs/redesign/prototypes/outlet-v2.html`); the Nuxt page is the one to change.

## Open questions for the user (not decided)

- What the web of an outlet is. Nothing exists yet; candidates are my own, none is the user's: the outlet at the center with its stories around it (the theme web one level down, from `storyDetail.json`/`stories`), its themes around it, or its related outlets. A new web needs a design the user has not seen; their rule is options mocked on the real page first.
- What happens to the four tabs: all cards on one screen as on the story page (many cards, some scroll inside, as now on the theme page), or keep the tabs with a Plegma layout for each tab. The hidden-tabs decision above applies to the current page only.
- Which cards go where (narrow left column, two card columns, the wide card under). The story and theme pages use: stories list on the left, web, cards in two columns, the days card under, wide.
- Whether the ring tabs Όμιλοι | Στάση belong on an outlet (an outlet has one group, so group arcs do not apply; the stance towards the government is in `OutletStanceByTopic`/`live.P`).
- Whether the other Μέσα detail pages (group `pages/group.vue`) follow later; the user named only the outlet page.

## Rules that apply (user's, from memory notes)

Small commits, early PR, nothing moved or stretched unasked, show all data and scroll inside a card, compact rectangular controls, options with screenshots first, use the app's type scale, no new duplicate controls. CE loop (`/ce-plan`, `/ce-work`, review) was stopped by the user for prototype work: branch `claude/<name>`, small commits, early PR, Netlify preview, their screenshots.

## Local state (machine-local)

- Branch `claude/theme-layout` is merged; start the next work from `main` as `claude/outlet-plegma`.
- `git stash@{0}`: "wip plegma-transition dots-draw intro (recruit step missing)", unrelated unfinished work.
- Untracked and in no PR: `docs/prompts/2026-11-09-nav-icons/` and, from earlier, handoffs and prompt folders under `docs/prompts/` (see `git status`); this folder; `web/dev.log` may exist.
- Screenshots: headless Chromium through `web/node_modules/playwright-core` with `executablePath` `~/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`; dev server `npx nuxt dev --port 3123` in `web/` (first request compiles for about 10 s: wait for it, an early screenshot shows the Nuxt splash), stop it with `lsof -ti :3123 | xargs kill`. Pages: `/outlet?slug=alpha`, `/topic?i=4` (a theme with stance data), `/story?id=529`.

## Verification state

On `ba1738a`: `npm test` 160 pass, `nuxt typecheck` exit 0, screenshots at 1918x960 and 1440x900 of `/topic?i=0` and `/topic?i=4` (both tabs, an arc tooltip). Not verified: widths under 1280, Safari, Firefox, the Netlify preview of #151. The first of the two last commits (`42f0ed8`) uses `setThemeGroups`, which the second adds, so it does not typecheck alone.

## Plausible next steps

One path: ask the user the open questions (the web, the tabs, the cards' places), mock the layout on the real `/outlet?slug=` page with screenshots at 1918x960 and 1440, then build it in small commits on `claude/outlet-plegma` and open the PR early. Skills that fit: none needed beyond the user's flow; `find-similar-component` helps to reuse the card patterns of the story and theme views.
