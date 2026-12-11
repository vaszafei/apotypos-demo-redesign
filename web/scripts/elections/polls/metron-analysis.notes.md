# Metron Analysis polls: notes

Generated 2026-12-08. Window: fieldwork from 2023-06-26 to 2026-12-08. Source: metronanalysis.gr only.

## How the releases were found

- `https://metronanalysis.gr/wp-json/wp/v2/posts?after=2023-06-01T00:00:00&per_page=100` gave all 62 posts since June 2023 (one page). `sitemap_index.xml`, `post-sitemap.xml` (318 posts total) and the category list (`/category/surveys/2023/` 20, `/2024/` 15, `/2025/` 12, `/2026/` 13) agree with it.
- `/wp-json/wp/v2/media?media_type=application&after=2023-06-01...` listed 61 PDFs. Two of them (`dlm_uploads/2026/05/pub977.pdf`, `pub990.pdf`) are not linked from any post. They are 2005 archive reports, so I skipped them.
- The `/metron-polls/` page is a services page with no list of polls.
- Each release is a post. The PDF is not in the post content. It is a Download Monitor link in the page template: `href="/download/<id>/"`. `documentUrl` is `https://metronanalysis.gr/download/<id>/`, which serves the PDF as an attachment.
- The main series is **Metron Forum** (monthly, "Συνδρομητική έρευνα", "Συντάχθηκε για το MEGA"). The posts are titled `Metron Forum – <Μήνας> <Έτος>`. These posts are the polls, not events.
- Candidate list and download table are in the scratch folder (`candidates.tsv`, `downloads.tsv`, `candidates-included.txt`).

## Count

- **35 national polls extracted**, all with intention and estimate. First fieldwork end is 2023-09-26 (21-26/09/2023). Last fieldwork end is 2026-11-17 (11-17/11/2026).
- 33 are monthly Metron Forum releases for MEGA. The other 2 are the final Euro 2024 pre-election survey (28/05-05/06/2024, for MEGA) and the "Κομματικό Σύστημα" survey (13-23/09/2024).
- **5 polls ask about the European Parliament election, not the parliamentary one**: Forum Feb, Mar, Apr and May 2024, plus the final Euro survey. Their PDFs have no parliamentary vote question. Each record says so in `notes`. Filter them out if you only want Βουλευτικές.

## Newest-release check (2026-12-08)

The WordPress REST API's newest post is 2026-11-23 (the 11-17 Nov 2026 poll, already recorded). No December 2026 release was published at the time of this pass.

## Gaps

- No poll for July and August in 2023, 2024, 2025 or 2026. Metron Forum takes a summer break. The June 2024 Forum fieldwork ran until 01/07/2024.
- July to mid-September 2023: the only releases are two SYRIZA leadership polls (see Skipped). Neither has a vote-intention question.
- December 2026: no release yet (the latest post is 2026-11-23).
- The site only covers Metron's own MEGA series and a few other studies. Any Metron polls for other clients that the site does not post are not covered. I did not use news sites to look for them.
- I found no poll that I could not read.

## Skipped (in the window, not national vote-intention polls)

- 2023-06-23 final 2023 estimate (fieldwork 21-23/06/2023), 2023-06-26 Forum June 2023 (15-21/06/2023): fieldwork before the window.
- 2023-06-25 and 2024-06-09 joint exit polls: exit polls, not opinion polls.
- 2023-07 SYRIZA succession poll for Βήμα (18-20/07/2023) and 2023-09 SYRIZA succession poll for MEGA (11-13/09/2023): leadership questions only, no party vote intention.
- 2023-10 and 2025-03 and 2026-05 "Κύκλος Ιδεών / Η Ελλάδα μετά" presentations: thematic.
- 2024-06 Euro "επόμενη μέρα" for the Tsipras Institute (10-12/06/2024): thematic, no vote intention.
- 2024-09-25 PASOK leadership debate poll: no vote intention.
- 2025-06 Brain Drain (in.gr), 2026-03 AI survey: thematic.
- 2026-09 "Διάλογοι για την Αθήνα" survey for Alter Ego (23-28/09/2026): national sample but thematic (about Athens), no vote intention.
- 2026-10 "Προβλήματα καθημερινότητας" for Mega Radio (07-10/10/2026): thematic, no vote intention.
- Monthly "Metron Forum" posts in category "Σχολιασμός αποτελεσμάτων" (e.g. "Στη σκιά του πολέμου", March 2026): commentary on a poll that is already included.

## Format quirks

