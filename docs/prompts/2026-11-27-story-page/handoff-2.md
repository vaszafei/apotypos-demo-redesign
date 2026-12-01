---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-27T13:05:00Z"
title: "Story page, final changes: after PR #229 and the local copy-cards branch"
summary: "October story page: rings, outlet names, copy cards, the days band on hover and the «Σύγκριση μέσων» picker are built; one local branch is not pushed; next, the user's final changes"
keywords: ["story-page", "kladia", "plegma", "rings", "antigrafa", "copy-cards", "band-hover", "sygkrisi-meson", "outlet-pick", "229", "apotypos"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Final changes to the October story page; first ask whether to merge and push claude/story-copy-cards"
repository: "vaszafei/apotypos-demo-redesign"
repo_root_sha: "845241736ed4"
branch: "claude/story-copy-cards"
head: "031e733"
---

# Handoff: the story page, final changes

**Next session (the user's words):** "make some final modifications on the story page". The user has not said yet what they are.

## State

**Merged to `main`.** PR #229 (`be7be64`, branch `claude/story-page-rings`, deleted). It has 5 commits, `661eea6`..`a2b5b12`.

**Committed locally, NOT pushed, no PR.** Branch `claude/story-copy-cards`, one commit `031e733` on top of `main`.
- I asked the user "merge and push this one too?". They have not answered.
- Last session, the user said "lets merge and push" for #229.
- Before that, the user said "work local with screenshots".

**Untracked, as with earlier sessions:**
- `docs/prompts/2026-11-27-story-page/mock/` holds the screenshots of every option and state.
- `handoff.md` there is the previous handoff.

## What the October story page is now (desktop ≥ 1280 px)

### Right column
- **Layout.** `web/app/components/plegma/PlegmaStoryViews.vue` puts Μέσα alone on row 1. Όμιλοι and Αντίγραφα share row 2.
- **Grid.** `.plegma-views` in `web/app/assets/css/plegma.css` (search `.plegma-views {`). Rows are `minmax(190px, 26vh) minmax(184px, 20vh)`.
  - The 184 px minimum came in `031e733`, up from 160. Below that, the small rings cut long names at 1440×900.
  - `.plegma-view.is-outlets` spans both columns.
- **Ring component.** `web/app/components/plegma/PlegmaRing.vue`.
  - `labels` prop: outlet names beside the ring, with leader lines. Only the Μέσα ring uses it.
  - Middle text: `MIDDLE_Y`, `LINE_SIZES`, `CAP_SIZES` and `middle` (in `031e733`). Each line gets the room its height inside the circle allows, and its font steps down before it is cut.
  - The middle shows only when R ≥ 60.
- **«Σχετικές ιστορίες».** No glass and a light border, plus more space above it. The rules are under `.plegma-orbit.is-story.has-ring .card-related` in `plegma.css`, in the `@media (min-width: 1280px)` block near the top.

### Names on the web
- In `web/app/utils/plegma/stage/stage-articles.ts`, `asksAt` names each outlet once, where it first shows, at every zoom.
- From zoom 3.1, each article's outlet and day replace those names.

### Αντίγραφα on the Plegma
Pointing at an outlet on the ring sets `plegma.articleLinks.hot`. Then, in `stage-articles.ts`:
- **Copy lines.** The dashed copy→source lines have a slight curve (search "A little bow").
- **Cards.** `drawCopyCards` draws a canvas card in the app's tooltip style beside each copy:
  - the whole title (up to 3 lines);
  - ● the copy's outlet, with its date and time;
  - ○ «αντίγραφο από» the copied outlet, with its time. The message key is `story.copies.of`.
- **Placement.** The nearest free spot, on the copy's right side, then the left, scanning up and down. A card that finds no room is skipped.
- **Measured.** On 8345, 8 of 8 cards at 1920 and 6 of 8 at 1440.
- **Theme colours.** The cards' colours come from tokens added to `stage-state.ts` and `stage-core.ts` `readTokens`: `raised`, `border`, `strong`, `shade`.

### Days band
- **Steps.** The band now uses `storySteps(list).steps`: Athens-clock steps, so a day step is an Athens day. It used to bin from the first article's time, which mislabelled days.
- **Hit test.** `bandAt` in `stage-articles.ts`.
- **Pointer.** `web/app/utils/plegma/stage/stage-pointer.ts` (search "The band of the days"):
  - lights that step's articles (`{ from, to }` highlight);
  - draws a rule and a dot on the line (`st.hoverBand`);
  - shows a tooltip with the day (or day and hours) and its number of articles.

### «Σύγκριση μέσων» picker
- **Where.** `web/app/components/plegma/PlegmaStoryPick.vue`, at the top right of the title row.
- **Look.** It reuses the date picker's classes (`dr-trigger`, `dr-pop`, `dr-preset` from `docs/redesign/prototypes/assets/date-range.css`). Its own styles are the `.story-pick*` rules at the end of `plegma.css`.
- **Panel:**
  - groups on the left: one click picks or drops a whole group, and a chip shows `k/n` picked;
  - outlets in two columns, with check boxes in the group colour;
  - a «Καθαρισμός» button.
- **State.** `plegma.outletPick` (`web/app/stores/plegma.ts`).
  - The rings filter to it: the `inPick` filter in `PlegmaStoryViews.vue`, with totals and shares from the picked articles.
  - The picked articles stay lit on the map: a highlight that is restored whenever another highlight is let go.
  - It is cleared on a story change and on unmount.
- **Name.** «Σύγκριση μέσων» was my placeholder. The user said they did not know what to call it, and they have not confirmed the name.

## The user's decisions this session

- Σιωπή removed.
- Όμιλοι kept: they said "lets get back the group ring".
- Μέσα alone on a bigger first row, with outlet names on it.
- «Σχετικές ιστορίες» with "a little border".
- Αντίγραφα: titles on the Plegma, not in an HTML tooltip by the ring. Then the user asked for proper tooltip-like cards in place of the one-line labels: whole title, outlet, date, "profational".
- Copy lines slightly curved.
- The days band must answer the pointer.
- The picker at the top right picks one outlet, several, or a whole group. The rings must show only the picked outlets, and the groups need a chip with the picked count.
- Styling must "match with the app, not basic".

**Rejected by me after mocks (the user did not object):**
- Starting the web zoomed: it crops the branch ends and the band, and spills under the cards.
- A narrower right column: the rings lose their numbers at 1440.

## Working style (standing memory and this session)

- Work locally and send screenshots at 1920×960 and 1440×900 before committing. Desktop only.
- Mock options on the real page.
- Controls are rectangular (6 px). Use the app's type scale.
- The user writes short, sometimes in Greek-layout typos: "λετσ μεργε ανδ πθση" meant "lets merge and push".

## Machine-local state

- **Dev server.** Running on `localhost:3100` from this repo (`nuxt dev --port 3100`, background task of an earlier session).
  - `npm run sync` (needed after changing `docs/redesign/prototypes/assets/messages-spread.js`) makes it reload for about a minute. Playwright `networkidle` then times out; wait for `load` plus a selector instead.
- **Screenshot scripts (machine-local, cleared on reboot).** In `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/93566bab-e5fb-463b-af3b-b756b33a304a/scratchpad/`:
  - `shot.cjs`: page;
  - `hover.cjs`: hover an arc of the Αντίγραφα ring;
  - `band.cjs`: hover the band at x,y;
  - `pick.cjs` and `pick2.cjs`: open the picker, pick a group and outlets.

  They use playwright-core from `web/node_modules` with `/usr/bin/google-chrome`.
- **Scratch database.** Docker `apotypos-scratch-pg` (local Postgres copy) is running. It is only needed to regenerate story data; see `handoff.md` in this folder.

## Verification at `031e733`

- `npm test`: 223 pass, 0 fail.
- `nuxi typecheck`: clean.
- `npm run check:parts`: pass.
- No console errors on `/story?id=7931` and `/story?id=8345`.
- The user's own screenshot was of a basketball story («Στο μικροσκόπιο και σχολικός ημιτελικός μπάσκετ…», 455 articles, 26 outlets). I never opened it, and its id is unknown.

## Open questions for the user

- Merge and push `claude/story-copy-cards`?
- What the final changes are.
- The picker's name.
- Whether the picker should do more than light the outlets and filter the rings, for example a side-by-side comparison. I asked once; the user answered only "change the rings too".
