---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-10T15:25:52Z"
title: "Plegma world map: U2, U3, U4 built (draft PR #147); U7 story view next"
summary: "The layout generator, the world and camera code and the persistent stage are on claude/plegma-stage as draft PR #147; the story view with its Orbit cards (U7) has not started, and the stage still shows behind the old chart pages."
keywords: ["plegma", "world-map", "nuxt", "U7", "story-view", "cards", "PlegmaStage", "draft-pr-147", "handoff"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Build U7, the story view: Orbit cards (four headline cards, dock) over the stage, replacing StoryDetail.vue's chart page; decide first whether to hide the stage on /story and /topic until then"
repository: "vaszafei/apotypos-demo-redesign"
repo_root_sha: "845241736ed44ba5d26a3871a5922fb530f2fd52"
branch: "claude/plegma-stage"
head: "a9b48a10df2137c77644a513aac086805f41d739"
---

# Handoff: Plegma world map after U2 to U4, before U7

Supersedes nothing; it follows `docs/prompts/2026-11-10-plegma-prototype/handoff-2.md` (read that for the user's decisions and the U1 picks). The user's rule from the plan stands: stop and ask when a unit needs their judgment, merge only on "lets merge" (`gh api -X PUT`, `gh pr merge` fails here), `--body-file` for PR bodies, small commits, their screenshots (they cannot open localhost).

## What exists now (all pushed, branch `claude/plegma-stage`, draft PR #147, not merged)

Commits on top of `claude/plegma-prototype` (the branch also carries the plan and U1 docs, because they were never on `main`): `c407bc6` U2, `466c72a` U3, `a5711d9` + `c460ba2` U4, `a9b48a1` the trailing-slash fix.

- **U2** `web/scripts/build-plegma-layout.mjs` (+ test): a place `[x, y]` for each of 7,491 non-generic stories in `public/data/plegma.json` (generated, git-ignored), called from `sync-prototype.mjs`. x = first day as days since the fixed epoch 2026-08-01 (stories that start on a data-block start are smeared back up to 6 days); y = seeded spread by id (the user's layout A).
- **U3** `web/app/utils/plegma-world.ts` (webs, dots by article count, theme colour slots, `arcsOf`, `themeCore`, `drawLevel`, `homeWebs`), `plegma-camera.ts` (regionBox, frameStory/Theme/Home/Pair, `poseAt` dive flight, `redirectFlight`, cut for reduced motion), `home.ts` (port of `Home.index`/`rangeInfo`/`outletsOf`, tested against `docs/redesign/prototypes/assets/home.js` in a vm), with tests in `web/scripts/`.
- **U4** `web/app/components/PlegmaStage.vue` (canvas in `layouts/default.vue` inside `ClientOnly`), `web/app/stores/plegma.ts` (`active`, `focus`, `day`, `compare`, `syncRoute`), `web/app/utils/plegma-route.ts` (`plegmaFocusOf`), `web/app/assets/css/plegma.css` (canvas fixed at `inset: 64px 0 0 0`, `z-index: -1`), `Tip.field` in the tooltip store and `is-field` in `ChartTooltip.vue`. `story.vue` and `topic.vue` carry `definePageMeta({ plegma: true })`. The layout hides the `.section-nav` list when `plegma.active` (the user asked for it).

## Not started

U5/U6 (Home as a Nuxt page), **U7 (story view, cards, dock)**, U8 (theme view), U9 (flights from search, view-transition skip between map routes), U10 (day stepping, compare). `docs/prompts/2026-11-10-plegma-stage/report.md` is not written; the PR body is the only account of U2 to U4. `ce-compound` lesson not written.

## What the user said this session

- "of course the sidebar have to remove on the specific page" (done).
- After looking at the Netlify preview of the story page, with webs over the old chart cards: "you must be kidding right? how this pass, or the positioning of the cards its in next step?" They were upset at how the preview looked. The cards' placement is U7. I offered two options and they have not answered: (a) hide the stage on `/story` and `/topic` until U7 so the preview shows no change, or (b) go straight to U7. Ask or pick (b) only if they say so.

## Facts a fresh agent would get wrong

- **A trailing slash.** Netlify redirects `/story?id=` to `/story/?id=`; the route path is `/story/`. The first version matched `/story` only, so focus was null and the preview showed Home's framing. Fixed in `plegmaFocusOf`; any new code that compares `route.path` must tolerate the slash. Dev and `serve` runs did not show it; check the deploy preview (`https://deploy-preview-147--apotypos-demo.netlify.app`, reachable with `curl`; Playwright's `networkidle` timed out on it) or `curl -sIL`.
- The stage is `z-index: -1`, behind the page, and `pointer-events: none`; hover and click are read on `window` and ignored when the target is in `CAPTURES` (`a, button, .dcard, .page-head, ...` in `PlegmaStage.vue`). U7's card shell must follow KTD8: cards take pointer events only on themselves, gaps pass through. The current `CAPTURES` selector list needs the new card classes.
- The old pages' opaque `.dcard` cards cover most of the stage; in the preview the stage shows in the gaps only.
- Utils use relative `.ts` imports (tests run them in node). Exported names are prefixed `Plegma`/`plegma`; `Box` clashed with `stance-labels.ts` in auto-import. Constants in `utils/` are auto-imported globally: prefix them (`docs/prompts/2026-11-09-nuxt-app/handoff-12.md`).
- Camera: story zoom 3, map region 50% x 50% top-left (`PLEGMA_REGION`), theme frames its ~25 largest stories (`themeFrameSet`), a far-apart pair returns `together: false`. Below zoom 0.3 stories under 12 articles are not drawn (`PLEGMA_FAR_MIN`, my call, for frame rate).
- Data limits are in `handoff-2.md`: all October stories are «Άλλα» with no stance/framing/section data, so the story view for them has three headline cards (days, outlets, related) and no dock.
- `pkill -f` with a pattern that matches the shell's own command line kills the tool shell (exit 144); a dev server started with `npx nuxt dev --port 3123` or `nuxt preview` (runs `serve` on port 3000) may still be running: check with `ss -ltnp`.

## Verification so far

`npm test` 145 pass; `npx nuxt typecheck` clean; no console errors on `/story`, `/topic`, `/media` in day, night, Greek and English (dev server) and on a `generate` build at 1920x961. Frame intervals (headless Chrome, software rendering, dev server): 1x CPU idle and three flights, median 16.7 ms, 1 frame over 50 ms per flight; 4x CPU, story-to-story flights 4 over 50 ms, flight into the 667-story theme median 33 ms, 6 over 50 ms (it was 66 ms, 40 over 50 before the far-zoom cut). Not checked: reduced motion, Back/Forward, a flight started while scrolled, Safari, Firefox, the Netlify preview after the slash fix (reload it).

## Plausible next step (one path)

U7 per the plan: extract the card bodies of `web/app/components/StoryDetail.vue` (208 lines; `StanceCard`, `GroupSunburst`, `BarList` per-outlet rows, `DiffList`, related list at its end) into components under `web/app/components/plegma/`, add `PlegmaStoryView.vue`, `PlegmaCard.vue`, `PlegmaDock.vue` and `web/app/utils/plegma-story.ts` (which cards exist, headline order: articles per day, outlets, how it was written, related stories; slots SLOTS in the U1 prototype, cards arrive after landing, 120 ms apart). Delete `StoryDetail.vue` only after a grep shows no importer. Test list: plan section U7. Send the user a screenshot of the map region against the real cards at 1440 and confirm the region size there (open question since U1).

Open questions for the user: hide the stage until U7 or not (above); the exact map region size; whether the 4x CPU frame rate is acceptable or a cached dot layer is wanted; the older items in `handoff-12.md`.

Skills that fit: `ce-work` for the unit, `nuxt-component`, `find-similar-component` (check `web/app/components` first), `ce-code-review` before the PR leaves draft, `ce-compound` at the end.

## References

- `docs/plans/2026-11-10-1628-feat-plegma-world-map-plan.md`: Goal Capsule, Key Decisions (they quote the user), KTD8 (cards), unit U7.
- `docs/prompts/2026-11-10-plegma-prototype/report.md`: U1 picks, measurements, what the prototype showed (governs where it differs from the plan).
- `docs/prompts/2026-11-10-plegma-prototype/handoff-2.md`: decisions and who made them.
- PR #147 body: what U2 to U4 contain and what is not checked.
- Machine-local: the U1 prototype under `.context/compound-engineering/ce-prototype/2026-11-10-plegma-flight/01-flight-and-layout/screens/001-plegma.html` has the `SLOTS`, `buildCards` and `paintCards` code for the four card slots and their arrival. Untracked files that are not mine: `docs/prompts/2026-11-09-nav-icons/`, `docs/prompts/2026-11-09-nuxt-app/handoff-7.md` to `handoff-12.md`; leave them.
- Memory: `project-plegma-world-map.md` in the project memory folder (updated this session).
