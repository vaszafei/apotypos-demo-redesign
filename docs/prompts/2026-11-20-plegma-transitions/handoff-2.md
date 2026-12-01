---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-20T14:29:56Z"
title: "Plegma transitions: theme dive (dot becomes the story), theme/Μέσα leave, story names on theme open — done locally; next: finish Μέσα, other leaves"
summary: "Branch claude/plegma-dive-transition (7 local commits on top of claude/story-rows) makes a theme page leave cleanly (cards fade, ring empties), dives the picked story's dot to the story center, shows story names with the dots on theme open, and fades Μέσα screens before a story/theme/outlet opens; the user approved the theme part and asked to continue with the Μέσα pages."
keywords: ["plegma", "transitions", "dive", "theme", "media", "leave", "story-names", "nuxt", "handoff"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Continue the Plegma transitions: check the rest of the Μέσα screens and the gap after the fade, then decide with the user whether story/outlet pages should leave the same way. Show frames before changing anything."
repository: "apotypos-demo-redesign (github vaszafei/apotypos-demo-redesign)"
repo_root_sha: "84524173"
branch: "claude/plegma-dive-transition (checked out)"
head: "6e10e21"
---

## What this session was

Resumed `docs/prompts/2026-11-20-plegma-transitions/handoff.md` (story-rows done, transitions unspecified). The user (short messages, English with Greek UI names) then said: opening a story from a theme is ugly; they wanted the ring to unfill and disappear first, then a correct dive; and the Μέσα tabs should fade out before navigating to the Plegma world page. They asked for an audit of whether the Plegma is structurally right, with reasons and fixes.

## State of git (verified at the end)

- Branch `claude/plegma-dive-transition` at `6e10e21`, cut from `claude/story-rows` (`0893d6c`). **All local, not pushed, no PR.** The user said "here locally" and "then i evaluate". It sits on top of two unmerged local/pushed branches (`claude/story-rows`, `claude/home-day-ring-start`, `claude/home-search-simple`), so a PR from it carries all of them.
- No tracked changes uncommitted. Untracked files under `docs/prompts/` are old handoffs plus this folder.
- `git stash list` shows `stash@{0}: On plegma-transition: wip plegma-transition dots-draw intro` — **not made in this session**; do not drop or apply it without asking.
- The dev server on :3000 (Node 22, `npm run dev` in `web/`) was running and serves the working tree.

## Commits of this session (read `git show <sha>` for detail)

1. `6cf1fd6` leaving a theme: new `plugins/plegma-leave.client.ts` (route guard that holds the route 360 ms while `plegma.leaving` is true), `utils/plegma/plegma-leave.ts` (timings, `ringEmptiedTo`), `leaving` in `stores/plegma.ts`, `ringOut`/`leaveAt` in `stage-state.ts` and `stage-draw.ts`, arcs emptied clockwise from `RING_START` in `stage-theme.ts` (names and center line fade in the first half), `.plegma-orbit.is-leaving .plegma-card` CSS in `plegma.css`, stage click ignored while leaving.
2. `5410076` + `6a2d470` dive: `diveInto` in `stage-draw.ts` no longer scales a bitmap ×3.4. The old frame (with a hole where the picked dot was) fades in place; the picked dot stays live (`st.dive`, `drawDive`), glides to the center of the map region and dissolves while the story web grows out of it. `st.diveSpot` now carries the dot radius; `centerRadius()` exported from `stage-articles.ts`; the intro waits `MOVE_MS * DIVE_HOLD`.
3. `4781e4f`, `739f7bc`, `6e10e21` story names on theme open: in `stage-theme.ts` (block before «The name of the story pointed at»). The dots now come in by story size (largest first; `gatherTo` in `stage-core.ts` takes an optional `order`; `arrivalOf`/`storyArrival` in `stage-theme.ts`), each name rises with its dot and goes after about 1 s, regular weight, whole title in lines of at most 190 px, kept inside the ring so it does not cover the outlet names.
4. `5670735` Μέσα: the guard also holds 280 ms when leaving a `backdrop` page (not `/stories`) for a story/theme/outlet; `.shell.is-backdrop.is-leaving #content > :not(.page-head)` and `.page-head-actions` fade in `plegma.css`; `layouts/default.vue` adds `is-leaving` to the shell.

## Decisions: whose they were

User's (explicit): ring unfills and disappears before the dive; the dot should be used, not a zoom + new Plegma ("explain" → then "lets try it"); dot move slower and smoother; no blue color on the dot while it moves (it stays grey); story names with the dots on theme open, "for a little", staggered ("not all at the same time, you know this is not real"), biggest story first then the rest graded, each name about 1.5 s, not bold, full title; "perfect" on the result; continue with Μέσα.

My own calls (not confirmed): 360 ms hold and 320 ms ring-empty; 240 ms card fade; 1400 ms dot move with smootherstep and 500 ms melt; the guard skips Back/Forward (a capture-phase `popstate` flag), reduced motion and a same-theme change; Ιστορίες keeps its own `useWebDive`; names are kept inside the ring so a story with no room has no name (about 8 of 12 show one in the checked theme); the outlet web also gets the largest-first order; `LEAVE_FADE_MS + 40` hold for Μέσα; the leave only runs from a theme or a `backdrop` page.

## Verification (real)

- `npx nuxt typecheck` in `web/`: exit 0 after each change.
- `npm test` (`node --test scripts/*.test.mjs`): 183 pass, **5 fail** (tab slide tests in `visitor-script`/`move`-style files and one article-sector test). The same 5 fail on `0893d6c`, so they are not from this work.
- Frames: slowed capture (theme → story, before/after), then real-time screencast at ~10 fps for the dive, the Μέσα Επισκόπηση → theme click, and the name wave. Smoothness at 60 fps was **not** measured; the user judged on their own screen.
- Not run: `check:pointer`, `check:stage`, `npm run generate`, phone width, Firefox/Safari, a click on a story **dot on the web** (same guard and dive path, not recorded), Μέσα screens other than Επισκόπηση, the outlet page after the dot-order change.

## Open, not done

- The other five Μέσα screens use the same guard but were not recorded. There is a ~0.9 s empty world between the fade and the new theme web (camera + the page measuring its region); the user was told, no verdict yet.
- `TopicWeb` (Επισκόπηση) only fades; no ring unfill there.
- Story and outlet pages do not leave with a fade/ring unfill yet (the guard runs only from a theme or a `backdrop` page). Home search and the nav tabs from a theme do use the theme leave.
- `diveFromDay` (`utils/plegma/plegma-dive.ts`, Home and Ιστορίες) still zooms a bitmap ×3.4; `diveInto` is now different. The user was told one owner of the dive would be cleaner; not merged.
- Some stories get no name on theme open when there is no room. Offered: allow overlap or a smaller font; no answer.
- Decide push/merge: this branch is local and stacked.

## Wrong paths / things that cost time

- Headless capture: Playwright wants chromium_headless_shell-1254, which is not installed; the scripts launch `~/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` via `executablePath`. Scaling `performance.now` + `setTimeout` + rAF at 0.1× gave a stalled dive (mixed clocks), so use the **real-time screencast** (`Page.startScreencast`, ~10 fps) instead.
- `.orbit-right` and `.orbit-subs` are `display: contents` on story/theme/outlet views, so `opacity` on them does nothing; fade `.plegma-card`.
- A story's name appeared huge during the dive because the pointer stayed on the row (`hoverStory`); `setLeaving(true)` now clears it.
- Do not edit `web/i18n/locales/*.json` (generated; `npm run sync`).
- Machine-local test scripts (may be gone): `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/fdebf2ec-c1a6-48bc-90a1-4c8901018ee0/scratchpad/rec.mjs` (screencast: `node rec.mjs <outdir> <url> <selector> <name> <ms>`) and `dive.mjs`.

## References

- `docs/prompts/2026-11-20-plegma-transitions/handoff.md` (previous handoff: story rows, pointers to ring tabs, dive/leave files, card arrival).
- Machine-local memory: `/home/zafnitlab/.claude/projects/-home-zafnitlab-Documents-apotypos-demo-redesign/memory/MEMORY.md`, especially `feedback-prototype-workflow-no-ce-loop.md`, `feedback-plegma-never-in-a-card.md`, `feedback-card-layout-preferences.md`.
- Project rules (`CLAUDE.md`): one branch per task, small commits, report real commands and measurements; the user stopped the CE loop for prototype work.

## Plausible next steps

One path: record the remaining Μέσα screens' leave in frames, show the user the gap after the fade, and ask whether story/outlet pages should leave the same way before changing anything. Separate decision: push and open a PR (it carries the stacked branches) or merge those first.
