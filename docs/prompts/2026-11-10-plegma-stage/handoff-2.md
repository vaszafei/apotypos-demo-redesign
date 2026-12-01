---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-10T18:20:00Z"
title: "Plegma: U5 Home hero and U7 story view built; next is aesthetics, true article nodes and the empty space"
summary: "Home is a Nuxt page over the Plegma and the story page is an Orbit of cards (draft PR #147, 9016bdc); the user wants the Home hero more aesthetic, the picked story's nodes to be its articles, and the empty areas around the story's web fixed."
keywords: ["plegma", "home-hero", "story-view", "nodes-are-articles", "empty-space", "U6", "U8", "draft-pr-147", "handoff"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Improve the Home hero (the Plegma world, more aesthetic), make the picked story's web show its real article count, fill the empty space around the story's web in the story view; U6 (Home sections) is still missing"
repository: "vaszafei/apotypos-demo-redesign"
repo_root_sha: "845241736ed44ba5d26a3871a5922fb530f2fd52"
branch: "claude/plegma-stage"
head: "9016bdccab3c5ec40afc601cc5d9d842ff60c370"
---

# Handoff 2: Plegma after U5 and U7, before the aesthetic pass

Follows `docs/prompts/2026-11-10-plegma-stage/handoff.md` (U2 to U4; read it for the rules: stop and ask when a unit needs the user's judgment, merge only on "lets merge" with `gh api -X PUT`, `--body-file` for PR bodies, small commits, the user reviews the Netlify preview and sends screenshots, they cannot open localhost). The plan is `docs/plans/2026-11-10-1628-feat-plegma-world-map-plan.md`. Memory: `project-plegma-world-map.md` is stale (says U5/U7 next); update it.

## What the user asked for this handoff (their words, then my reading)

1. "fix and improve hero, as its the plegma world, it has to be more aesthetic". My reading: the Home hero (masthead, search, chips, figures over the map, `web/app/components/HomeHero.vue` and the Home drawing in `PlegmaStage.vue`) looks plain; they compared it with the old static hero (`docs/redesign/prototypes/assets/hero-field.js`, `home.css` lines 117 to 211).
2. "when we pick a story the nodes to be the number of articles". The user's question earlier was whether the highlighted nodes "display the truth" ("every node is an article type"). **They do not today**, and I told them so; this is their answer to the option I offered (I asked "do you want that?"): a dot per article for the picked story.
3. "sopme more upgrades" (unspecified; ask which).
4. "also check all that empty space and up and above of the plegma and on the right of that". The screenshot they attached is the story view at 1920x954: a large empty band above the web (between the title card and the web), a large empty area to the right of the web and the middle of the screen (between the web and the right-hand cards), and dashed arcs running through it. This is the layout of commit `6b86116`, where the free map region was cut to the left 40% of the width.

## Current state (all pushed on `claude/plegma-stage`, draft PR #147, not merged; PR body is current to 29cfa3f)

Commits since the first handoff: `8e61d28` U7 story view, `29cfa3f` U5 Home, `bfb6e9b` calmer map and flat cards, `6b86116` web at the left in a measured region, `9016bdc` Home colours and motion.

- **U7 story view (done, user-reviewed in screenshots, three rounds of feedback applied).** `web/app/components/plegma/` has `PlegmaStoryView.vue`, `PlegmaCard.vue`, `PlegmaDock.vue` and six card bodies; `web/app/composables/useStoryView.ts` holds the data code moved from the deleted `StoryDetail.vue`; `web/app/utils/plegma-story.ts` says which cards exist (no profile, i.e. October: three cards, no dock). Layout CSS is the "Orbit" block in `web/app/assets/css/plegma.css`: title top-left, two cards in a right column (`clamp(320px, 30vw, 440px)`), two cards bottom-left (306 px each at 1440), dock chips between. The view measures the free area (`.orbit-map`) and `stores/plegma.ts` `region` feeds the camera (`frameStory(..., region)`); region x is capped at 40% of the width (`REGION_MAX_X` in `PlegmaStoryView.vue`). Cards arrive after `plegma.landed` (set by the stage).
- **Map in a view (done).** `PlegmaStage.vue` has two canvases: the back one is CSS-blurred 1.4 px in a view (`.plegma-stage.is-view`), the front one has the crisp story, compared story, theme core, hovered story and arcs. Stories near the picked web are pushed out (`placed()`, `CLEAR_PAD` 30, `CLEAR_PUSH` 0.4); background stories draw as dots only. Story zoom is 2.4 (`PLEGMA_Z_FOCUS`).
- **U5 Home (hero done, sections missing).** `web/app/pages/index.vue` (page meta `plegma: true, hero: true`), `HomeHero.vue`, `GlobalSearch.vue` with a `hero` prop, `web/ported-pages.json` lists `index.html` for `/`. The pick of a story or theme in the hero search runs `web/app/utils/home-leave.ts` (text fades, the field moves up to the top bar, route changes at 240 ms, the stage flies, cards arrive after landing). The top-bar search is `disabled` and hidden on `meta.hero` pages. **U6 is not built: Home has no calendar, day card, topics card or quick access, so the preview of Home is incomplete and PR #147 must not be merged as is.**
- **Home drawing (done in 9016bdc, but the user is not satisfied with the look).** Webs are the best stories that *began* in the latest week that has topics (`homeWebs` in `utils/plegma-world.ts`, `lastCoded` in `PlegmaStage.vue` `start()`), drawn with lines at `max(z, 1.1)`; all stories drift (`drift()`) and web dots wander; arcs and hover follow the drift. Why this was needed: the last seven days of the data are all October, which has no topic, so every web was black; and a story that began long before the week pulled the framing out to a zoom where webs were specks.
- **Not started:** U6 Home sections, U8 theme view (`/topic` still has the old `TopicDetail.vue` chart page over the stage), U9 (the plan's arcs/neighbour flights partly exist: a click on a web flies; the view-transition skip between map routes is not written), U10 day stepping and compare, `report.md` for this stage, the `ce-compound` lesson, memory update.

## What a node is today (the truth the user asked about)

`dotsOf(articles)` in `web/app/utils/plegma-world.ts` (lines 71 to 72): 6 to 32 dots on a square-root scale, 32 at 600 articles; a picked story gets at least `PLEGMA_FOCUS_DOTS` = 8. Positions and lines come from `webShape` seeded by the story id; they mean nothing. Colour is the theme. The fixtures hold counts per day (`days` pairs in `stories.json`) and per outlet per day (`storyDetail.json` `t` triples), not individual articles, so "a dot per article" is a count, not real articles. The story with 21 articles shows 11 dots; the one with 1,183 shows 32.
Things the next agent must decide with the user, not assume: for a story with hundreds or thousands of articles a dot per article does not fit the web (the focused web ring is about 80 px of radius); either cap with "one dot is N articles" shown on the card, or let the web grow. The web must stay the same shape on Home, in the view and as a neighbour (KTD5 in the plan), so the true-count web would be for the picked story only. The `webOf` cache key is `${id}:${k}`; the Home hero dots stay as they are.

## Facts a fresh agent would get wrong

- The hero of the old static page roamed freely, turned from the text, swapped in a new story every ~20 s with a fade, and loose dots drifted and changed colour (`hero-field.js` header comment, lines 1 to 8). The new Home keeps every story at its permanent place (a user decision, R3 of the plan) and only draws drift on top. The user's question "why changed from the animation on html" was answered in the last turn: I replaced the old animation silently; I offered to bring back free roaming / steering around the text / 20 s story swap "as drawing only, without moving any story on the map". They did not answer that offer; this handoff's "more aesthetic" is probably it. Ask which parts.
- The masthead sits over webs (a web can sit under the title); the old hero kept webs clear of the text.
- Home framing uses `frameHome` at max zoom 1 and the best webs spread over the world's full height, so the zoom is about 0.5 and webs are drawn bigger than the world scale (`zw`); loose dots at that zoom are grey for October stories (no topic).
- `ctx.filter` is not used for the blur on purpose (Safari): the back canvas uses CSS `filter`.
- In the story view the camera region is measured, so changes to card sizes move the web; changing `REGION_MAX_X` changes how far left it sits.
- `PlegmaStage.vue` names: `placed()` (push), `drift()` (Home motion). A local `at` array in the web loop shadows any helper named `at`.
- Tests: `npm test` 151 pass; `npx nuxt typecheck` clean at 9016bdc. `web/scripts/plegma-camera.test.mjs` asserts `cam.z === PLEGMA_Z_FOCUS`.
- Dev: `npx nuxt dev --port 3123` from `web/`; I stop it with `kill <pid from ss -ltnp>`. Playwright is `web/node_modules/playwright-core` with `/usr/bin/google-chrome`; my scripts are in the machine-local scratchpad `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/c5259dda-352e-42b2-988b-44b107c1319b/scratchpad/` (`shot.mjs`, `home4.mjs`, `home2.mjs` for the leave transition) and may be gone. The night theme is set with `localStorage 'proto-theme'`, not `data-theme`.
- Known not checked: reduced motion, Back/Forward, Safari, Firefox, the night theme after the card restyle, the Home to story flight after 9016bdc, phones (the layout under 1024 px is rough and deferred by scope). A hydration warning at 390 px also appears on `/media`, so it predates this work.

## Plausible next step (one path, in this order)

1. Ask the user what "some more upgrades" are and which parts of the old hero they want back (free roaming, steering from the text, story swap, loose dots that drift), and how the picked story's dots should show a count above a few dozen articles (cap with "1 dot = N", or grow the web).
2. Story view empty space: decide with the user how to use it (for example let the free map region take the whole space between the title, the bottom cards and the right column, with the web centred in it and larger; or place a second element there). Their screenshot shows the problem at 1920; check 1440 and 1036x646 too. The cards are at the edges, so the middle is empty by construction (`REGION_MAX_X` 0.4).
3. Hero: an aesthetic pass over `HomeHero.vue`, the Home drawing and `home.css` (masthead, search, chips, figures, webs clear of the text); screenshots first, per the user's preference (options mocked on the real page in the scratchpad).
4. Then U6 (Home sections) so Home can be merged, then U8 (theme view), U9, U10.

Skills that fit: `find-similar-component`, `nuxt-component`, `ce-code-review` before the PR leaves draft, `ce-compound` at the end. The user stopped the `/ce-work` loop for prototype work before (memory `feedback-prototype-workflow-no-ce-loop.md`): branch, small commits, early PR, their screenshots, options with screenshots first.

## References

- `docs/plans/2026-11-10-1628-feat-plegma-world-map-plan.md`: Key Decisions (they quote the user), KTD5 (a web's shape and dot count), KTD8 (cards), KTD13 (Home stage), units U5, U6, U9.
- `web/app/components/PlegmaStage.vue`: `draw()` (levels, crisp and back canvases, `placed`, `drift`), `targetCamera()`, `start()` (Home webs).
- `web/app/utils/plegma-world.ts` lines 48 to 56 and 71 to 114 (dot counts, `webShape`, `webOf`), `homeWebs`; `web/app/utils/plegma-camera.ts` (region, `frameHome`).
- `web/app/components/plegma/PlegmaStoryView.vue` (measure/region, slots), `web/app/assets/css/plegma.css` (Orbit and Home blocks).
- `web/app/components/HomeHero.vue`, `web/app/utils/home-leave.ts`, `web/app/components/GlobalSearch.vue` (`hero`).
- Old hero for comparison: `docs/redesign/prototypes/assets/hero-field.js`, `home.css` 117 to 211.
- PR #147 (draft), Netlify preview `https://deploy-preview-147--apotypos-demo.netlify.app`.
- Untracked files that are not mine, leave them: `docs/prompts/2026-11-09-nav-icons/`, `docs/prompts/2026-11-09-nuxt-app/handoff-7.md` to `handoff-12.md`; `docs/prompts/2026-11-10-plegma-stage/` holds this handoff and the first one (untracked).
