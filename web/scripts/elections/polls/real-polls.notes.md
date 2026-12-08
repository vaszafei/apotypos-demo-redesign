# Real Polls: notes

Window: fieldwork 2023-06-26 to 2026-12-08. Built 2026-12-08.

## Result

- 20 national polls, 2023-11-29 → 2026-11-09.
- Clients: Documento, Star, Protagon. Source tier: `pollster-site` (`realpolls.gr/surveys/...` pages).
- The series becomes weekly for Protagon in 2025-2026. Real Polls often publishes only one side of the pair: the intention chart on the page, or the LightGBM estimate chart in the Protagon article.

## Gaps

- 2024: January-November. Only the December Star poll is in the file.
- 2025: January, August. The Protagon series starts in February 2025.
- 2026: July-August, October, December.
- For 2026 the intention chart is in the Protagon article, which was Cloudflare-blocked; only the estimate is stored for those polls. For 2025 the estimate chart is in the Protagon article; only the intention is stored.
- The 2023-11-29 Documento poll prints only the estimate; the intention party figures are not printed.

## Format quirks

- Real Polls' page often embeds a photo of the pollster's chart, not a PDF. Party labels are logos or text; order read by eye.
- `Λευκό` alone is `blank_invalid`; `Έχω δικαίωμα ψήφου αλλά δεν θα ψηφίσω` is `abstain`; `Δεν έχω αποφασίσει` is `undecided`; `Δεν γνωρίζω/Δεν απαντώ` is `no_answer`.
- The 2023-11-29 page lists the party figures as "πρόβλεψη αποτελέσματος" and then adds non-party answers from an intention set; the party figures sum to 99.9, so they are stored as `estimate`.
- Some fieldwork dates/samples are printed only in the linked article, not on realpolls.gr; those are noted per record.

## Sum checks

- Every stored intention and estimate sums to 99.8-100.2.

## New keys

- None beyond the standard keys.

## Effort

- 20 pages, about 15-20 values per poll; the charts were read by eye.
- Wall-clock effort was not logged by the failed agent; the count and checks above are from the output file.
