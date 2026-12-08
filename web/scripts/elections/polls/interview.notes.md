# Interview: notes

Window: fieldwork 2023-06-26 to 2026-12-08. Built 2026-12-08.

## Result

- 28 national polls, 2023-12-08 → 2025-09-22.
- Clients: Politic.gr and POLITICAL. Source tier: `pollster-site` (`interview.com.gr` PDFs).
- 27 parliamentary records and 1 European record (June 2024).
- For 18 polls the estimate is printed only as an Από-Έως range, so `estimate` is null and the range is in `notes`. The remaining 10 have a point estimate.

## Gaps

- Sep-Oct 2023, Jul 2024, Jul 2025 and every release after 2025-09-22 (Oct 2025 → Nov 2026) are not extracted.
- `national.txt` in the scratchpad lists 55 national PDFs in the window; 28 are in the JSON. The rest are weekly Politic.gr/POLITICAL releases that were left for a second pass.

## Format quirks

- Party names on the vote charts are logos only; the order was mapped by eye from the chart and the estimate table.
- Early polls print only the national estimate range. From March 2025 a point estimate is printed.
- `Δεν ξέρω / Δεν απάντησα` is `undecided`; `Λευκό / Άκυρο` is `blank_invalid`.
- The European record is the 6 June 2024 question "Την επόμενη Κυριακή έχουμε εκλογές…"; no parliamentary question in that PDF.

## Sum checks

- Every intention sums to 100.0; every point estimate sums to 100.0.
- No estimate for the range-only polls, so no check.

## New keys

- None beyond the standard keys.

## Effort

- 28 PDFs parsed with `pdftotext -layout`; the chart pages were read by eye for party order.
- Wall-clock effort was not logged by the failed agent; the count and checks above are from the output file.
