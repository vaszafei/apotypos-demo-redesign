# GPO: notes

Window: fieldwork 2023-06-26 to 2026-12-08. Built 2026-12-08; extended 2026-12-09.

## Result

- 29 national polls, 2023-11-15 → 2026-10-19. Twenty-four are parliamentary, five are European Parliament questions (January, February, April, May and June 2024). Twelve are intention-only.
- Clients: Parapolitika / Παραπολιτικά 90,1 FM, Flash.gr and iefimerida. Source tier: `pollster-document` — GPO's own PDF or GPO-branded chart image, hosted by the client and linked from its article.
- Every record carries GPO's printed ταυτότητα, either in the PDF, in a `tautotita` image published with the article, or in the identity block printed in the article text. The 2026 PDFs leave the εντολέας field blank on some pages; the article and the second part name iefimerida. The 2025-03 PDF names Flash.gr as client.
- The June 2025 PDF's p.23 intention chart was read in this pass, so `gpo-2025-06-13` now has both intention and estimate. The earlier pass had stored the estimate only.

## Added in the second and third GPO passes

Nine records from Parapolitika/Iefimerida chart images plus a printed ταυτότητα:

- **2024-04-22, European, n=1,400.** Identity printed in the article text (`ΧΡΟΝΙΚΗ ΠΕΡΙΟΔΟΣ 17-22/04/2024`). Intention and estimate.
- **2025-01-29, parliament, n=1,000.** Ταυτότητα image in the 2025-02-03 article. Intention only.
- **2025-02-14, parliament, n=1,000.** Ταυτότητα image in the 2025-02-19 article. Intention only.
- **2025-04-30, parliament, n=1,000.** Identity printed in the article text (`ΠΕΡΙΟΔΟΣ 28-30/04/25`). Intention only.
- **2025-10-11, parliament, n=1,000.** Ταυτότητα image in the 2025-10-13 article. Intention and estimate.
- **2025-12-13, parliament, n=1,000.** Βαρόμετρο 2025; ταυτότητα image. Intention and estimate.
- **2026-01-15, parliament, n=1,000.** Ταυτότητα image in the 2026-01-18 article. Intention and estimate.
- **2026-06-25, parliament, n=1,000.** GPO/Parapolitika chart hosted by Iefimerida (also on Flash.gr as a screenshot). The printed ταυτότητα reads 23-25 June 2026, n=1,000, 65% CATI / 35% online, ±2.95%. Intention and estimate.
- **2026-09-16, parliament, n=1,000.** Ταυτότητα image in the 2026-09-21 article. Intention and estimate.

## One-sided records check (2026-12-08)

The eight intention-only records then in the file (2024-01-11, 2024-01-11-2, 2024-11-22, 2025-01-29, 2025-02-14, 2025-03-10, 2025-04-04 and 2025-04-30) were re-checked in their own images/PDFs. Each release prints the πρόθεση chart without an εκτίμηση table; no paired estimate page was found in the Parapolitika gallery or the client article. No record was completed. The March 2025 PDF and the 2025-04-30 chart print intention only. Four further records are also intention-only: 2023-11-15, 2023-12-07 (both sixth pass), 2024-06-07 and 2025-03-19 (seventh pass).

## Added in the fourth pass (2026-12-08)

- **2025-07-23, n=1,000, Παραπολιτικά.** 21-23 July 2025. GPO intention chart `dimoskopisi.jpg` and estimate chart `ektimisi-psifou.jpg` in the Parapolitika article of 2025-07-28; the article prints the full ταυτότητα (n=1,000, 17+, CATI+CAWI, ±2.95%). Intention and estimate both 100.0. The July gap is closed.

## Gaps