- Intention: a bar chart titled "Πρόθεση ψήφου στις Βουλευτικές εκλογές", with the question "Και αν είχαμε την επόμενη Κυριακή Βουλευτικές εκλογές τι θα ψηφίζατε;" (spontaneous). The values are text in the PDF, but the party names are **logo images**. A row of last month's values sits above the bars.
- Estimate: a text table titled "Εκτίμηση ψήφου – 95% διάστημα εμπιστοσύνης", with party names in capitals. I took the "Εκτίμηση" column. `labels` come from this table, which has the only printed party names. `other` in the intention is "Λοιπά". `other` in the estimate is "ΑΛΛΟ".
- Non-party categories: "Άκυρο-Λευκό" goes to `blank_invalid`, "Δε θα ψηφίσουν" to `abstain`, "Αναποφάσιστοι" to `undecided`, and "ΔΑ" to `no_answer` (new key). The chart also prints a box "Αδιευκρίνιστη ψήφος: x". It equals undecided + ΔΑ, so it is not stored.
- Some parties appear in the estimate but not in the intention chart, where they are inside "Λοιπά" (ΚΟΣΜΟΣ, ΑΝΤΑΡΣΥΑ in some months, ΠΑΤΡΙΩΤΕΣ, ΔΗΜΟΚΡΑΤΕΣ-ΠΡΟΟΔΕΥΤΙΚΟ ΚΕΝΤΡΟ). Each record's `notes` says which.
- November 2023 to January 2024 use decimal points ("30.5") instead of commas.
- September 2026: the estimate rows for Κ.Κ.Ε and ΔΗΜΟΚΡΑΤΕΣ-ΠΡΟΟΔΕΥΤΙΚΟ ΚΕΝΤΡΟ wrap onto two lines in the text layer, so I read them by hand.
- Method: every release says "Συνδυασμός Computer Assisted Telephone & Web Interviews" (or "Τηλεφωνική & Online έρευνα" from September 2026), so all are `CATI+CAWI`.
- From October 2025 the releases also cross-tab intention by how likely people are to back a possible party of Tsipras, Samaras or Karystianou. They give no scenario vote shares, so there is nothing to put in the record. Each record's `notes` has one line about it.

## Sum check

- All 35 intention sets sum to 100.0.
- All 35 estimate sets sum to 100.0, except September 2024 Forum (99.8, rounding as printed).
- No poll is outside 98–102.
- Cross-check: for each release, the "last month" row of the next release matches the values I extracted. The only differences come from categories merged into Λοιπά or a different baseline month.

## New party keys

