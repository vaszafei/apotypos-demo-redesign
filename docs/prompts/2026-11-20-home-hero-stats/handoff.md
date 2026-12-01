---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-20T12:31:00Z"
title: "Home hero redo (numbers, search, logo masthead, entrance sequence) done; last round pushed, not merged"
summary: "The Home hero was reworked on 2026-11-20 (merged into main up to dd11f01); the last round (no search button, new placeholder, blocks 5% higher) is on claude/home-search-simple at cc12d85, pushed and not merged; the next session is for other web app work."
keywords: ["home-hero", "masthead", "logo-animation", "search", "plegma", "nuxt", "handoff"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Other work on the web app; the user has not chosen the task yet. The Home hero itself is finished except for merging the last branch."
repository: "apotypos-demo-redesign (github vaszafei/apotypos-demo-redesign)"
repo_root_sha: "84524173"
branch: "claude/home-search-simple (checked out)"
head: "cc12d85"
---

## What this session was

The user (in Greek and English, short messages) reworked the hero of Αρχική, the layer above the Plegma background, not the background. Their wording of the goals: fewer numbers, a search button in the look of Σύνδεση/Εγγραφή, then the name ΑΠΟΤΥΠΟΣ built from the **real logo** like the Plegma cards, a staged entrance, then "remove the search button". No PR was opened (the user said "not a PR yet"); they asked for merges and pushes in their own words ("merge and push", "merge to main"). The user's rules from earlier sessions still apply (see "References"): read requests literally, no unrequested changes, show screenshots, small commits.

## State of the branches (verified at the end of the session)

- `main` = `origin/main` = `dd11f01`. It contains two merges from this session: `claude/home-hero-stats` (commit `5673f81`, merge `40ee85c`) and `claude/home-mast-center` (commit `41737ac`, merge `dd11f01`).
- **`claude/home-search-simple` at `cc12d85`: pushed to origin, NOT merged into main, checked out locally.** It holds the last round, which the user asked for and saw only as my screenshots (the user's words: "i want those here locally push"; I read it as commit and push the branch, not merge). The user has not said "merge" for it yet.
- No tracked changes are uncommitted. Many untracked files under `docs/prompts/` are old handoffs and prompts from earlier sessions; they were not touched. This file and `prompt.md` in this folder are untracked as well.
- The project `CLAUDE.md` asks for a `report.md` with real results at the end of a prompt folder; it is not written here (the user stopped the CE loop for prototypes; this handoff holds the results below).

## What exists now in the hero (read the code, not this list, for detail)

All hero CSS is in `docs/redesign/prototypes/assets/home.css` (shared by the static prototype and the Nuxt app, which copies it with `npm run sync`).

- **Numbers:** three in a row, ΑΡΘΡΑ, ΙΣΤΟΡΙΕΣ, ΘΕΜΑΤΑ (36 = all topics in the home fixture, soft and catch-all included, my choice). Μέσα, Ημέρες and the "Από … έως …" line are gone. The card class was removed from the block so there is no edge on hover. `web/app/components/home/HomeHero.vue` and `Hero()` in `docs/redesign/prototypes/assets/home.js` (both must be changed: the static page draws its own hero).
- **Search:** the field is a pill (46px); the Αναζήτηση button was added beside it and then removed again at the user's request. Placeholder is now "Μέσα, ιστορίες, θέματα ή ομίλους" (en "Outlets, stories, topics or groups") in `docs/redesign/prototypes/assets/messages.js`; the panel input uses the same key.
- **Masthead:** the name is `logo.svg` drawn inline (paths copied into `HomeHero.vue` and into `LOGO_PARTS` in `home.js`). Sequence (CSS keyframes `mast-cut-*` in `home.css`, about 1.7 s): the "/" is drawn; ΑΠΟΤ and ΥΠΟΣ show a row apart as in the logo; ΥΠΟΣ moves up with the cuts closed while the "/" is cut from the bottom by the same distance; the "/" is wiped from the top; the two clip paths of the logo open so the Τ is whole; a normal "/" is drawn beside the word; the line ΠΑΡΑΤΗΡΗΤΗΡΙΟ ΕΛΛΗΝΙΚΩΝ ΜΜΕ (80% size, weight 500) rises from under its own line (clipped box, text translates inside, `mast-surface`). Then the search (2.5 s), the topics "Δημοφιλή σήμερα" (2.7 s) and the numbers (3.2 s) fade in (`hero-in`).
- **Positions:** masthead `translate: 0 -10vh` and the search, topics and numbers `top: -5vh`, only at 720px and wider. The tail and the "/" are raised with `vertical-align` (0.157em and 0.075em) so their centers match the logo capitals (measured from pixels at 1920, 1280, 1100 wide; within about 0.6 px).
- **Entrance gate:** `HomeHero.vue` keeps class `is-wait` on the section until the main thread has had 250 ms without a long task (at most 2.5 s after mount); CSS pauses all hero animations while `is-wait` is set. Reason: the logo animates on the main thread and hydration stalled it between 0.6 and 1.1 s (measured: long tasks of 60–145 ms, frame gaps of 100–170 ms). The static prototype has no gate.

## Decisions: whose they were

- The user's: remove Μέσα/Ημέρες/date, add Θέματα; no hover frame; button in the look of Εγγραφή, then beside the field, then removed; field a "tick" smaller (I chose 46 from 52); the real logo with the cards' idea (second line moves up onto the first, the "/" shrinks from the bottom with it, the Τ completes); tail "same boldness as the logo", then "a tick lighter" (I measured stroke widths: logo 4.75 px, tail 600 = 4.75, 500 = 4, 700 = 5.75; chose 500 for the second request); centered on one line; the timeline order logo → tail → search + topics → numbers; masthead 10% up and the other blocks "a little more up, not as much" (the 5vh is my choice); placeholder text.
- Mine, check with the user if it matters: "ομίλους" read from their "omilous" (groups; the search has a `groups` kind; they may have meant «ομιλίες», speeches, which is also a kind); the title moves alone and the blocks below by a smaller amount (I read "the logo with the text" literally; on phones nothing moves); the "Η επικαιρότητα" link at the bottom is outside the sequence; the hero waits about 1.3 s on the dev server before the logo starts.

## Wrong paths already tried (do not repeat)

- A text imitation of the logo (split word, two spans) was rejected: the user wants the real `logo.svg` paths.
- Opening the clip cuts while ΥΠΟΣ moves shows a second whole Τ next to the cut one; the cuts must open only after the halves meet.
- `onNuxtReady` never fires in `HomeHero.vue` (the component has a top-level `await`); `onMounted` does.
- Locale files `web/i18n/locales/*.json` are gitignored and generated from `docs/redesign/prototypes/assets/messages*.js` by `npm run sync` (in `web/`); edit the messages, then sync. The Nuxt dev server serves a synced copy of the prototype assets, so CSS edits in `docs/` show in Nuxt only after `npm run sync`.
- The entrance already uses the CSS `translate` property on the search, topics and numbers; use `top` (not `translate`) to shift them.
- Individual transform properties on SVG children (`translate` on the paths and on paths inside `clipPath`) work in Chromium. I did not test Firefox or Safari (also `@media (scripting: none)`, `clip-path: inset()` on SVG paths).

## Verification (real, not planned)

- `npx nuxt typecheck` in `web/`: exit 0 at `cc12d85`.
- Chromium (headless, playwright-core) only: no console errors at 1920/1280/390; no horizontal overflow; the pill opens the search panel (placeholder checked, 0 `.search-hero-go` left). Animations were judged from frames at set times (animations paused and `currentTime` set) plus a long-task and frame-gap log, not from watching them at real speed; the user watched them on their own screen and approved each step.
- Known, already on main before this work: "Hydration completed but contains mismatches" console warning at 390 px wide. The static prototype page shows no "Δημοφιλή σήμερα" chips (also earlier).
- Not run: the Plegma pointer checks (`check:pointer`), a production `npm run generate`, Netlify preview.

## References (read before deciding)

- `docs/prompts/2026-11-20-home-hero-stats/prompt.md` (the first ask of this session).
- Machine-local memory notes: `/home/zafnitlab/.claude/projects/-home-zafnitlab-Documents-apotypos-demo-redesign/memory/MEMORY.md`, especially `project-open-threads.md` (open PRs, next jobs) and `feedback-prototype-workflow-no-ce-loop.md`.
- Earlier handoffs for other jobs: `docs/prompts/2026-11-16-prosopa-plegma/handoff.md` (Πρόσωπα in Plegma + Nuxt), `docs/prompts/2026-11-18-plegma-pointer/handoff.md` (pointer fixes #187–#190), `docs/prompts/2026-11-18-card-arrival/handoff.md` (the card cut that the masthead copies).
- Machine-local test scripts (may be gone): `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/400ea149-2260-4612-b8df-e038d2272643/scratchpad/` (`seq.mjs` frames of the hero sequence, `center.mjs` vertical centers from pixels, `lt.mjs` long tasks and frame gaps, `weight.mjs` stroke widths, `open.mjs` search opens). They use playwright-core with `chrome-headless-shell` 1243 from `~/.cache/ms-playwright`. The dev server on port 3000 was started by this session (`npm run dev` in `web/`, Node 22) and may still be running.

## Plausible next steps (the user chose none)

- Related to this work: merge `claude/home-search-simple` into main and push if the user says so (it is the only unmerged piece).
- Other jobs listed in `project-open-threads.md` (verify they still hold): Πρόσωπα in Plegma + Nuxt; Μέσα › Στάση tab (no change given: ask, mock with screenshots); the ΟΗΕ pages never seen by the user; open PR #185 `claude/group-plegma`; `claude/outlet-tabs` unmerged; `claude/plegma-pointer` local only (user's choice).
