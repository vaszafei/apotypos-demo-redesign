---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-11T11:58:00Z"
title: "Story page: cards done, the Plegma world's look is still not liked; upgrade it"
summary: "claude/story-articles has a node-per-article story web, a three-column card layout and hover answers on the map (9 local commits, not pushed); the user dislikes how the map looks and wants the whole Plegma world's aesthetic upgraded."
keywords: ["plegma", "aesthetic", "canvas", "story-view", "nodes-are-articles", "claude-story-articles", "handoff"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Upgrade the aesthetic of the whole Plegma world (the map canvas and its web, lines, ring, colors, motion). The cards are OK for now; leave them."
repository: "vaszafei/apotypos-demo-redesign"
repo_root_sha: "845241736ed44ba5d26a3871a5922fb530f2fd52"
branch: "claude/story-articles"
head: "90a85c471e64bcc8405250eba574a762a143e899"
---

# Handoff: the Plegma world's look, after the story-page work

The next session is meant to run on Opus. Branch `claude/story-articles` is cut from `main` (aefa47c, the merge of PR #147), has 9 local commits (`git log origin/main..HEAD`), is **not pushed and has no PR**: the user wants to review before the PR opens, and asked to change the aesthetic first.

## What the user asked for (their words, then my reading)

Latest message, with a screenshot of the story web (a ring, a cloud of small colored nodes inside it, green lines leaving the top-right of the ring):

> "still dont like the aesthetic of the plegma, i see in the center something blur, the lines are on the circle ... to try with opus, to upgrade all the plegma world. the cards are okay for now"

My reading (unverified, they did not explain further):
- "something blur in the center": the middle of the web looks hazy. Candidates I did not confirm: the back canvas has a CSS `filter: blur(1.4px)` in a view (`web/app/assets/css/plegma.css:7`), and other stories' dots are pushed away but can still sit under the web; the sunflower layout is densest at the center and nodes are translucent (alpha 0.62 to 0.96), so overlaps muddy it; the first node is drawn 1.5x. Check by screenshotting with the back canvas hidden and with `ALPHAS` at 1.
- "the lines are on the circle": the same-theme lines start at `edge = R * 1.12` while the ring is at `R * 1.2 + 6`, so they begin inside the ring and cross it, looking attached to the circle; the web's own curved edges also run to the rim. Either start them outside the ring, or drop the ring, or let them leave from the story's own node.
- "upgrade all the plegma world": Home hero and theme view are Plegma too, not just the story web; the user's scope word was "all", so ask whether Home is in scope before touching it.

## The user's aesthetic history (all from this session unless noted)

- Dislikes: total black (so no-theme stories and webs are a soft gray, `mute`), "confetti" (bright per-group colors on every node), the highlight blob/wash behind the web (built, then removed on request), a white/opaque look.
- Wants: discreet, "Gen X" feel; curved, non-straight lines; a "little circular entropic moving" of the nodes; a thin circle ring around the web with nothing inside (they asked for it back); more room right of and above the web; the "wow" hover answers (built).
- Said "you had to pick other colors" when I first made nodes a single theme color. They want several group colors, just a calmer family, not one color.
- Said not to test with the 3,219-article story. Test with the stories below.

## Current state

Done and user-seen in screenshots (cards and layout, user said "cards are okay for now"):
- Three-column card layout around a free map cell, title card on its own full-width row (never truncated), translucent glass cards, donut with rounded pieces (`GroupSunburst` `rounded`), "Ιστορία στον χρόνο" line chart, stance/people/how arranged on the right.
- Back button and the Μέσα / Ιστορίες path hidden on the story page (desktop).

Built, the user does not like the look of the map part:
- One node per article of the picked story (`web/app/utils/plegma-articles.ts`): sunflower layout in order of day, center = first article; cap 250 nodes (`PLEGMA_NODES_MAX`), above it a node stands for several articles (`articlesPerNode`, note under the map). Each node carries day, outlet, group (`PlegmaArticle` in the store, set by `PlegmaStoryView` from `useStoryView().articles`). Tooltip on a node: outlet, group, day.
- `web/app/components/PlegmaStage.vue`: `layoutArticles` / `drawArticles` (nodes on small circles per node, `soften()` group colors toned down by `softInk`, time alpha ramp), `drawArticles` ring at `R * 1.2 + 6`, `wash()` removed, curved web edges (`bow`) on all webs, same-theme "spoke" lines in `draw` (largest 25 of the theme via `spokeSet`, plus the stories listed in the card of other stories, start angles spread by `* 2.2`, gradient, bend per target), a lit line (glow, flowing dashes, ring on target) when the pointer is on a story in "Άλλες ιστορίες του θέματος", and group/outlet highlight (`hlMix`, `matchNodes`: matching articles larger, pulsing, full group color, halo; others step back) driven by `plegma.highlight` / `plegma.hoverStory` / `plegma.related` in `web/app/stores/plegma.ts`.
- Colors: `cats` (theme slots) and `groupInk` (group slots incl. cat-0) are read from `--cat-N` tokens in `readTokens`; `mute` is `--text-secondary`.

Not started / not checked: Home hero look and the user's old "make Home hero more aesthetic" ask (handoff 2 of the plegma stage in `docs/prompts/2026-11-10-plegma-stage/handoff-2.md`, items 1 and 3), theme view, U6/U8-U10 of the plan, reduced motion, Safari/Firefox, phones (under 1024 px the layout is stacked and rough), a PR/Netlify preview.

## Authoritative references

- `web/app/components/PlegmaStage.vue`: all canvas drawing; `draw()` order (dots, webs, arcs, spokes), two canvases (back one CSS-blurred in a view, front one crisp). Names: `placed()` (pushes stories off the picked web), `drift()` (Home only), `arts` (article layout state), `lineMix` / `hlMix` (eased hover state).
- `web/app/utils/plegma-articles.ts`: sunflower web, caps, `matchesHighlight`; `web/app/utils/plegma-world.ts` (old dot webs for other stories, `webShape`, `drawLevel`, arcs); `web/app/utils/plegma-camera.ts` (framing; the picked web's radius is `articleRadius` of the map region, `PlegmaStoryView.vue` `measure()` sets the region with `REGION_SIDE` 380 and gaps 44).
- `web/app/assets/css/plegma.css`: stage and the Orbit grid; the cards are in the second half. Leave the cards.
- Plan and decisions: `docs/plans/2026-11-10-1628-feat-plegma-world-map-plan.md` (Key Decisions quote the user: one fixed world map, Plegma replaces story and theme pages).
- Old hero for comparison: `docs/redesign/prototypes/assets/hero-field.js`.
- Memory `project-plegma-world-map.md` was stale (said U5/U7 next); I updated its status line, see the index.

## Facts a fresh agent would get wrong

- Locales are generated: `web/i18n/locales/*.json` is gitignored and built from `docs/redesign/prototypes/assets/messages-*.js` by `npm run sync`. New keys this session are in `messages-spread.js`: `story.time.title`, `story.nodes.one`, `story.nodes.many`, `story.nodes.per`. Run `npm run sync` (or `npm run dev`) after editing them.
- The fixtures have no per-article titles, only counts per day and per outlet per day (`storyDetail.json` `t` triples), so a node knows its day, outlet and group, never a headline. All stories agree between `stories.json` and `storyDetail.json` (tested).
- The "Άλλες ιστορίες του θέματος" list is by title words and day shape across all stories (`relatedStories`), not strictly same theme; the lines are to the theme's largest 25 plus these.
- Stories from 1 Oct on have no theme (`coded` false), no stance/how/people: no theme lines (a user decision), and the middle cards are absent.
- The canvas can't be styled with CSS tokens: colors are read in `readTokens` and re-read on theme change (`prefs.theme`).
- `GroupSunburst` `rounded` and its `hover` emit are used only by the story view; the Ιδιοκτησία page uses it unchanged (it is pixel-compared to the static prototype).
- Wrong paths: a single theme color for all nodes (rejected), a wash/blob highlight (rejected), truncating the title with an ellipsis (rejected twice).

## Verification

- `npm test` (from `web/`): 157 pass. `npx nuxt typecheck`: clean at 90a85c4.
- Screenshots at 1920x954, 1440x900, 1280x720; night theme once. The user's screen is about 1920 wide.

## How to see it

- Dev: `npm run dev -- --port 3123` from `web/` (it runs `sync` first). The user can't open localhost; send screenshots.
- Playwright: `web/node_modules/playwright-core` with `/usr/bin/google-chrome` (`args: ['--no-sandbox']`). My helpers lived in the machine-local scratchpad `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/b9a909c5-c83d-499c-99f4-9d01e893106d/scratchpad/` (`shot.mjs <id> <out> [w h]`, `hover.mjs`, `wow.mjs`) and may be gone. Night theme: `localStorage 'proto-theme'` = `night`, not `data-theme`.
- Test stories (`/story?id=`): 24 (173 articles, coded theme, labelled: stance, people, how, 11 groups), 6523 (44), 20 (6), 7783 (502, no theme, capped), 4502 (3,219, stress only). Also `/` for Home.

## Plausible next step (one path)

1. Take the user's two named defects first: find and remove the haze in the web's center, and make the lines not sit on the ring. Mock 2 or 3 looks with screenshots on the real page before committing (the user's stated preference: options with screenshots, small commits, no CE loop).
2. Then the wider aesthetic pass over the stage (webs of other stories, dots, background blur, arcs, motion), and ask whether Home is in scope. Keep the "wow" hover answers and the cards as they are.
3. Commit small; when the user is happy, push and open the PR (`gh`, `--body-file`), end commits with the attribution line from the session reminder.

## Branch hygiene

Untracked files that are not mine, leave them: `docs/prompts/2026-11-09-nav-icons/`, `docs/prompts/2026-11-09-nuxt-app/handoff-7.md` to `handoff-12.md`, `docs/prompts/2026-11-10-plegma-stage/`. This file is new and untracked too.
