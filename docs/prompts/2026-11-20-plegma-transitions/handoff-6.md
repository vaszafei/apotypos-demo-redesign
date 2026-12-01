---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-20T23:30:00Z"
title: "Plegma transitions, part 6: story and outlet moves follow the line; next: the other open items"
summary: "Story→related story now travels along the connection line with no zoom-out, lines arrive with the related card, lines are clickable; outlet→same-group outlet slides along its peer line. 5 local commits, not pushed, not yet judged by the user. Next session: the other open items."
keywords: ["plegma", "transitions", "story-to-story", "outlet", "peer-lines", "travel", "open-items", "handoff"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Continue with the other open items (the user's words: 'continue with the other open items'). Which item first is not decided: ask."
repository: "apotypos-demo-redesign (github vaszafei/apotypos-demo-redesign)"
repo_root_sha: "84524173"
branch: "claude/plegma-dive-transition (checked out)"
head: "b25f088"
---

## What the user asked this session (resumed from `handoff-5.md`)

1. Fix story page → related story (click in the left card «Σχετικές ιστορίες» or on the connection): it zoomed out and then a line appeared from the center; "follow the connection, to the related story".
2. Mid-turn: "when we arrive ... the other connections are appearing from start; in general the connections should appear when the card σχετικές ιστορίες appears".
3. "add click on the line to open the story", and "the same behavior in the outlets that are connected because are on the same group".
4. For outlets I asked how "follow the connection" should look (an outlet has no place in the world; its peer lines are SVG from its web to the rows of the «Ομοιότητα με τα μέσα του ομίλου» card). **The user chose "Webs slide along line"** over "dot glides along the line" and "keep current leave".
5. Then: handoff to continue with the other open items.

## Work done (local commits on `claude/plegma-dive-transition`, not pushed, no PR; the user has seen none of it on their screen yet)

- `1918c46` story → story: the camera follows the line (`web/app/utils/plegma/plegma-camera.ts` `travelAlong`, `level` flights: no zoom dip, soft cosine ease, 1000–2600 ms by screen length; `redirectFlight` keeps a level flight's path). `PlegmaStage.vue` `fly`/`travelLine`: uses the curve recorded in `st.links` (world coords, written by `stage-draw.ts` each frame at rest), else a gentle curve when the target is ≤ 3 screens away, else the old arc route / straight flight. `st.travel` draws the lit line during the flight.
- `a466100` a story's connection lines (and the travel line's fade) follow the «Σχετικές ιστορίες» card arrival: `stage-draw.ts` `linkIn` = landedAt + 3×110 ms, 14%→84% of 1100 ms (mirrors `PlegmaCard` order 3 and `plegma-cut-a` in `web/app/assets/css/plegma.css`).
- `162a1f8` story lines are hit-tested in `stage-pointer.ts` (`linkAt`, 6 px): hover lights (sets `plegma.hoverStory`), tooltip, hand cursor on `documentElement`; click navigates, keeping the line lit so the travel uses it. Lit and unlit lines now share one shape (`shapes` in `stage-draw.ts`) — before, lighting changed the bend and a click could open the wrong story.
- `e5d6f74` outlet peer lines (`web/app/components/outlet/OutletPeerLinks.vue`): an invisible hit path only outside the web (the web keeps its own hover), hover/open emits wired in `OutletDetail.vue`; svg raised to `z-index: 1`; lines fade in with the similarity card (`plegma-links-in` keyframes, `--i` = `similarOrder`). `.outlet-link-hit` added to the stage's `CAPTURES`.
- `b25f088` outlet → same-group outlet travel: `web/app/utils/plegma/outlet-travel.ts` (offer/start/arrive; old web picture + lit line overlays slide by −(B(t)−C) and fade; new `.outlet-map-web` slides by E−B(t); all animations share the click's `document.timeline` start time). `plugins/plegma-leave.client.ts`: for outlet→outlet with a line, start the travel and hold only `LEAVE_FADE_MS` (cards fade). Other outlet moves (search, Back, non-peer) keep the old leave.

## Verification (headless Chromium, dev server localhost:3000, 1474×887)

- `npx nuxt typecheck` exit 0 after each commit; `node --test scripts/plegma-camera.test.mjs` 9/9. Full `node --test scripts/*.test.mjs` NOT run (5 known failures before).
- Story 14 → 43: zoom 3.59 held (was dipping to 1.97). 44 → 5425 (~11 000 px): 2.4 s along the line, no zoom-out. Line clicks on stories 14, 2, 47 opened the expected story.
- Outlet Rosa.gr (default) → peer, by row and by line: old overlay and new web measured in step; no page errors. Headless mounts the new outlet page late (~65–90% into the 1 s slide), so the new web joins partway; not judged by eye — needs the user's screen.
- Debug hooks (`window.__st`, `__lk`) were added and removed; `grep -rn "__st\|__lk" web/app` → 0.

## Not checked / known limits

- Reduced motion, phone, Firefox/Safari, click during a running flight, compare pair, `check:pointer`/`check:stage`, `npm run generate`.
- Card arrival "/" cut animation (dark slashes) shows during story→story; it is the existing card-arrival look, not changed.
- Story lines exist only for coded stories (plus the lit one); far non-line targets (> 3 screens, e.g. from search) still use the zoom-dip flight.

## Other open items (from `handoff-5.md` and memory `project-open-threads`) — none chosen yet

- Related-stories matching rule for catch-all stories (shared single rare stem gives noise; asked whether to require 2+ shared words; no answer) — `web/app/utils/story-detail.ts` `relatedStories`.
- Dive from a group to a story/outlet is still a dissolve; theme ring arcs fade in on arrival; some theme stories get no name when no room; group page: no phone web, cards clip at 1440, Στάση card cut at 46% max height; unused fields in `GroupDetail.vue` / `utils/group-detail.ts`, unused `group2.stories.*` keys.
- In-between stories on an arc route are dim dots, not lit webs; story page leave is skipped for story→story.
- Branch is stacked on unmerged work and carries PR #185's group page; PR #185 is open without this branch's conflict fixes. Push/merge only on the user's word. Open PRs also: #181, #107 (must stay unmerged), #105, #93, #86, #1.
- `stash@{0}` (other work, "dots-draw intro") — do not drop or apply without asking.
- Larger jobs listed in memory: Πρόσωπα in Plegma (`docs/prompts/2026-11-16-prosopa-plegma/handoff.md`), Μέσα › Στάση tab, the ΟΗΕ pages never seen by the user.

## Orientation

- Read first: memory `feedback-plegma-transitions.md` (updated this session: follow the line, lines with the related card, outlet slide choice), `feedback-prototype-workflow-no-ce-loop.md`, `project-open-threads.md`.
- Test scripts (machine-local, may be gone): `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/2e308eb6-c387-4d77-8e9a-a921f1902184/scratchpad/` — `rec.mjs` (story flight log; needs a temporary `;(window as any).__st = st` after `createStageState()` in `PlegmaStage.vue`), `lineclick.mjs`, `olc.mjs`, `otr.mjs`. Gotcha: the stage canvas starts 64 px below the window top; add that offset when turning canvas coords into mouse coords.
- Plausible next step: ask the user which open item comes first, and whether they have judged commits `1918c46`…`b25f088` on their screen (feedback there comes before new work).
