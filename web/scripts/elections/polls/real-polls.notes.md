# Real Polls: notes

Window: fieldwork 2023-06-26 to 2026-12-08. Built 2026-12-08.

## Result

- 21 national polls, 2023-11-29 → 2026-11-09.
- Clients: Documento, Star, Protagon, ALPHA. Source tiers: 20 `pollster-site` (`realpolls.gr/surveys/...` pages) and 1 `pollster-document` (the November 2024 ALPHA deck hosted by Iefimerida).
- The series becomes weekly for Protagon in 2025-2026. Real Polls often publishes only one side of the pair on its own page: the intention chart, or the LightGBM estimate chart. The Protagon article carries the full report, so the other side is now stored for 17 records.
- 19 records have both sets. One is intention only (2024-12-07, Star) and one is estimate only (2023-11-29, Documento); see Gaps.

## Added in the second pass

- **2024-11-13, n=1,759, ALPHA.** Full Real Polls deck on Iefimerida: intention `real-poll3.png`, estimate `real-poll1.png`, printed ταυτότητα `real-poll8.png` (12-13 Nov 2024, telephone interviews, ±3%). The estimate bars sum to 99.7 as printed.

## One-sided records completed (2026-12-08)

The Protagon article linked from each `realpolls.gr/surveys/...` page carries the full Real Polls report, page by page. The earlier pass could not read it because Protagon returns a Cloudflare challenge to scripted requests. This pass read the live image files and, where needed, the Wayback copy of the article. The missing side is the pollster's own chart from the same report, not a journalist's redrawing.

- **2025 estimates added (9):** 2025-03-10, 2025-04-07, 2025-05-12, 2025-06-16, 2025-07-14, 2025-09-11, 2025-10-20, 2025-11-10 and 2025-12-08. Each was read from page 5 (or page 6 for 2025-11-10) of the same report in the Protagon article. The exact image URL is in each record's `notes`.
- **2026 intentions added (8):** 2026-01-12, 2026-02-09, 2026-03-10, 2026-04-20, 2026-05-25, 2026-06-22, 2026-09-21 and 2026-11-09. Read from page 4 (page 5 for 2026-09-21 and 2026-11-09). The exact image URL is in each record's `notes`.
- The May and June 2026 charts print the Karystianou and Tsipras parties as «Κόμμα Μαρίας Καρυστιανού» and «Κόμμα Αλέξη Τσίπρα»; they are stored as `elpida` and `elas`, with those printed labels.
- The September and November 2026 charts add `symmachia_ellinon`; the November intention also prints it.

## Gaps

- 2024: January-October. November (ALPHA) and December (Star) are in the file.
- 2025: January, August. The Protagon series starts in February 2025.
- 2026: July-August, October, December.
- The 2023-11-29 Documento poll prints only the estimate; the intention party figures are not printed.
- The 2024-12-07 Star poll prints only the intention; no estimate chart was found in the report page or the Star coverage.
- The 2025-12-08 record is the 12 November file name (`12-11-2025_report_politiki-4_result.jpg`) and its paired page 5; the fieldwork dates are as printed in the record.

## Format quirks

- Real Polls' page often embeds a photo of the pollster's chart, not a PDF. Party labels are logos or text; order read by eye.
- `Λευκό` alone is `blank_invalid`; `Έχω δικαίωμα ψήφου αλλά δεν θα ψηφίσω` is `abstain`; `Δεν έχω αποφασίσει` is `undecided`; `Δεν γνωρίζω/Δεν απαντώ` is `no_answer`.
- The 2023-11-29 page lists the party figures as "πρόβλεψη αποτελέσματος" and then adds non-party answers from an intention set; the party figures sum to 99.9, so they are stored as `estimate`.
- `method`: only the 2023-11-29 page and the 2024-11-13 ταυτότητα print a method (telephone, mobile messages, random sampling), stored as `CATI`. The other 19 realpolls.gr pages and their chart images print none, so `method` stays null; checked 2026-12-08. Every record has `sample` and both fieldwork dates.

## Sum checks

- Every stored intention and estimate sums to 99.7-100.3 as printed. The new estimate sets are 99.9-100.2; the new intention sets are 99.8-100.0.

## New keys

- `elpida`, `elas` and `symmachia_ellinon` are used from the 2026 reports, with the printed labels noted above.

## Effort

- 21 releases, about 15-20 values per poll; the charts were read by eye. The November 2024 deck was read from the Iefimerida gallery (intention, estimate, ταυτότητα).
- This pass: 17 paired pages read by eye (9 estimate charts and 8 intention charts), after locating the page URL in the Protagon copy and checking the title and the bar values.

## Lead check (2026-12-08, third pass)

- **2023-10-13:** local-government election round-up, not a national vote-intention release.
- **2024-09-13:** PASOK leadership primary, a party-primary survey.
- Count is 21 records (2023-11-29 → 2026-11-09); the two remaining one-sided records are 2023-11-29 and 2024-12-07.
