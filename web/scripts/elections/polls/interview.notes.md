# Interview: notes

Window: fieldwork 2023-06-26 to 2026-12-08. Built 2026-12-08; extended 2026-12-08.

## Result

- 56 national polls, 2023-12-08 → 2026-12-05.
- Clients: Politic.gr and POLITICAL. Source tier: `pollster-site` for the `interview.com.gr` PDFs; the December 2026 record is `pollster-document`, reproduced in the client's Political issue.
- 55 parliamentary records and 1 European record (June 2024).
- 25 records have a point estimate. The other 31 print either an Από-Έως range (early polls) or no estimate at all (the later 2026 decks); the range or the absence is recorded in `notes`.

## Added in the second Interview pass

27 weekly records from the `interview.com.gr` presentation PDFs, October 2025 → November 2026:

- 2025: 10-08, 10-28, 11-10, 11-24, 12-08, 12-19 (six).
- 2026: 01-12, 01-26, 02-09, 02-23, 03-09, 03-22, 04-06, 04-20, 05-11, 05-25, 06-08, 06-22, 07-06, 07-20, 08-24, 09-01, 09-28, 10-10, 10-25, 11-07, 11-22 (twenty-one).

The 2026 decks from May onward print intention only; `estimate` is null for those. The January–April 2026 decks print both.

## Added in the December 2026 pass (2026-12-09)

- **2026-12-05, POLITICAL, n=3,306.** Interview's own slides, reproduced in the client's Political issue of 8 December 2026 (PDF `POLITICAL-T-1604.pdf`, pp.11-13); the same slide images are hosted by Flash.gr in its 2026-12-08 article. The Political PDF prints the Interview identity block: fieldwork 2-5 December 2026, n=3,306, 17+, online CAWI panel, ±1.8%, client Εφημερίδα POLITICAL. Intention and estimate both 100.0. The `ereynes-2026` page still lists November 2026 as its newest PDF; no December PDF was uploaded there.

## One-sided records check (2026-12-08)

Every one-sided record was re-checked against its own PDF. The 17 polls from December 2023 to February 2025 print the national estimate only as an Από–Έως range, so no point estimate can be stored. The 14 polls from 20 April 2026 onward print no estimate page at all. The January–April 2026 decks already have both sides. No paired figures were found in any of the 54 PDFs; the missing side is not printed in these releases, so no record was completed.

## Gaps

- **Sep–Oct 2023, Jul 2024, Jul 2025:** no PDF found in the yearly presentation pages; the lead articles for those months are regional or thematic, not national vote releases.
- **2026-12-08:** closed in the December 2026 pass from the client's Political issue; no December presentation PDF was uploaded on `ereynes-2026`.
- The old `national.txt` that listed 55 national PDFs is gone with the scratchpad; the yearly page now carries the presentation decks used here.

## Format quirks

- Party names on the vote charts are logos only; the order was mapped by eye from each chart.
- Early polls print only the national estimate range. From March 2025 a point estimate is printed. From May 2026 the deck prints intention only, with no estimate page.
- `Δεν ξέρω / Δεν απάντησα` is `undecided`; `Λευκό / Άκυρο` is `blank_invalid`.
- The separate bracket value under the first bars is `Δεν θα ψηφίσω` and sits outside the intention base; it is not stored in `intention` (the interview records do not use an `abstain` key).
- The orange `ΔΗΜΟΚΡΑΤΕΣ` is `dimokrates`. The purple `ΚΙΝΗΜΑ ΔΗΜΟΚΡΑΤΙΑΣ` is `kidi`. They appear as separate bars in April 2026; from May 2026 only `dimokrates` remains in these charts.
- `ΕΛΑΣ` is `elas`, `ΕΛΠΙΔΑ` is `elpida`, `ΣΥΜΜΑΧΙΑ ΕΛΛΗΝΩΝ` is `symmachia_ellinon` from October 2026 onward.
- The European record is the 6 June 2024 question "Την επόμενη Κυριακή έχουμε εκλογές…"; no parliamentary question in that PDF.

## Sum checks

- Every intention sums to 99.5–101.0. All 2025 and 2026 records are 99.9–100.1 except the 2026-10-10 intention chart, which prints 99.6.
- Every point estimate sums to 100.0.

## New keys

- `dimokrates` (orange ΔΗΜΟΚΡΑΤΕΣ), `symmachia_ellinon`, `elas`, `elpida`.

## Effort

- 55 PDFs parsed with `pdftotext -layout`; the vote chart pages were rendered with `pdftoppm` and read by eye for party order and logo labels. The presentation PDFs are the pollster's own decks, hosted on `interview.com.gr`.

## Lead check (2026-12-08, third pass)

- The three 2023 leads are a SYRIZA leadership survey, the Larissa mayoral race and the Thessaly regional race; all are party-primary or local, not national vote-intention records.
- The 2026-12-08 national release is still not on `interview.com.gr/ereynes-2026`; the newest presentation PDF is November 2026. A direct probe of the December upload paths returned 404. The poll was recovered from the client's Political issue of 8 December 2026, which reproduces the Interview slides and prints the identity block.
- Count is now 56 records (2023-12-08 → 2026-12-05).

## July recheck (2026-12-09)

- **Jul 2024 and Jul 2025:** rechecked the yearly presentation pages and the client leads. There is no national vote-intention deck for either month; the only July material is regional/thematic. Both remain gaps, not missing records.