- **2023:** November and December 2023 are now records (sixth pass, below). The October 2023 GPO/Star release (23-24 Oct, n=1,110 per Wikipedia) stays a gap: its PDF (`Δημοσκόπηση GPO - Τετάρτη 25.10.2023`, Iefimerida) is 14 slides of the Star broadcast graphics (GPO|star logo), with no ταυτότητα and no estimate. Whether Star graphics count as GPO's own document is an open source-rule question that covers every GPO/Star release.
- **2024:** January, February, April, May, June, November and December are in the file. March, September and October 2024 are GPO/Star releases (see the Star question). The 16 Nov 2024 Parapolitika release is separate from the 22 Nov record and stays a gap: its chart exists, but no printed identity was found.
- **2025:** January, February, March (two releases), April (two releases), June, July, September, October and December are in the file. May 2025 is the GPO/Star release of 30 May-3 June (see the Star question). A 2025-06-04 article reports a GPO poll but prints no identity; August 2025 also lacks a printed ταυτότητα in the available articles. The 11-18 Nov 2025 Parapolitika chart was found and read, but no printed fieldwork dates or sample were found, so it stays a gap.
- **2026:** January, February, March, April, June, July, September and October are in the file. The 2026-01-28, May, August, November and December 2026 releases are missing or lack a printed ταυτότητα. The 2026-09-09 and 2026-09-19 articles report the 8 September and 14-16 September fieldwork respectively; only the latter carries a ταυτότητα image.
- `gpo.gr` has no posts or media after 2020. The outlet corpus and the Parapolitika article pages are the route to the missing releases.

## Format quirks

- GPO prints intention and estimate in separate tables. Some labels are truncated in the PDF itself (`ΕΛΛΗΝΙΚΗ ...`, `Πλεύση Ελε...`, `ΕΛΑΣ (Τσίπ...`, `ΕΛΠΙΔΑ (Κα...`); they are stored as printed.
- `Λευκό / Άκυρο` is one figure, stored as `blank_invalid`; `Δεν θα ψηφίσω` is `abstain`.
- `Δεν ξέρω / Δεν έχω αποφασίσει` is `undecided`.
- The 2025-12 and 2026-01/09 charts print only `Λευκό/Άκυρο` and `Αναποφάσιστοι`, with no separate `Δεν θα ψηφίσω` bar; those records have no `abstain` key.
- Method printed as 65% CATI + 35% online panel through most releases; the October and December 2025 charts print 70% CATI + 30% online.

## Sum checks

- All stored intention/estimate sets sum to 99.5–100.5, except the April 2025 intention chart (101.0 as printed). The June 2026 intention chart sums to 100.5 and the September 2026 intention chart to 100.3, both as printed (rounding).

## New keys

- `elas` (Τσίπρας' ΕΛ.ΑΣ.), `elpida` (Καρυστιανού), `symmachia_ellinon` (Συμμαχία Ελλήνων), `kidi` (Κίνημα Δημοκρατίας).

## Effort

- 24 releases: 6 PDFs parsed with `pdftotext -layout` and 18 releases read from GPO chart/table images plus GPO's `tautotita` (or the article's printed identity) on the Parapolitika/Iefimerida article pages. Party order and a few truncated labels checked by eye.

## Lead check (2026-12-08, third pass)

- **2026-09-07/08, Star Channel, n=1,200.** The GPO/Star vote charts are on Star.gr (`727489`): intention 25.8 / 13.5 / 10.8 / 7.6 / 7.4 and estimate 30.6 / 16.0 / 12.8 / 9.0 / 8.8. The gallery has no printed ταυτότητα (dates, sample, method); the article text and the aggregator give 7-8 Sept and n=1,200, but that is not a pollster-printed identity. Left as a lead.
- The 2023-10/11/12, 2024-09/10/11, 2025-06/07/08/11 and 2026-01/05/08/11/12 leads were re-checked. No new GPO `tautotita` image or full deck was found; the readable charts without a sample stay gaps.
- Count remains 23 records (2024-01-11 → 2026-10-19). The September 2026 record is the 14-16 Sept Parapolitika release, not the 7-8 Sept Star release.

