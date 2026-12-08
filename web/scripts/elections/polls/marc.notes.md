# Marc: notes

Window: fieldwork 2023-06-26 to 2026-12-08. Built 2026-12-08.

## Result

- 8 national polls, 2023-11-16 → 2024-06-05.
- Clients: Πρώτο Θέμα and ANT1. Source tier: `pollster-site` (`marc.gr/research-file-details.php` + PDF).
- Four parliamentary polls (Nov 2023, Jan 2024, two ANT1 Jan/Feb 2024) and four European polls (Mar-Jun 2024).

## Gaps

- **Jun 2023:** the two June 2023 ANT1 files are before the window (fieldwork 13 and 22 June).
- **Jul 2024 → Dec 2026:** no vote PDF on marc.gr. The research-file list stops at did=146 and the newest files are June 2024. Later Marc polls for Πρώτο Θέμα/ANT1 are not on the pollster's site.
- Sep-Oct 2023, Feb 2024 (national), Jul-Aug 2024, and all of 2025-2026 are missing. Some of these may exist only on client sites; they are not used under the source rule.

## Format quirks

- Marc prints `Άκυρο-Λευκό` as one figure (`blank_invalid`) and `Δεν θα ψηφίσω` as `abstain`.
- `Δεν έχω αποφασίσει` is `undecided`; no separate ΔΑ category.
- Some releases have a placeholder date on marc.gr (30.11.2023) while the cover gives the real fieldwork date. The cover date is used.
- European polls print both a point estimate and a range; the point estimate is stored, the range stays in `notes`.

## Sum checks

- All eight intention and estimate sets sum to 100.0.

## New keys

- `dimokrates` for Loverdos' ΔΗΜΟΚΡΑΤΕΣ (2024 only).

## Effort

- 8 PDFs parsed with `pdftotext -layout`; the party order was read from the tables.
- Wall-clock effort was not logged by the failed agent; the count and checks above are from the output file.
