# MRB Hellas polls: notes

Window: fieldwork 2023-06-26 to 2026-12-08. Built 2026-12-08, third pass.

## Result

- 20 records from 18 polls: 16 parliamentary and 4 European Parliament records (January, February, May and June 2024).
- First and last fieldwork: 2024-01-22 / 2026-11-27.
- Source tiers: 14 `pollster-document` and 1 `pollster-site` (MRB's own ΤΑΣΕΙΣ December 2025).

## How the releases were found

- `mrb.gr`: WordPress REST API. 62 `project` items, 441 media items and 47 pages. Only one vote-intention release exists: `sociopolitical_1`, the ΤΑΣΕΙΣ December 2025 gallery. The `article_DD_MM_YYYY` items are opinion columns with no vote table. `robots.txt` has `Disallow: *`.
- `tvopen.gr`: the OPEN TV press archive carries MRB's own slide decks as image galleries. The 2024 and January 2025 decks include the vote charts; the later OPEN TV pages are video-only.
- The 2025-09 to 2026-09 OPEN polls were found through the lead articles. Iefimerida, Flash.gr and Naftemporiki host the MRB-branded vote charts as split images (`12A/12B`, `13A/13B`, etc.). The charts print the previous measurement and the client; the current fieldwork dates and sample come from the client's coverage or from the next poll's previous-measurement line.
- The July and December 2026 ΤΑΣΕΙΣ decks are hosted in full by Naftemporiki and Real.gr. The Real.gr December 2026 section 08 PDF has the intention, estimate, margin-of-error table and the political-profile pages.
- About 340 slide images from the 2024 OPEN TV decks were OCR'd with `tesseract -l ell+eng`; the 2025-2026 split charts were read by eye at full resolution.

## Count

- 20 records: 16 parliament, 4 european.
- 18 distinct polls: Jan 2024, Feb 2024, May 2024 (European only), Jun 2024 (European only), Aug 2024, Oct 2024, Mar 2025, Apr 2025, May 2025, Sep 2025, Oct 2025, Nov 2025, Dec 2025 (ΤΑΣΕΙΣ), Mar 2026, Jul 2026 (ΤΑΣΕΙΣ), Sep 2026, Dec 2026 (ΤΑΣΕΙΣ). The Jan and Feb 2024 polls asked both a parliamentary and a European question, so each gives two records.
- Clients: OPEN TV (all OPEN TV decks); MRB's own ΤΑΣΕΙΣ (December 2025, July 2026, December 2026).

## Gaps

- **2023 (checked again 2026-12-08):** the client decks on Iefimerida carry the MRB/OPEN vote slides, but none prints fieldwork dates, sample or method, and no later MRB deck prints them as a previous-measurement line, so none is stored. Sep 2023 (Iefimerida 2023-09-29, `dimoskopisi-mrb-nd-syriza-kasselaki`, slides `mrb-prothesi*.jpg` and `mrb-prothesi-anagogi*.jpg`): complete intention (ND 29.9, ΣΥΡΙΖΑ 13.6, ΠΑΣΟΚ 9.5, ΚΚΕ 7.1, Ελληνική Λύση 5.7, ΝΙΚΗ 3.1, Πλεύση 2.3, Σπαρτιάτες 2.6, ΜέΡΑ25 2.2, άλλο 2.6, αναποφάσιστοι 15.0, λευκό/άκυρο/αποχή 6.4; sum 100.0) and complete estimate (38, 17.3, 12.1, 9, 7.3, ΝΙΚΗ 3.9, Πλεύση 2.9, Σπαρτιάτες 3.3, ΜέΡΑ25 2.8, άλλο 3.4; sum 100.0). Nov 2023 (Iefimerida 2023-11-02, `dimoskopisi-mrb-nd-syriza-pasok`, slides 16-18): complete estimate (38.0, 15.2, 13.9, 9.6, 7.7, 3.4, 3.8, 2.5, 3.2, 2.7; sum 100.0) but only the first six intention bars (slide 17A; no 17B published). Dec 2023 (Iefimerida 2023-12-13, `idrysi-idiotikon-panepistimion-dimoskopisi`, slides 01A and 01B): complete estimate only (38.8, 13.0, 14.6, 9.7, Σπαρτιάτες 3.6, Ελληνική Λύση 6.0, ΝΙΚΗ 3.2, Πλεύση 3.9, ΜέΡΑ25 2.6, Νέα Αριστερά 2.5, άλλο 2.1; sum 100.0), no intention slide. They need fieldwork dates from a source that prints them (MRB's or OPEN's own release) before they can become records.
- **2024:** March-April, November and December missing. May and June 2024 (European question only; no parliamentary question in either) added 2026-12-08: May from the Iefimerida deck (10-14 May, n=1,100, its own ΤΑΥΤΟΤΗΤΑ slide), June from the To Vima screenshots plus the identity slides of the Iefimerida deck (4-6 June, n=1,212, CATI+CAWI); the June estimate is the central value of a printed range. The 04/2024 OPEN TV deck is European-only and the published slides leave the intention incomplete. July 2024 ΤΑΣΕΙΣ is found but the slides give no fieldwork dates or sample. September 2024 has two decks: 13-18 Sep prints only the first seven intention bars and no estimate, and 18 Dec prints only the second half of the intention chart, so neither is a full record. The 18 Dec estimate is complete in the gallery (sum 100.0), but the intention first half is not published.
- **2025:** February and June-August missing (March, April and May 2025 added 2026-12-08: fieldwork 7-9 April from the previous-measurement line of the May chart, 26-28 May from that of the September deck; sample and method are printed nowhere found, so null; the April and May figures cross-check each other, the May grey boxes repeat April). The 07/03/2025 deck is the March record: its slides print fieldwork 4-6 March 2025 and N=1000; the 27-29 January line on them is the previous measurement. The 26/06/2025 ΤΑΣΕΙΣ deck has no fieldwork dates or sample. The 18/09/2025 and 16/10/2025 OPEN TV pages are video-only, but their vote charts are in the client coverage and are recorded from there.
- **2026:** January, May and October missing. The 2026-01-29 OPEN TV page and the 2026-03-19/2026-09-17 pages are video-only; the vote charts were found in the client coverage. The May 2026 charts are complete for intention but the estimate second half is not published; it is left out until a full estimate is found. No October 2026 vote chart was found.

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

- All 20 records pass: every stored intention and estimate sums to 100.0 (rounding to one decimal).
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

- **2024-12-18:** the estimate is complete and the identity slide is in the OPEN TV gallery, but only the second half of the intention chart is published. No full intention set was found in the Enikos, Iefimerida, In.gr or Ta Nea galleries. It stays out rather than storing a one-sided record.
- **2026-05-07:** the intention chart is complete, but the estimate is published only for the first half. No second estimate image was found. It stays out.
- The 2025-04-10, 2025-05-29 and 2025-06-26 leads have complete-looking charts on Enikos/OPEN TV but no printed ταυτότητα in the galleries checked. The 2024-07-11 ΤΑΣΕΙΣ deck still has no fieldwork dates or sample.
- Count remains 15 records (2024-01-22 → 2026-11-27).
