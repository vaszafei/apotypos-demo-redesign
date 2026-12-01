---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-20T17:00:00Z"
title: "Home day web (Επικαιρότητα Plegma): ring, size, 40 stories, day transition done and committed locally; next is work on cards"
summary: "The Home day web got a bottom-start ring, 15% smaller size, a one-color ring fix, 40 stories with every theme and a slower empty-then-fill day transition (commit c5ff3f4, local only); the next session is for work on cards, which the user has not named yet."
keywords: ["home-day-web", "plegma", "ring", "day-transition", "cards", "nuxt", "handoff"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Work on cards of the web app; the user will say which cards. The Επικαιρότητα web itself is finished except for pushing/merging."
repository: "apotypos-demo-redesign (github vaszafei/apotypos-demo-redesign)"
repo_root_sha: "84524173"
branch: "claude/home-day-ring-start (checked out)"
head: "c5ff3f4"
---

## What this session was

The user (short messages, Greek and English) worked on the web of the day under «Η επικαιρότητα» on Home (`web/app/components/home/HomeToday.vue` with `web/app/components/plegma/PlegmaDayWeb.vue`). The session started from the handoff `docs/prompts/2026-11-20-home-hero-stats/handoff.md` (Home hero), but the task was the day web, not the hero. The user's rules from earlier sessions still apply: literal reading, no unrequested changes, screenshots before and after, small commits, options mocked on the real page first.

## State of git (verified at the end)

- Branch `claude/home-day-ring-start` at `c5ff3f4`, **local only, not pushed, no PR**. One commit holds everything below; the user asked for "commit locally" and did not say push or merge.
- The branch was cut from `claude/home-search-simple` (`cc12d85`, the Home hero's last round: no search button, new placeholder), which is **pushed but not merged into main**. A PR from this branch would carry `cc12d85` too. `main` = `dd11f01` as of the earlier handoff.
- No tracked changes are uncommitted. Untracked files under `docs/prompts/` are old handoffs and prompts (not touched), plus this file.
- The dev server on port 3000 (`npm run dev` in `web/`, Node 22, started by an earlier session) was running at the end and serves the working tree. CSS under `docs/` shows in Nuxt only after `npm run sync` in `web/`; none of this work touched `docs/`.

## What the commit changed (read the diff `git show c5ff3f4`, not this list, for detail)

All in the three files `web/app/components/home/HomeToday.vue`, `web/app/components/plegma/PlegmaDayWeb.vue`, `web/app/utils/plegma/plegma-day.ts`.

- **Ring start and size (user's asks):** the web gets `:ring-start="0.5"` (bottom edge, arcs run on to the left, as `2d71d6b` did for story, theme and outlet webs) and `:zoom="0.85"` (ring 623 px to 531 px at 1920×1080, measured from pixels). The Ιστορίες page keeps its ring at the top; that was an earlier decision (`web/app/utils/plegma/plegma-ring.ts`).
- **Outlets order (user's ask):** already largest first (`dayOutlets` in `HomeToday.vue`); nothing changed. With the new start, the largest outlet is at the bottom-left and the smallest at the bottom-right.
- **"Why is the ring one color" (user's question):** a bug that was already there. An arc as short as its two gaps (the smallest outlet, drawn last) had no length, and `sweepParam` turns an empty arc into the full circle in that arc's color (gold), covering all the other arcs. The arc is now not stroked (its name stays). Look at the `if (Math.min(from + span - pad, sweepFrac) > from + pad)` guard in `arcs`.
- **Stories shown (user's question, then "lets go 40"):** `PLEGMA_DAY_STORIES` 14 to 40 in `plegma-day.ts`. For 27 Oct the list has 380 stories and the web showed 14 (30% of the articles); 40 gives 48%. On 28 Sep the 3rd biggest story (Καιρός) was missing because the web also kept only the 7 largest themes (`PLEGMA_DAY_THEMES`): that cap was removed (my fix, the user said "you did well"). Every theme with one of the 40 stories is now drawn: 19 themes on 28 Sep, with overlapping theme names in the middle of the web (known cost, see open points).
- **Day transition (user's asks):** the old design faded a bitmap copy of the whole canvas, ring included, over the new web (two rings). Now: the old picture fades without its ring (`fadeOld` erases the ring band from the copy), the old ring empties in the direction it filled (`drawOutRing`, early branch in `draw`), then the new web grows and its ring fills (`startGrow(OUT_MS)`). The user said it was a tick quick, so `OUT_MS` is 520 ms (was 380) and `:grow-ms` in `HomeToday.vue` is 1400 (was 1000). The "tick" values are my choice. A switch while the ring is filling empties from the point it had reached (`outHi`).

## Verification (real, not planned)

- `npx nuxt typecheck` in `web/`: exit 0 on the final tree (before the commit).
- Chromium headless (`playwright-core` with `chrome-headless-shell` 1243), 1920×1080: no console errors on Home, on a day switch, or at 28 Sep. The transition was judged from 16 frames with the page clock and animations slowed to 0.22× (frames at set virtual times), not from watching it at real speed; the user watched it on their screen and asked for it slower. The headless browser runs at about 8 fps here, so smoothness is not measured. Main-thread tasks of 60–95 ms at a day switch are the same before and after this work.
- Not run: `check:pointer`, a production `npm run generate`, Netlify preview, Firefox/Safari, widths other than 1920 and 1474, phone width.

## Known open points (the user did not choose)

- With 40 stories and every theme, the center of the web is busy and theme names overlap on days with many themes (28 Sep). I suggested labeling only the 7 biggest themes plus the one hovered, and drawing all the stories; the user did not answer that. Cap 30 instead of 40 was offered and not tried.
- The tiny outlets at the bottom-right (about 10 on 27 Oct) have no visible arc now (zero-length), only a name line.
- The same ring code serves the Ιστορίες and outlet pages (`PlegmaDayWeb.vue` is shared): the zero-length-arc guard also applies there; I did not look at those pages.
- The commit is one commit for six changes (the hunks share files and lines); I had offered separate commits and it was not practical.
- Branch not pushed; PR not opened; `claude/home-search-simple` still unmerged.

## Wrong paths to avoid

- Do not read "sorted by most articles" as a missing sort: `dayOutlets` already sorts descending; the order only looked odd because the ring started at the top.
- Do not hunt for a second ring layer or a CSS ring: the gold ring was a single canvas stroke (verified by hiding the day canvas: 0 gold pixels left, and by logging `ellipse` calls).
- Headless timing: the page clock is `performance.now`; to see the transition in frames, scale `performance.now` and the CDP `Animation.setPlaybackRate` together (an earlier attempt with `page.clock` gave unreliable frames).

## References

- `git show c5ff3f4` (three files; the transition code is `OUT_MS`, `drawOutRing`, the `watch(() => storiesKey(...))` block and `fadeOld` in `PlegmaDayWeb.vue`).
- `docs/prompts/2026-11-20-home-hero-stats/handoff.md` (the Home hero state, branches, `npm run sync`, wrong paths of the hero).
- Machine-local memory: `/home/zafnitlab/.claude/projects/-home-zafnitlab-Documents-apotypos-demo-redesign/memory/MEMORY.md`, especially `feedback-card-layout-preferences.md` (cards: generic titles, never move/stretch/match unasked, show all data and scroll inside, no decoration), `feedback-plegma-never-in-a-card.md`, `feedback-prototype-workflow-no-ce-loop.md`, `feedback-rectangular-controls.md`, `project-open-threads.md`.
- Machine-local test scripts (may be gone): `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/00f7fb76-dcd3-417f-86a4-3b707a4ed534/scratchpad/` (`day.mjs` screenshot of the day, `slow.mjs` slowed day-switch frames, `ring.py`, `d28.mjs` for 28 Sep).

## Cards: what is known

The user said only "work with some cards i want" and will name them. Nothing about which cards is known. The Home day has one card, the list «Ιστορίες και θέματα της ημέρας» (`web/app/components/home/DayStoryList.vue`); other cards are on the story, theme, outlet and group pages (`web/app/components/story`, `outlet`, `group`, `topic`). The card cut (arrival) is described in `docs/prompts/2026-11-18-card-arrival/handoff.md`.

## Plausible next steps (the user chose none)

- The cards the user names: ask which, check the rules in `feedback-card-layout-preferences.md`, show a screenshot of the real page before changing, one branch per task.
- Related to this work, only if the user says so: push `claude/home-day-ring-start` and open a PR, or merge; settle the crowded theme names.
