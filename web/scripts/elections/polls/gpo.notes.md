# GPO: notes

Window: fieldwork 2023-06-26 to 2026-12-08. Built 2026-12-08.

## Result

- 14 national polls, 2024-01-11 → 2026-10-19. Eleven are parliamentary, three are European Parliament questions (January, February and May 2024).
- Clients: Parapolitika / Παραπολιτικά 90,1 FM, Flash.gr and iefimerida. Source tier: `pollster-document` — GPO's own PDF or GPO-branded chart image, hosted by the client and linked from its article.
- Every record carries GPO's printed ταυτότητα, either in the PDF or in the `tautotita` image published with the article. The 2026 PDFs leave the εντολέας field blank on some pages; the article and the second part name iefimerida. The 2025-03 PDF names Flash.gr as client.

## Gaps

- **2023:** the October 2023 PDF is image-only and has no ταυτότητα page. The November and December 2023 chart images are readable, but no pollster-printed sample was found. They are not records yet.
- **2024:** January, February, May and November were added from the Parapolitika releases. April, September, October and December 2024 chart images exist in the outlet corpus, but no printed ταυτότητα was found for them in this pass.
- **2025:** March, April, June and September are in the file. January, February, May, July, August, October, November and December 2025 are not extracted.
- **2026:** February, March, April, July and October are in the file. January, May, June, August, September, November and December 2026 are missing.
- `gpo.gr` has no posts or media after 2020. The outlet corpus and the Parapolitika article pages are the route to the missing releases.

## Format quirks

- GPO prints intention and estimate in separate tables. Some labels are truncated in the PDF itself (`ΕΛΛΗΝΙΚΗ ...`, `Πλεύση Ελε...`, `ΕΛΑΣ (Τσίπ...`, `ΕΛΠΙΔΑ (Κα...`); they are stored as printed.
- `Λευκό / Άκυρο` is one figure, stored as `blank_invalid`; `Δεν θα ψηφίσω` is `abstain`.
- `Δεν ξέρω / Δεν έχω αποφασίσει` is `undecided`.
- Method printed as 65% CATI + 35% online panel.

## Sum checks

- All fourteen stored intention/estimate sets sum to 100.0, except the April 2025 intention chart, which prints bars summing to 101.0 because of rounding.

## New keys

- `elas` (Τσίπρας' ΕΛ.ΑΣ.), `elpida` (Καρυστιανού), `symmachia_ellinon` (Συμμαχία Ελλήνων).

## Effort

- 14 releases: 6 PDFs parsed with `pdftotext -layout` and 8 releases read from GPO chart/table images plus GPO's `tautotita` (or the article's printed identity) on the Parapolitika article pages. Party order and a few truncated labels checked by eye.
- Wall-clock effort was not logged by the failed agent; the count and checks above are from the output file.
