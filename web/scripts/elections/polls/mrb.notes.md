# MRB Hellas polls: notes

Window: fieldwork 2023-06-26 to 2026-12-08. Built 2026-12-08, third pass.

## Result

- 30 records from 28 polls: 25 parliamentary and 5 European Parliament records (January, February, April, May and June 2024).
- First and last fieldwork: 2023-09-25 / 2026-11-27.
- Source tiers: 29 `pollster-document` and 1 `pollster-site` (MRB's own ΤΑΣΕΙΣ December 2025).

## How the releases were found

- `mrb.gr`: WordPress REST API. 62 `project` items, 441 media items and 47 pages. Only one vote-intention release exists: `sociopolitical_1`, the ΤΑΣΕΙΣ December 2025 gallery. The `article_DD_MM_YYYY` items are opinion columns with no vote table. `robots.txt` has `Disallow: *`.
- `tvopen.gr`: the OPEN TV press archive carries MRB's own slide decks as image galleries. The 2024 and January 2025 decks include the vote charts; the later OPEN TV pages are video-only.
- The 2025-09 to 2026-09 OPEN polls were found through the lead articles. Iefimerida, Flash.gr and Naftemporiki host the MRB-branded vote charts as split images (`12A/12B`, `13A/13B`, etc.). The charts print the previous measurement and the client; the current fieldwork dates and sample come from the client's coverage or from the next poll's previous-measurement line.
- The July and December 2026 ΤΑΣΕΙΣ decks are hosted in full by Naftemporiki and Real.gr. The Real.gr December 2026 section 08 PDF has the intention, estimate, margin-of-error table and the political-profile pages.
- About 340 slide images from the 2024 OPEN TV decks were OCR'd with `tesseract -l ell+eng`; the 2025-2026 split charts were read by eye at full resolution.

## Count

- 30 records: 25 parliament, 5 european.
- 28 distinct polls: Sep 2023, Nov 2023 (estimate only), Dec 2023 (estimate only), Jan 2024, Feb 2024, May 2024 (European only), Jun 2024 (European only), Jul 2024 (ΤΑΣΕΙΣ), Aug 2024, Oct 2024, Mar 2025, Apr 2025, May 2025, Sep 2025, Oct 2025, Nov 2025, Dec 2025 (ΤΑΣΕΙΣ), Mar 2026, Jul 2026 (ΤΑΣΕΙΣ), Sep 2026, Dec 2026 (ΤΑΣΕΙΣ). The Jan and Feb 2024 polls asked both a parliamentary and a European question, so each gives two records.
- Clients: OPEN TV (all OPEN TV decks); MRB's own ΤΑΣΕΙΣ (July 2024, December 2025, July 2026, December 2026).

## Added in the December 2026 pass (2026-12-09)

- **2024-07-04, ΤΑΣΕΙΣ, n=2,000.** MRB's own ΤΑΣΕΙΣ July 2024 report (PDF `1475716-mrb.pdf`, hosted by euro2day as the article's accompanying material). Identity page: 2,000 respondents, 17+, face-to-face and CAWI, fieldwork 27 June-4 July 2024, published 11 July 2024. Intention and estimate (Αναγωγή στο Σύνολο) both on p.22; both 100.0. The vote chart's party order is logos; the June 2024 European election result is the grey row under the bars, not a previous poll.

## Gaps