- `no_answer`: ΔΑ (δεν απαντώ), kept apart from `undecided`.
- `dimokrates`: ΔΗΜΟΚΡΑΤΕΣ / ΔΗΜΟΚΡΑΤΕΣ-ΑΝΔΡΕΑΣ ΛΟΒΕΡΔΟΣ (2024).
- ΔΗΜΟΚΡΑΤΕΣ-ΠΡΟΟΔΕΥΤΙΚΟ ΚΕΝΤΡΟ (2026) is stored under `kidi` (Κασσελάκης' party under its 2026 name; set in the shared brief). The agent first keyed it `dimokrates_pk`; the label keeps the printed name. Loverdos' 2024 ΔΗΜΟΚΡΑΤΕΣ stays `dimokrates`.
- `kosmos`: ΚΟΣΜΟΣ. `antarsya`: ΑΝΤΑΡΣΥΑ. `patriotes`: ΠΑΤΡΙΩΤΕΣ. `symmachia_ellinon`: ΣΥΜΜΑΧΙΑ ΕΛΛΗΝΩΝ (from October 2026).
- `elpida` = "ΕΛΠΙΔΑ ΓΙΑ ΤΗ ΔΗΜΟΚΡΑΤΙΑ" (from May 2026). `elas` = "ΕΛΑΣ" (from May 2026). `kidi` = "ΚΙΝΗΜΑ ΔΗΜΟΚΡΑΤΙΑΣ" (November 2024 to February 2026).

## Effort

- About 125 HTTP requests at about 1 per second: 7 sitemaps, listing and REST calls, 52 post pages, 55 PDF downloads (including 2 archive PDFs), plus a few probes.
- Scripted: listing via the REST API, PDF links from the post HTML, `pdftotext -layout` for the dates and sample, `pdftotext -bbox` for the intention values sorted by x position, the estimate table parse, sum checks, the cross-check against the next release, and the JSON build.
- Manual (by eye): I looked at 25 of the 35 intention charts as PNGs to map the logo order to parties and to confirm which parties are missing from the chart. The other 10 follow the estimate-table order, and their bar counts fit. I also fixed one estimate table by hand (September 2026) and wrote the per-poll notes.
- Time: about 15 minutes of wall-clock time. A pollster with the same kind of structured PDFs would take about the same. Image-only releases would need much more manual reading.

## Stage 1 (2023-01 to 2023-06-25)

Added 2026-12-11. Window for this section: fieldwork from 2023-01-01 to 2023-06-25. Source: metronanalysis.gr only (same pattern as above: post page, then `https://metronanalysis.gr/download/<id>/`).

- **Sources:** `wp-json/wp/v2/posts?after=2022-12-15&before=2023-07-05` gave 22 posts; `wp-json/wp/v2/media` (PDFs, Nov 2022 to Jul 2023) agrees. 18 PDFs downloaded. Posts dated 2023-01-13 to 2023-01-17 titled Metron Forum Jan, Mar, May, Sep and Nov 2022 are back-filled 2022 releases (fieldwork in 2022): left for the 2022 stage. The Wayback CDX for `metronanalysis.gr` (Feb to Apr 2023) shows no other release page.
- **Count:** 10 polls, all `pollster-site`, all `question: "parliament"`, intention and estimate in each. Fieldwork ends from 2023-01-17 to 2023-06-21. By client: MEGA 8 (Forum Jan, Mar 22-28, Apr 25-May 2, Jun 15-21, plus the Tempi special 07-13/03, the 04-11/05 pre-election survey, 25-30/05 and 07-10/06); To Vima 2 (19-20/04 and 09-15/06, "Βήμα της Κυριακής"; the PDF Ανάθεση line is Alter Ego Media, its cover says Βήμα της Κυριακής).
- **Gaps (known polls with no usable document, no figures recorded):**
  - February 2023 Metron Forum wave for MEGA: fieldwork dates and sample unknown. Seen only as the "Φεβρουάριος 2023" comparison row in Metron's own March 2023 special PDF (download 8293) and as the "Φεβ-23" point in its time series. No post or PDF exists on the site, and the Wayback copy of 2023-03-20 shows the January release as the newest. I did not use the row's figures.
  - Metron poll for MEGA published 2023-05-19 (seen on tovima.gr and tanea.gr, both 2023/05/19, as a "Mega Γεγονότα" item): not on the site; Metron's own June PDFs list only one May wave (04-11/05). No dates or sample printed in anything I could use.
  - No poll in about 12 May to 24 May and 11 to 24 June besides the two above: Metron's own releases run 04-11/05, 25-30/05, 07-10/06, 09-15/06 (Βήμα) and 15-21/06.
- **Skipped:**
  - Final pre-election estimate (fieldwork 21-23/06/2023, 1,219 respondents, posted 2023-06-23; download 8445): the two-page PDF prints only the 95% lower and upper bounds, no point estimate and no intention. A band is not a point estimate.
  - Joint exit polls of 21/05 and 25/06/2023.
  - "Πανελλαδική έρευνα για την ασφάλεια στο διαδίκτυο" (10-18/04/2023): thematic.
  - SYRIZA succession survey for Βήμα (commentary post of 2023-04-23, no PDF): leadership questions only. The two other commentary posts (2023-04-23 and 2023-06-19) have no PDF and are comments on polls already recorded.
- **Format quirks:** the intention charts print parties as logos only. Order was read from the logos and matched to the estimate table (each record says so). The March 28 PDF has only the estimate bar chart (logos), no confidence-interval table, so its labels are the text inside the logos. The charts print bar values with decimal points from April 2023 and with commas before. A "*" box means below 0.1% or not shown in the previous row; it was not stored. "Αδιευκρίνιστη ψήφος" equals undecided plus ΔΑ and is not stored. Seat estimates in the PDFs are not stored.
- **Sum check failures:** none. All 10 intention sets and all 10 estimate sets sum to 100.0. Cross-check: the "previous wave" boxes of each PDF match the intention values extracted from the earlier wave (Mar 28 to Apr 20, Apr 20 to May 2, 25-30/05 to 07-10/06, 07-10/06 to 09-15/06, 09-15/06 to 15-21/06).
- **New keys:** `ellines` (ΕΛΛΗΝΕΣ, Εθνικό Κόμμα logo; appears Jan to Apr 2023) and `ethniki_dimiourgia` (ΕΘΝΙΚΗ ΔΗΜΙΟΥΡΓΙΑ; estimate in Jan, Apr and May 2023, intention in the 04-11/05 poll). Other keys already exist (`antarsya`, `niki`, `plefsi`, `spartiates`, `mera25`). New `clientSlug` use: `tovima`.
- **Effort:** about 55 requests (2 REST list calls, 4 listing calls for older posts, 22 post pages, 18 PDFs, 1 CDX call, 2 page fetches and 3 searches used only to locate the gaps). Scripted: listing, PDF download, `pdftotext -layout`, sum checks, JSON insertion as text (one-decimal numbers kept as printed). By eye: all 10 intention charts (PNG at 70 dpi) and the March 28 estimate chart. About 25 minutes wall-clock.
