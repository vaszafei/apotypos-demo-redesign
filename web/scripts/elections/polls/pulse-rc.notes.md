# Pulse RC: notes

Window: fieldwork 2023-06-26 to 2026-12-08. Built 2026-12-08, second pass.

## Result

- 28 national polls, 2023-09-27 → 2026-11-14.
- Client: ΣΚΑΪ. Source tiers: 20 `pollster-document` (Pulse decks hosted by SKAI) and 7 `pollster-site` (slide images on pulserc.gr).
- 25 polls have both intention and estimate; 3 have no estimate (June 2024 final European survey printed ranges only; September 2024 printed no estimate slide; September 2026 estimate was published only as a partial first-half chart).

## How the later releases were found

- `pulserc.gr` carries one post per ΣΚΑΪ release (IDs 1444, 1453, 1459, 1505, 1516, 1531, 1535, 1548, 1587, 1595, 1602). Each post links to the SKAI article that hosts the Pulse deck.
- The SKAI articles carry the full slide decks as images. The vote charts print the current measurement in the large lower bar and the previous measurement in the small upper box.
- The March 2026, May/June 2026 and July 2026 deck pages print the ταυτότητα in the footer (dates, sample). The September–November 2026 pages do not; their dates and samples are printed in the Pulse release note.
- Added this pass: 2026-01-19 (n=1,123), 2026-03-10 (n=1,056), 2026-03-31 (n=1,018), 2026-05-31 (n=1,108), 2026-07-07 (n=1,126), 2026-09-15 (n=1,106, intention only), 2026-10-20 (n=1,107) and 2026-11-14 (n=1,109).

## Gaps

- Nov 2025 (pulserc 1444), Dec 2025 (1453) and May 2026 (1531) are still missing.
  - Nov 2025, Dec 2025 and May 2026 posts do not print the fieldwork dates/sample, and their SKAI articles could not be resolved to a full deck.
  - The 2 April leads are the 29-31 March release (pulserc 1516), now recorded.
- Jul-Aug 2024, Jun 2025 and Aug 2025 are missing from the published series.
- The 2026 releases after January are video-first; their slide images are in the SKAI articles and were read image by image.

## Format quirks

- Pulse prints in steps of 0.5 and titles the two charts "Πρόθεση Ψήφου - με όλες τις απαντήσεις, Σύνολο δείγματος" and "Υπόθεση - Σενάριο κατανομής αναποφάσιστων".
- In the split 2026 charts, the large lower bar is the current measurement and the small upper box is the previous measurement.
- `Αποχή`, `Λευκό/Άκυρο`, `Αναποφάσ.` and `ΔΑ` are separate bars in most decks; where they are combined, `blank_invalid` or `undecided` holds the combined figure and the notes say so.
- The June 2024 estimate is printed only as ranges; `estimate` is null and the ranges are in `notes`.
- Party names are logos on some SKAI screenshots; order read by eye.
- The September 2026 estimate chart was published only for the first eight parties (printed sum 89.5); the record stores intention only.

## Sum checks

- Every stored intention sums to 99.5-100.5 (Pulse's 0.5 rounding).
- Every stored estimate sums to 99.5-100.0. The November 2026 estimate sums to 99.5 as printed.
- The three null estimates are range-only/partial cases, not sum failures.

## New keys

- `kidi` (Κίνημα Δημοκρατίας), `fl` (Φωνή Λογικής), `dimokrates` (Δημοκράτες), `patriotes` (Πατριώτες).
- `elpida` and `symmachia_ellinon` enter in the 2026 decks; `kidi` is printed as «Δημοκράτες - ΠΚ» from March 2026.

## Effort

- 28 polls, about 25 values each; PDFs/slides read by eye, 3 deck PDFs parsed with `pdftotext`.
- About 45 SKAI/Pulse/Ta Nea pages and 130 slide images checked in this pass.

## Lead check (2026-12-08, third pass)

- No leads remain. The Nov/Dec 2025 and May 2026 gaps were re-checked on the Pulse posts, SKAI and Ta Nea; no deck with a printed ταυτότητα was found for those months.
- Count remains 28 records (2023-09-27 → 2026-11-14).
