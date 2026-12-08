# Real Polls: notes

Window: fieldwork 2023-06-26 to 2026-12-08. Built 2026-12-08.

## Result

- 21 national polls, 2023-11-29 → 2026-11-09.
- Clients: Documento, Star, Protagon, ALPHA. Source tiers: 20 `pollster-site` (`realpolls.gr/surveys/...` pages) and 1 `pollster-document` (the November 2024 ALPHA deck hosted by Iefimerida).
- The series becomes weekly for Protagon in 2025-2026. Real Polls often publishes only one side of the pair: the intention chart on the page, or the LightGBM estimate chart in the Protagon article.

## Added in the second pass

- **2024-11-13, n=1,759, ALPHA.** Full Real Polls deck on Iefimerida: intention `real-poll3.png`, estimate `real-poll1.png`, printed ταυτότητα `real-poll8.png` (12-13 Nov 2024, telephone interviews, ±3%). The estimate bars sum to 99.7 as printed.

## Gaps

- 2024: January-October. November (ALPHA) and December (Star) are in the file.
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

- Every stored intention and estimate sums to 99.7-100.2.

## New keys

- None beyond the standard keys.

## Effort

- 21 releases, about 15-20 values per poll; the charts were read by eye. The November 2024 deck was read from the Iefimerida gallery (intention, estimate, ταυτότητα).
- Wall-clock effort was not logged by the failed agent; the count and checks above are from the output file.

## Lead check (2026-12-08, third pass)

- **2023-10-13:** local-government election round-up, not a national vote-intention release.
- **2024-09-13:** PASOK leadership primary, a party-primary survey.
- Count remains 21 records (2023-11-29 → 2026-11-09).