- **2023:** added 2026-12-08 from the Iefimerida decks of 2023-09-29, 2023-11-02 and 2023-12-13: Sep 2023 (complete intention and estimate), Nov 2023 (complete estimate; only six intention bars were published, so intention is null) and Dec 2023 (estimate only). The decks print no fieldwork dates or sample: those come from the Wikipedia table 'Opinion polling for the next Greek parliamentary election' (secondary source, row MRB/Open), and each row was matched to its deck by the estimate figures (ND, ΣΥΡΙΖΑ, ΠΑΣΟΚ, ΚΚΕ, Σπαρτιάτες). Before September 2023 no MRB poll in the window was found.
- **2024:** added 2026-12-08: April (European question only; fieldwork 1-3 April and the 1.000 sample are printed on its slides), May and June (European only; identity slides), October 21-23 (slides print the dates and N=1000) and December 4-13 (see below). **July 2024 closed 2026-12-09:** the MRB ΤΑΣΕΙΣ July 2024 report PDF (hosted by euro2day as the article's accompanying material) prints the identity (27 June-4 July, n=2,000, face-to-face + CAWI) and both the intention and the Αναγωγή στο Σύνολο chart. The 13-18 Sep 2024 poll is stored from the grey 'Μέτρηση 13-18 Σεπτεμβρίου 2024' boxes of the 30 Sep-2 Oct deck (full intention and estimate; n=1,591 from the Wikipedia table; no publication date found). The August 2024 deck's previous-measurement boxes are the February 2024 poll, so there is no OPEN poll in July 2024; the separate ΤΑΣΕΙΣ July 2024 poll is now a record. November is missing. The December 2024 poll (presented 2024-12-18) is stored from the grey 'Μέτρηση Δεκέμβριος 2024' boxes of the June 2025 deck, which print both sets in full; this closes the 'half-published' open decision for that poll.
- **2025:** March, April, May and June added 2026-12-08 (March: dates and N=1000 printed; April and May: dates from the previous-measurement lines of the next decks, sample and method not printed; June ΤΑΣΕΙΣ: 11-20 June and n=2,000 first came from the Wikipedia table; since 2026-12-11 they are confirmed by MRB's own ΤΑΣΕΙΣ June 2025 PDF on thetoc.gr, which prints '11 –20 Ιουνίου 2025' on every slide and 'Ν=2000' on the charts). February and July-August have no MRB poll found. The 07/03/2025 deck is the March record: its slides print fieldwork 4-6 March 2025 and N=1000; the 27-29 January line on them is the previous measurement. The 18/09/2025 and 16/10/2025 OPEN TV pages are video-only, but their vote charts are in the client coverage and are recorded from there.
- **2026:** January added 2026-12-08 (26-28 Jan, n=1,000 from the Wikipedia table; both sets complete on the Iefimerida deck of 2026-01-29). May 2026 (4-6 May, OPEN TV) remains a gap: the vote charts are in the OPEN TV video/press coverage, and the news reports print the full estimate figures, but no MRB deck or identity slide with the fieldwork dates and sample was found; only the client coverage prints them. October 2026 has no MRB vote chart; the MRB/OPEN series has no October release.

## Skipped

- 57 weekly `article_*` opinion columns: commentary, no vote-intention table.
- Method and service images (Overton, Ecological Inference, Bootstrap Resampling, SocioPulse AI): illustrations, not releases.
- Thematic slides in the OPEN TV decks (leaders, problems, institutions, party images): not vote shares.
- The 23/06/2023 OPEN TV deck: fieldwork is before the window.

## Format quirks

- Vote slides are JPG/PNG images, usually 1920×1080. Party bars are **logos only**; party order was read by eye from the slides and from the estimate table.
- `ΛΕΥΚΟ / ΑΚΥΡΟ / ΑΠΟΧΗ` is printed as one figure and stored as `blank_invalid`.
- `ΔΕΝ ΑΠΟΦΑΣΙΣΑ / ΔΕΝ ΑΠΑΝΤΩ` is stored as `undecided`.
- The Jan/Feb 2024 European estimate slides print only the first six parties; the February 2024 European record stores `estimate: null` (printed top-six sum 82.7).
- The 2025-2026 OPEN charts are split across two images: the first has the seven largest parties, the second the remainder plus `undecided`/`blank_invalid`.
- MRB rounds most values to one decimal, some to whole numbers. Values are stored as printed.
- The December 2026 ΤΑΣΕΙΣ intention chart prints ΑΝΤΑΡΣΥΑ 3.2 and no Συμμαχία Ελλήνων; the estimate prints Συμμαχία Ελλήνων 3.9 and no ΑΝΤΑΡΣΥΑ.
- `kidi` is printed as `Κίνημα Δημοκρατίας Σ. Κασσελάκη` through March 2026 and as `Δημοκράτες - Προοδευτικό Κέντρο - Κόμμα Σ. Κασσελάκη` in December 2026.

## Sum checks

- All 29 records pass: every stored intention and estimate sums to 100.0 (rounding to one decimal).
- The February 2024 European estimate is the only omission; the printed top-six sum is 82.7.

## New party keys

- `elas`, `elpida`, `kosmos`, `symmachia_ellinon`, `antarsya` (the last only in the December 2026 intention chart).

## Effort

- About 340 slide images OCR'd for the 2024 decks; about 60 split chart images read by eye for 2025-2026.
- About 29 OPEN TV article pages, 30+ mrb.gr REST/media pages and 20 client articles checked.
- The third pass took about 120 minutes, mostly reading split charts and confirming the current fieldwork dates from the next poll's previous-measurement line.

## Robots

- `mrb.gr/robots.txt` is `User-agent: * / Disallow: *`. Requests were kept few and polite.
- OPEN TV, Iefimerida, Naftemporiki, Flash.gr and Real.gr were read normally; no bulk crawl.

## Lead check (2026-12-08, third pass)

- **2024-12-18:** now stored as `mrb-2024-12-13`: both sets come from the grey 'Μέτρηση Δεκέμβριος 2024' boxes of the 2025-06 deck (see the 2024 gap line); fieldwork 4-13 Dec and n=2,000 are from the Wikipedia table, not from the OPEN TV identity slide, which was not re-read.
- **2026-05-07:** the intention chart is complete, but the estimate is published only for the first half. No second estimate image was found. It stays out.
- The 2025-04-10, 2025-05-29 and 2025-06-26 leads have complete-looking charts on Enikos/OPEN TV but no printed ταυτότητα in the galleries checked. The 2024-07-11 ΤΑΣΕΙΣ deck still has no fieldwork dates or sample.
- Count remains 15 records (2024-01-22 → 2026-11-27).

## Stage 1 (2023-01 to 2023-06-25)

Window: fieldwork 2023-01-01 to 2023-06-25. Added 2026-12-11. Same source rules as above; no Wikipedia or aggregator was used, even for dates or sample.

- **Count:** 9 records, all `pollster-document`, all `question: parliament`. First and last fieldwork: 2023-01-23 / 2023-06-22. By client: 6 OPEN TV (23-24 Jan, 6-13 Mar, 24-26 Apr, 16-19 May, 6-7 Jun, 20-22 Jun) and 3 Newsbomb (24-28 Mar, 11-12 May, 15-19 Jun). The new file total is 39 records.
- **Dates and sample are printed for all 9:** OPEN slides 'Η ΤΑΥΤΟΤΗΤΑ ΤΗΣ ΕΡΕΥΝΑΣ' (client, n, fieldwork, CATI + CAWI); Newsbomb PPTX slide 2 (24-28 Mar) and the Newsbomb-hosted identity image (15-19 Jun). The 11-12 May Newsbomb poll prints 'Ν=1000' and the dates on every chart, but its identity slide is not among the hosted images, so its method is null.
- **Intention:** printed in full in every record (sum 100.0). **Estimate:** only two records have a printed point estimate: 6-13 Mar and 24-28 Mar (both 'Αναγωγή στο Σύνολο', sum 100.0). The 6-13 Mar estimate is from slide 17 of MRB's Newsbomb deck, not from the OPEN deck.

### How the releases were found

- `tvopen.gr/press` lists all press pages on one page (about 3,300 links). The 2023 poll pages are ids 3518/3524 (Jan), 3635 (Mar), 3726/3729 (Apr), 3764 (May), 3790/3795 (Jun 8-9), 3813 (Jun 23). Each is an image gallery (17-30 slides) with the identity slides first; the 'B μέρος' pages repeat the same poll.
- The previous-measurement boxes and the 'Διαχρονική Εξέλιξη' slides of those decks print the dates of every earlier MRB measurement (Nov 2021 to Jun 2023). That list showed two polls not in the OPEN galleries: 24-28 Mar and 15-19 Jun (and 11-12 May on the OPEN May deck's grey boxes).
- Those three are MRB's polls for Newsbomb. News articles (CNN.gr and iefimerida, 2023-03-30; web search) only located them. The figures come from Newsbomb-hosted MRB material: the PPTX `report-5-newsbomb-2023.pptx` (attachment of story 1411185, rendered with soffice and read by eye), and MRB-branded chart images in stories 1426722 (May) and 1439422/1439438 (Jun). The `img.bbmd.gr` images need a Newsbomb Referer. `report-1`, `-2`, `-3`, `-4`, `-6`, `-7`, `-8` of the same path return 404.

### Gaps

- No poll with usable dates but no usable document was left out. The MRB time series printed on the Newsbomb May deck lists exactly: 31 Oct-2 Nov 2022, 23-24 Jan, 6-13 Mar, 24-28 Mar, 24-26 Apr, 11-12 May (OPEN adds 16-19 May, 6-7 Jun, 15-19 Jun, 20-22 Jun). So there is no MRB vote-intention poll in Feb 2023 or from 1 to 22 Jan.
- No MRB ΤΑΣΕΙΣ with fieldwork in the window was found (the OPEN page 3422 of 2022-12-15 is the Dec 2022 ΤΑΣΕΙΣ, before the window; the June/July 2023 ΤΑΣΕΙΣ was not located).
- Contrary to the expected two-week ban, polls were published on 15 May, 19 May, 20 Jun and 23 Jun 2023. `published` is the date on the OPEN page or Newsbomb article; the on-air dates were not checked. The OPEN pages of 19 May and 23 Jun are dated 2 days before each election.

### Skipped

- Valid-vote slides 'Αναγωγή στα Έγκυρα' (Jan, Mar, Apr): the figures re-base the intention on valid votes but keep ΔΞ/ΔΑ, so they are not an εκτίμηση. They are listed in each record's notes, not stored.
- Range slides 'Αναγωγή στο Σύνολο' (Apr, 11-12 May, 16-19 May, Jun 6-7, Jun 15-19, Jun 20-22) and the valid-vote slide of 11-12 May: each party has an upper number above the bar and a lower number inside it (for example ΝΔ 36.1 / 32.1; the 20-22 Jun slide ΝΔ 43.4 / 37.6). The middle value is not printed. It is a min-max range, never a point, so estimate is null; the ranges are in the record notes.
- Seat slides, leaders, 'ΝΔ ή ΣΥΡΙΖΑ θα θέλατε να κερδίσει', coalition scenarios, abstention and turnout slides, demographic tables, qualitative slides.
- Newsbomb story 1419263 (2023-04-22, 'Ανακτά το χαμένο έδαφος η ΝΔ'): the title does not name MRB, not checked further. Video-only Newsbomb pages 1426958, 1435640, 1436000, 1441029 and 1421353.

### Format quirks

- OPEN slides: 1920x1080 images, party bars are logos; order read by eye and checked against the grey previous-measurement boxes. Newsbomb May and Jun charts are 900 px wide.
- `ΔΕΝ ΑΠΟΦΑΣΙΣΑ / ΔΕΝ ΑΠΑΝΤΩ` is stored as `undecided`; `ΛΕΥΚΟ / ΑΚΥΡΟ / ΑΠΟΧΗ` as `blank_invalid` (the OPEN slides print the pair as 'Σύνολο Αδιευκρίνιστης Ψήφου').
- Sample conflict: the OPEN identity slide of 6-13 Mar says 1450, the Newsbomb deck labels the same measurement 'Ν=1000'. The record keeps 1450 (OPEN identity) and says so in notes. The 'previous measurement' boxes of later decks for the 24-28 Mar poll differ slightly from that poll's own deck (Άλλο 6 vs 4.5 + 1.3, ΔΞ/ΔΑ 7.6 vs 6.8, Λευκό 8.2 vs 9.2); the own-deck figures are stored.
- The 16-19 May OPEN deck, the 24-26 Apr deck and the Newsbomb 6th-measurement charts show the same polls.

### Sum check failures

- None. All 9 intentions sum to 100.0; both estimates sum to 100.0.

### New party keys

- `patriotiki_enosi` (ΠΑΤΡΙΩΤΙΚΗ ΕΝΩΣΗ, Εμφιετζόγλου-Μπογδάνος; Jan and 24-28 Mar). Used and already defined elsewhere: `ellines`, `ethniki_dimiourgia`, `xa`.

### Effort

- About 270 requests: 22 tvopen.gr pages, 186 slide images, about 15 Newsbomb articles and 31 chart images, 1 PPTX, 7 probes (404), 2 news articles for locating. About 190 OPEN slides OCR'd with `tesseract -l ell+eng --psm 6` only to find the vote and identity slides; about 45 slides read by eye. 7 web searches to locate the Newsbomb polls. Scripted: downloads, PPTX text and the record generator; by eye: every figure. About 75 minutes.
