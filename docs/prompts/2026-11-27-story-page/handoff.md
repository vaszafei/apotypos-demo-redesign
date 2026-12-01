---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-27T11:53:28Z"
title: "Story page after PR #228: remove Σιωπή (and maybe Όμιλοι), make the Κλαδιά web bigger so outlet names show"
summary: "October story page reworked and merged (PR #228); next: drop the Σιωπή ring, maybe the Όμιλοι ring, and enlarge/zoom the branch web so outlet names are readable"
keywords: ["story-page", "kladia", "plegma", "rings", "siopi", "omiloi", "zoom", "outlet-names", "228", "apotypos"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Story page: remove the Σιωπή ring; maybe remove the Όμιλοι ring; make the Plegma (Κλαδιά web) bigger / more zoomed so outlet names are displayed"
repository: "vaszafei/apotypos-demo-redesign"
repo_root_sha: "845241736ed4"
branch: "main"
head: "c0acd9f"
---

# Handoff: the story page, after PR #228

## What the user asked for next (their words, 2026-11-27)

> "to next section where we still wanna work with story page, one thing is to remove siwpi
> also i want the plegma to be somehow bigger more zoomed? to display the outlet names, maybe
> also the omiloi ring could remove maybe"

They attached a screenshot of the Netlify deploy, at 1920×960: story «Νέα κακοκαιρία εξπρές», 546 articles, 26 outlets. In it:
- the web fills the map cell, but the nodes are small and unlabelled;
- the outlet names appear only at the start (first articles) and at the branch ends, which are group names.

My reading:
- **Σιωπή: remove** (firm).
- **Όμιλοι: "maybe"** (not decided).
- **"Bigger / more zoomed … to display the outlet names":** they want outlet names readable on the web at rest, not only after zooming in. The "?" and "maybe" mean they are open to how. Mock first and show screenshots before deciding.

## State: everything is merged, nothing in progress

- `main` = `c0acd9f` (merge of PR #228, branch `claude/story-page-views`, deleted). There is no open branch for this work.
- Not part of any PR, and still untracked: many `docs/prompts/*` folders and handoffs from earlier sessions (#208), and this file.

### What PR #228 put on the October story page (stories with article times, "Κλαδιά")

**Map**
- Start node: smaller (`startRadius`), in its group's colour, with its 3 name lines above it (`START_NAMES = 'above'`). The user saw "under" collide with the first-article names and kept "above". See `web/app/utils/plegma/stage/stage-articles.ts:19-22`.
- Node tooltip shows the article title. Data: `data/story-titles/` (6.3 MB, 50 shards), written by `docs/redesign/prototypes/scripts/make-article-times.py` and loaded in `web/app/composables/useStoryTimes.ts`.
- No lines from the web to other stories. The user rejected the start-node line and then the nearest-dot line.
- «Ιστορία στον χρόνο» is no longer a card for October stories. It is a low, blurred band between the branches and the date axis:
  - `bandRoom` in `stage-articles.ts:22` sets its height;
  - the branch layout leaves that room through the `band` input of `buildBranchWeb` (`web/app/utils/plegma/plegma-branches.ts`);
  - the drawing is in `paintArticles`, the block before the edges.
- The user asked for the band to be lower and less tall; that is done.

**Right column**
- `web/app/components/plegma/PlegmaStoryViews.vue` holds the 4 bare rings, 2×2: Μέσα, Όμιλοι, Σιωπή, Αντίγραφα. The `options` list is at lines 14-19. Each ring is a `PlegmaRing.vue` (no names, numbers in the middle, hover shows the part and lights its articles on the map).
- Grid CSS: `web/app/assets/css/plegma.css`. `.plegma-views` is at about line 659 (2 columns, `grid-auto-rows: minmax(150px, 18vh)`). The `has-ring` rules are at lines 65-68 and 83 (no row under the map; the title card hides its facts).
- «Σχετικές ιστορίες» sits under the rings, fills the column to the bottom, and scrolls inside.
  - It is ranked by bge-m3 vectors (story cosine ≥ 0.70) from `data/story-related/`.
  - A hovered row lights the articles about that story (highlight `{ story, picks }` in `web/app/utils/plegma/plegma-articles.ts`).
  - 43% of stories have no related story and show the empty message.
- Αντίγραφα: data in `data/story-copies/` (a copy has cosine ≥ 0.95 to an earlier article of another outlet). Hovering an outlet draws dashed copy→source lines on the web (`plegma.articleLinks` in `web/app/stores/plegma.ts`, drawn in `stage-articles.ts`).

**Layout switches**
- `web/app/utils/plegma/plegma-story.ts`: an unlabelled story has `under: []`.
- The tests in `web/scripts/plegma-story.test.mjs` were updated on purpose for this.
- `PlegmaStoryView.vue:77` mounts the views for `!m.labelled`.

## Decisions to respect (all the user's, this session)

- **Layout and controls:** rings are not in cards, and buttons and tabs are rectangular.
- **Ταχύτητα was removed** after two tries: a switch view with a step chart, then a dashed mark on the band. Don't bring it back unasked.
- **Related stories:** lighting articles replaced lines.
- **Desktop only.** Don't check 390 px (standing memory). Views are hidden below 1280 px.
- **Stance (Στάση):** the user wants it as a ring, but October has no stance data. It needs a new run of a model over the October articles (the Aug–Sep tags came from `media_lens.py`). The user has not decided to run it.

## Notes for "bigger / more zoomed, outlet names"

- **What the web shows today.** The web already fills the whole map cell (`usePlegmaRegion` `fill` mode for timed stories). So "bigger" without a zoom means taking room from the right column or from the band.
- **Existing zoom (#222, `web/app/utils/plegma/plegma-zoom.ts`).** Levels are 1, 2.4 and 5 (wheel, pinch, drag; double-click resets). Names come in by zoom level in `asksAt` (`stage-articles.ts:149-153`):
  - from z 1.6–1.9, each outlet where it first shows;
  - from z 3.1–3.4, every article with outlet and day.
  - At z 1 only the start node, the axis, the first articles of the first groups and the branch ends are named.
- **Related work:** `docs/prompts/2026-11-26-plegma-zoom/` (`handoff.md`, `handoff-2.md`, `mock/`) has the zoom work and its mocks.
- **Possible directions (my reading; none chosen):**
  - name each outlet once at z 1 (the o2 band at the base zoom);
  - start the web at a zoom above 1;
  - remove the Σιωπή/Όμιλοι rings and use the freed right-column room for a wider map.
  
  If both rings go, the 2×2 grid becomes 1×2 or 2×1. That frees about 180 px of height for «Σχετικές ιστορίες», or room for a wider map: something to show the user, not to decide alone.
- **Working style:** mock on the real page and send screenshots, at 1920×960 and 1440×900, before committing to a design. The dev server is `cd web && npm run dev -- --port 3100`; `npm run sync` after any `docs/redesign/prototypes` data or message change.

## Machine-local state

- Docker container `apotypos-scratch-pg` (local Postgres copy, `127.0.0.1:54329/ta_blepo`, password in the container env) is **running**. It holds the October dump and `article_embeddings`. It is needed to regenerate `story-titles`, `story-related` and `story-copies`:

  ```
  PGPASSWORD=… python3 -I docs/redesign/prototypes/scripts/make-article-times.py docs/redesign/prototypes
  PGPASSWORD=… python3 -I docs/redesign/prototypes/scripts/make-story-related.py docs/redesign/prototypes
  ```

  Both are deterministic; `story-times` came out byte-identical on rerun.
- A dev server may still be running on port 3100 (background task of the old session).
- Machine-local, will be cleared: the scratchpad `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/cda24902-c401-4d92-929c-96efe92531ce/scratchpad/`. It has screenshots `v4`–`v15` and `rel/` (chains.json, V.npy: 38,328 article vectors, the probe scripts). Nothing there is needed; the repo scripts rebuild the data.

## Verification at merge

- `npm test`: 223 pass, 0 fail.
- `nuxi typecheck`: clean.
- `npm run check:parts`: pass.
- No console errors on `/story?id=7931` and `/story?id=8345` at 1920×960 and 1440×900.
