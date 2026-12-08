# Pulse RC: notes

Window: fieldwork 2023-06-26 to 2026-12-08. Built 2026-12-08, second pass; extended 2026-12-08.

## Result

- 31 national polls, 2023-09-27 → 2026-11-14.
- Client: ΣΚΑΪ. Source tiers: 23 `pollster-document` (Pulse decks hosted by SKAI, debater.gr or ieidiseis.gr) and 8 `pollster-site` (slide images on pulserc.gr).
- 28 polls have both intention and estimate; 3 have no estimate (June 2024 final European survey printed ranges only; September 2024 printed no estimate slide; September 2026 estimate was published only as a partial first-half chart).

## How the later releases were found

- `pulserc.gr` carries one post per ΣΚΑΪ release (IDs 1444, 1453, 1459, 1505, 1516, 1531, 1535, 1548, 1587, 1595, 1602). Each post links to the SKAI article that hosts the Pulse deck.
- The SKAI articles carry the full slide decks as images. The vote charts print the current measurement in the large lower bar and the previous measurement in the small upper box.
- The March 2026, May/June 2026 and July 2026 deck pages print the ταυτότητα in the footer (dates, sample). The September–November 2026 pages do not; their dates and samples are printed in the Pulse release note.
- Added in the earlier 2026 pass: 2026-01-19 (n=1,123), 2026-03-10 (n=1,056), 2026-03-31 (n=1,018), 2026-05-31 (n=1,108), 2026-07-07 (n=1,126), 2026-09-15 (n=1,106, intention only), 2026-10-20 (n=1,107) and 2026-11-14 (n=1,109).

## Added in this pass

Three releases from Pulse's own full decks, all with the printed ταυτότητα on the first page:

- **2025-11-18, n=1,105.** 16-18 Nov 2025. Post `pulserc.gr/1444/`; deck `ΔΗΜΟΣΚΟΠΗΣΗ-ΣΚΑΪ-PULSE_20.11.25-1.pdf` hosted by debater.gr. Intention p.18, estimate p.19; both 100.0.
- **2025-12-14, n=1,102.** 11-14 Dec 2025. Post `pulserc.gr/1453/`; deck `ΔΗΜΟΣΚΟΠΗΣΗ-ΣΚΑΪ-PULSE_17.12.25-1-1.pdf` hosted by debater.gr. Intention p.16, estimate p.17; both 100.0.
- **2026-05-05, n=1,059.** 3-5 May 2026. Post `pulserc.gr/1531/`; deck `ΔΗΜΟΣΚΟΠΗΣΗ-ΣΚΑΪ-PULSE_07.05.26.pdf` hosted by ieidiseis.gr. Intention p.18, estimate p.19; both 100.0.

The route was a web search for the Pollster's PDF filename. The three decks are uploaded in full by the news outlets, with the pollster's ταυτότητα on p.1; the earlier passes had only the video posts and the SKAI image galleries.

## Gaps

- Jul-Aug 2024, Jun 2025 (the 1 July record covers it) and Aug 2025 are missing from the published series; no separate release was found.
- The 2 April leads are the 29-31 March release (pulserc 1516), now recorded.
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

- 31 polls, about 25 values each; PDFs/slides read by eye, 6 deck PDFs parsed with `pdftotext`.
- About 45 SKAI/Pulse/Ta Nea pages and 130 slide images checked in this pass.

## Lead check (2026-12-08, third pass)

- No leads remain. Nov/Dec 2025 and May 2026 were re-checked; the full decks were found through the news outlets that uploaded Pulse's PDF (debater.gr, ieidiseis.gr).
- Count is now 31 records (2023-09-27 → 2026-11-14).
