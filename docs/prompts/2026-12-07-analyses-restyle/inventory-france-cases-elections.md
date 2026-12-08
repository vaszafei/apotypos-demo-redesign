# Inventory: Γαλλία, Ρουβίκωνας, Εκλογές (and the /fingerprints entry)

Discovery only, 2026-12-07, branch `claude/analyses-restyle`. All numbers were measured with node on the files named. Nothing was built.

## Templates in the Nuxt app (short catalog)

- **Plegma screens** (`components/plegma/`): `MediaPlegma.vue` is the frame: dim world behind, the web in the free area on the left, glass cards (`PlegmaCard`) on the right, the rest under it. Variant `full` = the web is a full-width plot (Στάση). `PlegmaStoryView` / `PlegmaThemeView` = title, map cell, rings of outlets/groups/copies (`PlegmaRing`, `PlegmaStoryViews`, `PlegmaThemeViews`), days under it (`PlegmaDaysCard`, `StepsChart`). A theme draws its stories as **lanes over days** (`utils/plegma/plegma-lanes.ts`). `PlegmaStoryPick` = pick outlets/groups to follow. `PlegmaArticleDrawer` = one article in a side drawer.
- **UN pages**: `/speeches` = `UnOrbit` + `UnStage` + `UnHall` (a dot per country in its hall seat; tabs move the dots to other arrangements, curves draw in), `UnPick`, `UnSpeechList`. `/un-israel-palestine` on main is the hall; the **Miller dot map** (wheel zoom, drag, tiled fine/deep lattices, days `LinesChart` under it) is only on PR #239 (`claude/un-israel-plegma`: `components/un/UnIsraelStage.vue`, `utils/un-map.ts`, `scripts/un-map/build.mjs` from Natural Earth via `world-atlas` + `topojson-client`). There is no Greek regional geometry in the repo.
- **Charts** (`components/charts/`): `LinesChart` (the one line-chart style), `DayBars` (drag selects a period), `StepsChart`, `BarList`, `DiffList`, `DivergingBar`, `PairBars`, `HBar`, `StackedBar`, `DotMap` (scatter of outlets, group colors), `Sunburst`, `SparkLine`. `WeekLines` is the old `Politics.LineChart` port; by the one-style rule new work should use `LinesChart`.
- **Other page parts**: `topic/TopicLanes` (a lane per topic, thick by articles per day, story nodes), `topic/TopicOutletFlow` (Sankey topics → outlets), `topic/TopicWeb`; `group/GroupsNetwork` (owners and outlets, `fill` + `stance` mode), `GroupTiles`, `GroupLines`, `GroupDetail`; `outlet/OutletDetail`, `OutletArticleWeb` (day clouds of articles), `OutletTimeLines`; `stance/StanceWeb` (outlets as nodes on a 2-D share plot, threads per group); `ui/DataTable`, `ui/StoryRows`, `ui/DateRange` (the one date picker), `ui/SegmentedControl`, `ui/StatCard`.

## Γαλλία (`/france-riots`, `france-v2.html`)

**What it shows.** No `question.world.france` string exists (only rouvikonas and the 5 election tabs have one). A dossier hero, 4 stat cards (976 press articles from 28 outlets, 998 Facebook posts with 933 on topic, 139 Israeli articles, 6 reports with 44 cards), a «Με μια ματιά» card of 6 figures (Facebook vs press bars), and a card with 6 report tabs that loads **a standalone English report in an iframe** (`?tab=compare|press|facebook|israel|narrative|claim`).

