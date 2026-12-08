# Report: polls from pollsters' own releases (2026-12-08, GPO and Interview continuations)

Window: fieldwork 2023-06-26 → 2026-12-08. Output: `web/scripts/elections/polls/<pollster>.json` + `.notes.md`. PDFs and slide images stay in the session scratchpad, not in the repo.

The nine background agents from the previous attempt failed, but their JSON files and scratchpads were recovered. The MRB deep pass and the notes/report below were finished in the main session.

## Result

| Pollster | Records | Fieldwork range | Client(s) | Status |
|---|---:|---|---|---|
| Metron Analysis | 35 | 2023-09-26 → 2026-11-17 | MEGA | complete as found |
| Opinion Poll | 30 | 2023-09-26 → 2026-11-13 | ACTION 24, THE TOC, tomanifesto, LIBRE | complete as found |
| MRB | 8 | 2024-01-24 → 2025-12-12 | OPEN TV; own ΤΑΣΕΙΣ | deep pass; 6 polls |
| Alco | 32 | 2023-09-28 → 2026-11-17 | Alpha, Flash.gr, ΕφΣυν | complete as published |
| GPO | 22 | 2024-01-11 → 2026-10-19 | Παραπολιτικά, Flash.gr, iefimerida | eight more releases; 2023 and parts of 2024–2026 still missing |
| Marc | 8 | 2023-11-16 → 2024-06-05 | Πρώτο Θέμα, ANT1 | partial; site has no later vote PDF |
| Interview | 55 | 2023-12-08 → 2026-11-22 | Politic.gr, POLITICAL | 27 later releases added; Dec 2026 lead pending |
| Prorata | 16 | 2023-11-20 → 2026-12-02 | self-funded, Attica TV, ΕφΣυν | as published; 9 intention-only |
| Pulse RC | 20 | 2023-09-27 → 2025-10-20 | ΣΚΑΪ | partial; 12 later releases listed |
| Real Polls | 20 | 2023-11-29 → 2026-11-09 | Documento, Star, Protagon | partial; one side of the pair often missing |
| **Total** | **246** | 2023-09-26 → 2026-12-02 | | 10 pollsters |

Counts are records, not distinct polls: Metron, Opinion Poll, MRB, Prorata and Pulse have separate records for European and parliamentary questions from the same fieldwork.

## GPO continuation (same day)

Eight GPO records added from GPO-branded charts on the Parapolitika article pages, each with a printed ταυτότητα (image or text):

- 2024-04-22, European, n=1,400 — identity printed in the article text. Intention and estimate.
- 2025-01-29, parliament, n=1,000 — ταυτότητα image in the 2025-02-03 article.
- 2025-02-14, parliament, n=1,000 — ταυτότητα image in the 2025-02-19 article.
- 2025-04-30, parliament, n=1,000 — identity printed in the article text.
- 2025-10-11, parliament, n=1,000 — ταυτότητα image; intention and estimate.
- 2025-12-13, parliament, n=1,000 — Βαρόμετρο 2025; intention and estimate.
- 2026-01-15, parliament, n=1,000 — ταυτότητα image; intention and estimate.
- 2026-09-16, parliament, n=1,000 — ταυτότητα image; intention and estimate.

The June 2025 PDF's p.23 intention chart was also read, so `gpo-2025-06-13` now has both intention and estimate instead of estimate only.

GPO now has 22 records. Coverage is 245 of 246 records with 2,499 article links; `real-polls-2023-11-29` is still the only uncovered record. Leads are 240: MRB 76, Marc 61, GPO 50, Pulse 39, Prorata 6, Interview 3, Real Polls 3, Opinion Poll 2.

## Interview continuation (same day)

27 weekly Interview records added from the pollster's presentation PDFs on `interview.com.gr`:

