# Alco: notes

Window: fieldwork 2023-06-26 to 2026-12-08. Built 2026-12-08.

## Result

- 33 national polls, 2023-09-28 → 2026-12-05.
- 28 are Alpha's monthly series, 4 are the 2026 Flash.gr series and 1 is the July 2026 Εφημερίδα των Συντακτών release. All are published on `alcopolls.gr` (Issuu decks). Two release pages are gone and are cited from their Wayback copies (September 2023 and EfSyn July 2026).
- No estimate is stored: Alco prints a single "Πρόθεση Ψήφου επι των Εγκύρων" chart.
- All 32 are `pollster-site`.

## Basis of the stored figures

- **Alpha 2023-2026 (through May 2026):** the chart prints two numbers at each bar. The total-sample figure at the base of the bar is stored as `intention`; the bar top is the same answer re-based on valid votes. Λευκό and Αποχή are printed in the header and stored as `blank_invalid` and `abstain`.
- **Alpha September and October 2026, all 2026 Flash.gr polls, and EfSyn July 2026:** the chart prints only valid-vote percentages, with no total-sample base. `intention` is the valid-vote distribution and has no `blank_invalid`/`abstain` keys. The notes of each record state this.
- **June 2026 Alpha:** the two-number format returns; the chart drops the ΝΕΑ ΑΡΙΣΤΕΡΑ bar and adds ΕΛΠΙΔΑ and ΕΛ.Α.Σ.

## One-sided records check (2026-12-08)

All 32 Alco releases print a single «Πρόθεση Ψήφου επι των Εγκύρων» chart and no εκτίμηση chart or table. The missing side is not printed in these releases, so no record was completed.

## Newest-release check (2026-12-09)

- **2026-12-05, ALPHA, n=1,000.** The portfolio page now carries «ΕΡΕΥΝΑ ALPHA ΔΕΚΕΜΒΡΙΟΣ 2026». Identity (slide 2): fieldwork 1-5 Dec 2026, n=1,000, 17+, telephone interviews with electronic questionnaire, client ALPHA. The vote chart (slide 15) is valid-vote only and sums to 100.0; Λευκό 0.6 and Αποχή 5.6 are in the header and are not stored. The 11/26 row above the bars repeats the November 2026 Flash.gr figures. Intention only; Alco prints no estimate.
- No other December 2026 release was on the portfolio.

## Gaps

- Every release on the live portfolio and the archived EfSyn page is now extracted.
- The missing months are months with no release: Oct and Dec 2023, Jul-Aug 2024, Nov 2024, Oct 2025, Feb 2026 and Aug 2026.
- The 2026 series ends on 5 December 2026 (ALPHA).

## Format quirks

- The final bar is ΑΝ/ΤΟΙ in the 2024-2026 waves and ΔΑ in 2023; the February 2025 wave also shows Σπαρτιάτες.
- Bars are logos, with the party name often rotated or absent. Party order was mapped by eye against the September 2023 chart and the trend rows.
- The red row above the bars repeats the previous Alco wave, which is not always the same client: the September and October 2026 Alpha decks compare against the June and October 2026 Flash polls.
- Values are stored as printed, including the one-decimal base figures.

## Sum checks

- Every `intention` sums to 99.7-100.0. That includes the valid-vote-only records, whose basis excludes Λευκό/Αποχή.
- No estimate, so no estimate sum check.

## New keys

- `elpida` (ΕΛΠΙΔΑ), `elas` (ΕΛ.Α.Σ.) and `symmachia_ellinon` (ΣΥΜΜΑΧΙΑ ΕΛΛΗΝΩΝ), from June 2026.
- `nea_aristera` is absent from June 2026 onward.

## Effort

- 32 PDFs/Issuu page images, about 2,100 values. The release listing and identity pages were scripted; the bars were read by eye.
- Wall-clock effort was not logged by the failed agent; the count and checks above are from the output file.
