# Marc: notes

Window: fieldwork 2023-06-26 to 2026-12-08. Built 2026-12-08, second pass.

## Result

- 9 national polls, 2023-11-16 → 2024-10-26.
- Clients: Πρώτο Θέμα, ANT1. Source tiers: 8 `pollster-site` (marc.gr PDFs) and 1 `pollster-document` (the October 2024 deck hosted by Iefimerida).
- Five parliamentary polls (Nov 2023, Jan 2024, two ANT1 Jan/Feb 2024, Oct 2024) and four European polls (Mar-Jun 2024).

## How the October 2024 release was found

- The lead articles of 29-30 October 2024 carry the full Marc deck as split images: `marc-prothesi.jpg` + `marc-prothesi1.jpg` (intention) and `marc-ektimisi.jpg` + `marc-ektimisi1.jpg` (estimate).
- The same gallery carries `marc-tautotita.jpg`, the printed ταυτότητα: client ANT1, n=1,112, fieldwork 22-26 October 2024, telephone interviews (CATI) and online panel.
- 27.6 / 16.5 / 8.8 in intention and 31.0 / 19.2 / 10.3 in estimate match the lead headlines.

## Gaps

- **Jun 2023:** the two June 2023 ANT1 files are before the window (fieldwork 13 and 22 June).
- **Jul 2024 → Dec 2026:** no vote PDF on marc.gr. The research-file list stops at did=146 and the newest files are June 2024.
- Later releases were found as Marc-branded chart images on client sites, but without a printed ταυτότητα:
  - 2024-12-02 (Flash.gr), 2025-01-13/14 (Iefimerida/Flash.gr), 2025-04-02/03, 2025-05-17, 2025-10-20/21, 2025-11-30, 2026-05-02/03, 2026-06-06, 2026-06-30/07-01, 2026-07-25, 2026-09-17, 2026-10-15 and 2026-11-12/13.
  - The Sept 2026 charts are complete (`38-a` to `38-d` intention, `42-a` to `42-c` estimate) and the client coverage gives fieldwork 14-16 September 2026, but no article prints the sample or method. They are left as leads until the ταυτότητα is found.
- Sep-Oct 2023, Feb 2024 (national) and all of 2025-2026 are still missing from the pollster's own site.

## Format quirks

- Marc prints `Άκυρο-Λευκό` as one figure (`blank_invalid`) and `Δεν θα ψηφίσω` as `abstain`.
- `Δεν έχω αποφασίσει` is `undecided`; no separate ΔΑ category.
- Some releases have a placeholder date on marc.gr (30.11.2023) while the cover gives the real fieldwork date. The cover date is used.
- European polls print both a point estimate and a range; the point estimate is stored, the range stays in `notes`.
- The 2024-2025 client charts are split into 2-4 images, one per group of parties. Party labels are logos plus small text; order read by eye.

## Sum checks

- All nine intention and estimate sets sum to 100.0.

## New keys

- `dimokrates` for Loverdos' ΔΗΜΟΚΡΑΤΕΣ (2024 only).
- `fl`, `nea_aristera` are used from the October 2024 record onward.

## Effort

- 9 PDFs parsed with `pdftotext -layout`; the October 2024 deck read from 6 chart images and the ταυτότητα image.
- About 15 client articles checked for a printed ταυτότητα in the later releases; none carried one.