## Check of the 2026 gaps (2026-12-08, fifth pass)

Searched for Star, Parapolitika and iefimerida GPO releases of May, June, September, November and December 2026. No new record: the figures exist, but no pollster-printed ταυτότητα (client, dates, sample, method) was found, and an aggregator page alone is not a source.

- **2026-06-03, GPO for Star:** intention only on odigostoupoliti.eu (ND 25, ΕΛΑΣ 13.2, ΠΑΣΟΚ 10.8, Ελπίδα 9.2, 11.6 undecided). A Ta Nea article of 2026-06-03 reports it. No sample or fieldwork dates found. Not in `leads.json`.
- **2026-09-09, GPO for Star:** intention on odigostoupoliti.eu (ND 25.8, ΕΛΑΣ 13.5, ΠΑΣΟΚ 10.8) and the 30.6 estimate in the iefimerida article already in the leads. No ταυτότητα found. The 2026-09-19 aggregator page repeats ND/ΕΛΑΣ but has ΠΑΣΟΚ 11.2: it is the 14-16 September Parapolitika poll already stored as `gpo-2026-09-16`.
- **May 2026, November 2026, December 2026:** no GPO release found. A search snippet mentions a Parapolitika «November» survey (ND 29.1 estimate) with no year or fieldwork dates; not opened.

- **2025-11 (Parapolitika 90,1 FM, article 1642981, published 2025-11-22):** a GPO release exists between the October and December records (the headline gives Mitsotakis 26.7 as prime minister; a search summary gave ND 29.1 in the estimate). The static HTML and the page rendered in Chrome carry only stock photos (`dimoskopisi-parapolitika901-gpo`, `..._prothesi_psifou_`), no chart or ταυτότητα image, and guessed names in the style of the October and December records returned nothing. Aggregators give no identity. Left as a lead; a search summary that dated it to 2026 is wrong, the article date is 2025-11-22.

## Added in the sixth pass (2026-12-09)

Three Parapolitika releases, each from GPO's own chart hosted by Iefimerida. Method is not printed on any of them, so it stays null.

