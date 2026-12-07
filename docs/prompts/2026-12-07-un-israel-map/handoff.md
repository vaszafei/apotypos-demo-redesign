---
artifact_contract: "ce-handoff/v1"
created_at: "2026-12-07T20:30:00Z"
title: "Αναλύσεις › ΟΗΕ › Ισραήλ–Παλαιστίνη map: change the proportions, add transitions to the attacks layer, make the rings do more than colour the land"
summary: "The tab is a dotted equal-area world map with rings and lists (PR #239, open); the user rejects its proportions (Europe too small, Africa too big), the missing transition on the attacks layer, and ring hover that only recolours countries."
keywords: ["un-israel-palestine", "map", "projection", "proportions", "transitions", "rings", "hover", "plegma", "netlify-preview", "pr-239"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign/web"
resume_focus: "Fix the map proportions (Europe larger, Africa smaller), give the Θέμα→Επιθέσεις switch real transitions, and make a ring hover do more than recolour the land; check at 1440 and 1920 before saying done"
repository: "github.com/vaszafei/apotypos-demo-redesign"
repo_root_sha: "845241736ed44ba5d26a3871a5922fb530f2fd52"
branch: "claude/un-israel-plegma"
head: "b45ec34e3a8333b547b27b6e44a7fe269a0512b6"
worktree_path: "/home/zafnitlab/Documents/apotypos-demo-redesign"
---

# The map of Ισραήλ–Παλαιστίνη: three things the user rejected

## The user's latest message (their words, lightly cleaned; the swearing is theirs)

"we have to work on map, to change the proportions as I told before, the Europe it's so small, and Africa so big, this not helping. On the attacks tab there is no transitions. On rings mouse over, you just fucking colour the countries, only that, this is poor work and amateurish."

Earlier in the session (also theirs): "make the map bigger and fill the whole column, also the map is the new one that Africa is real size and bigger, but we want to be readable, so make better map"; "the labels are in wrong place, the rings are way big, the tabs have nothing to do with the new designs … why the fuck do you not see all that?" (about the 1920 px Netlify preview that I had not checked); "why you don't push the fix?" (it had been pushed, the preview was cached).

## What exists now (verifiable)

Branch `claude/un-israel-plegma`, HEAD `b45ec34`, pushed, PR #239 open (not merged), Netlify deploy preview passes: https://deploy-preview-239--apotypos-demo-redesign.netlify.app/un-israel-palestine/ . Working tree clean at capture. The page replaced the old hall/cards tab; the preview mock `/mock-il-g` is gone.

- `web/app/components/un/UnIsraelStage.vue` — the whole tab. Landmarks: `go` / `watch(zoom…)` (l.43–56) tween the SVG viewBox between the world and a region; `lit` (l.68) is the dimming used by day chips and ring hover; `arcShown` (l.97) draws the attack arcs; `landStyle` (l.106) colours the land per layer; `onRing` (l.198) is the ring hover handler; region names are `regionAnchors` (l.141).
- `web/app/utils/un-map.ts` + `un-map.json` (676 KB) — the map data. The world is a lattice of dots on land (pitch 4.3 map units), plus finer lattices per region (`zgrids`, `boxes`) and the capital of each country (`dots`). `UN_MAP_WORLD` is the crop of the world view.
- `web/app/utils/un-israel-map.ts` — row, region and day numbers; test in `web/scripts/un-israel-map.test.mjs`.
- `web/app/assets/css/plegma.css`, block `.un-il-*` at the end (`.un-il-land` l.876 only transitions opacity; `.un-il-arc` only opacity on hover).
- Messages `unil.*` (el + en) in `docs/redesign/prototypes/assets/messages-politics.js`; run `node scripts/build-messages.mjs` from `web/` after editing.

## The three complaints, each against the code

1. **Proportions.** The map is the Equal Earth projection, which is equal-area: Africa is drawn at its true area, Europe at its (small) true area. That was my choice, made from reading the user's earlier "Africa is real size and bigger" as "keep Africa true size". The user now says Europe is too small and Africa too big and that "this is not helping": the data is dense in Europe and the Middle East (46 + 20 speeches, tiny on screen) and sparse in Africa's big area. What the user wants instead has not been stated in numbers; it is my inference that they want Europe/Middle East magnified and Africa reduced relative to the true-area map (a non-equal-area projection, a lens around Europe–Middle East, or a weighted cartogram). The 1440 view of the world has Europe about 90 px wide.
2. **Attacks layer has no transition.** Switching Θέμα→Επιθέσεις (`?layer=attacks`) recolours the lattice and mounts the arcs at once: `arcShown` uses `v-if`, so arcs pop in; `.un-il-land` does not transition stroke or stroke-opacity. The overview has the pattern the user expects: `.un-edge` draws lines in with a dash offset over 0.9 s (`plegma.css` l.600–609, `UnHall.vue` `shown`/`drawn` sequencing: old curves leave first, dots move, new curves draw in after about 0.9 s), staggered reveals. Memory notes of the user's transition rules: leave first, staggered reveals, lines arrive with the related card ([[feedback-plegma-transitions]]).
3. **Ring hover only recolours the land.** `onRing` sets `regionOn` (world) or `hovered` (zoom), and the only effects are the `lit` dimming of lands and dots, the ring's own middle text, and in a zoom a land highlight. In the overview a ring hover also lights the dots, names them, and the list follows ([[project-un-speeches-upgrade]]). Not done here: a tooltip, names on the lit countries, the attack arcs of that region, the lists in the column following the region, camera movement.

## Decisions and constraints that still hold

- The user (theirs): the map is liked; the cards under the map were rejected; rings replace some right-column cards; body is one row with two columns, map 75%, column 25%; remove «Με τι πάει μαζί»; desktop only for now; rectangular controls, the layer is one button as on the overview, not a pill; no connecting lines in the speakers plegma; no black "selected" look ([[feedback-desktop-only-for-now]], [[feedback-rectangular-controls]], [[feedback-plegma-never-in-a-card]]).
- The user's working style here: they judge on the Netlify preview at their own window size (about 1916 px wide) and by screenshots; push small commits so they can look; check 1440 and 1920 before reporting; the preview can be cached (hard refresh).
- My own calls (not the user's): dots scale as a part of the lattice pitch; region names stand on their land (`UN_MAP_LABEL_SHIFT` moves the Middle East and Latin America names); rings 150 px high, side by side when the column is wide.

## Wrong paths already taken (do not retry)

Circular/radial plegma (rejected twice); a dot on every country over the map (crowded); outline-only map; cards under the map (insets); long leader lines from region names (messy, removed); keeping the equal-area projection as the answer to "Africa real size".

## Fragile or machine-local state

- The map is made by scripts outside the repo, in `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/ec5acc0d-a5eb-476e-8193-2a66442d9e23/scratchpad/mapscripts/` (`match.mjs` country→ISO, `build.mjs` outlines + capitals, `grid4.mjs` world lattice, `grid2.mjs` region lattices) with `mapdata/` (npm `world-atlas` 2.0.2, `world-countries` 5.1.0, `topojson-client` 3.1.0). Changing the projection means regenerating `un-map.json` with them (the Equal Earth formula and constants are in each script); `/tmp` can be cleared, so copy them into the repo (for example `web/scripts/`) before relying on them.
- The earlier mocks A–F are in `…/scratchpad/mocks-archive/` (machine-local, not in the repo).
- A dev server started by me may still run on port 3111 (`npx nuxt dev --port 3111`; do not `pkill -f` a pattern in your own command line).
- Handoff and report convention of this project: `docs/prompts/<date>-<name>/`; this file is untracked.

## Verification done and gaps

`npm test` 228 pass (a fixtures test failed once right after a build and passed on reruns, as noted before); `nuxt typecheck` and `nuxt generate` pass; Playwright screenshots at 1920×1000 and 1440×900 of the topic layer, the attacks layer and the Europe zoom; no console errors. Not checked: any transition (none exist), ring hover beyond recolouring, the Africa and Asia-Pacific zooms at 1920, mobile, English at 1920. There is no `report.md` yet for this task.

## Plausible next steps

One path: decide the proportions first (it changes the data and every label position), then the transitions, then the ring hover.
- Proportions, an exclusive fork to settle with the user before building: (a) a non-equal-area projection such as Miller or Mercator-like, (b) an equal-area map with a lens that enlarges Europe–Middle East, (c) a weighted cartogram where area follows speeches or minutes. Mock each on the real page with screenshots at 1440 and 1920 first, as the user's earlier rules ask.
- Transitions: old arcs/colours leave, then land recolours, then arcs draw in staggered (dash offset on `pathLength`), labels last; honour `prefers-reduced-motion`.
- Ring hover: more than colour, for example names on the lit countries, the attack arcs of that region, the column's lists following the region, a tooltip with the region's numbers.

Relevant skills: `compound-engineering:ce-prototype` or the user's rule of options-with-screenshots for the projection choice; `mattpocock-skills:diagnosing-bugs` is not needed.
