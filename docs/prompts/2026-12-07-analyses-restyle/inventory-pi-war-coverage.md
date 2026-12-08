# Inventory: Παλαιστίνη–Ισραήλ, Ελληνοτουρκικά, Μία είδηση

2026-12-07, branch `claude/analyses-restyle`. Discovery only. The numbers come from node one-liners on `web/public/data/<key>.json`. These files are the synced copies of `docs/redesign/prototypes/data/<key>.js`. Trimming does not touch these keys, so the two copies hold the same values.

## Shared findings

- None of the six pages is ported. `ported-pages.json` has none of them. The routes are in `shell.js` `PROTOTYPES`: `/narrative` → `narrative-v2.html`, `/gaza` → `gaza-v2.html`, `/israel` → `israel-v2.html`, `/gaza-language` → `language-v2.html`, `/war` → `war-v2.html`, `/coverage` → `coverage-v2.html`.
- All the data is real, and none of it is synthetic. Each file is a one-time snapshot of the public data of the live apotypos.org pages. `scripts/make-politics-world.py` writes `war`, `israel`, `gazaCoverage` and `conflictLanguage` from `/war-data`, `/israel-data`, `/gaza-data` and `/language-data`. `scripts/make-world-reports.py` writes `narrative` and `storyCoverage` from the Nuxt payloads of `/narrative` and `/coverage`. A language model coded the articles, and only a sample was checked. The notes on the pages say this. The editorial parts were written by hand on the live page: the cases and the research comparison of `narrative`. The airspace counts of `war` come from the daily tables of ΓΕΕΘΑ.
- The time windows: Gaza, Israel, language, war and the narrative snapshot cover 1 Aug – 30 Sep 2026. The narrative moments cover 7 Oct 2023 – 29 Sep 2026. Coverage covers 25 Sep – 1 Oct 2026.
- **None of them overlaps the Nuxt window.** The app shows 14–27 Oct 2026 (`stories.dbCovered`). Aug–Sep articles have no times, so `trim-window.mjs` cuts them out. The untrimmed prototype `stories.js` does cover 1 Aug – 27 Oct. Of its 5,062 Aug–Sep stories, 44 have a Gaza/Israel word in the title and 85 a Turkey word. To put these pages on the Plegma story or theme views, those days have to come back, or the analyses have to be rerun on the Oct window.
- Every outlet name in the six files matches one of the 36 outlets of `media.json`. Group colors, slugs and outlet links therefore work as they are.
- **The Gaza article count differs from file to file.** `gazaCoverage.nGaza` = 2,648, which is also `narrative.snapshot.n`. `israel.n` = 2,592. `conflictLanguage.nRel` = 2,517. The days of `gazaCoverage.daily` add up to 2,439.
- **Dead file:** `data/gaza.js` (`gaza.json`, 9.4 KB). `make-fixtures.py` writes it, but no page loads it. It is a subset of `gazaCoverage`.
- **Duplicates:** `narrative.snapshot` repeats `gazaCoverage.overall`: the voices 64.5 / 24.2 and the frames are the same. `snapshot.israel_by_context` and `snapshot.achilles` repeat `israel`.
- No `question.world.<tab>` strings exist for these tabs. Only `elections.*` and `rouvikonas` have them, so the questions below are proposals.

## Template catalog (short)

- **Plegma screen** (`plegma/MediaPlegma.vue`). The dim world sits behind the page, the web is on the left and glass cards float on the right. A `full` variant gives the web the whole width. Used by Μέσα › Επισκόπηση, Θέματα, Ιδιοκτησία, Ομοιότητα and Στάση.
- **Story and theme views** (`PlegmaStage`, `PlegmaStoryView`, `PlegmaThemeView`, `*Views`). A story is a web of article nodes. A theme is its stories as lanes over the days. Pieces they use:
  - `PlegmaRing` rings: outlets, groups, copies.
  - `PlegmaDaysCard`, built on `StepsChart`: a line plus columns by group or by outlet.
  - The Related, Outlets, Stance, How and People cards.
  - `PlegmaStoryPick`, the outlet picker.
  - `PlegmaArticleDrawer`.
