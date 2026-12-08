---
artifact_contract: "ce-handoff/v1"
created_at: "2026-12-08T23:30:00Z"
title: "Εκλογές: 283 poll records; 11 pollsters; 2,739 links; 102 leads"
summary: "The dataset grew from 273 to 283 records. Pulse gained three full decks (Nov 2025, Dec 2025, May 2026). Real Polls gained the missing side of 17 records from the full Protagon report. Palmos entered the dataset with six national polls. GPO gained July 2025. Every record now has a clientSlug, and every client is linked to an outlets.meta.json entry; the owner is null only for THE OPINION (no owner printed) and the self-funded pseudo-outlet. Coverage is 281 of 283 records with 2,739 links; leads stay at 102. The remaining gaps are mostly charts without a printed ταυτότητα."
keywords: ["elections", "ekloges", "polls", "dimoskopiseis", "palmos", "pulse-rc", "real-polls", "gpo", "mrb", "marc", "interview", "prorata", "ownership", "outlets", "clientSlug", "coverage", "leads"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Work the 102 leads, starting with GPO 46 and MRB 34. The full-deck PDF route (the one that cleared Pulse) is the best next step: search the client/news sites for the pollster's own PDF, not only the chart galleries. Then check the remaining Marc 2025-04/05 releases and the Interview December 2026 PDF."
repository: "github.com/vaszafei/apotypos-demo-redesign"
repo_root_sha: "7e07496eb580d9bb6dcf0c9d72f5c103f293bd53"
branch: "claude/analyses-restyle"
head: "7fe9e5e"
---

# Εκλογές: polls, ownership, outlet coverage

## What the user asked

- Original: extract every national Greek poll from the pollsters' own releases, fieldwork **2023-06-26 → 2026-12-08**, both πρόθεση and εκτίμηση, with gaps marked. No Wikipedia, Europe Elects, dimoskopiseis.gr, PolitPro or aggregators. A news article may only help **locate** a release.
- Then: "search deeper for MRB"; "there are more than 3 big polls enterprises"; enrich with the companies behind the pollsters and their links to the outlets; scrape the outlets' poll articles.
- This pass: continue after the 273-record handoff. Add missing national polls, complete one-sided records, link every client to its owner, add `clientSlug`, rebuild coverage/leads, validate and document.

## Current result

| Pollster | Records | Both / intention only / estimate only | First fieldwork | Last fieldwork | Status |
|---|---:|---|---:|---|---|
| Metron Analysis | 35 | 35 / 0 / 0 | 2023-09-26 | 2026-11-17 | complete as found |
| Opinion Poll | 30 | 28 / 2 / 0 | 2023-09-26 | 2026-11-13 | complete as found |
| MRB | 15 | 14 / 1 / 0 | 2024-01-24 | 2026-11-27 | 2023 and parts of 2024–2026 missing |
| Alco | 32 | 0 / 32 / 0 | 2023-09-28 | 2026-11-17 | complete as published; no estimate printed |
| GPO | 24 | 16 / 8 / 0 | 2024-01-11 | 2026-10-19 | July 2025 added; other gaps remain |
| Marc | 18 | 18 / 0 / 0 | 2023-11-16 | 2026-11-11 | several releases still lack a printed ταυτότητα |
| Interview | 55 | 24 / 31 / 0 | 2023-12-08 | 2026-11-22 | Dec 2026 lead pending |
| Prorata | 16 | 8 / 8 / 0 | 2023-11-20 | 2026-12-02 | as published; 8 intention-only |
| Pulse RC | 31 | 28 / 3 / 0 | 2023-09-27 | 2026-11-14 | Nov/Dec 2025 and May 2026 added |
| Real Polls | 21 | 19 / 1 / 1 | 2023-11-29 | 2026-11-09 | 17 one-sided records completed |
| Palmos Analysis | 6 | 5 / 1 / 0 | 2023-12-28 | 2026-03-31 | first records; Apr 2024 has no parliamentary estimate |
| **Total** | **283** | **195 / 87 / 1** | 2023-09-26 | 2026-12-02 | 11 pollsters |

Counts are records, not distinct polls: MRB, Prorata, Metron, Opinion Poll, GPO, Pulse and Palmos have separate European/parliamentary records from the same fieldwork in some cases.

## This pass (+10 records, 17 sides completed)

### Pulse RC (+3)

The full decks were found through news outlets that uploaded Pulse's own PDF, a route the earlier passes had not tried. Each has the printed ταυτότητα on p.1.

- **2025-11-18, n=1,105, ΣΚΑΪ.** 16-18 Nov 2025. `pulserc.gr/1444/`; PDF `ΔΗΜΟΣΚΟΠΗΣΗ-ΣΚΑΪ-PULSE_20.11.25-1.pdf` on debater.gr. Intention p.18, estimate p.19; both 100.0.
- **2025-12-14, n=1,102, ΣΚΑΪ.** 11-14 Dec 2025. `pulserc.gr/1453/`; PDF `…17.12.25-1-1.pdf` on debater.gr. Intention p.16, estimate p.17; both 100.0.
- **2026-05-05, n=1,059, ΣΚΑΪ.** 3-5 May 2026. `pulserc.gr/1531/`; PDF `…07.05.26.pdf` on ieidiseis.gr. Intention p.18, estimate p.19; both 100.0.

### Real Polls: 17 one-sided records completed

The Protagon article linked from each `realpolls.gr/surveys/...` page carries the full Real Polls report. The earlier pass was blocked by Protagon's Cloudflare challenge. This pass read the live image files and the Wayback copy.

- **Nine estimates added** to 2025 intention-only records: 2025-03-10, 2025-04-07, 2025-05-12, 2025-06-16, 2025-07-14, 2025-09-11, 2025-10-20, 2025-11-10 and 2025-12-08.
- **Eight intentions added** to 2026 estimate-only records: 2026-01-12, 2026-02-09, 2026-03-10, 2026-04-20, 2026-05-25, 2026-06-22, 2026-09-21 and 2026-11-09.
- The exact paired image URL is in each record's `notes`. The Karystianou and Tsipras parties in the May/June 2026 charts are stored as `elpida` and `elas` with the printed labels.

Real Polls is now 19 both, 1 intention-only (2024-12-07 Star) and 1 estimate-only (2023-11-29 Documento); those two have no other side in the report.

### Palmos Analysis (+6)

The Palmos yearly lists have six national political studies in the window, each with a printed ταυτότητα.

- **2023-12-28, n=1,200, Ελεύθερος Τύπος.** 20-23 and 27-28 Dec 2023. Intention p.21, estimate p.23.
- **2024-04-04, n=1,008, Ελεύθερος Τύπος.** 1-4 Apr 2024. Parliamentary intention p.18; no parliamentary estimate printed (only the European question has one).
- **2024-09-28, n=1,012, no client printed.** 24-28 Sep 2024. The PDF carries the TVXS logo but no εντολέας. Intention p.39, estimate p.45.
- **2024-12-23, n=1,043, Ελεύθερος Τύπος.** 16-23 Dec 2024. Intention p.10, estimate p.11.
- **2025-11-19, n=1,030, Ελεύθερος Τύπος.** 12-19 Nov 2025. Printed ΠΡΟΘΕΣΗ ΨΗΦΟΥ tables.
- **2026-03-31, n=1,004, THE OPINION.** 26-31 Mar 2026. Intention p.23, estimate p.31.

### GPO (+1)

- **2025-07-23, n=1,000, Παραπολιτικά.** 21-23 July 2025. GPO intention `dimoskopisi.jpg` and estimate `ektimis-psifou.jpg` in the Parapolitika article of 2025-07-28; the article prints the full ταυτότητα. Both 100.0.

### One-sided checks

- **Alco:** all 32 releases print one «Πρόθεση Ψήφου επι των Εγκύρων» chart and no estimate. Nothing to complete.
- **GPO:** the eight intention-only records print no estimate table. Nothing to complete.
- **Interview:** the 17 polls from Dec 2023 to Feb 2025 print the estimate only as a range; the 14 polls from 20 Apr 2026 onward print no estimate page. All 54 PDFs were re-checked.
- **Prorata:** the eight intention-only waves print only the ΣΦΥΓΜΟΣ intention pages.
- **MRB / Opinion Poll / Pulse:** the known range-only/partial cases remain; the missing side is not printed.

## Coverage and leads

- Coverage: **281 of 283 records**, **2,739 article links**. The two uncovered records are `real-polls-2023-11-29` and `marc-2026-02-22`; the latter's Proto Thema article is outside the eight-outlet corpus.
- Leads: **102** articles: GPO 46, MRB 34, Marc 9, Prorata 6, Interview 3, Opinion Poll 2, Real Polls 2. Alco, Metron, Pulse and Palmos have none.
- The state before this pass was 273 records, 271/273 coverage, 2,701 links, 102 leads. The adds cleared their own windows but did not create new leads; the lead count is unchanged.

## Clients and owners

`client` is normalised (`ALPHA` → `Alpha`, `ACTION 24` → `Action 24`, `iefimerida` → `Iefimerida`, `ΠΡΩΤΟ ΘΕΜΑ` → `Πρώτο Θέμα`, the `Αυτοχρηματοδοτούμενη…` variants → `Αυτοχρηματοδοτούμενη`, `ΤΑΣΕΙΣ (MRB's own barometer)` → `ΤΑΣΕΙΣ`). The printed text of the self-funded variants is in the record notes. Every record has `clientSlug`; it is null only for the four Prorata records that print no client.

`outlets.meta.json` has 32 entries: the ten prototype outlets plus every poll client. Twenty-five are used; seven are listed with a reason (`in-gr`, `kathimerini`, `naftemporiki`, `newsbomb`, `tanea`, `tovima`, `vergina-tv`). Group names match `docs/redesign/prototypes/data/ownership.json` where it has one; `appGroup` is set where the working group name differs.

Ownership changes inside the window:

- **Iefimerida:** Christos Raptis → Intelext/Wide Media (Bakos, Kaymenakis, Exarchou), January 2026.
- **OPEN TV:** Dimera/Savvidis. A sale to Dimitris Maris was reported in January 2025 but denied; no completion confirmed.
- **EfSyn:** ΣΥΝΠΕ cooperative → Melissanidis family / Naftemporiki group (51%), final agreement 2025-12-12.
- **Parapolitika:** Kourtakis majority; Wide Media acquired 49% in October 2025.
- **Protagon:** Christos Memis → Giannis Alafouzos / Όμιλος ΣΚΑΪ, 2026-11-03.
- **Attica TV:** ownership stayed with the Municipality of Aspropyrgos; Wide Media managed the news programme until May 2025, then B Spot took the time lease.

Full client/owner table and sources: `report.md`, section "Clients and owners".

## Next session starts here

1. **GPO (46 leads).** Still missing 2023; September–December 2024; August/November 2025; May/August/November/December 2026. The 2026-09-07/08 Star release has charts but no printed ταυτότητα. Try the client PDF route (the Parapolitika/Star PDFs), not only the chart galleries.
2. **MRB (34 leads).** 2023; March–June 2024; November–December 2024; February–August 2025; January/May/October 2026. The 2024-12-18 intention first half and the 2026-05-07 estimate second half are still missing.
3. **Marc (9 leads).** 2025-04-02/03 and 2025-05-17, plus the 2025-09-13 double poll, 2026-06-06 and 2026-07-25. Look for a full ANT1/Πρώτο Θέμα deck with an identity page.
4. **Pulse:** Nov/Dec 2025 and May 2026 are now in. The remaining gaps (Jul–Aug 2024, Aug 2025) appear to have no separate release.
5. **Real Polls:** the Protagon route is now known. Jan–Oct 2024, Jan/Aug 2025 and Jul–Aug/Oct/Dec 2026 had no report on the realpolls page.
6. **Interview 2026-12-08:** reported by Politic.gr, Skai and CNN.gr, but no December PDF on `interview.com.gr/ereynes-2026`; direct probes of the December upload names returned 404.
7. **Palmos/RASS:** Palmos now has 6 records; the other yearly studies are thematic. RASS has no national vote-intention release with a printed ταυτότητα in the window.
8. **Then build the page layer:** compact fixture from results + polls; two-layer ownership/commission graph; coverage overlay; 2–3 Εκλογές mocks.

## Files

```
docs/prompts/2026-12-08-elections-polls/
  prompt.md / prompt-next.md / report.md / handoff.md
  pollster-ownership.md / poll-extraction-brief.md

web/scripts/elections/polls/
  alco.json / gpo.json / interview.json / marc.json
  metron-analysis.json / mrb.json / opinion-poll.json
  palmos.json / prorata.json / pulse-rc.json / real-polls.json
  + .notes.md for each
  pollsters.meta.json / outlets.meta.json
  coverage.json / leads.json
  outlet-articles/ (8 outlets)
```

## Commits (this pass)

- `feb32b9` — three Pulse RC decks.
- `3b13894` — 17 one-sided Real Polls records completed.
- `aae1a0b` — one-sided checks for Alco, GPO, Interview, Prorata.
- `49db006` — owners for all clients; app-group alignment.
- `b50109f` — normalised clients and `clientSlug`; brief updated.
- `5d0d12d` — coverage/leads after Pulse + Real Polls.
- `38c53fa` — six Palmos polls and client outlets.
- `108ab84` — coverage/leads after Palmos.
- `bb59b8a` — GPO July 2025.
- `7fe9e5e` — coverage/leads after GPO July.
- `43d04bd` — report, handoff and ownership notes.
- `1c3f0c3` — corrected both/one-sided total.

Nothing has been pushed, and no PR is open. The unrelated working-tree changes under `web/app/**`, `docs/redesign/**`, `docs/prompts/2026-12-08-outlet-group-restyle/`, `web/scripts/elections/fetch.mjs` and `web/scripts/elections/raw/` were not touched.

## Important data caveats

- **Source rule:** figures only from the pollster's document, with a printed ταυτότητα. A news article may locate a release. The outlet corpus is a locator layer; `coverage.json` and `leads.json` are not figures.
- **Pulse hosts:** the three new PDFs are hosted by debater.gr and ieidiseis.gr; the documents are Pulse's own decks, not the outlets' graphics.
- **Real Polls pairing:** the two sides are two pages of the same Real Polls report; the exact image URL is in each record's notes. Do not read the estimate from a journalist's text.
- **Palmos Sep 2024:** no client is printed; the TVXS logo is not treated as a printed εντολέας.
- **Palmos Apr 2024:** the estimate table is for the European question only; the parliamentary record is intention-only.
- **Party keys:** `kidi` for Κασσελάκης' party (including `ΔΗΜΟΚΡΑΤΕΣ` / `ΔΗΜΟΚΡΑΤΕΣ-ΠΡΟΟΔΕΥΤΙΚΟ ΚΕΝΤΡΟ`); `dimokrates` for Loverdos' 2024 party; `elas`, `elpida`, `symmachia_ellinon`, `kosmos`, `antarsya`, `patriotes`, `fl`. Never store 0 for a party that is not printed.
- **MRB 2025–2026 split charts:** the first image has the seven largest parties; the second has the remainder plus `undecided`/`blank_invalid`. The current fieldwork dates are often the previous-measurement line of the next release.
- **Pulse split charts:** the large lower bar is the current measurement and the small upper box is the previous measurement (the reverse of MRB).
- **`web/public/data/elections.json`** is untracked and its fixture is stale; the web session rebuilds it. Do not edit it here.

## Open decisions

- **GPO 2023/2024:** the charts are readable but most lack a printed sample/method. Keep them as gaps unless a full PDF or identity image is found.
- **MRB partial records:** 2024-12-18 has a complete estimate and half the intention; 2026-05-07 has a complete intention and half the estimate. The task allowed one-sided records with `intention: null`/`estimate: null`; both are still out because the missing side is not published.
- **Palmos Sep 2024 client:** null is correct unless a client-printed version is found.
- **Protagon and the Alafouzos group:** the sale is confirmed; the page's ownership layer should show the 2026-11-03 change, not treat Protagon as independent for the whole window.
- **Attica TV:** ownership is municipal; the Wide Media management is a commission/management edge, not ownership.