- **2024-12-13, n=1,000.** Intention and estimate (both 100.0). The chart prints a «Προηγούμενη μέτρηση – Νοέμβριος 2024» row equal to `gpo-2024-11-22`. Fieldwork 9-13 Dec and n from the Wikipedia table (its ND estimate 30.3 equals the chart's); the chart prints no ταυτότητα.
- **2023-11-15, n=1,200.** Intention only (100.0). The article text prints «13 – 15 Νοεμβρίου 2023 … 1.200 ατόμων».
- **2023-12-07, n=1,000.** Intention only (100.0). Its «Μέτρηση Νοεμβρίου» row equals the November record. Dates and n from the Wikipedia table.

The Wikipedia table (row GPO/Parapolitika or GPO/Star) lists 47 GPO rows in the window; 27 were records at the end of the sixth pass and 29 after the seventh. At the end of the sixth pass the missing rows were 2025-03-18/19 and 2025-11-11/18 (Parapolitika), 2023-10, 2024-01-20/25, 2024-03-11/13, 2024-05-27/29, 2024-06-17/19, 2024-09-08/10, 2024-10-14/16, 2025-01-20/22, 2025-03-01/04, 2025-05-30/06-03, 2025-09-22/24, 2025-11-24/26, 2026-01-23/27, 2026-03-28/30, 2026-05-28/06-02 and 2026-09-07/08 (Star), plus 2024-06-04/07 and 2024-11-16 (Parapolitika). The seventh pass closed 2025-03-18/19 and 2024-06-04/07; 2025-11-11/18 and 2024-11-16 remain gaps for want of a printed identity.

## Added in the seventh pass (2026-12-09)

Two Parapolitika releases from GPO's own cards/charts. One is European, one is intention-only.

- **2024-06-07, European, n=1,200.** GPO card set hosted by Parapolitika (client). Identity: the GPO ταυτότητα card (`gpo_card_3.png`): fieldwork 4-7 June 2024, n=1,200, CATI and CAWI, ±2.85%, client ΠΑΡΑΠΟΛΙΤΙΚΑ. Intention only: the estimate is printed only as a min-max band, so `estimate` is null and the band is in the record notes. Intention 100.0.
- **2025-03-19, n=1,000.** GPO chart from the 2025-03-22 article; identity from the GPO ταυτότητα image in the 2025-03-24 follow-up (`gpo-dimoskopisi-parapolitika22_3_-_tautotita_.jpg`): 18-19/03/2025, n=1,000, 17+, CATI+CAWI, ±2.95%, client ΟΜΙΛΟΣ «ΠΑΡΑΠΟΛΙΤΙΚΑ». Intention only. The chart's February and January rows match `gpo-2025-02-14` and `gpo-2025-01-29` exactly. Intention 100.0.

The June 2024 cards were found through the Parapolitika article `1405204` (the `gpo_card_1..3` and `ektimisi_psifou*` images). The March 2025 deck was found through the follow-up article `1533446`, which carries the `-1`…`-9` question cards and the `-tautotita_` image; the lead list had only the first article.

## What the seventh pass checked but did not add

- **2025-11-11/18, Parapolitika.** The GPO chart `prothesi-ektimisi-pshfou.jpg` (hosted by Parapolitika in article `1643542`) prints intention and estimate: intention 24.5 / 5.0 / 12.7 / 10.2 / 7.5 / 2.4 / 6.5 / 2.5 / 2.0 / 1.5 / 2.2 / 6.8 / 13.4 and blank/invalid 2.8; estimate 29.1 / 5.9 / 15.2 / 12.2 / 8.9 / 2.9 / 7.8 / 3.0 / 2.4 / 1.7 / 2.8 / 8.1. Both sum to 100.0. The chart's previous-measurement row matches `gpo-2025-10-11` (24.4 etc.). No document in the articles `1642981`, `1643542`, `1644093`, `1644418` or `1646556` prints the fieldwork dates or the sample; the 2025-11-22 Flash.gr and iefimerida articles print only the figures. The Wayback copy of `1643542` (2025-11-24) carries the same deck as separate `prothesi-psifou` and `ektimisi-psifou` charts plus the other issue cards, but still no `tautotita`. dimoskopiseis.gr lists this row as 18-21/11/2025, n=1,000; that is an aggregator and conflicts with the Wikipedia hint of 11-18, so the dates are unresolved and unusable. The client's Instagram post for the release (reel `DRW4QNoAef6`) shows a GPO-branded estimate chart dated 22/11/25, but its oEmbed exposes only that first slide and no identity. Left as a gap because the identity is missing, not because the figures are.
- **2024-11-16, Parapolitika.** GPO chart `prothesi-psifou.jpg` (article `1482240`) prints intention 26.6 / 5.8 / 17.1 / 7.8 / 7.9 / 3.1 / 3.5 / 4.6 / 1.5 / 2.0 / 2.6 / 1.6, with Λευκό/Άκυρο 1.7, Δεν θα ψηφίσω 1.8 and Αναποφάσιστοι 12.4 (100.0). The article text and the follow-up `1482185`/`1482194` print no fieldwork dates or sample; no ταυτότητα image was found. The Wayback copy of `1482240` has only the same composite chart. Left as a gap.
- Star-hosted releases were re-sampled: the Star galleries checked (2024-09-11 `667206`, 2025-11-27 `706329`, 2026-09-09 `727489`) contain the GPO|star broadcast charts only. No GPO-made PDF or tautotita image, so no Star record was added.

The Wikipedia table is now only a locator; none of the two added records uses its dates, sample or figures.

## Check of the November 2026 gap (2026-12-09)

- **2026-11, GPO for Παραπολιτικά.** The 25 November 2026 article `1826626` is a secondary analysis of a GPO November survey: it gives vote shares by income group, not the national vote table. A separate press table gives ND 26.0 / ELAS 14.5 / PASOK 11.5 in the estimate and SYRIZA 1.2, but the article carries only a stock photo and no GPO vote chart or ταυτότητα. No `GPO.pdf` for 2026-11 exists on typosthes.gr (the October 2026 PDF does). Left as a gap.
- **2025-11 and 2024-11 recheck.** GPO's Facebook page (`facebook.com/gpo.gr`) returns a login wall. The Parapolitika print-edition page (`/protoselida/`) carries only front pages, with no inside pages or e-paper. The two client Instagram reels (`DRW4QNoAef6` for 2025-11 and `DCbFCcMPl4b` for 2024-11) expose only a thumbnail and caption through oEmbed, with no ταυτότητα. No new identity was found, so both remain gaps.

## Stage 1 (2023-01 to 2023-06-25)

Window for this stage: fieldwork 2023-01-01 to 2023-06-25 (run-up to the 21 May and 25 June 2023 elections). Added 2026-12-11. Same source rules as above.

### Sources and count

- The Parapolitika tag page `parapolitika.gr/tag/dimoskopisi-gpo/?pg=4` and `?pg=5` lists every GPO article of the period (IDs 1239631 to 1286850). Each article was fetched and its images and identity block checked. Ta Nea, Iefimerida, CNN.gr, Skai, Protothema, Newmoney and Powergame were used to locate and cross-check releases.
- **2 records, both `pollster-document`**, both for Παραπολιτικά, n=1,000, CATI+CAWI: `gpo-2023-05-19` (18-19 May, intention only) and `gpo-2023-06-23` (22-23 June, intention and estimate). Both are parliament questions; date range 2023-05-19 → 2023-06-23.
- Source of both: GPO-branded chart images in the parapolitika.gr article, plus the GPO «Ταυτότητα έρευνας» printed in the same article (G.P.O ΕΡΕΥΝΑ ΕΠΙΚΟΙΝΩΝΙΑ ΑΕ, εντολέας ΠΑΡΑΠΟΛΙΤΙΚΑ, dates, sample, CATI and CAWI, ±2.9%). **Doubtful point:** the images carry the GPO logo but also the credit «infographics | PARAPOLITIKA.gr», so they are the client's drawing of GPO's figures, not a GPO-made deck. They were accepted as «GPO-branded chart image hosted by the client». If that is ruled out, drop both records.
- No polls were absent in the weeks before the elections: GPO released on 18-19 May (two days before 21 May) and 22-23 June (two days before 25 June), so the expected ban window did not apply to these releases.

### Gaps (no record, no figures)

All dates below are as printed in the outlet that located the release; none comes from an aggregator.

- **2023-01-25, GPO for Star.** Seen on Iefimerida (`dimoskopisi-gpo-nd-aytodynamia`) and Parapolitika `1246673`: Star broadcast graphic (GPO|star), no ταυτότητα, no GPO-made document.
- **2023-02 (fieldwork 7-9 Feb, Παραπολιτικά).** Parapolitika `1250918` (published 11/13 Feb) prints the dates in its text but no sample; the print-page card `dimoskopisi_123123.jpg` has the intention bars and no ταυτότητα.
- **2023-03-10 (Παραπολιτικά, front page 10 Mar, analysis 13 Mar).** Parapolitika `1257443` and `1257760`. The five cards online show only the Tempi questions and the right half of the vote chart; no ταυτότητα, no fieldwork dates.
- **2023-03-21, GPO for Star.** Iefimerida `dimoskopisi-gpo-nd-syriza` (images `dimoskopisi-prothesi.jpg`, `dimoskopisi-anagogi.jpg`): Star graphics only.
- **2023-04-03/05, Παραπολιτικά, n=1,000.** The GPO ταυτότητα image is printed on the card `42342.jpg` of Parapolitika `1268119` (published 24 Apr): 03-05/04/2023, n=1,000, CATI and CAWI, ±2.9%. But no image of the intention chart was found; the party figures exist only in the text of Parapolitika `1264957`, Protothema, CNN.gr and Ta Nea (published 8 Apr). Figures in an article text are not a source, so no record.
- **2023-04-28 (Παραπολιτικά).** Parapolitika `1269504`: text only, no chart image, no identity.
- **2023-05-02/03, GPO for Τα Νέα Σαββατοκύριακο (published 6 May).** Parapolitika `1271455` carries it as text only; no chart image, no identity.
- **2023-05-13 (Παραπολιτικά, analysis 15 May).** Parapolitika `1273316` / `1273649`: five GPO-made cards (intention ND 33.4 / ΣΥΡΙΖΑ 27.3 etc.) with no dates or sample printed anywhere.
- **2023-05-18, GPO for Star.** Iefimerida `dimoskopisi-gpo-nd` (eight `dimoskopisi-gpo-star-18-5-2023` images) and Newmoney: Star graphics only, estimate as a min-max band.
- **2023-06-02 (Παραπολιτικά).** Powergame article `456844` (published 2 Jun): a one-page printed infographic (`Untitled-10.pdf`, «infographics — ΠΑΡΑΠΟΛΙΤΙΚΑ») with ND 41.1 / ΣΥΡΙΖΑ 20.7 / ΠΑΣΟΚ 11.4; no fieldwork dates, sample or ταυτότητα.
- **2023-06-06/08, GPO for Τα Νέα Σαββατοκύριακο (published 10 Jun).** Ta Nea `2023/06/10` prints «6-8 Ιουνίου … 1.000 ατόμων, τηλεφωνικές και online», but its chart `ΠΡΟΘΕΣΗ-ΨΗΦΟΥ-ΓΚΑΛΟΠ-10-IOYN-2023.jpg` is Ta Nea's own newspaper graphic with no GPO branding, so it is not a pollster document.
- **2023-06-12/14 (Παραπολιτικά, published 17 Jun and 19 Jun).** Parapolitika `1282934` / `1283111`. Five GPO cards (intention ND 41.9, ΣΥΡΙΖΑ 17.8; estimate card ND 44.5, ΣΥΡΙΖΑ 18.9) and the article text prints «από 12 έως 14 Ιουνίου», but no sample or ταυτότητα is printed in the cards or the text. Left as a gap for that reason.
- **2023-06-22, GPO for Star.** Parapolitika `1284410` reports it as shown on Star on 22 June; Star graphics only.

### Skipped

- Regional GPO polls of the period (Πειραιάς, Αττική, Ανατολική Αττική, January 2023): not national.
- Questions other than the vote (leaders, government type, debate): not stored.

### Format quirks

- The Parapolitika infographics print `Αναποφάσιστοι` as «;» in a yellow bar; the value is read from the label above the bar.
- The estimate on the 22-23 June card is on valid votes, with the last row «Εκτός Βουλής» 9.2 stored as `other`. The 18-19 May «Εκτίμηση ψήφου» card is only a min-max band, so that record has no estimate.

### Sum checks

- All stored sets sum to 100.0 (18-19 May intention; 22-23 June intention and estimate). No failures.

### New keys

- `ethniki_dimiourgia` (Εθνική Δημιουργία, Τζήμερος-Κρανιδιώτης; 18-19 May only).

### Effort

- About 90 fetches (tag pages, 25 Parapolitika articles, Ta Nea, Iefimerida, CNN.gr, Skai, Protothema, Newmoney, Powergame, Wayback CDX for `gpo.gr` and one Parapolitika article, about 40 images). Article discovery and identity-block extraction were scripted; every chart was read by eye.
