# Palmos Analysis: notes

Window: fieldwork 2023-06-26 to 2026-12-08. Built 2026-12-08.

## Result

- 6 national polls, 2023-12-28 → 2026-03-31.
- 5 have both intention and estimate; 1 has intention only (April 2024, where only the European question has an estimate table).
- Clients: Ελεύθερος Τύπος (4), THE OPINION (1), no client printed (1, September 2024).
- Source tier: `pollster-site` — the PDFs are on `palmosanalysis.com`, under the portfolio pages linked from the yearly research lists (`/erevnes-2023/`, `/erevnes-2024/`, `/erevnes-2025/`, `/ereunes-2026/`).

## How the releases were found

- `palmosanalysis.com` has yearly lists. The political portfolios are the ones tagged «Πολιτικές Έρευνες»:
  - 2023: Πανελλαδική Έρευνα Επικαιρότητας – Δεκέμβριος 2023 (the June 2023 election-trend poll is before the window).
  - 2024: Πανελλαδική Έρευνα Επικαιρότητας – Απρίλιος 2024, Πανελλαδική Έρευνα – Σεπτέμβριος 2024, Πανελλαδική Έρευνα Επικαιρότητας – Δεκέμβριος 2024.
  - 2025: ΕΛΕΥΘΕΡΟΣ ΤΥΠΟΣ Έρευνα Δημογραφικού, Πολιτικό Σκέλος – Νοέμβριος 2025.
  - 2026: ΠΑΝΕΛΛΑΔΙΚΗ ΠΟΛΙΤΙΚΗ ΕΡΕΥΝΑ theopinion.gr – Μάρτιος 2026.
- Each portfolio page links the pollster's PDF, with the printed ταυτότητα on p.2-p.4. The vote charts are image-only in some PDFs; the values were read from the rendered pages. The 2025 and 2026 PDFs have text tables for the main vote question.
- The April 2024 PDF has both a European and a parliamentary question. The record uses the parliamentary one; the European estimate table is not used.

## Gaps

- No other national vote-intention release was found on the Palmos site in the window. The 2023 June election-trend study is before 26 June 2023; the other listed studies are thematic (ΕΒΕΘ, ΚΕΕΕ, ΕΡΤ, PLUM, regional/municipal).
- September 2024 prints no client; the PDF carries the TVXS logo but no εντολέας line, so `client` is null.
- April 2024 prints no parliamentary estimate; only the European question has an estimate table. The record is intention only.
- The Palmos yearly list is not a complete publication index; a client-hosted Palmos deck outside these pages may exist but was not found.

## Format quirks

- Intention charts print `ΑΚΥΡΟ/ΛΕΥΚΟ` as one figure (`blank_invalid`), `ΔΕΝ ΘΑ ΨΗΦΙΣΩ` (`abstain`), `ΔΕΝ ΕΧΩ ΑΠΟΦΑΣΙΣΕΙ` (`undecided`) and, in 2023-2024, a separate `ΔΞ/ΔΑ` (`no_answer`).
- The 2024-04 chart prints «ΜεΡΑ25 1,2%» as an annotation inside the ΑΛΛΟ bar; it is not a separate bar, so no `mera25` key is stored.
- 2026-03 prints «ΔΗΜΟΚΡΑΤΕΣ - ΠΡΟΟΔΕΥΤΙΚΟ ΚΕΝΤΡΟ» (1.3/1.4), stored as `kidi`.
- 2024-12 and 2026-03 estimates are scenarios that allocate the «γκρίζα ζώνη»; the printed values are stored as `estimate`.
- Some percentages are printed with a comma; they are stored as numbers.

## Sum checks

- Intention: 100.0, 100.0, 100.1, 99.9, 100.0 and 100.2 as printed.
- Estimate: 100.1, 100.0, 100.0, 99.9 and 99.9 as printed.
- No set is outside 99.5-101.0.

## New keys

- `kidi` (ΚΙΝΗΜΑ ΔΗΜΟΚΡΑΤΙΑΣ / ΔΗΜΟΚΡΑΤΕΣ - ΠΡΟΟΔΕΥΤΙΚΟ ΚΕΝΤΡΟ), `fl` (ΦΩΝΗ ΛΟΓΙΚΗΣ), plus the standard non-party keys.

## Effort

- 6 PDFs, 24-86 pages each; the identity pages and vote sections were read by eye and with `pdftotext -layout`.
- The yearly lists and portfolio pages were scripted; the chart pages were rendered with `pdftoppm`.
