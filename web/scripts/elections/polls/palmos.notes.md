# Palmos Analysis: notes

Window: fieldwork 2023-06-26 to 2026-12-08. Built 2026-12-08; updated 2026-12-09.

## Result

- 8 national polls, 2023-12-28 → 2026-09-18.
- 7 have both intention and estimate; 1 has intention only (April 2024, where only the European question has an estimate table).
- Clients: Ελεύθερος Τύπος (5), THE OPINION (2), no client printed (1, September 2024).
- Source tiers: 7 `pollster-site` — the PDFs are on `palmosanalysis.com`, under the portfolio pages linked from the yearly research lists (`/erevnes-2023/`, `/erevnes-2024/`, `/erevnes-2025/`, `/ereunes-2026/`); 1 `pollster-document` — the September 2026 deck is Palmos's own PDF hosted by TheOpinion.

## How the releases were found

- `palmosanalysis.com` has yearly lists. The political portfolios are the ones tagged «Πολιτικές Έρευνες»:
  - 2023: Πανελλαδική Έρευνα Επικαιρότητας – Δεκέμβριος 2023 (the June 2023 election-trend poll is before the window).
  - 2024: Πανελλαδική Έρευνα Επικαιρότητας – Απρίλιος 2024, Πανελλαδική Έρευνα – Σεπτέμβριος 2024, Πανελλαδική Έρευνα Επικαιρότητας – Δεκέμβριος 2024.
  - 2025: ΕΛΕΥΘΕΡΟΣ ΤΥΠΟΣ Έρευνα Δημογραφικού, Πολιτικό Σκέλος – Νοέμβριος 2025; ΕΛΕΥΘΕΡΟΣ ΤΥΠΟΣ Έρευνα Κοινού – Δεκέμβριος 2025 (filed under «Ειδικής Θεματολογίας», but the PDF carries the full political section).
  - 2026: ΠΑΝΕΛΛΑΔΙΚΗ ΠΟΛΙΤΙΚΗ ΕΡΕΥΝΑ theopinion.gr – Μάρτιος 2026.
- Each portfolio page links the pollster's PDF, with the printed ταυτότητα on p.2-p.4. The vote charts are image-only in some PDFs; the values were read from the rendered pages. The 2025 and 2026 PDFs have text tables for the main vote question.
- The September 2026 TheOpinion poll is not listed on the Palmos site. The client article links the full Palmos deck (`parousiasi_erevnas_09_2026_dim_FINAL_2-antigrafi.pdf`), which has the ταυτότητα and both vote tables.
- The December 2025 poll was found through the Ελεύθερος Τύπος tag page; the PDF's vote section is the same survey the paper published on Sunday 4 January 2026.
- The April 2024 PDF has both a European and a parliamentary question. The record uses the parliamentary one; the European estimate table is not used.

## Added in the December 2026 pass (2026-12-09)

- **2025-12-29, Ελεύθερος Τύπος, n=1,005.** Palmos's own PDF for the «Ελεύθερος Τύπος» year-end poll. Identity: 22-24 and 27-29 December 2025, 59% CATI + 41% CAWI, ±3.1%. Intention p.26, estimate p.38. The estimate is the mean of a 95% lower/upper table; the mean is stored. Intention 100.3; estimate 100.0.
- **2026-09-18, THE OPINION, n=1,021.** Palmos's deck for TheOpinion, hosted by the client. Identity: 14-18 September 2026, 73% CATI + 27% CAWI, ±3.1%. Intention p.17, estimate p.24. Intention 100.3; estimate 100.1.

## Gaps

