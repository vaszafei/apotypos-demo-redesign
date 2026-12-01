---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-20T15:48:39Z"
title: "Plegma transitions, part 4: story-to-story travel along the arcs is wrong (web vanishes, not travelling with the others in line); group page, leaves and day-web dive done"
summary: "Branch claude/plegma-dive-transition has 5 new local commits (group page redo, story and outlet leave, Home/Ιστορίες dot dive, story-to-story camera travel); the user looked at the last one in frames and says it is not good: the Plegma (web) is removed and the camera does not follow the arc with the other stories in line. That fix comes first."
keywords: ["plegma", "transitions", "story-to-story", "arc", "camera", "travel", "dive", "leave", "group-page", "nuxt", "handoff"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "First fix the story → story travel (a3197c4): keep the Plegma while travelling and move along the arc together with the other stories of the chain; then the remaining open items."
repository: "apotypos-demo-redesign (github vaszafei/apotypos-demo-redesign)"
repo_root_sha: "84524173"
branch: "claude/plegma-dive-transition (checked out)"
head: "a3197c4"
---

## What this session was

Resumed `handoff-3.md` (same folder). The user (short messages, English with Greek UI names) gave, in order: corrections to the group page; "the next one" twice (read by me as the next open item); "do the outlet page leave next"; "the next one" again (read as the dive of Home and Ιστορίες); a new request in the middle of that; and now this handoff with the instruction **to fix the story → story travel first**, because the frames show it is not good.

## The first fix (user's words, my reading)

User's message with this handoff: "first fix this as you can see that this is not good, plegma removed and not follow the arc and travel with them with the others in line", with a contact sheet of 9 frames (machine-local copy: `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/b7aa48ea-4011-47a2-8825-7ddb44dbccba/images/1.png`; the sheet I made is `.../scratchpad/s-sheet.png` in the same session folder, probably gone).

The original request (user, mid-session): "when from a story page we go to a story of the same theme, to travel to the other theme [sic: story/theme] through the connection they have".

What the frames show (verified by me): story A's web (dots, ring, names) disappears at the first frame of the route change, the world is empty and dim, a lit blue arc passes through it, the camera follows it, and story B's web grows only on arrival. The user's complaint, as I read it (**my inference, not confirmed**): (1) the Plegma, i.e. the web of story A, should not be removed at the start; (2) the camera should visibly follow the arc, and the other stories "in line" (the other stories on the theme's chain, between A and B) should be seen travelling with it, not an empty world. If this reading is wrong the user must say; the wording is ambiguous ("with the others in line" may also mean the related-stories list or the chain of stories).