- 2025: 10-08 (n=3,282), 10-28 (n=3,313), 11-10 (n=3,065), 11-24 (n=3,313), 12-08 (n=3,452), 12-19 (n=3,519).
- 2026: 01-12, 01-26, 02-09, 02-23, 03-09, 03-22, 04-06, 04-20, 05-11, 05-25, 06-08, 06-22, 07-06, 07-20, 08-24, 09-01, 09-28, 10-10, 10-25, 11-07, 11-22.

The January–April 2026 decks print both intention and estimate; the May–November 2026 decks print intention only. The 2026 decks introduce `ΕΛΑΣ` and `ΕΛΠΙΔΑ`, and the orange `ΔΗΜΟΚΡΑΤΕΣ` is stored as `dimokrates` while the purple `ΚΙΝΗΜΑ ΔΗΜΟΚΡΑΤΙΑΣ` is `kidi`.

Interview leads fell from 88 to 3. The remaining three name the 2026-12-08 release, for which no presentation PDF was published on the `ereynes-2026` page at scrape time.

## MRB deep pass

The first pass had one poll. This pass found MRB's OPEN TV decks in the `tvopen.gr` press archive: MRB's own slides, with the legal ταυτότητα, hosted by the client. 29 candidate articles were listed; about 340 slide images were OCR'd and read.

Recorded:

- 2024-01-22/24, n=1,000 — parliament and european.
- 2024-02-21/27, n=1,500 — parliament and european (the European estimate slide prints only the first six parties, so `estimate` is null).
- 2024-08-26/30, n=1,611 — parliament.
- 2024-09-30/10-02, n=1,691 — parliament.
- 2025-01-27/29, n=1,000 — parliament.
- 2025-12-04/12, n=2,000 — MRB's own ΤΑΣΕΙΣ December 2025.

Found but not recorded, with reasons in `mrb.notes.md`:

- 2023-09-29, 2023-11-02: no vote table in the published gallery (thematic deck).
- 2024-04-01/03: European-only, split in a way that leaves the intention incomplete.
- 2024-07-11 ΤΑΣΕΙΣ: no fieldwork dates/sample printed.
- 2024-09-13/18 and 2024-12-18: only half of the intention chart is published.
- 2025-03-07: identity slide still says 27-29 Jan 2025 and the figures differ from the 30/01/2025 deck; unresolved.
- 2025-06-26 ΤΑΣΕΙΣ: no fieldwork dates/sample printed.
- 2025-09-18, 2025-10-16, 2026-01-29, 2026-09-17: video-only pages, no slide gallery.

## Pollsters added

- **Alco** (32): Alpha's monthly series plus the 2026 Flash.gr series and the July 2026 Εφημερίδα των Συντακτών release. Alco prints no estimate. May, June and September 2025 were added in the first pass; February, March, November and December 2025, then all 12 releases of 2026, were added in this pass. The series is complete as published: the missing months have no release on the live portfolio or the archived EfSyn page.
- **GPO** (22): 2026 PDFs on iefimerida plus the March 2025 Flash.gr and June 2025 Parapolitika PDFs. The second pass added January 2024 (parliament and European), February 2024 (European), May 2024 (European, n=2,900), November 2024 (parliament), April 2025 (parliament), September 2025 (parliament) and April 2026 (parliament) from GPO chart/table images and GPO's printed ταυτότητα. The continuation added the eight releases listed above and filled the June 2025 intention table. `gpo.gr` stops in 2020; 2023, September–December 2024, July–November 2025 and several 2026 months remain the main gaps.
- **Marc** (8): `marc.gr` has vote PDFs only through June 2024. Later Marc polls are not on the pollster's site.
- **Interview** (55): 27 later presentation PDFs added from `interview.com.gr`: six weekly releases from October–December 2025 and twenty-one from January–November 2026. The January–April 2026 decks print both intention and estimate; from May 2026 the deck prints intention only. The series remains weekly for Politic.gr/POLITICAL.
- **Prorata** (16): quarterly ΣΦΥΓΜΟΣ waves; 7 have an estimate, 9 print intention only.
- **Pulse RC** (20): 18 have both sets; 2 are range-only/no-slide. 12 later releases are listed.
- **Real Polls** (20): weekly for Protagon in 2025-2026, but the intention chart is often only in the Protagon article, which was Cloudflare-blocked for 2026; the estimate chart is often only there for 2025.