- **June 2026, Ελεύθερος Τύπος, 3-5 June 2026, n=1,008.** The Ελεύθερος Τύπος article of 6 June 2026 prints the estimate (ND 28.1, ELAS 14.3, Elpida 10.3, PASOK 10.3, EL 7.0, KKE 6.6, Plefsi 5.4, FL 4.0, Mera25 2.4, SYRIZA 2.0, Spartiates 1.6, Niki 1.4, Dimokrates 1.2, Nea Aristera 1.2), but the article is text-only: no Palmos deck, chart or ταυτότητα was found. Not added.
- **November 2026, Ελεύθερος Τύπος, 13-19 November 2026, n=1,000.** A Palmos deck for the «Η Ελλάδα το 2030» special prints the full ταυτότητα, and the client article carries one Palmos-style estimate chart (ND 30.2, ELAS 15.3, PASOK 12.9, EL 7.0, KKE 6.8, Plefsi 5.0, FL 4.5, Elpida 3.5, Symmachia 3.4, Mera25 2.9, SYRIZA 2.5, Niki 2.3, Spartiates 1.5, Nea Aristera 0.6, Dimokrates-PK 0.6, other 1.0). The intention is printed only in the client article text, not in a pollster chart or table. No pollster release with both vote sets was found, so the poll is not added.
- **September 2024** prints no client; the PDF carries the TVXS logo but no εντολέας line, so `client` is null.
- **April 2024** prints no parliamentary estimate; only the European question has an estimate table. The record is intention only.
- The Palmos yearly list is not a complete publication index; a client-hosted Palmos deck outside these pages may exist but was not found.

## Format quirks

- Intention charts print `ΑΚΥΡΟ/ΛΕΥΚΟ` as one figure (`blank_invalid`), `ΔΕΝ ΘΑ ΨΗΦΙΣΩ` (`abstain`), `ΔΕΝ ΕΧΩ ΑΠΟΦΑΣΙΣΕΙ` (`undecided`) and, in 2023-2024 and December 2025, a separate `ΔΞ/ΔΑ` (`no_answer`). September 2026 combines `ΔΕΝ ΕΧΩ ΑΠΟΦΑΣΙΣΕΙ / ΔΞ/ΔΑ` in one bar, stored as `undecided`.
- The 2024-04 chart prints «ΜεΡΑ25 1,2%» as an annotation inside the ΑΛΛΟ bar; it is not a separate bar, so no `mera25` key is stored.
- 2026-03 prints «ΔΗΜΟΚΡΑΤΕΣ - ΠΡΟΟΔΕΥΤΙΚΟ ΚΕΝΤΡΟ» (1.3/1.4), stored as `kidi`.
- 2026-09 prints «ΔΗΜΟΚΡΑΤΕΣ - ΠΡΟΟΔΕΥΤΙΚΟ ΚΕΝΤΡΟ» (0.5/0.8), stored as `kidi`; the estimate table is a lower/mean/upper table and the mean is stored.
- 2025-12 and 2026-03 estimates are scenarios that allocate the «γκρίζα ζώνη»; the printed values are stored as `estimate`.
- Some percentages are printed with a comma; they are stored as numbers.

## Sum checks

- Intention: 100.0, 100.0, 100.1, 99.9, 100.0, 100.3, 100.2 and 100.3 as printed.
- Estimate: 100.1, 100.0, 100.0, 99.9, 99.9, 100.0, 99.9 and 100.1 as printed.
- No set is outside 99.5-101.0.

## New keys

- `kidi` (ΚΙΝΗΜΑ ΔΗΜΟΚΡΑΤΙΑΣ / ΔΗΜΟΚΡΑΤΕΣ - ΠΡΟΟΔΕΥΤΙΚΟ ΚΕΝΤΡΟ), `fl` (ΦΩΝΗ ΛΟΓΙΚΗΣ), plus the standard non-party keys.
- 2026-09 adds `elas` (ΕΛ.Α.Σ.) and `elpida` (ΕΛΠΙΔΑ ΓΙΑ ΤΗΝ ΔΗΜΟΚΡΑΤΙΑ).

## Effort

- 8 PDFs, 24-91 pages each; the identity pages and vote sections were read by eye and with `pdftotext -layout`.
- The yearly lists and portfolio pages were scripted; the chart pages were rendered with `pdftoppm`.
