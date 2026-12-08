# Opinion Poll: national vote-intention polls, 2023-06-26 to 2026-12-08

Source: only opinionpoll.gr (release pages and the PDFs they link to). No news sites, Wikipedia or aggregators were used.

## How the releases were found

- `https://opinionpoll.gr/sitemap.xml` (www redirects to the bare domain) lists 97 `/research/<slug>` pages. 45 of them fall in or near the period.
- `https://opinionpoll.gr/research` (the listing page, server-rendered) lists 87 of the same slugs with date, sample and coverage. It adds nothing beyond the sitemap.
- Release page: `https://www.opinionpoll.gr/research/<slug>`. It gives the client, sample, fieldwork dates, method and a JSON-LD `datePublished`, which is stored as `published`. That is the site's upload date and may differ from the TV release date.
- PDF: `https://www.opinionpoll.gr/api/public/research/<slug>/pdf`. All 36 requests returned 200.
- `/trends` has a vote-intention time series with a CSV, but only for the 2026 Action 24 polls. It was used only as a cross-check, never as a source.

## Count

- 30 polls extracted. Fieldwork runs from 2023-09-21/26 (first) to 2026-11-10/13 (last).
- 26 ask the parliament (Βουλευτικές) question.
- 4 ask only about the June 2024 European election: 2024-02-27, 2024-04-10, 2024-05-16 and 2024-06-01. Their `notes` start with `EU-ELECTION QUESTION`, so filter them out of a parliament series.
- Clients: ACTION 24 (27), THE TOC (2024-01), tomanifesto (2024-12) and LIBRE (2025-06).
- 2 polls have no Εκτίμηση: 2024-09-03 and 2024-09-27 (`estimate: null`).
- Method is CATI+CAWI for all 30. The release pages sometimes say only CATI, but every PDF identity page lists about 700 CATI interviews plus about 300 web/online-panel (CAWI) interviews.

## Intention basis (read before using `intention`)

- Usually `intention` is the raw chart: all respondents, including blank/invalid, abstention and undecided.
- 6 polls print no raw chart, only "Επί των εγκύρων" (blank/invalid and abstention removed, undecided kept). In these, `intention` holds the valid-vote chart and has no `blank_invalid` or `abstain` key. The polls are 2023-12-15 and 2025-10-10, plus the 4 EU-election polls. Each record's `notes` says so.
- Most releases also print an "Επί των εγκύρων" chart next to the raw one. It was not stored.
- Estimate labels vary: "Εκτίμηση", "Εκτίμηση ψήφου", "Εκτίμηση (Σενάριο με αναλογική κατανομή των αναποφάσιστων)", "Προσέγγιση εκτίμησης ψήφου…", and from April 2026 "Εκτίμηση με πολυπαραγοντική κατανομή των αναποφασίστων". All of them are stored as `estimate`.

## Newest-release check (2026-12-08)

The research listing and sitemap end with the November 2026 Action 24 poll (10-13 Nov 2026), already recorded. No December 2026 release was published at the time of this pass.

## Gaps

- Months with no national poll on the site: Jul–Aug 2023, Oct 2023, Jul–Aug 2024, Oct 2024, Feb 2025, Apr 2025, Aug 2025, Nov 2025, Feb 2026, Jul–Aug 2026, and Dec 2026 so far. The May 2026 fieldwork (27–29 May) is published as "ΙΟΥΝΙΟΣ 2026".
- 1 poll is known but not released on the site. The EU-election trend tables in the pollster's own June 2024 PDF list an estimate dated 22/04/2024 (ΝΔ 33.2, ΣΥΡΙΖΑ 15.1, ΠΑΣΟΚ 12.0), and no release page exists for it. It was not extracted: the only source would be a column in another poll's trend table.
- No poll was found but left unreadable.

## Skipped (in range, with reason)

- Thematic, no vote question:
  - `ereyna-action24-panepistimia` (Mar 2024)
  - `ereyna-gia-proedro-dimokratias-ianoyarios-2025`
  - `ereyna-diethneis-exelixeis-liberal-maios-2026`
  - `ereyna-koinis-gnomis-kentrodexia-stin-ellada` (Liberal, Jul 2026)
  - `ekpaideytiki-metarrythmisi-ethniko-apolytirio-noemvrios-2026` (Ε.Ε.Α.)
- Not the general population: `ereyna-liberal-neoi-17-30-noemvrios-2026` (ages 17–30 only, CAWI; it has vote-intention pages).
- Regional or municipal:
  - `ereyna-action-24-attikis-oktovrios-2026` (Attica region)
  - `ereyna-dimos-athinas-septemvrios-2025-politikal`
  - `ereyna-dimos-thessalonikis-iefimerida-2025`
  - `ereyna-gia-to-metro-thessalonikis-noemvrios-2024`
  - `ereyna-eea-noemvrios-2023` (Attica)
  - `ereyna-gia-thn-agora-akiniton-tis-opinion-poll-noemvrios-2023`
  - `dimos-korinthoy-okt-2023-super-tv-korinthoy`
  - `dimos-voloy-septemvrios-2023-thenewspaper-gr`
  - `ereyna-dimos-thessalonikis-septemvrios-2023-theopinion-gr`
  - `ereyna-stin-thessaloniki-tis-opinion-poll-gia-politic-gr`
  - `ereyna-dimos-agias-varvaras-ioylios-2023-otamagazine-gr`
  - `ereyna-nayplieon-ioynios-2023-super-tv`