- **Lanes.** `topic/TopicLanes.vue` draws topics as lanes, as thick as their articles each day. `stories.vue` draws every story as a lane, with drag back in time and wheel zoom.
- **Entity webs and plots:**
  - `GroupsNetwork`: owners and outlets, with a stance mode that moves them from left to right.
  - `SimilarityNetwork`: outlets sit close when they write the same stories.
  - `StanceWeb`: outlets in a critical/neutral/supportive plot, with a time player.
  - `DotMap`: x/y shares, sized by n, colored by group.
  - `TopicOutletFlow`: a Sankey from topics to outlets.
- **UN:**
  - `UnOrbit`, `UnStage` and `UnHall`: 192 dots in the hall seats, rearranged per tab, with curves for the attacks.
  - `UnSpeechList` and `UnPick`.
  - The Miller dot-lattice map: wheel zoom up to 8×, tiles, `LinesChart` days under the map, a 75/25 split with two `PlegmaRing`. **It lives only on PR #239 (`claude/un-israel-plegma`), which is not merged into main.**
- **Home.** `HomeCalendar`, a strip of day tiles, and `PlegmaDayWeb`.
- **Charts:**
  - `LinesChart` is the one line style. It has `band` and `lit`, plus `tipOf` and `hover` on PR #239.
  - `DayBars`: stacked day columns, with a drag to pick a period.
  - `StepsChart`, `BarList`, `DiffList`, `DivergingBar`, `StackedBar`, `PairBars`, `HBar` and `SparkLine`.
  - Avoid `Sunburst`, which is radial, and `WeekLines`, which is a second line style.
- **UI.** `DashCard`, `StatCard`, `DataTable`, `DateRange` (the one picker), `SegmentedControl`, `StoryRows` and `EntityLink`.
- **Detail pages.** `OutletDetail` (with `OutletTimeLines`, `OutletVoices`, `OutletPortrayal`) and `GroupDetail`.

---

## /narrative: Παλαιστίνη–Ισραήλ › Επισκόπηση («Ο πόλεμος της αφήγησης»)

**Question (proposed):** How has the Greek press told Gaza since 7 October, and who shaped the story?

**What it shows:**
- Four stats.
- Statements × outlets matrix: 10 statements × 10 outlets, with a source panel that lists the archive finds.
- «Τρία χρόνια σε 15 στιγμές»: bars of «γενοκτονία» by voice (own, attributed, legal, quoted), one group per moment, with an example sentence.
- Heat table: outlet × moment.
- Short cards of voices and words. They link to /gaza and /gaza-language.
- Israel in 4 contexts, and the Achilles Shield. They link to /israel.
- A time strip with the moments and the cases, then 6 case cards with checked claims.
- 5 research cards that compare the Greek press with UK and German studies.
- Limits.

**Data:** `narrative.js`, 94 KB, generated 2026-10-14. Keys: `generated, reviewed, searched (29,553), outlets (10), sitemapOutlets (4), moments (15), snapshot, cases (6), research (5), statements (10)`.
- `moments`: one week each, from 2023-10-07 to 2026-09-22. They hold 15,483 articles in all, from 3,834 down to 297. The own-voice share of «γενοκτονία» goes from 0.2% to 8.9%. Each moment has counts per outlet. 5 of 150 outlet × moment cells have fewer than 15 articles.
- `statements`: 8 statements and 2 responses, all from Oct 2023 – Jan 2024. Each has `cells` per outlet ({n, ok, later, articles}) and `matches` ({outlet, date, title, url, excerpt, reviewed}). Across all statements there are 69 matches; the fixture keeps 37 of them (`MATCHES = 12`), and 12 are reviewed. 4 statements have 0 matches.
- `snapshot`: the Aug–Sep 2026 window, n 2,648: voices, named, context, terms own/quoted (12), frames (11), israel_by_context (4), achilles.
- `cases`: influence ×3, lobby, frames, owners, dated 2023-02-15 to 2026-07-16.

**Quality:**
- 4 values end in a stray `\n`, for example `"first":"2026-07-28\n"` in case `elnet`.
- `snapshot.frames` is not used.
- The snapshot duplicates `gazaCoverage` and `israel`.
- The moments are samples of one week each, so the gaps between them are large. The longest is 2025-10 → 2026-05.

