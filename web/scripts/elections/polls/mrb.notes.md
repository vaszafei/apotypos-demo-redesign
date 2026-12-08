# MRB Hellas polls: notes

Window: fieldwork 2023-06-26 to 2026-12-08. Built 2026-12-08, second pass.

## Result

- 8 records from 6 polls. Six parliamentary records and two European Parliament records, from the January and February 2024 polls.
- First and last fieldwork: 2024-01-22 / 2025-12-12.
- Source tiers: 7 `pollster-document` (MRB slide decks hosted by OPEN TV) and 1 `pollster-site` (MRB's own ΤΑΣΕΙΣ December 2025).

## How the releases were found

- `mrb.gr`: WordPress REST API. 62 `project` items, 441 media items and 47 pages listed. Only one vote-intention release exists: `sociopolitical_1`, the ΤΑΣΕΙΣ December 2025 gallery (`Trends_Dec_2025_1.jpg` … `_23.jpg`). The 57 `article_DD_MM_YYYY` items are opinion columns with no vote table. The newest upload is 2026-03-20. `robots.txt` has `Disallow: *`.
- `tvopen.gr`: the OPEN TV press archive carries MRB's own slide decks as image galleries. 29 candidate articles were listed, from 23/06/2023 to 17/09/2026. The galleries are MRB-branded slides with MRB's legal ταυτότητα, so they count as `pollster-document` even though the client hosts them.
- The vote slides are split across two images. In every chart the large top value is the current measurement and the grey box below is the previous measurement. Only the top values are stored.
- One `mrb-deep` scratch folder holds about 340 slide images, OCR text and article HTML. PDFs/images are not in the repo.

## Count

- 8 records: 6 parliament, 2 european.
- 6 distinct polls: Jan 2024, Feb 2024, Aug 2024, Oct 2024, Jan 2025, Dec 2025. The Jan and Feb 2024 polls asked both a parliamentary and a European question, so each gives two records.
- Clients: OPEN TV (all OPEN TV decks); MRB's own ΤΑΣΕΙΣ (December 2025).

## Gaps

- **2023:** no usable vote deck on mrb.gr or tvopen.gr. The 29/09/2023 OPEN TV article has no image gallery; the 02/11/2023 gallery is thematic (economy, US relations) and has no vote table.
- **2024:** March-June and November missing. The 04/2024 OPEN TV deck is European-only and the published slides split the parties in a way that leaves the intention incomplete; it is not recorded. July 2024 ΤΑΣΕΙΣ is found but the slides give no fieldwork dates or sample. September 2024 has two decks: 13-18 Sep prints only the first seven intention bars and no estimate, and 18 Dec prints only the second half of the intention chart, so neither is a full record.
- **2025:** February-November missing. The 07/03/2025 deck's identity slide still says fieldwork 27-29 Jan 2025 and its vote figures differ from the 30/01/2025 deck; it is left out until the dates are resolved. The 26/06/2025 ΤΑΣΕΙΣ deck has no fieldwork dates/sample. The 18/09/2025 and 16/10/2025 OPEN TV pages are video-only, with no slide gallery.
- **2026:** January and September OPEN TV pages are video-only; no slide gallery. No MRB release on mrb.gr after March 2026.
- **ΤΑΣΕΙΣ waves:** the site lists the barometer as biannual. Only December 2025 is published. The June 2025 comparison row in that deck has no dates/sample and is not a record.

## Skipped

- 57 weekly `article_*` opinion columns: commentary, no vote-intention table.
- Method and service images (Overton, Ecological Inference, Bootstrap Resampling, SocioPulse AI): illustrations, not releases.
- Thematic slides in the OPEN TV decks (leaders, problems, institutions, party images): not vote shares.
- The 23/06/2023 OPEN TV deck: fieldwork is before the window.

## Format quirks

- Vote slides are JPG/PNG images, usually 1920×1080. Party bars are **logos only**; party order was read by eye from the slides and from the estimate table.
- `ΛΕΥΚΟ / ΑΚΥΡΟ / ΑΠΟΧΗ` is printed as one figure and stored as `blank_invalid`.
- `ΔΕΝ ΑΠΟΦΑΣΙΣΑ / ΔΕΝ ΑΠΑΝΤΩ` is stored as `undecided`.
- The January 2024 European estimate sums to 100.0; the February 2024 European estimate slide prints only the first six parties (sum 82.7), so `estimate` is null for that record.
- The January 2025 party bar for Κασσελάκης is titled `Κίνημα Δημοκρατίας Σ. Κασσελάκη`; stored as `kidi`.
- MRB rounds most values to one decimal, some to whole numbers. Values are stored as printed.

## Sum checks

- All eight records pass: every stored intention and estimate sums to 100.0.
- The February 2024 European estimate is the only omission; the printed top-six sum is 82.7.

## New party keys

- None. `undecided` and `blank_invalid` are the standard non-party keys.

## Effort

- About 340 slide images OCR'd with `tesseract -l ell+eng` to locate the vote slides, then read by eye at full resolution.
- About 29 OPEN TV article pages and 30+ mr.gr REST/media pages checked.
- The second pass took about 90 minutes, mostly reading split charts and resolving dates/samples from the identity slides.

## Robots

- `mrb.gr/robots.txt` is `User-agent: * / Disallow: *`. Requests were kept few and polite.
- OPEN TV's press pages were read normally; no bulk crawl.
