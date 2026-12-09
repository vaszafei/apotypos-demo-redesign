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
- **2025:** March, April, May and June added 2026-12-08 (March: dates and N=1000 printed; April and May: dates from the previous-measurement lines of the next decks, sample and method not printed; June ΤΑΣΕΙΣ: 11-20 June and n=2,000 from the Wikipedia table). February and July-August have no MRB poll found. The 07/03/2025 deck is the March record: its slides print fieldwork 4-6 March 2025 and N=1000; the 27-29 January line on them is the previous measurement. The 18/09/2025 and 16/10/2025 OPEN TV pages are video-only, but their vote charts are in the client coverage and are recorded from there.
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