How it is built now (commit `a3197c4`):
- `web/app/utils/plegma/plegma-world.ts` `arcRoute` samples the quadratic arcs of the chain (`arcsOf`, the theme's up to 25 largest coded stories ordered by first day, `sign` alternating) from story A to story B (same geometry as `arcOf` in `stage/stage-core.ts` line ~137).
- `web/app/utils/plegma/plegma-camera.ts`: `PlegmaFlight.path`, `poseOnPath` (camera frames the moving point of the path, zoom from `poseAt`), `flightAlong` (duration scaled by path length, max 3200 ms).
- `web/app/components/plegma/PlegmaStage.vue`: `fly(was)` uses the route when the previous flight is not running, both focuses are stories of the same issue, `plegma.compare === null`; the watcher passes the old focus.
- `web/app/plugins/plegma-leave.client.ts`: no leave hold for story → story (so the page swaps at once).
- Why the web vanishes: the stage draws the web only for the focused story (`stage-articles.ts`, intro in `stage-draw.ts` ~line 175 waits for `INTRO_AT` of the flight and `plegma.region`); on a focus change story A is no longer in focus and the world frame is the dim dust with the arcs of the theme. The cards and the title swap at once because the page component changes.
- Not done and probably needed: keep A's web (or a picture of it) until the camera has left, draw the other chain stories as dots/small webs while the zoom is out (the dip in `poseAt` zooms out with distance; at the dip the stories may be below `PLEGMA_FAR_MIN`/draw-level thresholds so they are not drawn at all: check `drawLevel` in `plegma-world.ts`), and maybe pass through the in-between stories at a slower speed.
- Unverified: multi-arc routes (A and B several arcs apart), stories not on the chain (falls back to the straight flight), reverse direction, the pair (compare) case, 60 fps.

## State of git (verified at the end)

- Branch `claude/plegma-dive-transition` at `a3197c4`, **local, not pushed, no PR**. No tracked file uncommitted (only untracked `docs/prompts/...`, including this file). It is stacked on other unmerged branches and carries PR #185's group page (see `handoff-3.md`), so a PR from it carries all of them.
- `git stash list`: `stash@{0}: On plegma-transition: wip plegma-transition dots-draw intro (recruit step missing)` is not from this work; do not drop or apply it without asking.
- Commits of this session, oldest first (read `git show <sha>`):
  1. `4d1ce67` group page: outlets table is the left column (2 of 12 parts, only Μέσο and Άρθρα fit; `#`, news share, clickbait and the stance bar columns removed), legend of Θέματα under its list, the ring is the share of the outlets (arcs via `plegma.themeGroups`) with a tab Μερίδιο μέσων / Στάση (stance via `plegma.stance`, only when at least 30 rated articles), the days card is a `LinesChart` with a line for each outlet; stance names now drawn on every ring of arcs (`stage-theme.ts`); new keys `group.ring.*`, `group.daily.*` in `docs/redesign/prototypes/assets/messages-spread.js` (run `node scripts/build-messages.mjs` in `web/`; the locales JSON is generated).
  2. `7d4b519` story page leaves like a theme: ring and names empty (`stage-articles.ts`, `emptied`, `namesLeft`), cards fade (`is-leaving` on `PlegmaStoryView.vue`), plugin hold for kind `story`.
  3. `d5d061b` outlet page leaves: `leaving` prop on `OutletArticleWeb.vue` and `PlegmaDayWeb.vue` (ring empties, names go), `is-leaving` class, `.outlet-period` fade, plugin hold for kind `outlet`.
  4. `1a8f4d8` Home and Ιστορίες dive with the dot: `utils/plegma/plegma-dive.ts` rewritten (copy of the web with a hole fades in place, a DOM dot stays, `plegma.diveFrom` handed to the stage), `stage-draw.ts` takes `plegma.diveFrom` (`st.dive.key` `s<id>`/`t<issue>`, `fill`), `PlegmaDayWeb.vue` `spotOf` returns `{x, y, r, fill}`, `stores/plegma.ts` `diveFrom`.
  5. `a3197c4` story → story travel along arcs (above). Note: `plugins/plegma-leave.client.ts` now skips the hold for story → story, which also removed the nice leave for that case; the first fix may need it back in some form.

## Decisions: whose they were

User's (explicit): the group page layout and ring corrections (table on the left with flex 2, legend under, ring = share of outlets with a stance tab styled as on the outlet page, days = line chart of articles per outlet); forget phone; "use the dot dive" for Home and Ιστορίες (answer to my question); do the outlet leave; story → story of the same theme should travel through "the connection they have"; now: the current result is not good.

My own calls (not confirmed): "the next one" = next open item; the connection = the dashed arc of the chain; skipping the leave for story → story; the table columns cut to two for width; one color slot for all outlet arcs on the group ring; the Home dive dot is filled (Home) or gray ring (Ιστορίες, `names` mode) and goes to the center of the free area, radius 9 for a theme; 3200 ms cap on an arc flight; story leave for every story exit except story → story.

## Verification (real, with limits)

- `npx nuxt typecheck` in `web/`: exit 0 after each commit. `node --test scripts/*.test.mjs`: 185 pass, **5 fail** (the same 5 as before this work: tab-slide tests and one article-sector test).
- In-page measurement: outlet leave on Θέματα (class set at about 50 ms, cards at 0.01 opacity by 300 ms, route before 500 ms); Home dot dive (route at about 0.5 s, overlay layer handed to the stage at about 1.25 s, 3 runs); clicks on Ιστορίες story, Home theme and Ιστορίες theme reach their page with no errors.
- Screenshots in headless Chromium at 1474×887 (and 1280, 1912, 1440 for the group page). Frames taken with `page.screenshot` in a loop have 150–400 ms latency per frame; do not read timing from them.
- **Not checked:** the user has not seen the group page, the leaves or the dot dive on their own screen (they saw the story → story frames and reject them); phone; Firefox/Safari; 60 fps; `check:pointer`, `check:stage`, `npm run generate`; a click on a dot on the day web (only list clicks); outlet leave on Πρόσωπα; the lines of `OutletPeerLinks` while an outlet leaves.

## Open, not done

- **First: fix story → story travel** (above).
- The dive from a group to a story or outlet is still a dissolve and a new web growing (not requested).
- The theme's own ring arcs still fade in on arrival; only the thin ring fills clockwise (offered, no answer); on the group page the ring is now arcs, so it fades in too, where before it filled.
- Some theme stories get no name when there is no room; names inside the ring can sit on lines near the center on the group page.
- Group page: phone width has no web (user said forget phone); the cards on the right clip their content at 1440 px (they scroll inside); the Στάση card is cut off by the 46% max height in a short window; unused model fields in `GroupDetail.vue` / `utils/group-detail.ts` and unused `group2.stories.*` keys.
- Decide push / merge: the branch is local and stacked; PR #185 is still open on GitHub and does not have the conflict fixes made on this branch; merge only on the user's word.

## Wrong paths / things that cost time

- Screenshot timing: use in-page `requestAnimationFrame` measurements (see `omeasure.mjs`/`dtime.mjs` style in the old scratchpad, machine-local, probably gone: `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/b7aa48ea-4011-47a2-8825-7ddb44dbccba/scratchpad/`). Headless Chromium path: `~/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` via `executablePath`; Playwright from `web/node_modules/playwright-core`.
- `scripts/build-messages.mjs` is in `web/scripts/`, not the repo root.
- The outlet page draws its web inside the page (`OutletArticleWeb.vue`, `PlegmaDayWeb.vue`), not on the stage; stage fixes do not reach it.
- A story → story test that worked: `/story?id=7931`, click the second link in `.plegma-orbit .orbit-left a[href*="/story?"]` (goes to `/story?id=9771`).
- Do not edit `web/i18n/locales/*.json` (generated).

## References

- `docs/prompts/2026-11-20-plegma-transitions/handoff-3.md`, `handoff-2.md`, `handoff.md`: earlier parts (theme dive and leave, group page, stage structure).
- `web/app/components/plegma/PlegmaStage.vue` `fly` (line ~47) and the focus watcher (~line 150); `web/app/utils/plegma/plegma-camera.ts` (`poseAt`, `poseOnPath`, `flightAlong`); `web/app/utils/plegma/plegma-world.ts` (`arcsOf`, `themeCore`, `arcRoute`, `drawLevel`, `PLEGMA_FAR_MIN`); `web/app/utils/plegma/stage/stage-draw.ts` (focus handling, intro gate, arcs of the themes in view around line 300); `stage-articles.ts` (the story web: only for the focused story).
- Machine-local memory: `/home/zafnitlab/.claude/projects/-home-zafnitlab-Documents-apotypos-demo-redesign/memory/MEMORY.md`, especially `feedback-plegma-transitions.md` (leave first; the dot is the story; staggered reveals; local build then the user evaluates), `feedback-prototype-workflow-no-ce-loop.md`, `feedback-card-layout-preferences.md`.
- Project rules (`CLAUDE.md`): one branch per task, small commits, report real commands and measurements; the user stopped the CE loop for prototype work.

## Plausible next steps

One path: ask the user one short question if the reading above is doubtful (what "with the others in line" means: the other stories of the theme's chain drawn along the arc?), then rework story → story so story A's web stays until the camera has left, the chain's stories are drawn while the camera follows the arc, and B's web grows on arrival; show frames (in-page timing for speed) and let the user judge on their screen. After that, the open items one at a time, and the push/PR decision separately.