**Directions:**
1. **Three years on one line (new).** A full Plegma screen (`MediaPlegma` `full`) with a single time axis from Oct 2023 to Sep 2026. The 15 moments sit at their real dates, so the gaps show. Each node is as large as its articles and as dark as the own-voice share of «γενοκτονία». The 6 cases sit on a thin second line under it. Glass cards on the right: the picked moment (voice split as `StackedBar`, the example sentence) and the picked case (claims). New: a time-axis web, loose, with drift and few labels. Data: none needed.
2. **Statements as lanes (new, from the matrix).** One lane per statement, starting on its date and running over its 7-day window. The outlets that repeated it are dots at their match dates, in group colors: solid when reviewed, hollow when only a candidate. A dot opens a drawer with the excerpt, in the style of `PlegmaArticleDrawer`. Reuses the lane look (`TopicLanes`, `stage-lanes`) and `PlegmaStoryPick` for the outlets. Data: raise `MATCHES` in `make-world-reports.py` to keep all 69 matches.
3. **Overview as a hub (template).** A `MediaPlegma` screen: the moments as the web (direction 1, or `LinesChart` of the own voice across the moments) and three glass cards that lead to Γάζα, Ισραήλ and Γλώσσα, as the ΟΗΕ overview does. Cases and research go under the screen in `DashCard`s. Data: read the snapshot from `gazaCoverage` and `israel`, and drop the duplicate.

## /gaza: «Γάζα στον Τύπο»

**Question (proposed):** Whose voice and which words build the picture of Gaza?

**What it shows:**
- Stats K24–K26.
- Daily bars over 61 days with 6 peaks and 2 headlines each.
- Voices: pair rows Palestinian/Israeli, any voice and first voice.
- Named victims.
- The share of death tolls labelled «Χαμάς».
- Terms, own voice against quoted (6).
- Context: Oct 7 and occupation.
- Weekly terms as a line with a term select (the old `LineChart` style).
- Perspective and frames.
- Greece roles.
- Sample headlines with a select.
- Outlets table: 21 rows × 9 columns.

**Data:** `gazaCoverage.js`, 62 KB, generated 2026-10-01. Keys: `window, generated, nCandidates 4,605, nGaza 2,648, fullOutlets 23, daily (61), weekly (10), peaks (6), overall (45 keys), months (2), termsWeekly (10), greece, israel, outlets (21), examples (12 × 5)`.
- A `daily` row: `{date, gaza, total, per1k}`. The days run from 2026-08-01 to 09-30 with no gaps and no zeros, from 9 to 134 a day. They add up to 2,439 against a base of 189,722.
- `weekly` and `termsWeekly` hold Monday weeks. The first is 2 days (07-27) and the last is 3 days (09-28).
- `outlets` holds totals only: 48 measures plus `lean`, `days` (a number) and `israel_net`. There is no per-day series per outlet.