- Business surveys: `ereyna-gia-vea-fevroyarios-2025` and `ereyna-eea-fevroyarios-2025`.
- Duplicate: `panelladiki-politiki-ereyna` has the same fieldwork as `ereyna-action-24-ioynios-2026` and no PDF. The latter was used.

## Format quirks

- The PDFs are slide decks exported from PowerPoint or Impress. The vote question sits near the end, as 3D bar charts: raw, then επί των εγκύρων, then Εκτίμηση, often followed by a trend table and, in 2026, a seat table.
- The numbers are in the text layer, but the party labels are rotated, so `pdftotext` scrambles them. Method: script the numbers sorted by x position from `pdftotext -bbox`, then read the label order by eye from a 60 dpi render.
- Some charts split values across two lines ("23," / "9"), so the script misses them: 2024-09-27, 2024-12-13, 2025-05-02 and 2025-09-10. Those were read fully by eye.
- `ereyna-maios-action-24` (2024-05-16) is image-only (TV graphics). The parties appear as logos, so its labels are written as "… (logo)". The figures were read by eye, and the identity page was OCRed with tesseract.
- Labels change over time:
  - ΠΑΣΟΚ-ΚΙΝΑΛ, later ΠΑΣΟΚ.
  - ΕΛΑΣ / ΕΛ.Α.Σ.
  - ΕΛΠΙΔΑ ΓΙΑ ΤΗΝ ΔΗΜΟΚΡΑΤΙΑ / ΕΛΠΙΔΑ.
  - Kasselakis' party: "ΚΙΝΗΜΑ ΔΗΜΟΚΡΑΤΙΑΣ" until Jan 2026, then "ΔΗΜΟΚΡΑΤΕΣ" from Mar 2026. It is mapped to `kidi` because the pollster's own trend table lists the same values as ΚΙΝΗΜΑ ΔΗΜΟΚΡΑΤΙΑΣ. This differs from the 2024 `dimokrates` key (Loverdos' party).
- 2024-01-12 prints one bar "ΑΝΑΠΟΦΑΣΙΣΤΟΙ - ΔΓ/ΔΑ", stored as `undecided`.
- 2023-09 to 2023-12 print a separate ΔΓ/ΔΑ bar, stored as `no_answer`.
- 2026-01: the site says fieldwork 14–14 Jan, but the PDF says 14–16 Jan. The PDF was used.
- 2025-09: the trend table on PDF p. 36 gives ΜΕΡΑ 25 = 5,0, while the chart has ΜΕΡΑ25 3.4 and ΑΛΛΟ 5.0. The chart values were kept.
- Fieldwork for 2024-12 (tomanifesto) and 2025-05 (varometro) comes from the PDF identity page, because the site page has none.

## Sum check (98–102)

- All intention sums are between 99.9 and 100.2.
- 1 estimate fails: 2024-01-12 (THE TOC) sums to 98.5 as printed. That is just outside the 98–102 range, and the bars were re-read by eye.

## New party keys

- `dimokrates`: ΔΗΜΟΚΡΑΤΕΣ, Loverdos (2024).
- `symmachia_ellinon`: ΣΥΜΜΑΧΙΑ ΕΛΛΗΝΩΝ (Oct 2026 on).
- `no_answer`: a separate ΔΓ/ΔΑ bar (not a party).

## Effort

- About 95 HTTP requests, at about 1 per second:
  - sitemap: 3
  - listing, trends and newsroom pages: 4
  - release pages: 51
  - PDFs: 36
- Scripted: slug discovery, page metadata (dates, sample, client, `datePublished`), PDF text and bbox extraction, numbers in x order with sums, method from the identity pages, and building the JSON with the sum checks.
- Manual (by eye): party label order for every poll, from about 25 rendered images. That means 1–2 images per poll, or stacked crops for polls with the same layout. 5 polls were read fully by eye (split labels or the image-only PDF).
- Wall time: about 45 minutes. The manual label reading is the bulk of it, roughly 1 minute per poll once the layout is known. Pollsters that publish clean PDF tables would be much faster. Image-only TV graphics, like May 2024, are the slow case.

## Lead check (2026-12-08, third pass)

- Both remaining leads are the September 2023 Thessaloniki mayoral race (Angeloudis vs Zervas), a local survey. Not a national vote-intention record.
- Count remains 30 records (2023-09-26 → 2026-11-13).
