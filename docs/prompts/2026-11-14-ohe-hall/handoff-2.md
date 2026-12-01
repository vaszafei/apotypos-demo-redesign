---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-14T23:30:00Z"
title: "ΟΗΕ port: hall merged (PR #168); next = Θέματα sunburst card, Παλαιστίνη–Ισραήλ page, unchecked list; start without asking"
summary: "PRs #166, #167, #168 merged (main 4cf77cb). /speeches is a Nuxt page with the UN hall as the Plegma. The user asked that the next session starts working at once; the three next steps are decided."
keywords: ["ohe", "speeches", "un-hall", "un-israel-palestine", "sunburst", "plegma", "nuxt-port", "pr-168"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Do the three steps below in order, on a new branch claude/ohe-israel from main, without asking the user what to do first"
repository: "vaszafei/apotypos-demo-redesign"
branch: "main"
head: "4cf77cb"
---

# Handoff 2: ΟΗΕ, continue at once

"User" marks the user's own words; the rest is my reading or my own call.

## What the user asked
- User: "merge and /ce-handoff to continue, i want the next session to start without ask me what to do". So: PR #168 merged (done), and the next session must **start working, not ask** what to do. The user's earlier word: "go with ohe", on my defaults (below).
- Decisions the user accepted ("go with ohe" after I listed my defaults): Israel attackers = **version A** (hall stays, attackers grow, curves arc to Ισραήλ's seat); the four stat cards (184 min, rank 3, 50, 3) **stay**; Greek names by a translation table; the story page "little work" is **dropped** (never specified; the user did not answer).
- User's working rules (from this session and memory): no CPU-throttled tests (check by byte sizes and screenshots); merge only on the user's explicit word; the user has **not yet seen** the `/speeches` page, so do not claim they approved it; mock options on the real page; rectangular 6 px controls; do not make unrequested changes.

## State (verify with git)
- `main` = `4cf77cb` (merge of #168). #166 (/groups), #167 (Μέσα payloads), #168 (ΟΗΕ hall) are merged. Local checkout is on `main`, clean apart from untracked `docs/prompts/*` (this file too).
- Built and merged: `web/app/pages/speeches.vue`; `web/app/components/un/UnHall.vue` (SVG, dots moved by requestAnimationFrame, curves draw in after 0.9 s) and `UnSpeechList.vue`; `web/app/utils/un-hall.ts` (countries, seats, `unLayout`, `unIsraelLayout` already written, `UN_VIEW` crop) and `un-countries.ts` (Greek names); `web/scripts/un-hall.test.mjs`; nested sidebar (`web/app/composables/useNav.ts` world tabs with `children`, `web/app/layouts/default.vue`); `web/ported-pages.json` has `/speeches`; `politics` stylesheet added in `web/nuxt.config.ts`; new `un.*` texts at the end of the `un` blocks of `docs/redesign/prototypes/assets/messages-politics.js` (el and en); CSS at the end of `web/app/assets/css/plegma.css` (`.media-plegma.is-un`, `.un-*`).
- Verified then: `npm test` 181 pass, `npm run typecheck` exit 0, screenshots of the hall and three tabs at 1918x960.
- Not checked: English UI, 1440x900, phone width, Safari/Firefox, reduced motion by eye, hover tooltip, a real click on the cards; the user's own view.

## Next, one path (in this order, small commits, early PR, one branch `claude/ohe-israel` from main)
1. **Θέματα card:** the old agenda sunburst shown with the Θέματα tab (the card follows the tab, as the attacks and Greece cards do: `is-on` outline, click toggles). Source of the numbers and look: `docs/redesign/prototypes/speeches-v2.html` lines ~58-80 (`Politics.topicMinutes`, regions inside, 9 topics outside, legend), `assets/dash.js` `Dash.Sunburst`, `assets/politics.js` `topicMinutes` (single source; never read `agenda`). No Nuxt sunburst exists: write `components/charts/Sunburst.vue` and a util for `topicMinutes` with a test. The region heatmap card stays dropped (user: regions are the chips). Put the card in the left card column or above the list as the mock did (`docs/prompts/2026-11-12-ohe-mock-and-story/mock/v8-overview.html`, card image `card-sp-0.png`).
2. **`/un-israel-palestine`:** a Nuxt page like `speeches.vue` with `UnHall israel tab="attacks"` as the default state (the user said the hall is the base state, the only tab is «Επιθέσεις στο Ισραήλ»; clicking it again returns to the plain hall with dots sized by minutes on the topic). Cards from `docs/redesign/prototypes/un-israel-v2.html` (4 stat cards, donut by region, leaders, table; layout of the mock `v8-topic.html`: card `il-0` and `il-7-n` left, stats grid 2x2 and `il-6` right). Numbers to keep (`docs/prompts/2026-11-09-world-un/report.md`): 184,0 min, 62 speeches, rank 3 of 132 topics. Add `{ "html": "un-israel-v2.html", "route": "/un-israel-palestine" }` to `web/ported-pages.json` (the nav child in `useNav.ts` already points to that route). The static page shows Israel attacks 50 from 21 leaders; the data via `unCountries` gives 48 from 19 (cause not found): say it in the PR, do not silently pick one.
3. **Checks and fixes:** English UI (`?lang`/switch), 1440x900, a phone width (the plan is 660x530 in a column; the cards stack), reduced motion, the hover tooltip, a real click on cards; fix what breaks. Then ask the user for their screenshots' verdict only at the end, in the final message, with the PR link (do not stop before this to ask what to do).

## Pitfalls already met (do not retry)
- Composables after an `await` lose the Nuxt context: call them before the await (see `useStories.ts`).
- `useFixture` payload: use the `pick` option (own key) for a smaller payload; a shared key gives a trimmed object to pages that need the whole file.
- `utils/` exports are auto-imported globally: prefix new constants (`UN_*`, `un*`).
- Heavy checks: the headless Chrome frame rate is about 15 fps; do not chase it. Screenshots are deterministic with `reducedMotion: 'reduce'` and a fixed wait; a click-focus ring can differ by a few pixels.
- Wrong paths from the earlier mocks: radial star of attackers around Ισραήλ (user: "i dont like that"); the hall as a tab (it is the base state); a white panel or square seats.
- Do not `pkill -f "nuxt dev"`. PR #107 (giannisni) must stay unmerged.

## Constraint to state to the user (once, in the PR text)
`docs/prompts/2026-11-09-nuxt-app/handoff-12.md` said the Αναλύσεις pages stay static; the user's newer word (2026-11-12) changes that for ΟΗΕ only; the other Αναλύσεις tabs remain static links.

## Authoritative references
- `docs/prompts/2026-11-14-ohe-hall/handoff.md`: the first handoff of this job (same content, shorter).
- `docs/prompts/2026-11-12-world-un-plegma/handoff.md` and `docs/prompts/2026-11-12-ohe-mock-and-story/handoff.md`: the user's seven corrections of the mocks, the seat-order sources (UN Ask FAQ, GA/12761) and the drawn parts.
- Memory note `project-ohe-hall.md` in the project memory (machine-local, `~/.claude/projects/-home-zafnitlab-Documents-apotypos-demo-redesign/memory/`).

## Machine-local
Screenshot scripts in `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/bed5a0c1-6e68-423a-aef8-33fc44508288/scratchpad/` (`shots-un.mjs <dir> <out> <port>` clicks the three tabs and shoots at 1918x960; serve `web/.output/public` after `npm run generate`); may be cleared. Old media baseline build in `.../727c9fb3-765a-4cf3-ac74-eef187afc749/scratchpad/before`.

## Skills that may help
`run`, `mattpocock-skills:pr`, `nuxt-component`, `find-similar-component`.