**Quality:**
- `fullOutlets` is 23, but there are 21 outlet rows. The outlets add up to 2,424.
- The days add up to 2,439, while `nGaza` is 2,648.
- Nulls: `isr_active` and `isr_emotive` are null in 4 outlets, `hamas_label` in 2.
- Unused keys: `weekly`, `months` and `israel` (Israel's tone, n 2,519). `israel` duplicates the `/israel` file on another base.

**Directions:**
1. **Outlets as a voice plot (template).** A full Plegma screen in the style of `StanceWeb`/`DotMap`. Each outlet is a node at x = Palestinian voice and y = Israeli voice, sized by n and colored by group. Thin threads join a group. The press as a whole is one marked point. Glass cards: voices (`PairBars`), terms own/quoted (`BarList`), sample headlines. Under the screen: `DayBars` of the 61 days with the peaks. Data: none for a fixed window. A period control would need counts per outlet per day, which the file lacks, so the page gets no date picker, as `groups.vue` has none.
2. **One line of voice gaps (new, not radial).** Each outlet is a dot on a single horizontal axis, the gap Israeli − Palestinian voice, in a loose beeswarm with slow vertical drift, sized by n. A hover lifts the outlet and shows its row as a tooltip card. The gap runs from +19.3 points (Avgi) to +55.3 (Newsbreak.gr), so every outlet is on the Israeli side. The picture is how far the whole press leans to one side. Reuses the group colors and the node look of the stage. Data: none needed.
3. **Peaks as a reading line (template + new).** `LinesChart` of articles per 1,000 over the 61 days, with the 6 peaks as `band`s. A click on a peak lays its headlines out as glass cards along the line. The weekly terms become a second `LinesChart`, own against quoted, which replaces the old `LineChart`. Data: `peaks.titles` is cut to 2. Raise the cut in `gaza_coverage()` to show more headlines.

## /israel: «Η εικόνα του Ισραήλ»

**Question (proposed):** Is Israel an occupier in Gaza and a partner in Athens?

**What it shows:**
- Stats K27–K29.
- Tone by actor: state, leader, people, armed.
- Tone by context (6).
- Role and force: justified, contested, condemned.
- Labels (8).
- The Achilles Shield card:
  - 3 callouts;
  - daily bars with 7 events;
  - issues, who speaks, and before/after the signing.
- Outlets table (23).
- Sample titles by label.

**Data:** `israel.js`, 43 KB, generated 2026-10-01. Keys: `window, generated, n 2,592, labels (8), overall {state, leader, people, armed}, contexts (6), monthly (2026-08 n 1,093 net −42.6; 2026-09 n 1,499 net −35.7), outlets (23), achilles, examples (14 × ≤4)`.
- Net tone by context: gaza −47.7 (n 1,916), gr_defense_energy +0.5 (393), gr_diplomacy −25.4 (138), diaspora −16.4 (73), gr_tourism −27.8 (36), gr_solidarity −94.4 (36).
- Net tone by outlet: from −94.3 (ThePressProject) to −11.0 (Newsbreak.gr).
- `achilles`:
  - n 302 over 28 days with articles, 08-08 to 09-29, and 7 events;
  - who speaks and issues;
  - outlets (25) as {n, gaza};
  - before/after: pre n 799, post n 1,117.

**Quality:**
- Time is monthly only (2 points). There are no weekly or daily series except the Achilles days.
- The two smallest contexts have n 36.
- `examples.rus_fact` is empty, and `fact` has 2 rows.
- The labels have not been checked by a person (page note).
- 25 Achilles outlets against 23 outlets.

**Directions:**
1. **Context shelves (new).** The six contexts stand side by side as tall vertical tone columns (`StackedBar` turned upright), each as wide as its n. The image flips from −48 in Gaza to 0 in defense/energy. Few labels and one sentence. The picked shelf brings its labels (`BarList`) and two headlines as a glass card. Data: none needed.
2. **Outlets in the tone plot (template).** `StanceWeb` geometry, with critical, neutral and sympathetic shares that add up to 100. Each outlet is a node in its group color, and the cards are labels and role/force. The `StanceWeb` player would need tone per outlet per week. The source `/israel-data` index may have it, but the fixture keeps totals only, so `israel()` in `make-politics-world.py` has to be rerun.
3. **The Achilles Shield as a story (template).** It reads like a story: 302 articles, 28 days, 7 events, 25 outlets. Use the layout of the story view: `LinesChart` of the days with the events as markers, a `PlegmaRing` of the 25 outlets in which the Gaza mentions are the lit part, and the before/after as a `DiffList`. Data: drawing article nodes on the Plegma needs the article list with times, which the file does not have.

## /gaza-language: «Η γλώσσα της σύγκρουσης»

**Question (proposed):** Do the same deaths get the same words on both sides?

**What it shows:** an outlet select in the top bar. Seven pair cards compare Palestinians and Israelis: agent named for deaths, emotive words, named victims, «hostage» against «captive», hedged figures, «terror», «self-defense». Then a card of «γενοκτονία» by voice and a table of the outlets with ≥ 20 articles (23 of 33). Each card shows the Aug→Sep values in its subline.

**Data:** `conflictLanguage.js`, 23 KB, generated 2026-10-01. Keys: `window, generated, nRel 2,517, keys (26), total (26), months {2026-08, 2026-09} (26 each), outlets (33 × {name, lean, values[26]}), evidence (15 × ≤4)`.
- The totals check: the outlets add up to `total`, and so do the two months.
- Key values:
  - deaths with an agent: 477 of 658 Palestinian, 82 of 197 Israeli;
  - hedged figures: 187 of 781 against 16 of 197;
  - hostage_pal 0 (cap_pal 26) against hostage_isr 80;
  - gen_own 190, gen_quoted 189, gen_scare_quotes 1.

**Quality:**
- The source has a cube per outlet per week. The fixture sums it, so there is no time series per outlet.
- 18 of 33 outlets have an empty `lean`.
- 10 outlets have fewer than 20 articles, 4 of them just 1.
- All the evidence dates are in September (09-09 to 09-30). August has none.
- Thin cells: sd_pal 10, gen_scare_quotes 1.

**Directions:**
1. **Mirror rows (new).** A quiet page with one row per measure. The Palestinian share runs to the left and the Israeli share to the right of a center line (`DivergingBar` or `PairBars`). The ratio is in large type, for example 72% against 42% for deaths with an agent. A hover shows the evidence headlines as a tooltip card. It is typographic, with no web. Data: none needed.
2. **Outlets on a language plot (template).** A full Plegma screen with `DotMap`: x = share of Palestinian deaths with an agent, y = share of Palestinian figures hedged, sized by n, colored by group. Outlets are picked with the rectangular picker pattern of `PlegmaStoryPick`/`UnPick` instead of a select. Data: none needed, beyond showing only the 23 outlets with ≥ 20 articles.
3. **Fold it into /gaza as a view.** It overlaps the term cards of /gaza (Q3, Q5) and the words card of /narrative. As one view of the Gaza screen, it gives one picker and no duplicate controls. Adding weekly `LinesChart`s needs `conflict_language()` rerun to keep the weeks of the cube.

## /war: Ελληνοτουρκικά

**Question (proposed):** When does the press turn Turkey into a threat, and does it follow the sky?

**What it shows:**
- Weekly stacked bars: «hot» (threat/war) against the rest. The share is above each bar, the airspace violations below, and 10 events are numbered.
- Stats K20–K23.
- The escalation scale 0–4 with Aug → Sep.
- Voices (7) and frames.
- A metrics table (8) with weekly sparks.
- Outlet × week heat grid: 22 outlets with ≥ 20 articles.
- Outlets table.
- 12 escalation-4 examples with phrase and voice.

**Data:** `war.js`, 28 KB, generated 2026-10-01. Keys: `window, generated, nTagged 13,725, nGt 6,321, minGt 20, window4, daily (61), weeks (10), events (10), airspace (10 weeks), outlets (36), outletWeeks (36 × 10 × [gt, hot]), examples (12)`.
- A `daily` row: `{date, total, gt, attention, hot, own, hl}`, with hot, own and hl as shares. The 61 days have no gaps. 1 null `own`.
- The days add up to gt 2,809 against a total of 205,098. The weeks and the outlets give the same 2,809.
- A `weeks` row holds 17 counts plus `voices` and `frames`. The first week has 2 days and the last 3.
- `airspace` per week: violations 347, infringements 407, UAV 224. The `days` add up to 61.
- `examples`: 2026-08-31 to 09-28.

**Quality:**
- `nGt` 6,321 and `nTagged` 13,725 do not match the window (2,809). The page does not use them, and probably they cover the whole live history.
- Unused: `window4`, `daily.attention`, `daily.hl`.
- 6 outlets have 0 Greek-Turkish articles, and 21 of 36 have an empty `lean`.
- Airspace is weekly only.
- The labels have not been checked by a person (page note).

**Directions:**
1. **The escalation ladder (new, not radial).** A full Plegma screen. Each Greek-Turkish article is a small dot, 2,809 in all. It sits in its week (x) and on its grade 0–4 (y), in a loose cloud per cell, so the hot weeks read as dense upper bands. The 10 events are thin labels on the axis. A hover on a dot of an example shows its phrase. Glass cards: voices and frames (`BarList`). Data: the counts are in `weeks` (calm, e1, e2, e3, war). Real dots per article with outlet colors need an article list, which the file lacks.
2. **Press heat against sky (template).** One `LinesChart`, the one style, over the window: the share of hot articles per day against the airspace violations, with the events as `band`s. It asks one thing: does the language follow the incidents? Data: airspace is weekly, so the ΓΕΕΘΑ counts are needed by day (the live source reads daily tables). Otherwise both lines go weekly.
3. **Outlets as lanes (template).** In the look of `TopicLanes`/`stage-lanes`, one lane per outlet over the 10 weeks. A lane is as thick as its Greek-Turkish articles and as red as its hot share. This turns the heat grid into the Plegma lane style. Glass cards: the escalation scale and the metrics as `BarList`s with `SparkLine`. Data: `outletWeeks` is enough for weeks. Lanes per day would need a rerun.

## /coverage: «Μία είδηση, πολλές εκδοχές»

**Question (proposed):** What did each outlet keep from one report, and who left it out?

**What it shows:**
- A hero with the WSJ story on Guilfoyle, Marafatsos and ΑΚΤΩΡ (published 2026-09-25).
- 4 stats.
- An articles list with filters.
- A waffle: one square per outlet.
- Facts: 20, in groups `wsj` 14 and `reaction` 6.
- An outlet × fact dot matrix.
- Quiet, loud and absent outlet lists.
- The owner-group card (Iefimerida, Parapolitika, Flash.gr) with ownership sources.
- A table of earlier coverage: 47 articles, 2025-01-06 to 2025-12-10.
- Angles (6), when (daily), non-paper (0 found), method.

**Data:** `storyCoverage.js`, 97 KB, generated 2026-10-06 14:32 UTC. Keys: `generated, story, window {from 09-25, to 10-01, corpus_days (7 days, 2,687–5,083 articles)}, facts (20), angles (6), outlets (30), articles (70), daily (6 days), ownerSources (2), prior (47), nonPaper`.
- An `articles` row: `{outlet, t: "2026-09-26 15:17", title, url, about, angle, depth, facts[], ev}`. **The articles have times to the minute,** from 09-26 15:17 to 10-01 16:55. 57 of 70 are about the story, and they come from 24 outlets.

**Quality:**
- 6 of the 30 outlets have 0 articles.
- `depth` is null in 59 of 70 rows.
- `prior.lobby` and `prior.aktor` are the strings "0" and "1".
- `daily` counts only the 57 articles about the story (it adds up to 57) and has no row for the publication day, 09-25.
- The saga goes on in the Nuxt window. In the October fixtures, stories 7541 (Μαρινάκης on the resignation request, 23 outlets) and 7857 (the successor of Guilfoyle, 23 outlets) are its sequel.

**Directions:**
1. **It is a story: use the story view (template, best fit).** `PlegmaStoryView` with the outlets ring, the groups ring, `StepsChart` days from the times, `PlegmaArticleDrawer` with the `ev` excerpt, and `PlegmaOutletsCard`. A new glass card, «Τι κράτησε», gives the 20 facts × outlets as a `BarList` of facts. The owner-group outlets are lit through `PlegmaStoryPick`. Data: convert the 70 articles to the story-core and story-times format and give the story a place on the Plegma (`plegma.json`). It is outside the Oct window, so it needs its own day, or it becomes the start of a three-story saga with 7541 and 7857.
2. **Fact flow (template).** `TopicOutletFlow`, the Sankey, from the WSJ facts on the left to the outlets on the right, in group colors. The bands are articles that carried the fact. Lighting the owner group shows which facts its outlets dropped. Data: none needed (`articles.facts` and `outlets.facts`).
3. **The fact trail in time (new).** One axis with the minutes from 09-26 to 10-01 and one row per fact. Each article is a dot at its time, on the rows of the facts it carried, in its group color. The picture shows which parts arrived and which barely came. In the 57 articles about the story, «threat» is in 38 and «gov» in 27, from 09-28 on. «Μαραφάτσος» is in only 6 and «ΑΚΤΩΡ» in 4. Data: none needed.