**Data.** `data/franceRiots.js` (1,093 B) holds only the shell: `window` 2026-10-01 → 2026-10-19, the totals, `glance` (6 rows), `reports` (6 rows: key, file, cards, n). The real data sits inside the reports: `docs/redesign/prototypes/reports/france-riots/*.html`, copied verbatim from the live apotypos.org `/france-riots` by `docs/redesign/prototypes/scripts/make-world-reports.py` (#38). `sync-prototype.mjs` copies them to `web/public/reports/france-riots/`. Each report has one inline `const D = {...}`:

| report | size | data in `D` |
|---|---|---|
| press.html | 623 KB | `rows` 976 articles `{i, outlet, group, code, fam, day, title, url, rough, police, protv, sense, voices, migr_speaker, signals}`, 12 frame codes in 5 families, 56 `echo_clusters`, `copy_share` per outlet |
| facebook.html | 31 KB | aggregates only: 998 posts, 933 in scope, 796 posters, 37 queries, 14 codes, counts by language/loaded, 13 echo clusters, Marseille claim counts. No per-post rows. |
| israel.html | 64 KB | 139 `heads` `{outlet, day, title, url, code, lang}`, 18 outlets, `byDay` 2026-10-02 → 10-20, 14 codes |
| narrative.html | 45 KB | 46 `items` (quotes with voice, outlet, day, author), 7 `shared` phrases with routes, speaker counts GR/IL |
| compare.html | 24 KB | 15 shared categories with fb vs press counts; migration attribution |
| claim.html | 26 KB | `timeline` 9 events, `carry` 10 outlets that carried the claim |

- Press rows: 976 articles, 28 outlets, 9 groups, days 2026-10-01 → 2026-10-19, daily. **Oct 11 has 0 articles** (18 of 19 days). 600 of 976 articles fall on Oct 17–19. 362 of 976 (37%) are in group «Independent / unknown». Families: report 510, with 175, against 166, politics 68, greek 57. 723 rows have at least one copy signal.
- Real data: derived from real articles (with URLs) and an LLM coder (one coder, says `fr.intro`). Facebook is a separate public-posts sample, not in our DB. All report text is English.
- Overlap with the Plegma: the Plegma fixture (`web/public/data/stories.json`, 14–27 Oct) has theme 5 **«Ταραχές στη Γαλλία»**: 45 stories, 1,594 articles (largest: 8036 with 578, 8345 with 348, 8510 Vance with 86). The report window and the Plegma window overlap only on Oct 14–19.
- Unread: the page reads only `reports`, `glance`, `press`, `facebook`, `israel`, `window`. The reports' data is never read by the app; it only renders inside the iframe.

**Restyle directions.**
1. *Theme view of the riots.* Open `/france-riots` as `PlegmaThemeView` of theme 5 (lanes of its 45 stories over 14–27 Oct, rings of outlets/groups/copies), and put the dossier as glass cards: the 6 glance figures (`PairBars`), frame families (`StackedBar`). New: a card per report with its key finding. Data: none for the view; extract the six `D` blocks into `data/franceReports.json` (a small script beside `make-world-reports.py`).
2. *Frames over days, as lanes (fresh, not radial).* One lane per frame family (report / with / against / politics / greek), thick by press articles per day, Oct 1–19, with article dots coloured by group and the Oct 11 gap marked; a click opens the article (`PlegmaArticleDrawer` or a link). Reuse `TopicLanes` layout and `LinesChart` for the days under it. Data: the 976 `rows` of press.html as JSON.
3. *Two feeds, one list (fresh).* Facebook and press as one mirrored list: 15 shared categories, Facebook to the left, press to the right (`DivergingBar` / `PairBars` in a `BarList`), with the claim's 9-step relay as a left-to-right chain (TV remark → outlets in a day, `claim.timeline` + `carry`) under it. Data: compare + claim `D`. Note: Greek labels must be written; the reports are English.

## Ρουβίκωνας (`/cases`, `cases-v2.html`)

**What it shows.** `question.world.rouvikonas`: «Πώς καλύφθηκε μία υπόθεση;». A search box fixed to «Ρουβίκωνας» (the prototype has one stored answer), 3 stats (44 articles, 6 outlets, period), a monthly bar chart with an average line, a BarList of outlets in group colours, a card that switches framing words / themes, a chip list of 20 entities, and a table of 44 articles.

**Data.** `data/cases.js` (20,352 B). It is one stored answer of the live API `/api/cases/coverage?q=Ρουβίκωνας`, read by `scripts/make-politics-world.py` (`cases()` passes it through unchanged). Real article data.
- Keys: `q`, `terms` [1], `total` 44, `first_date` 2025-02-04, `last_date` 2026-07-03, `by_source` [6], `timeline` (month buckets, 12 non-empty), `framing` {`terms` [12], `by_source` [6]}, `themes` [8], `entities` [20], `articles` [44] `{date, source, title, url}` with full timestamps.
- Sums agree (timeline 44, by_source 44). No nulls, no duplicate titles.
- **Gap: no articles from 2025-12-15 to 2026-07-02** (Jan–Jun 2026 are empty months). The same hole is in elections.js (no weeks 2025-12-29 → 2026-06-08), so it looks like a collection gap, not a quiet case.
- Narrow sample: 6 outlets, 5 of them «Κεντροδεξιά/ΝΔ» lean (Iefimerida 13, Kathimerini 12, Flash.gr 7, To Vima 4, Proto Thema 1) and Newsbomb 7 «Αδέσμευτη». No left outlet.
- Quality: theme labels are garbled cluster names («δημοκρατίας συζήτησες», «Καίτη Γκρέυ και Διονύσης Σαββόπουλος»); entities repeat one name in several forms (ΝΔ / Νέας Δημοκρατίας / Νέα Δημοκρατία; Τασούλα ×3). Framing words are counts of 12 fixed terms (top: επίθεση 15, Παλαιστίνη 9, προσαγωγές 8, τρομοκρατία 7).
- Unread by the page: `framing.by_source`, `by_source[].owner/political_lean/sectors`, `terms` (used only by the search index).
- In the Plegma window (14–27 Oct) there is 1 Rouvikonas story (8178, 4 articles).

**Restyle directions.**
1. *The case as a theme view (one level up).* Treat the case like a theme: a lane per outlet over 17 months, a dot per article in the group colour, the Jan–Jun 2026 hole drawn as a gap band (as `GroupLines` does). Cards: outlets (`BarList`, group colours), framing words, entities. Reuse `MediaPlegma`, `TopicLanes`/`plegma-lanes`, `StoryRows`. Data: none new; merge entity variants and drop or rename the garbled themes.
2. *Who says which word (fresh).* A grid of outlet × framing term from the unused `framing.by_source` (`DiffList` per outlet against all six), beside the article list; a word pointed at lights its articles on the lanes. Data: already there.
3. *A real case tool.* Make the search work: a few stored cases (several `q` answers) or the live API, so the page is a picker of cases, each opening the lanes above. Data change: more saved answers or an API call.

## Εκλογές (`/elections`, `elections-v2.html?tab=`)

**Data, measured** (`data/elections.js`, 18,120 B; written by `make-politics-world.py` `elections()` from the Nuxt payload of the live `/elections` page «Παρατηρητήριο Εκλογών»).

- `reference` 2026-07-12, `days` 365. Only `elections.js` feeds the page; `overton.js` is read by topics-v2, `stanceRatings.js` by fingerprints-v2, `campaigns.js` by no static page (only `web/app/utils/people.ts`).
- `parties` [10]: ΝΔ (gov), ΣΥΡΙΖΑ, ΠΑΣΟΚ, ΚΚΕ, ΕΛ, ΠΛΕΥΣΗ, ΝΕΑΡ, ΦΛ, ΜΕΡΑ25, ΝΙΚΗ. Not in the list: Σπαρτιάτες, and ΕΛΑΣ (Tsipras), which is in 18 Plegma story titles (497 articles) in 14–27 Oct.
- `weeks` [31]: Mondays 2025-07-07 → 2026-07-06. **One gap of 161 days: 2025-12-29 → 2026-06-08** (22 weeks missing). So «365 days» is really 26 + 5 weeks.
- `series` [10]: `{week: [mentions, tone]}`. Mentions: ΝΔ 6,342, ΠΑΣΟΚ 5,294, ΣΥΡΙΖΑ 4,355, ΚΚΕ 1,320, ΕΛ 445, ΝΕΑΡ 364, ΦΛ 142, ΝΙΚΗ 90, ΠΛΕΥΣΗ 46, ΜΕΡΑ25 33 (total 18,431). Tone is null in almost every week except for ΝΔ, ΣΥΡΙΖΑ, ΠΑΣΟΚ. ΠΛΕΥΣΗ with 46 mentions in a year looks like an entity-matching undercount, not a finding.
- `outlets` [10]: ANT1, Flash.gr, Iefimerida, In.gr, Kathimerini, Naftemporiki, Newsbomb, Proto Thema, Ta Nea, To Vima. Each `{name, group, owner, lean, cells[10] = [articles, share %, tone|null, toned n]}`. Total 17,257 articles (≠ 18,431 of `series`). ANT1 has 28, Naftemporiki 67. Leans: 6 «Κεντροδεξιά/ΝΔ», 2 «Κεντροδεξιά», 2 «Αδέσμευτη»; no left outlet. Only 37 of 100 cells have a tone; 12 of those rest on fewer than 5 articles.
- `themes` [12] `{label, total, cells [n, %]}`. Two themes hold about 75% of each party («δημοκρατίας συζήτησες» 2,832, «Συμβάσεις» 2,344). Labels are garbled cluster names («εξοικονομώ δυπα», «Τουρκία: Φιντάν και το επίγενος πόλεμος»).
- `blindspots`: min_size 3, stories_total 6, covered_both 1, `nd_only` 5 topics (3–7 articles), `other_only` empty. Too thin to carry a card.
- `anonymity` [3 leans] cells `[articles, % without byline]`. ΝΔ-lean outlets: 67–92% unsigned.
- `journalists` [15] `{name, outlets, total, cells [n, tone, toned n]}`, totals 475 → 44. Includes a pseudonym («ΑΝΙΧΝΕΥΤΗΣ») and names in capitals.
- `previousSame` true: the API returned the same window for «previous», so the Momentum card is an empty line. Unread by the page: `days`, `previousSame`, `outlets[].group`.
- **`vote2023`** = the **June 2023** (second) national election, national % of the valid vote, a hand-typed constant in the generator (`VOTE_2023`, «the 2023 vote (June 2023)»): ΝΔ 40.56, ΣΥΡΙΖΑ 17.83, ΠΑΣΟΚ 11.85, ΚΚΕ 7.69, ΕΛ 4.45, ΠΛΕΥΣΗ 3.17, ΝΙΚΗ 3.69, ΜΕΡΑ25 2.5 (sum 91.74). Against the official result: ΠΑΣΟΚ 11.85 vs 11.84 and ΕΛ 4.45 vs 4.44 (rounding), the rest match. **Σπαρτιάτες 4.68 is missing**; ΝΕΑΡ and ΦΛ have none. The page renormalises the 8 to 100%, so each bar is a share of these 8 parties, not the national %.
- **`polls`** = **monthly averages per party, 2025-01 → 2025-12**, hand-typed in the generator (`POLLS_2025`, «constants of the live /elections page (its script, not its API)»). Confirmed: no pollster, no fieldwork dates, no sample, no method, no source. 10 parties a month except **2025-08 with 6** (ΣΥΡΙΖΑ 9.9 and ΠΛΕΥΣΗ 4.8 break the trend, likely one poll). Monthly sums 76.1–94.3, so they are vote estimates with undecided removed differently each month. The shape is plausible (ΝΔ 26.9–30.3, ΠΑΣΟΚ 13–17.8, ΠΛΕΥΣΗ peak 14.6 in 2025-03) but cannot be traced. The polls end in Dec 2025, so the poll card covers only Jul–Dec 2025 of the press weeks.
- Verdict: the press part is real (live API, real articles) but thin and gappy; `vote2023` is real but incomplete; `polls` is unsourced and should be replaced.

### Tab: reach (`/elections`)
`question.world.elections.reach`: «Πόση προβολή παίρνει κάθε κόμμα, και πώς συγκρίνεται με τη δύναμή του;». Cards: weekly mentions or tone per party (`Politics.LineChart`, 3-week mean, party chips, gap mark), press share vs June 2023 vote (twin bars), press share vs poll average (twin bars), an empty Momentum line.
1. *Exposure vs strength plot (fresh, not radial).* `MediaPlegma full`: a dot per party at x = poll share, y = press share, sized by mentions, with a faint trail month by month; the diagonal is «coverage = strength». Reuse the `StanceWeb` plot frame and `DotMap` axes. Cards: `LinesChart` of weekly mentions with the `DateRange`. Data: per-poll table (below).
2. *Lines, honestly.* Replace `WeekLines` with `LinesChart`; add the poll average as a second panel on the same weeks; drop Momentum until a previous window exists. Data: as today plus polls.
3. *Parliament as the web.* A `UnHall`-like hemicycle of 300 seats; tabs move the seats to the June 2023 result, the poll average, the press share. Same mechanics as the UN hall. Risk: it is a semicircle; show it only next to option 1.

### Tab: outlets (`/elections/outlets`)
«Ποιο κόμμα προβάλλει κάθε μέσο, και προς τα πού γέρνει;». Cards: outlet × party table (share, tone), government–opposition tone gap (`DivergingBar`).
1. *Outlets on a plot (fresh).* `StanceWeb`-style: each outlet a node at x = ΝΔ share of its party coverage, y = gov–opp tone gap, group colour, threads join a group's outlets. Thin outlets (ANT1, Naftemporiki) faint.
2. *Outlets → parties flow.* `TopicOutletFlow` Sankey with outlets on the left and parties on the right; hover an outlet lights its bands.
Data needed: more outlets (the 10 are all centre-right or «Αδέσμευτη»); tone for more cells.

### Tab: owners (`/elections/owners`)
«Αλλάζει η ιδιοκτησία την κάλυψη των κομμάτων;». Cards: lean × party table against the market, largest owner share + HHI per party.
1. *Owners network coloured by party.* `GroupsNetwork fill` (already a Plegma screen in Μέσα › Ιδιοκτησία) with each outlet split by its party shares; a party picked dims the rest.
2. *Tiles (fresh).* `GroupTiles`: a block per owner, tiles per outlet, each tile split by party; reads «Μαρινάκης = 4 of 10 outlets» at a glance.
Data: same; the `group` key is there but unread.

### Tab: topics (`/elections/topics`)
«Με ποια θέματα καλύπτεται κάθε κόμμα;». Cards: theme × party table, blindspots.
1. *Topics → parties flow.* `TopicOutletFlow` with themes on the left, parties on the right.
2. *Link to the Plegma (fresh).* Theme 0 of the Plegma, «Κόμματα και δημοσκοπήσεις», has 103 stories / 2,038 articles in 14–27 Oct. Show it as `PlegmaThemeView` with party rings instead of outlet rings.
Data needed: re-cluster or re-label the 12 themes (two take 75%, labels garbled); drop blindspots (6 stories).

### Tab: bylines (`/elections/bylines`)
«Ποιος υπογράφει την πολιτική κάλυψη;». Cards: unsigned share by lean × party, 15 journalists × party.
1. *Signed vs unsigned.* One `StackedBar` per outlet (signed / unsigned), then the journalists as `BarList` rows split by party, scrolling inside the card.
2. *Journalist as a small outlet (fresh).* A row per journalist with a party strip and a tone tick; a click filters the reach lines to that byline.
Data needed: mark pseudonyms and desks («ΑΝΙΧΝΕΥΤΗΣ»), normalise name case.

### What new data would open
**(a) Official results 2019–2024, per election and per region** (July 2019, May 2023, June 2023, EU June 2019 and June 2024; per region or per constituency).
- A true «strength» baseline per election instead of one hand-typed June 2023 row, with Σπαρτιάτες and the 2024 EU result for ΝΕΑΡ, ΦΛ, ΠΛΕΥΣΗ.
- A dot map of Greece by constituency, reusing the Miller-map pipeline of PR #239 (`scripts/un-map/build.mjs`: lattice of dots, wheel zoom, tiles) with a Greek boundary file; tabs = election, swing between two elections. Needs a free constituency geometry.
- The reach plot (option 1) can then place each party between its last result and its current polls.

**(b) One row per published poll** (pollster, client/outlet, fieldwork start and end, publish date, sample, method, party %).
- *Press vs polls over time*: weekly mentions (`LinesChart`) above a poll-average line, with each poll a tick on its publish date. Do mentions move after a poll, or polls after coverage?
- *Outlets vs polls*: many polls are commissioned by outlets. Join client → outlet: does an outlet report its own polls more, and the polls that favour «its» party? The Plegma theme «Κόμματα και δημοσκοπήσεις» gives the stories that reported each poll.
- *House effects*: each pollster's deviation from the average per party (`DivergingBar` rows, or dots around a zero line), and sample size as dot size.
- *Fieldwork vs news*: poll fieldwork windows as bands on the days chart, so a poll taken before or after a big story (Τέμπη, a scandal) is visible.
- This replaces `polls` (monthly, unsourced) and fixes the August 2025 hole.

## `/fingerprints` in `web/ported-pages.json`

Not stale by accident and not served another way: the page was **removed on purpose**.
- `98423278` «feat: Πρόσωπα as a Nuxt page» added `web/app/pages/fingerprints/{index,spread}.vue`.
- `1c7bbb5c` (2026-11-26) «hide Θέματα, Μέσα overview and Στάση, remove Πρόσωπα: their data is Aug–Sep only» deleted both pages and `components/people/*`, and added `/fingerprints` and `/fingerprints/spread` to `GONE_ROUTES` in `web/app/utils/window-pages.ts`.
- The entries stay in `ported-pages.json` so that `sync-prototype.mjs` does not copy `fingerprints-v2.html` and writes `/fingerprints-v2.html … /fingerprints 301` into `public/_redirects`; `middleware/window-pages.global.ts` then sends `/fingerprints` to Home. So the chain is old HTML → `/fingerprints` → `/`.
- Side effect: `utils/links.ts` `isPorted('/fingerprints')` is still true. The comment in `ported.mjs`/`links.ts` («the pages that are Nuxt pages») no longer holds for this entry.
