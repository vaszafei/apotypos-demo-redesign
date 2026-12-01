---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-13T00:00:00Z"
title: "Front-end hygiene: PR #162 merged, what is left"
summary: "Font preload fixed the Αρχική first-load jump, components and Plegma utils are in folders, old issues closed; the PlegmaStage split, the click delay and the static-page removal are open."
keywords: ["hygiene", "refactor", "layout-shift", "check-load", "components-folders", "PlegmaStage", "static-pages"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Front-end hygiene work: next piece after PR #162"
repository: "vaszafei/apotypos-demo-redesign"
branch: "main"
head: "43e850c"
---

# Front-end hygiene: PR #162 merged, what is left

The user asked to examine front-end hygiene, refactor, restructure the component folders, use Compound Engineering, and retire the old issues (they described the design as now settled). The user said the grill (`/grill-with-docs`) and questions were useless: they want action, and approved closing the issues and merging ("if the tests passed, why not merge").

## Done (on main, PR #162, merge commit 43e850c)
- **First-load jump on `/` fixed.** Cause measured: the default font (IBM Plex Sans) loaded late, the masthead wrapped to two lines in the fallback font, then fit on one (hero 389 → 337 px, layout shift 0.131). Fix: one `rel=preload` in `web/nuxt.config.ts` (`app.head.link`). Now 0.000 on `/`, `/media`, `/trends`, `/stories`, `/groups`, also at 4x CPU slowdown. Lesson: `docs/solutions/design-patterns/preload-the-default-font-or-the-first-load-jumps.md`.
- **`npm run check:load`** (`web/scripts/load-check.mjs`): serves `.output/public`, loads routes, sums Chrome layout-shift entries, fails over `--limit` (default 0.05); `--cpu` (default 4); `--out <dir>` saves a JPEG per screen change. Needs `npm run generate` first. Chrome path from `CHROME_PATH`, default `/usr/bin/google-chrome`.
- **Components in folders** under `web/app/components/`: `ui`, `charts`, `shell`, `auth`, `home`, `outlet`, `group`, `topic`, `stance`, `story`, `plegma`. `components: [{ path: '~/components', pathPrefix: false }]` in `web/nuxt.config.ts` keeps names (`<BarList>`).
- **`web/app/utils/plegma/`** holds the 10 `plegma-*` utils; `imports: { dirs: ['utils/plegma'] }` auto-imports them. Tests in `web/scripts/*.test.mjs` import by path and were updated.
- **Dead code removed:** components DashStat, MoversList, RoseChart, StanceMap, TopicDonut; exports `StoryModel`, `StancePoint`, `TOPIC_STORIES`. Many exported types/constants are used only inside their own file; left alone on purpose (no value in un-exporting).
- **Tests:** `web/scripts/stories.test.mjs` had been failing (imported removed `storyTrends`, asserted a removed week-wide axis); updated to the current code. 174 of 174 pass.
- **Issues:** all 37 open issues (#3–#71) closed as "not planned" via the API (this `gh` has no `--reason` flag), with a comment. 0 open.
- `web/dev.log` added to `web/.gitignore`.
- Method lesson: `docs/solutions/workflow/prove-a-file-move-with-the-prerendered-html.md` (diff prerendered HTML of all routes before/after, after removing build hashes).

## Verification performed
- `npm test` 174/174; `npm run typecheck` clean; `nuxt generate`: 11 of 11 prerendered routes identical to the pre-move build (normalized); 11 pages loaded in Chrome with no console error or warning (signed in as `lolovios`); Netlify deploy preview for #162 passed.
- All browser measurements are headless Chrome on localhost. Not tested: Netlify live site, Safari, Firefox, phone width.

## Open, by maturity
1. **Click delay Μέσα → Αρχική (not diagnosed on a real GPU).** Unthrottled, headless: `startViewTransition` at 136 ms, new page in DOM at 508 ms, `vt-ready` 554 ms, first animation at 1103 ms. JS long tasks are short (140/52/86 ms); the rest is native work. Compositor "Commit" about 314 ms; with the three canvases hidden (two 1440×836, one 580×740) about 30 ms. Headless uses software rendering, so this is probably exaggerated. The user was asked to check DevTools → Performance on that click in their own browser; no answer yet. Do not change the canvases before that.
2. **`web/app/components/plegma/PlegmaStage.vue` is 1650 lines.** One imperative canvas renderer, about 100 shared module-level `let`s, modes story / theme / hero / home / articles (outline: `grep -nE "^(const|let|function)" web/app/components/plegma/PlegmaStage.vue`, sections marked `// ----` at about lines 210, 518, 530, 806). Not started. Plan agreed with the user only as a proposal: first build a harness that screenshots the canvas at fixed moments (reduced motion, fixed seed) before/after, then split. The same file's neighbors `PlegmaDayWeb.vue` (550) and `StanceWeb.vue` (413) are the next largest.
3. **15 static `*-v2.html` pages and the prototype CSS/JS.** `web/scripts/sync-prototype.mjs` copies `docs/redesign/prototypes/` into `web/public/` (git-ignored); `web/ported-pages.json` lists the 11 ported pages. CSS sheets (`tokens`, `app`, `dash`, `mme`, `home`, `date-range`) are loaded from `/assets/*.css`, sourced from `docs/redesign/prototypes/assets`. Removing the static pages and moving the CSS into `web/app/assets` is the largest remaining cleanup; it also would remove the cross-document transition code (`web/app/utils/visitorScript.ts` with its 150 ms busy-wait `MOVE_HOLD`, `web/app/utils/arrival.ts`, `web/app/plugins/view-transition.client.ts` pageswap part). Not started; scope not confirmed with the user (they said "retire the issues", not the pages).
4. **Untracked, uncommitted:** many `docs/prompts/*` folders, including this one, and `docs/prompts/2026-11-09-nuxt-app/handoff-7..12.md`. They exist only on this machine.
5. **Not measured:** the sideways slide when arriving from a static page into a Nuxt page (frames showed the new page with empty cards, no slide seen); a move from a Nuxt page to a static one (my link selector missed); Netlify, Safari, phone width.

## Things to know before acting
- User style: brief, no preamble, no grill, no questions that have an obvious default. Merge only after an explicit go (`docs/solutions/workflow/pr-and-merge-flow.md`); `gh pr edit` fails, use `gh api -X PATCH`.
- `CLAUDE.md` loop: plan → work → review → compound; one branch `claude/<name>` per task; this session skipped `/ce-plan` and `/ce-code-review` for these refactors (the user pushed for action). `/ce-code-review` was not run on PR #162.
- Wrong path to avoid: reading the earlier "static page then slide from above" as a bug in the slide itself. The measured cause was the font jump plus the web (client-only `PlegmaStage`, `HomeToday`) arriving last; the masthead rise (900 ms CSS animation in `docs/redesign/prototypes/assets/home.css`) is by design.
- `npm run typecheck` and `npm run generate` both run the sync script first and take 20–300 s.
- Scratch scripts used for filming and tracing are in the session scratchpad only (machine-local, not saved); `web/scripts/load-check.mjs` is the kept version.

## Plausible next steps
- Related, sequential: check the click delay on a real GPU → if the canvases are the cost, look at how they are snapshotted by the view transition.
- Alternatives (pick one): (a) build the canvas harness, then split `PlegmaStage.vue`; (b) remove the static pages and move the CSS.
- Memory index entry for this work: `/home/zafnitlab/.claude/projects/-home-zafnitlab-Documents-apotypos-demo-redesign/memory/` (machine-local).

## Installed skills that may help
`compound-engineering:ce-plan` (for the stage split or the static-page removal), `compound-engineering:ce-optimize` (the click delay, once measured on a real GPU), `compound-engineering:ce-code-review` (PR #162 was not reviewed), `compound-engineering:ce-simplify-code`.
