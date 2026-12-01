---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-29T15:39:07Z"
title: "Next: the Θέμα page Plegma (/topic?i=), still hidden, with October topics now in"
summary: "Πρόσωπα hidden (PR #232 merged); the next session works on the theme Plegma page, which has October data but is switched off and has not had the story-page work of #228–#231"
keywords: ["plegma", "theme-page", "topic", "PlegmaThemeView", "stage-theme", "october-topics", "window-pages", "handoff"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Work on the Θέμα (theme/topic) page Plegma: /topic?i=, PlegmaThemeView.vue + stage-theme.ts"
repository: "vaszafei/apotypos-demo-redesign"
repo_root_sha: "845241736ed4"
branch: "main"
head: "0475907"
---

# Handoff: the Θέμα page Plegma

## Objective

The user, 2026-11-29: "handoff for next session to work with the thema page plegma". **They didn't say what to change.** The first step is to ask them. Don't assume it means porting the story page wholesale.

## This session (done, merged)

- PR #232 (`claude/hide-prosopa`, merged as 0475907) hides Πρόσωπα everywhere. The Nuxt app already hid it (`web/app/utils/window-pages.ts`: `GONE_ROUTES` `/fingerprints`, `HIDDEN_KINDS` `people`, not in `NAV`). The static shell `docs/redesign/prototypes/assets/shell.js` still listed it in the top bar and the search of the unported Αναλύσεις pages, and the PR fixed that. The user wants it hidden "for now", and the code is kept.
- The user confirmed that the Aug–Sep articles are gone. `public/data/storyDetail.json` has 0 labelled stories, so no card that depends on Aug–Sep labels (people, stance, how) can show.
- Web tests: 223 pass, 0 fail on main.

## Where the theme page stands (verify, don't trust)

- **Hidden.** `HIDDEN_ROUTES` in `web/app/utils/window-pages.ts` has `/topic` and `/trends`, so `/topic?i=N` redirects to `/stories`. `HIDDEN_KINDS` has `topics`, so `topicsShown` is false: no topic search, no «Θέμα:» lines, no topic tab on outlets. To see the page you must remove `/topic` from `HIDDEN_ROUTES`, at least locally. Whether to unhide it in the app is the user's call (see `docs/prompts/2026-11-27-october-topics/handoff.md`, "Not done / open").
- **Data:** 40 hand-named October topics (PR #226), 14–27 Oct only. The topics with the most stories (index: stories) are 1 Επιχειρήσεις και επενδύσεις: 221, 3 Τηλεόραση και showbiz: 186, 2 Αστυνομικά: 146, 8 Τροχαία: 117, 0 Κόμματα και δημοσκοπήσεις: 103. From `public/data/stories.json`, after the trim.
- **Code:**
  - `web/app/components/plegma/PlegmaThemeView.vue` (185 lines): the theme at the center, its largest stories (`PLEGMA_THEME_STORIES`) with their top outlets (`PLEGMA_THEME_OUTLETS`), a ring of outlets / groups / stance (`plegma.ring`, `themeGroups`, `STANCE_MIN = 30`), the cards of the topic page around it, and `useTopicDetail(index)` for the data.
  - `web/app/utils/plegma/stage/stage-theme.ts` (494 lines) draws the web. It is separate from the story stage (`stage-articles.ts`, 928 lines), so story-web features don't apply to the theme by themselves.
  - `web/app/stores/plegma.ts`: `themeStories`, `themeGroups`, and `syncRoute` (a theme opens on `ring = 'outlets'`).
- **Last theme work: 2026-11-23** (ff0bce7: rings of outlets / groups turn into each other, arcs as thick as their articles, the groups card hidden). Before that: dive, leave and enter animations (6cf1fd6, 5410076, 739f7bc), and tabs on top in the middle (2d71d6b).
- **Not checked this session:** how the theme page looks with October data. It may break on cards that need Aug–Sep labels (stance ring, «how it is written»). `analysedShown = false` and 0 labelled stories suggest the stance tab will be empty or below `STANCE_MIN`.

## The story page since then (#228–#231, all merged), a menu if the user wants parity

The full list is in memory `project-open-threads.md` (2026-11-27 entries) and `docs/prompts/2026-11-27-story-page/`. In short:
- Κλαδιά (branches per outlet / group, with Μέσα / Όμιλοι tabs, `plegma.lanes`).
- A days band under the web, with a line per picked outlet.
- A rings column: Μέσα alone, then Όμιλοι + Αντίγραφα.
- «Σχετικές ιστορίες» by bge-m3.
- «Σύγκριση μέσων» picker (`plegma.outletPick`, `pickSlots`). The name is a placeholder the user hasn't confirmed.
- Zoom window (`stage-zoom.ts`).
- Pinned tooltips the pointer can enter (`stores/tooltip.ts`).
- Article drawer (`PlegmaArticleDrawer.vue`).
- Dots ×1.25.

The older story → theme port list (PR #170 era: names on ring arcs, transparent dots, web clearing every card, and so on) is in `docs/prompts/2026-11-16-theme-plegma/handoff.md`. Some of it may have landed since. Check the code before offering it.

## User rules that apply (from memory, the user's own words / decisions)

- Theme web = "the same as stories, but just one level above": the theme at the center, then the stories, then the articles (can be by outlets). Loose, entropic, little info. Two stricter designs were rejected (`feedback-plegma-web-look.md`).
- Plegma is never inside a card (`feedback-plegma-never-in-a-card.md`). No card may cover the web. The web is a circle, not an ellipse. No black dots.
- Workflow (`feedback-prototype-workflow-no-ce-loop.md`):
  - no CE plan/work loop;
  - a `claude/<name>` branch, small commits, an early PR, the Netlify preview;
  - mock the options on the real page with screenshots first;
  - compact rectangular controls (6 px);
  - no unrequested changes;
  - merge only on the user's word.
- Desktop only. Don't check or report 390 px (`feedback-desktop-only-for-now.md`).
- Leave the hidden routes alone unless asked. Bring back one screen at a time.

## How to run and check

- Dev server: `cd web && npm run dev` (port 3000, about 30 s; it runs `sync` first, which copies the prototypes in). Stop it with `ps -eo pid,args | awk '/[n]uxt dev/{print $1}' | xargs -r kill`. Don't use `pkill -f` with a pattern that is in your own command.
- Screenshots: `playwright-core` in `web/node_modules`, launched with `executablePath: '/usr/bin/google-chrome'` (machine-local; this worked on 2026-11-29). The user's screen is 1912×905; also check 1440. Run the script from inside `web/` so the import resolves.
- `gh pr merge <n> --merge` worked on 2026-11-29. The old handoff's warning about a "Projects (classic)" error is no longer true.

## Machine-local / untracked

- About 110 untracked files under `docs/prompts/` (handoffs, mocks, scripts) and `__pycache__` were never committed (#208). This handoff is untracked too.
- Scratch DB container `apotypos-scratch-pg` (stopped) holds the October data, in case fixtures must be regenerated (`make-db-fixtures.py`, see the october-topics handoff).

## Plausible next step

Ask the user what they want on the theme page: parity with the story page (which pieces), something new, or unhiding it. Then, on a branch, remove `/topic` from `HIDDEN_ROUTES` locally, take screenshots of e.g. `/topic?i=1` and `/topic?i=0` at 1912×905 to show the current state with October data, and mock the options before building.
