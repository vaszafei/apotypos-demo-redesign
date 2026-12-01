---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-11T23:59:00Z"
title: "Home: hero and the Plegma world after «Η επικαιρότητα» (PR #153) merged"
summary: "PR #153 put the calendar, the day web with its ring and the story cards under the Nuxt Home hero; the user's next focus is the hero and the Plegma world, with no detail given yet."
keywords: ["home", "hero", "plegma", "world", "stage", "epikairotita", "day-web", "pr-153"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Work with the hero and the Plegma world (the stage behind Home); what exactly to change was not said"
repository: "vaszafei/apotypos-demo-redesign"
branch: "main"
head: "131909e"
---

# Home: hero and Plegma world, after PR #153

Written for the next agent. "User" marks the user's own words or choices; the rest is my reading or my own call.

## What the user asked for next

- User, 2026-11-11, with the handoff command: "to work with hero and plegma world". Nothing else was said: not which part of the hero, not which part of the world (the stage canvas, the camera, the webs, the background dots), not whether it is a new look or a fix. Ask before building.
- My reading of what is likely in reach, not the user's: the hero and the section under it now disagree about "now" (see Drift), and the stage has two modes on Home that the user has not seen together in a flow.

## Done and merged (PR #153, `claude/home-today`, merge commit `131909e`; branch still exists, local and remote)

Under the hero, in `web/app/components/HomeToday.vue` (client-only, `<ClientOnly>` in `web/app/pages/index.vue`):

- Calendar (`HomeCalendar.vue`): floating tiles, no card and no title, as many days as the left half of the page holds, an arrow left of the first and right of the last (a page = tiles in view less two), month name over the first tile and over each 1st. It starts on now (the last day with articles, 27 Oct) and the last tile is the last date. No scroll bar. User asked for all of this.
- Day web (`PlegmaDayWeb.vue`, layout in `utils/plegma-day.ts`): a canvas in the page, not in the stage. Center = the date, first circle = the themes of the day (max 7), then their largest stories (14 in all), then a dot for each article (max 12 per story, a dot stands for several in a big story, as large as the articles it stands for), faint dots for the other stories. A ring of arcs around it, one arc for each theme of the day, as wide as its share; hover on an arc, a theme or a story lights the theme (`lit` prop, `update:lit`). Click on a story picks it. Smaller by about 10% and centered under the calendar (user asked).
- Right column: «Ιστορία της ημέρας» card with the outlet bar (`OutletStack.vue`), and under it «Ιστορίες της ημέρας» (every story of the day, 100 at a time, scroll inside, a row picks the story). Both 20% wider and 48px in from the edge (user asked). A themes-list card was built and then removed on the user's word.
- Hero (`HomeHero.vue`, `assets/css/plegma.css` ".shell.is-plegma .home-hero"): kept as its own block, its bottom line is back and the link «Η επικαιρότητα ⌄» to `#home-today` is back (user asked: "i want the devider and the scroll"). Otherwise untouched.
- Stage (`PlegmaStage.vue`): with a day picked (`plegma.homeDay`) the world is a dim background (`is-view` class, `onHome` false, `webs` empty, no camera flight); with the hero in view (`homeDay` null) it frames the best webs of the latest week as before. `stores/plegma.ts` has `homeDay`, `homePick`, `setHomeDay`, `pickHome`. `.plegma-day` is in the stage's `CAPTURES` list so a click on the web does not open a story.

## Verification

`npm test` 169 pass, `nuxt typecheck` exit 0 on the branch before the merge. Screenshots (headless Chromium) at 1918x960 and 1440x900: section, day pick, paging, story pick by click, theme hover from the list (list since removed), hero with its line and link. No console errors. Nothing was checked at widths under 1024, in Safari or in Firefox, and the English first frame was not looked at.

## Drift and open points (verified read-only or seen on screen)

- Hero and section disagree about now: the hero's webs are the best of the last 7 days that have coded topics (`lastCoded`, the days up to 30 Sep, `homeWebs` in `utils/plegma-world.ts`), while the calendar starts on 27 Oct. The data has no articles for 1-16 Oct, and from 1 Oct the stories have no coded themes (`volumeFrom` 2026-10-01 in `stories.json`), so every story of an Oct day is in the catch-all "Άλλα": the day web of those days is one theme and one gray arc. This is the data, not a bug of the code.
- Only the 8 largest themes of the whole window have a color (`themeSlots`), so most themes and stories are gray on the web and on the ring.
- Page does not snap: the section is exactly one screen high (`height: calc(100svh - 64px)`, min 640px) but a scroll position in between cuts the bottom of the web. Scroll-snap was offered, not decided.
- The scroll link in the hero (`.home-hero-more`, prototype CSS) sits at the bottom center over the world and can land on a web (seen at 1918x960).
- In the hero a click on a web still opens its story (`navigateTo(storyHref)`); under the hero the click is taken by the day web and the stage never sees it.
- The day web shows 7 themes and 14 stories; the user said yes to "12 to 14 largest and the rest faint dots".
- Widths under 1024: the section stacks (`display: flex`, no ring framing check), phones were never looked at (the project defers phones and touch).
- The Plegma look rule from memory ("loose, entropic, little info"): the day web follows it, the user has not said whether they like the look of the day web at large.

## Things that look reusable or fragile in the world

- `web/app/components/PlegmaStage.vue` is 1270 lines; Home, story, theme and outlet views all live there. The theme web draw (`drawTheme`, ~line 548) was the model for the day web; the day web is a separate canvas on purpose so the stage was not touched much.
- A stash of unrelated work is on `stash@{0}`: "wip plegma-transition dots-draw intro (recruit step missing)". It is about the transition of the Plegma and may be what "the Plegma world" work picks up; I did not open it.
- Untracked and in no PR: `docs/prompts/` folders and handoffs (see `git status`), `web/dev.log`. The dev server on port 3123 is stopped (`lsof -ti :3123 | xargs kill`). Start it with `npx nuxt dev --port 3123` in `web/`. Screenshots: headless Chromium through `web/node_modules/playwright-core`, `executablePath` `~/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`; machine-local helper scripts (url, output, width, height, scroll) were at `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/128243ef-052a-4546-b6a0-a1b793f9ceb5/scratchpad/shot.mjs` and may be gone.

## Decisions on record that apply

- No second date control on Home (memory "No duplicate controls"): the calendar is the date control.
- The hero is its own block (user, this session); do not fold it back into the section.
- Workflow without the CE loop: branch `claude/<name>`, small commits, early PR, the user's screenshots, options mocked on the real page first (memory "Prototype workflow"). Commits end with the Co-Authored-By line given in the session; PR bodies with the Claude Code line.
- Plegma look: loose, uneven, few labels (memory "Plegma web look").

## Plausible next step

One path: ask the user what in the hero and in the world they want changed (the two modes of the stage on Home, the hero webs against the day web, the scroll between them, the stash of the transition), mock it on the real `/` page at 1918x960 and 1440x900, build on a new branch `claude/home-hero` in small commits, and open the PR early. Skills that fit: none beyond the user's flow; `find-similar-component` before a new component.
