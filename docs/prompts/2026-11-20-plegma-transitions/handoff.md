---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-20T19:00:00Z"
title: "Story rows unified on six cards (done, committed locally); next session: transitions in general when a Plegma option is clicked"
summary: "All six story-list cards now share one row component (StoryRows, commits 066e789 and 0893d6c, local only); the next session is about the transitions that play when a Plegma option (ring tabs, story/theme/outlet clicks, day switch) is clicked, which the user has not specified further."
keywords: ["plegma", "transitions", "ring-tabs", "story-rows", "nuxt", "handoff"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Work on transitions in general when the user clicks Plegma options. The user has not said which options or what is wrong; ask, and show the current behavior in screenshots or frames before changing anything."
repository: "apotypos-demo-redesign (github vaszafei/apotypos-demo-redesign)"
repo_root_sha: "84524173"
branch: "claude/story-rows (checked out)"
head: "0893d6c"
---

## What this session was

The user (short messages, English with Greek UI names) first resumed `docs/prompts/2026-11-20-home-day-web/handoff.md` and then asked for an audit of the five cards that list stories: Home «Ιστορίες και θέματα της ημέρας», the story page card, the theme page card, the outlet «Τελευταίες ιστορίες του μέσου» and Μέσα › Ιστορίες. Their complaint: different styling and fonts, "not professional". Then "lets do the changes and fix every card".

## State of git (verified at the end)

- Branch `claude/story-rows` at `0893d6c`, **local only, not pushed, no PR**. I asked whether to push and open a PR; the user moved on without answering.
- It was cut from `claude/home-day-ring-start` (`c5ff3f4`, the Home day web, also local only), which was cut from `claude/home-search-simple` (`cc12d85`, pushed, **not merged** into `main`). A PR from this branch would carry all of that. `main` = `dd11f01` as of the earlier handoff.
- Two commits of this session: `066e789` (the refactor) and `0893d6c` (the theme line placement fix). No tracked changes uncommitted. Untracked files under `docs/prompts/` are old handoffs/prompts plus this folder.
- The dev server on port 3000 (Node 22, `npm run dev` in `web/`) was running and serves the working tree. `web/i18n/locales/*.json` is generated (gitignored); change texts in `docs/redesign/prototypes/assets/messages-*.js`, then `npm run sync` in `web/`.

## What the story-rows work changed (read `git show 066e789 0893d6c`, not this list, for detail)

- New `web/app/components/ui/StoryRows.vue`: one row (name 14px, up to 3 lines, count on the right, optional ▲/▼ change, optional «Θέμα: X» link under the name, optional `#aside` slot). `pick` mode (Home and Μέσα: buttons that emit `open` for the dive) or link mode (router links).
- Used by `DayStoryList.vue` (Home + Μέσα › Ιστορίες), `PlegmaRelatedCard.vue` (story page), `PlegmaThemeView.vue` (theme page), `OutletDetail.vue` (outlet stories tab) and `GroupDetail.vue` (keeps its sparkline in `#aside`).
- CSS: the `.sr*` block in `web/app/assets/css/plegma.css` replaced the `.home-stories`/`.home-row-theme`/`.home-story-*` rules and the story-page font override. The `.rows-related` rules stay: `OutletCoverage.vue` and `OutletTopicsLatest.vue` still use them.
- User decisions in this session: outlet card shows the outlet's article count instead of the date; "this is a data thing, it's okay" that almost all counts are 1 (the stories are ones the outlet just started covering); the story page card title became «Σχετικές ιστορίες» (my suggestion, the user said "do the changes"; not separately confirmed).
- My own calls: titles not underlined at rest (accent on hover), theme link underlined; hairline separators; clamp 3 lines with the full name in `title`.

## Verification (real)

- `npx nuxt typecheck` in `web/`: exit 0 after the refactor.
- Chromium headless (`playwright-core`, 1474×887): no console errors; clicks on Home name/theme, Μέσα name, story related name and theme, theme page, outlet, group all reach the right URL. Screenshots before and after for all six cards.
- Not run: `check:pointer`, `npm run generate`, Netlify preview, Firefox/Safari, phone width.
- I broke the Μέσα card once by deleting too much CSS; caught from a screenshot and restored (the diff now only removes the intended rules).

## Wrong paths to avoid

- Do not edit `web/i18n/locales/*.json`; `npm run sync` overwrites them.
- When removing CSS in `plegma.css` by a start marker and an end marker, check the range; mine covered 100 lines too many the first time.
- Headless timing: the page clock is `performance.now`; to see a transition in frames, scale `performance.now` and the CDP `Animation.setPlaybackRate` together (see the earlier handoff). The headless browser runs at about 8 fps here, so smoothness is not measured.

## Next session: transitions when a Plegma option is clicked (not started)

The user said only "we wanna work with transitions in general when we click plegma options". Nothing else is known: not which options, not what looks wrong. What exists in the code today (pointers only, I did not read these in this session beyond a grep):

- Ring tabs: `SegmentedControl` with class `orbit-ring-tabs` in `PlegmaStoryView.vue:61`, `PlegmaThemeView.vue:113` (outlets/groups/stance) and `OutletDetail.vue:214` (overview/topics/stories/people). Each tab switch changes the web in the map cell and the cards.
- Dive and leave: `app/utils/plegma/plegma-dive.ts`, `app/utils/home-leave.ts`, `app/composables/useSlashLeave.ts`, `stage/stage-draw.ts` (`diveInto`), `.plegma-dive-snap`, `.dive-fade` / `.is-leaving` in `plegma.css`, used by `pages/stories.vue` and `HomeToday.vue` (`is-leaving`).
- Card arrival: `PlegmaCard.vue` (the "cut" animation, `.is-cut`, `plegma-cut-a/b` keyframes in `plegma.css`); described in `docs/prompts/2026-11-18-card-arrival/handoff.md`.
- Day switch on Home: `PlegmaDayWeb.vue` (`OUT_MS`, `drawOutRing`, `fadeOld`), from commit `c5ff3f4`.
- The user's rules still apply (from memory, machine-local `/home/zafnitlab/.claude/projects/-home-zafnitlab-Documents-apotypos-demo-redesign/memory/MEMORY.md`): literal reading, no unrequested changes, options mocked on the real page first, screenshots/frames before and after, small commits, one branch per task, and `feedback-prototype-workflow-no-ce-loop.md` (no CE loop). Earlier asks about transitions: slower rather than quicker ("a tick quick"), no double ring, old picture fades out before the new one grows.

## Plausible next steps (the user chose none)

- Ask which Plegma options and which moments (tab switch, story click, theme click, day change) feel wrong, then record the current behavior in frames (page clock scaled, see above) and show it before proposing.
- Separate decision: push `claude/story-rows` and open a PR (it carries two unmerged branches below it), or merge those first.
