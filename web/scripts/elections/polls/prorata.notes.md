# Prorata: notes

Window: fieldwork 2023-06-26 to 2026-12-08. Built 2026-12-08.

## Result

- 16 national polls, 2023-11-20 → 2026-12-02.
- Clients: none/self-funded, Attica TV, Εφημερίδα των Συντακτών, Newsbomb. Source tier: `pollster-site` (`prorata.gr` posts and PDFs).
- 7 polls have an estimate; 9 print intention only (or no estimate).
- The series is not monthly: it appears when a client or the pollster publishes a ΣΦΥΓΜΟΣ wave.

## One-sided records check (2026-12-08)

The eight intention-only waves were re-checked in their PDFs. Each PDF prints the ΣΦΥΓΜΟΣ intention pages only; no εκτίμηση table is printed in the same report. No record was completed.

## Gaps

- 2023: December.
- 2024: February-March, July-August, October-November.
- 2025: January, March, May-June, August, October-December.
- 2026: January-March, May, August, October-November.
- Some gaps are simply no publication; others may be posts without a vote table.

## Format quirks

- Many charts are headed "Πρόθεση Ψήφου (Χωρίς Αποχή - Α/Λ)" and exclude abstention and blank/invalid from the base; those are not in the record.
- "Αδιευκρίνιστη Ψήφος (Αναποφάσιστοι / Δεν απαντώ)" is one figure, stored as `undecided`.
- Party labels are logos only; order read by eye.
- One January 2024 PDF prints the year as 2023; it is a typo (posted 2024-01-15, weighted by the 2023 vote) and is stored as 2024.
- The 2026-12-02 wave shows Τσίπρας' ΕΛ.ΑΣ. at 16.5 and ΣΥΡΙΖΑ at 1.7.

## Sum checks

- Every intention sums to 99.9-100.2; every estimate sums to 99.9-100.2.

## New keys

- `elas` (Τσίπρας' ΕΛ.ΑΣ.), `elpida` (Καρυστιανού), `kosmos` (ΚΟΣΜΟΣ).

## Effort

- 16 posts, PDFs and slide images; about 25 values per poll. PDFs parsed with `pdftotext -layout`, slide images read by eye.
- Wall-clock effort was not logged by the failed agent; the count and checks above are from the output file.

## Lead check (2026-12-08, third pass)

- **2023-10-03, Attica regional/mayoral:** local survey, not a national vote-intention record.
- **2023-10-04, national Prorata/Attica TV wave (27 Sep-2 Oct 2023, n=800):** reported by Naftemporiki with national intention figures, but no Prorata presentation/PDF or printed ταυτότητα was found; `prorata.gr` has no October 2023 wave. Left as a gap.
- **2024-12-02, 50 years of Metapolitefsi:** thematic survey.
- **2025-12-09, Tsipras-party scenarios:** thematic survey.
- Count remains 16 records (2023-11-20 → 2026-12-02).
