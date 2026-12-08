# GPO: notes

Window: fieldwork 2023-06-26 to 2026-12-08. Built 2026-12-08.

## Result

- 6 national polls, 2025-03-10 → 2026-10-19.
- Clients: Flash.gr, Παραπολιτικά 90,1 FM and iefimerida. Source tier: `pollster-document` (GPO's own PDF, hosted by the client and linked from its article).
- Every PDF carries GPO's ταυτότητα. The 2026 PDFs leave the εντολέας field blank on some pages; the article and the second part name iefimerida. The 2025-03 PDF names Flash.gr as client.

## Gaps

- **2023-2024 and most of 2025:** no GPO PDF found. `gpo.gr` has no posts or media after 2020. The outlet article corpus (`../outlet-articles/`) has 157 GPO leads across 2023-2026 and 82 articles with GPO chart images; three PDFs were found: October 2023 (image-only), March 2025 (added, intention) and June 2025 (added, estimate; intention is a trend row).
- **2026:** January, April-May, June, August-September and November-December are missing. The October PDF is the last in the window.
- The iefimerida index has many GPO articles whose PDF is embedded in an oEmbed viewer; those were not opened one by one.

## Format quirks

- GPO prints intention and estimate in separate tables. Some labels are truncated in the PDF itself (`ΕΛΛΗΝΙΚΗ ...`, `Πλεύση Ελε...`, `ΕΛΑΣ (Τσίπ...`, `ΕΛΠΙΔΑ (Κα...`); they are stored as printed.
- `Λευκό / Άκυρο` is one figure, stored as `blank_invalid`; no abstain category.
- `Δεν ξέρω / Δεν έχω αποφασίσει` is `undecided`.
- Method printed as 65% CATI + 35% online panel.

## Sum checks

- All six stored intention/estimate sets sum to 100.0.

## New keys

- `elas` (Τσίπρας' ΕΛ.ΑΣ.), `elpida` (Καρυστιανού), `symmachia_ellinon` (Συμμαχία Ελλήνων).

## Effort

- 6 PDFs parsed with `pdftotext -layout`; party order and a few truncated labels checked by eye. The March 2025 record was added from the Flash.gr-hosted PDF.
- Wall-clock effort was not logged by the failed agent; the count and checks above are from the output file.
