# Pulse RC: notes

Window: fieldwork 2023-06-26 to 2026-12-08. Built 2026-12-08.

## Result

- 20 national polls, 2023-09-27 → 2025-10-20.
- Client: ΣΚΑΪ. Source tier: 13 `pollster-document` (Pulse deck hosted by SKAI) and 7 `pollster-site` (slide images on pulserc.gr).
- 18 polls have both intention and estimate; 2 have no estimate (June 2024 final European survey printed ranges only; Sep 2024 printed no estimate slide).

## Gaps

- Nov 2025 → Nov 2026: 12 releases on pulserc.gr are not extracted (Nov, Dec 2025; Jan, Mar, Apr, May, Jun, Jul, Sep, Oct, Nov 2026).
- Jul-Aug 2024, Jun 2025 and Aug 2025 are missing from the published series.
- The 2026 releases after the January poll are video-first; their slide images are in the pulserc.gr media library and need the same treatment.

## Format quirks

- Pulse prints in steps of 0.5 and titles the two charts "Πρόθεση Ψήφου - με όλες τις απαντήσεις, Σύνολο δείγματος" and "Υπόθεση - Σενάριο (αναλογικής) κατανομής αναποφάσιστων".
- `Αποχή`, `Λευκό/Άκυρο`, `Αναποφάσ.` and `ΔΑ` are separate bars in most decks; where they are combined, `blank_invalid` or `undecided` holds the combined figure and the notes say so.
- The June 2024 estimate is printed only as ranges; `estimate` is null and the ranges are in `notes`.
- Party names are logos on some SKAI screenshots; order read by eye.

## Sum checks

- Every stored intention and estimate sums to 99.5-100.5 (Pulse's 0.5 rounding).
- The two null estimates are range-only/no-slide cases, not sum failures.

## New keys

- `kidi` (Κίνημα Δημοκρατίας), `fl` (Φωνή Λογικής), `dimokrates` (Δημοκράτες), `patriotes` (Πατριώτες).

## Effort

- 20 polls, about 25 values each; PDFs/slides read by eye, 3 deck PDFs parsed with `pdftotext`.
- Wall-clock effort was not logged by the failed agent; the count and checks above are from the output file.
