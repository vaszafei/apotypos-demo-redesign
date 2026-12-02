# Report: topic page rings, compare pick, and Μέσα › Θέματα revived (2026-12-02)

## Topic page (`/topic?i=`)
- Rings 2×2: Μέσα · Όμιλοι (row 1), Μερίδιο στην επικαιρότητα · Γειτονικά θέματα (row 2). Αντίγραφα removed at the user's request.
- Μέσα and Όμιλοι: pointing at a part shows "×x του συνήθους" (the outlet's or group's share of its own articles in this topic against the average, all 14 days, from storyDetail). The Όμιλοι middle names the group most above its usual.
- Μερίδιο: an arc per topic (this one in the accent), share and rank; follows the zoom window and the compare pick (from storyDetail per outlet).
- Γειτονικά: other topics by links of their stories (story-related, cosine ≥ 0.70); a click opens that topic.
- «Σύγκριση μέσων» from the story page reused (PlegmaStoryPick now takes outlets/groups/articles/reset). On the lanes, unpicked outlets fade; the rings count only picked outlets.

## Μέσα › Θέματα
- Route `/trends` → `/media/topics` (301 through `movedTo` in the window-pages middleware); unhidden; in the nav and in search's page tree. Topics in search and topic links stay hidden (`HIDDEN_KINDS`).
- Redesign: the Plegma starts the body on the left (MediaPlegma `is-similarity`): `TopicLanes.vue`, a lane per topic for the picked period, as thick as its articles each day, ordered by its busiest day; a node per story at its first article of the period in the colour of the group that broke it (largest filled); full topic names on up to two lines with share and change against the period before. Hover greys the others, names 4 stories, draws up to 6 links to topics with shared stories, shows the app tooltip; click opens the topic. All 40 topics, scrolled.
- Right column: Τάσεις. The old circle web, the lines chart and the Sankey are no longer on this page (components kept).
- Options process: round 1 (`options/`), round 2 after research (`options-2/`, `research.md`), round 3 the two kept (`options-3/`); the user picked Λωρίδες with full names.

## Checks
- `npm test`: 223 pass, 0 fail.
- `vue-tsc --noEmit`: no errors.
- Headless Chrome 1912×905: /topic?i=2,10,15,16, /story?id=7450 (pick still works), /media/topics (40 lanes, hover, scroll): no console errors on the last run. One earlier load of /media/topics logged "Hydration completed but contains mismatches" once; it did not repeat.
- Not checked: mobile (desktop only for now), Safari, a real-browser frame time.

## Local setup note
This worktree's `web/public`, `web/i18n/locales` and `web/app/generated` were symlinks to the main checkout; `npm run sync` fails on them (rmdir ENOTDIR). They were replaced with local copies (gitignored).
