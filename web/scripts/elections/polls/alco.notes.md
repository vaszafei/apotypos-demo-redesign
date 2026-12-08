# Alco: notes

Window: fieldwork 2023-06-26 to 2026-12-08. Built 2026-12-08.

## Result

- 16 national polls, 2023-09-28 → 2025-09-27.
- All from Alpha's monthly series, published on `alcopolls.gr` (Issuu decks). One release page is gone and is cited from its Wayback copy.
- No estimate is stored: Alco prints a single "Πρόθεση Ψήφου επι των Εγκύρων" chart. The bar-top figures are the same answers re-based on valid votes; the total-sample figures at the base of each bar are stored as `intention`.
- All 13 are `pollster-site`.

## Gaps

- Oct and Dec 2023, Jul-Aug 2024, Nov 2024, Feb-Apr 2025, Oct-Dec 2025 and all of 2026 are not extracted. May, June and September 2025 were added from the Alco decks.
- The live portfolio lists 30 releases in the window. After adding May, June and September 2025, 14 remain: Feb, Mar, Oct, Nov and Dec 2025; Jan, Mar, Apr, May, Jun, Sep, Oct and Nov 2026; plus the Flash polls.

## Format quirks

- The main chart prints Λευκό and Αποχή in the header and ΔΑ as a bar. `blank_invalid` holds Λευκό only; no separate Άκυρο is printed.
- Bars are logos, with the party name often rotated or absent. Party order was mapped by eye against the September 2023 chart and the trend rows.
- Values are stored as printed, including the one-decimal base figures.

## Sum checks

- Every `intention` sums to 99.7-100.0. The valid-vote re-based series (kept in `notes`) sums to 100.0.
- No estimate, so no estimate sum check.

## New keys

- None beyond the standard keys (`no_answer` for ΔΑ).

## Effort

- 16 PDFs/Issuu page images, about 1,000 values. The release listing and identity pages were scripted; the bars were read by eye.
- Wall-clock effort was not logged by the failed agent; the count and checks above are from the output file.
