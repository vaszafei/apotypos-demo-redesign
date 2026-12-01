---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-14T21:30:00Z"
title: "Payload on the other pages: /groups fix committed, not pushed; ΟΗΕ port is next"
summary: "PR #165 merged; one /groups perf commit (d19cfd5) sits unpushed on claude/payload-other-pages; the four data pages were measured and left alone; ΟΗΕ still has to be ported to Nuxt."
keywords: ["payload", "groups", "net-layout", "hydration", "first-load", "ohe", "nuxt-port", "pr-165"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Push and open a PR for the /groups commit (merge on the user's word), decide with the user whether to defer the by-stance layout, then the ΟΗΕ port"
repository: "apotypos-demo-redesign"
repo_root_sha: "845241736ed44ba5d26a3871a5922fb530f2fd52"
branch: "claude/payload-other-pages"
head: "d19cfd5"
---

# Handoff: payload on the other pages, then ΟΗΕ

"User" marks the user's own words; the rest is my reading or my own call.

## What the user wants
- Home first load: user confirmed PR #165 fixed it ("all good way better now"), then "lets continue" and "go". I took "continue" as: same kind of payload fix on the other heavy pages.
- ΟΗΕ in the Plegma world: user asked why they could not see it. It was never built (mocks only). User then said (their words): it is in HTML and has to go to Nuxt, and I had said to leave it for next. So: a separate, later port job.
- User asked me to merge #165 only after the first attempt was blocked by the auto-mode classifier; they said "merge" explicitly and it went through. Merging needs the user's explicit word each time.

## State
- Done: PR #165 merged (main 8c485f1). Before it: #163, #164 merged.
- Done, local only: commit `d19cfd5` on `claude/payload-other-pages` (branched from main 8c485f1): `web/app/components/group/GroupsNetwork.vue`, the `<svg>` has `v-if="measured > 0"`, so `netLayout` is not run for the 640 px placeholder width. Not pushed, no PR. My own work, not reviewed by anyone else.
- Not started: ΟΗΕ port; any change to `/media`, `/media/writing`, `/similarity`, `/stories`.

## Findings (measured, headless Chrome, gzip server, 5 cold runs, median)
- Payloads on prerendered pages: `/media` and `/media/writing` 2.1 MB (`mme` 1.4 MB), `/similarity` 2.1 MB (`mme`), `/stories` 1.7 MB (`stories` 1.4 MB), `/groups` 0.4 MB (`media`). Unlike Home, these pages draw from that data in the server-rendered HTML (`await useFixture('mme')`, `useMme()`, `useStories()`), so cutting the payload means fetching in the browser only, with a loading state and an emptier prerendered HTML. That changes how the page looks on load: the user has not been asked.
- Cold-load cost at 4 Mbps/CPU x4 (longest task / total blocking time): `/media` 461/1051 ms, `/media/writing` 303/742, `/similarity` 277/698, `/stories` 361/1271, `/groups` 1303/2171 before the fix. At 10 Mbps/CPU x2: `/groups` 689 / 1093 before, 445 / 607 after. Home is not comparable (the stage animates the whole time).
- `/groups` cause: `useElementSize` reports 0 before mount, so the width fell back to 640 and `netLayout` (300-iteration force relaxation, 12 attempts, plus 700 and 400 passes) ran for both layouts at 640 and again at 912: 4 runs at load, 2 now. Counted with a temporary counter (reverted).
- Verified after the fix: screenshots of `/groups` at 1440x900 and 1918x960, before and after clicking «Στάση», are byte-identical; `npm test` 174 pass; `npm run typecheck` exit 0.
- Left on `/groups`: `grouped` and `spread` layouts are both computed at mount (`GroupsNetwork.vue` around lines 26-27, `zones` reads `spread` at mount). Computing `spread` only on the click would move the freeze to the click; computing it after first paint (idle) is untested.

## Not checked
User's own browser or Netlify preview for `/groups`; Safari, Firefox; `check:stage` (it needs `--out <dir>` and a `--baseline`, not run); a mobile width for `/groups`.

## Wrong paths
- `web/scripts/lib/static-server.mjs` does not gzip; compare payload timings with a gzip server (script in the machine-local scratchpad).
- Do not chase the headless frame rate (about 15 fps everywhere).
- ΟΗΕ: do not send the user to the HTML mocks as if they were the work. There is no A/B to see in the app; A is the default of `docs/prompts/2026-11-12-ohe-mock-and-story/mock/v8-topic.html`, B is `#loose`, and the user has not chosen.

## ΟΗΕ port (next, separate job)
Read `docs/prompts/2026-11-12-world-un-plegma/handoff.md` and `docs/prompts/2026-11-12-ohe-mock-and-story/handoff.md` before asking. Open: A or B for the attackers of Ισραήλ, stat cards stay or go, list/table tabs, Greek names for countries and topics. The user also wanted "a little work with the story page" first (not specified; ask). Sources: `speeches-v2.html`, `un-israel-v2.html`, `docs/redesign/prototypes/data/speeches.js`. No ΟΗΕ code exists in `web/app`.

## Plausible next steps
One path: push `claude/payload-other-pages`, open a PR (conventional commit title `perf:`), merge on the user's word; ask whether to defer the by-stance layout and whether the four data pages should become browser-only fetches (their call). Then the ΟΗΕ port by the prototype workflow in memory (branch, small commits, early PR, mocks on the real page, merge only on the user's word).

## Machine-local
Scratch scripts in `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/727c9fb3-765a-4cf3-ac74-eef187afc749/scratchpad/` (`pages.mjs` per-page cold-load metrics, `prof.mjs` CPU profile, `shots.mjs` screenshot compare, `before/` the main build); may be cleared. Many untracked `docs/prompts/*` folders are in no PR, this one too.

## Skills that may help
`mattpocock-skills:diagnosing-bugs`, `compound-engineering:ce-debug`, `run`, `mattpocock-skills:pr`.