## Checks

- Every JSON file validates with `python3 -I`. No duplicate ids, sorted by `fieldworkEnd`, required fields present.
- Sums: every stored intention and estimate is 99.5-101.0, except the known Opinion Poll Jan 2024 estimate (98.5 as printed) and the MRB Feb 2024 European estimate (not stored; the printed top-six sum is 82.7). The GPO April 2025 intention bars sum to 101.0, the GPO September 2026 intention bars to 100.3 and the Interview October 2026 intention bars to 99.6, all as printed.
- Spot checks against PDFs still stand for Opinion Poll Nov 2026, Opinion Poll Oct 2025 and Metron Nov 2026.
- MRB values were read from the slide images and cross-checked against the printed previous-measurement rows (the grey boxes sum to the previous poll's figures).

## Data quirks for the build step

- **Valid-vote basis:** Alpha's Alco charts through May 2026 print the total-sample figure at the base of each bar; that is stored as `intention`, not the bar-top valid-vote figure. From September 2026 (Alpha) and in every 2026 Flash.gr and EfSyn release, the chart prints valid-vote percentages only, so `intention` is the valid-vote distribution and has no `blank_invalid`/`abstain` keys. Six Opinion Poll polls print only the valid-vote chart. Prorata's "Χωρίς Αποχή - Α/Λ" charts exclude abstention/blank from the base. These are flagged in each record's `notes`.
- **GPO 2024–2026:** the records added in this pass come from GPO-branded chart/table images and GPO's printed `tautotita` (or the article's printed identity) on the Parapolitika article pages; no GPO PDF was found for them. The October 2023 PDF has no ταυτότητα, and the November/December 2023 charts have no printed sample, so those are not records.
- **Party key for Κασσελάκης' party:** `kidi` everywhere. The 2026 label "ΔΗΜΟΚΡΑΤΕΣ" is stored as `labels.kidi`, not a new key.
- **Loverdos' ΔΗΜΟΚΡΑΤΕΣ (2024):** `dimokrates`.
- **New keys:** `no_answer`, `symmachia_ellinon`, `elas`, `elpida`, `kosmos`, `patriotes`, `fl`, `dimokrates`.
- **MRB:** `Λευκό / Άκυρο / Αποχή` is one figure, stored as `blank_invalid`. Party bars are logos only.
- **Real Polls:** 2026 records have only `estimate`; 2025 records mostly have only `intention`. The pair is split between the pollster page and the Protagon article.
- **Published dates:** for Opinion Poll this is the site upload date; for MRB it is the broadcast date.


## Ownership and connections (second enrichment pass)

Full note: `docs/prompts/2026-12-08-elections-polls/pollster-ownership.md`. Structured data: `web/scripts/elections/polls/pollsters.meta.json` and `outlets.meta.json`.

The short answer to the OPEN TV / Metron question: **Metron works for MEGA, MRB works for OPEN TV.** Both are client relationships, not ownership. Metron is independent (Fanaras 76%). MRB was RPC/Mavros 56% + WPP 44% until January 2026, when Choose (Giannis Detsis) acquired it.

The useful ownership map is two-layer:

- **Alter Ego (Marinakis):** MEGA, Ta Nea, To Vima, Proto Thema. Clients: Metron (MEGA), Marc (Proto Thema).
- **Wide Media (Bakos/Kaymenakis/Exarchou):** Action 24, Flash.gr, Iefimerida (from Jan 2026). Clients: Opinion Poll (Action 24), GPO (Iefimerida).
- **Antenna (Kyriakou):** ANT1, In.gr. Client: Marc (ANT1).
- **Alafouzos:** Kathimerini, SKAI. Client: Pulse RC (SKAI).
- **Vardinogiannis:** Alpha, Star. Clients: Alco (Alpha), Real Polls (Star).
- **DPG (Giannakopoulos):** Newsbomb. Client: Prorata (one poll).
- **Dimera (Savvidis):** OPEN TV. Client: MRB.

No pollster is owned by one of the ten prototype outlet groups. The edges are commissions, not ownership. The prototype's `elections.json` lists Iefimerida as Marinakis-owned; that is outdated — it passed to Intelext/Wide Media in January 2026.

## Outlet article scrape

Folder: `web/scripts/elections/polls/outlet-articles/`. Counts and method in its README.

- **2,944 poll-related articles** from 8 of the 10 outlets, 2023-06-26 → 2026-12-08.
- Iefimerida 650, Flash.gr 449, In.gr 477, Ta Nea 371, To Vima 378, Naftemporiki 559, Proto Thema 31, Newsbomb 29.
- **1,371** mention a pollster in the title/excerpt; **1,655** have a Greek-scope title.
- `coverage.json` matches 245 of 246 poll records to at least one article (2,499 article links).
- `leads.json` has **240** articles that name a pollster but do not match an existing poll record. The biggest lead sets: MRB 76, Marc 61, GPO 50, Pulse 39, Prorata 6, Interview 3, Real Polls 3, Opinion Poll 2. Alco has no leads left. This is where the missing polls are.
- Kathimerini (403) and ANT1/antenna.gr (no usable poll tag) are not scraped yet.
- **GPO document discovery:** `lead-documents-gpo.json` follows the 157 GPO leads. 82 articles contain at least one GPO chart image (314 images total) and 5 contain a PDF. Three GPO PDFs were downloaded: October 2023 (iefimerida), March 2025 (Flash.gr, fieldwork 6-10 Mar, n=1,100) and June 2025 (Parapolitika FM, n=1,000). The March and June PDFs are text tables; October 2023 is image-only. This is the route to filling the 2023-2025 GPO gap.

## Next candidates

- **Use the leads first.** `leads.json` now has 240 articles. MRB is the biggest set (76), then Marc (61), GPO (50), Pulse (39) and Prorata (6). Interview has only the 2026-12-08 release left (3 articles). Open the article, find the pollster's PDF/image, extract the figures, then add the record. For GPO the remaining leads point at 2023, September–December 2024, June–August and November 2025, and May–June/August–December 2026.
- **Palmos Analysis:** 6-9 national PDFs in 2023-2026 are listed on `palmosanalysis.com`. The vote tables are in PDFs; a first download attempt hit an HTML wrapper, so the file URLs need resolving.
- **RASS:** regularly appears in the November 2026 round-up; its site was not searched yet.
- **Kathimerini and ANT1:** complete the outlet scrape (Kathimerini 403, ANT1 has no usable poll tag).
- **Ownership layer for the page:** two-layer graph (solid ownership, dashed commission). Do not merge the layers; no pollster is owned by an outlet group.

## Handoff

Next session: `docs/prompts/2026-12-08-elections-polls/handoff.md`.

## Committed

- `5eab031` — first poll pass, ownership map and outlet coverage.
- `a043952` — Alco completion and the first eight GPO polls.
- `38f97e7` — this GPO pass: eight more GPO records, the June 2025 intention table, and refreshed coverage/leads.
- `3f9fdb0` — the Interview pass: 27 weekly records from October 2025 to November 2026, plus refreshed coverage/leads.

Nothing has been pushed, and no PR is open for this branch yet. The working tree also has unrelated work in `web/app/**`, `docs/redesign/**` and `docs/prompts/2026-12-08-outlet-group-restyle/`; it was not touched.
