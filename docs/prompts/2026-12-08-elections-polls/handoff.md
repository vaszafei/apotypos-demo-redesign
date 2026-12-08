---
artifact_contract: "ce-handoff/v1"
created_at: "2026-12-08T20:15:00Z"
title: "Εκλογές: 273 poll records; Marc 18; 2,701 links; 102 leads"
summary: "Nine Marc records were added, each with a printed ταυτότητα: Jan 2025, Oct 2025, Nov 2025, Feb 2026, April 2026 and June/Sept/Oct/Nov 2026. Six came from the full ANT1 deck on Enikos; three from Marc's Πρώτο Θέμα PDFs on Proto Thema. Coverage is 271 of 273 records with 2,701 links. Leads fell from 146 to 102: GPO 46, MRB 34, Marc 9, Prorata 6, Interview 3, Opinion Poll 2, Real Polls 2. The next session should start with GPO and MRB; Marc has 9 left."
keywords: ["elections", "ekloges", "polls", "dimoskopiseis", "metron-analysis", "opinion-poll", "mrb", "alco", "gpo", "interview", "parapolitika", "marc", "prorata", "pulse-rc", "real-polls", "ownership", "outlets", "coverage", "leads"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Work the 102 leads: GPO 46 and MRB 34 are the biggest sets. Marc has 9 left after the Enikos/Proto Thema pass. Then check Pulse and Interview gaps, and build the two-layer ownership/commission view for the Εκλογές page."
repository: "github.com/vaszafei/apotypos-demo-redesign"
repo_root_sha: "7e07496eb580d9bb6dcf0c9d72f5c103f293bd53"
branch: "claude/analyses-restyle"
head: "f8766d5"
---

# Εκλογές: polls, ownership, outlet coverage

## What the user asked

- Original: extract every national Greek poll from the pollsters' own releases, fieldwork **2023-06-26 → 2026-12-08**, both πρόθεση and εκτίμηση, with gaps marked. No Wikipedia, Europe Elects, dimoskopiseis.gr, PolitPro or aggregators. A news article may only help **locate** a release.
- Then: "search deeper for MRB" and "there are more than 3 big polls enterprises".
- Then: enrich the data with **the companies behind the pollsters and whether they are connected to the groups we have**, and scrape **our outlets' articles about polls**.
- Then: "yes" to continue with GPO/Alco from the leads.
- Then: finish GPO and Interview from the leads, and update the handoff.
- This session: continue after the 264-record handoff. Work **Marc** first via the full Enikos deck, then the GPO/MRB/Pulse/Interview gaps, verify the small lead sets, rebuild coverage/leads, validate, and update the docs.

## Current result

| Pollster | Records | First fieldwork | Last fieldwork | Status |
|---|---|---:|---|---|
| Metron Analysis | 35 | 2023-09-26 | 2026-11-17 | complete as found |
| Opinion Poll | 30 | 2023-09-26 | 2026-11-13 | complete as found |
| MRB | 15 | 2024-01-24 | 2026-11-27 | seven later releases added; 2023 and parts of 2024–2026 still missing |
| Alco | 32 | 2023-09-28 | 2026-11-17 | complete as published |
| GPO | 23 | 2024-01-11 | 2026-10-19 | June 2026 added; 2023 and parts of 2024–2026 still missing |
| Marc | 18 | 2023-11-16 | 2026-11-12 | nine later releases added; several releases still lack a printed ταυτότητα |
| Interview | 55 | 2023-12-08 | 2026-11-22 | Dec 2026 lead pending |
| Prorata | 16 | 2023-11-20 | 2026-12-02 | as published |
| Pulse RC | 28 | 2023-09-27 | 2026-11-14 | January and seven later 2026 releases added; Nov/Dec 2025 and May 2026 still missing |
| Real Polls | 21 | 2023-11-29 | 2026-11-09 | November 2024 added; some polls have only one side of the pair |
| **Total** | **273** | | | 10 pollsters |

Counts are records, not distinct polls: MRB and Prorata have separate European/parliamentary records from the same fieldwork; Metron, Opinion Poll, GPO and Pulse also have EU records.

## Third pass (this session)

### Marc (+9)

Nine Marc records added from full Marc presentations, each with a printed ταυτότητα:

- 2025-01-13, n=1,198 — 7-10 Jan 2025, CATI, ±2.8%. Identity `dimoskopisi-marc.jpg`.
- 2025-10-20, n=1,107 — 13-17 Oct 2025, CATI, ±2.9%. Identity `00-tautotita-1.png`.
- 2026-06-30, n=1,239 — 23-28 June 2026, CATI, ±2.8%. Identity `dimoskopisi-marc-tautotita.png`.
- 2026-09-17, n=1,272 — 14-16 Sept 2026, CATI, ±2.8%. Identity `1_tautotita.png`.
- 2026-10-15, n=1,209 — 12-14 Oct 2026, CATI+CAWI, ±2.8%. Identity `02-tautotita-dhmoskophsh.png`. The estimate is a printed range; the middle value is stored.
- 2026-11-12, n=1,218 — 9-11 Nov 2026, CATI+CAWI, ±2.8%. Identity `00-tautotita-v2-0-00-02-00.png`.
- 2025-11-30, n=1,252 — 18-26 Nov 2025, CATI+CAWI, ±2.9%. Πρώτο Θέμα PDF on Proto Thema, identity p.2.
- 2026-02-22, n=1,314 — 9-18 Feb 2026, CATI+CAWI, ±2.7%. Πρώτο Θέμα PDF on Proto Thema, identity p.2.
- 2026-05-03, n=1,141 — 23-28 April 2026, CATI+CAWI, ±2.9%. Πρώτο Θέμα PDF on Proto Thema, identity p.2.

The previous pass checked Iefimerida, Flash.gr and Naftemporiki but not Enikos. Enikos republishes the complete Marc/ANT1 slide set, including the identity page; Proto Thema hosts Marc's own Πρώτο Θέμα PDFs with the identity on p.2. Marc is now at 18 records, 2023-11-16 → 2026-11-12.

### Lead checks (no new records)

- **GPO 2026-09-07/08, Star Channel.** Star.gr carries the GPO/Star intention and estimate charts (`727489`) but no printed ταυτότητα. GPO stays at 23.
- **MRB 2024-12-18 and 2026-05-07.** Each still has only one complete side of the pair; left out rather than stored one-sided. MRB stays at 15.
- **Pulse.** No deck with a printed ταυτότητα for Nov/Dec 2025 or May 2026. Pulse stays at 28.
- **Interview.** The 2026-12-08 release is still absent from `ereynes-2026`; the newest PDF is November 2026. The three 2023 leads are a party-primary and two local races. Interview stays at 55.
- **Prorata / Opinion Poll / Real Polls.** The remaining leads are local, party-primary or thematic, not national vote-intention records. Counts stay 16 / 30 / 21.

## Earlier continuation (previous session)

### MRB (+7)

- 2025-09-17, n=1,000 — OPEN TV. Iefimerida images `13A/13B` (intention) and `14A/14B` (estimate). Previous measurement 26-28 May 2025.
- 2025-10-15, n=1,000 — OPEN TV. Naftemporiki images `mrb_prothesi1/2` and `mrb_anagogi1/psifou`. Previous measurement 15-17 Sep 2025.
- 2025-11-20, n=1,000 — OPEN TV. Iefimerida `09A/09B` and `10A/10B`. Fieldwork 18-20 Nov 2025 from the client coverage.
- 2026-03-18, n=1,000 — OPEN TV. Iefimerida `12A/12B` and `13A/13B`. Fieldwork 16-18 Mar 2026 from the client coverage.
- 2026-07-03, n=2,000 — ΤΑΣΕΙΣ July 2026. Naftemporiki `prothesi_psifou.jpg` and `ektimisi-psifou.webp`; dates and N printed on the slides.
- 2026-09-16, n=1,000 — OPEN TV. Iefimerida `11A/11B` and `12A/12B`. Fieldwork 14-16 Sep 2026 from the client coverage.
- 2026-11-27, n=2,000 — ΤΑΣΕΙΣ December 2026. Real.gr section 08 PDF (`2026/12/8.pdf`), with the vote charts, margin-of-error table and political-profile pages.

MRB is at 15 records. The 2024-12-18 deck still has only the second half of the intention chart; the estimate is complete but the record is left out until the first half is found. The 2026-05-07 charts are complete for intention but the estimate second half is not published.

### Marc (+1)

- 2024-10-26, n=1,112 — ANT1. Iefimerida Marc deck (`marc-prothesi/1`, `marc-ektimisi/1`) plus the printed `marc-tautotita.jpg`: fieldwork 22-26 Oct 2024, CATI and online panel.

Later Marc releases were found as Marc-branded charts on client sites, but none of the checked articles carried a printed ταυτότητα at that point. The complete Sept 2026 charts and the client-reported fieldwork dates were not enough: sample and method are not printed. They stayed leads until the Enikos pass above.

### Pulse RC (+7)

- 2026-03-10, n=1,056 — intention and estimate; ταυτότητα printed on the chart footer.
- 2026-03-31, n=1,018 — second March release; intention and estimate.
- 2026-05-31, n=1,108 — 27-31 May fieldwork; intention and estimate.
- 2026-07-07, n=1,126 — dates and sample from the Pulse release note.
- 2026-09-15, n=1,106 — intention only; the estimate chart was published for only the first eight parties.
- 2026-10-20, n=1,107 — intention and estimate.
- 2026-11-14, n=1,109 — intention and estimate; estimate sums to 99.5 as printed.

Pulse is at 27 records after the first Pulse pass; the January 2026 add below brings it to 28. Nov/Dec 2025 and May 2026 still need a deck with a printed ταυτότητα.

### Other leads (+3)

- **GPO 2026-06-25, n=1,000, Παραπολιτικά.** GPO/Parapolitika chart hosted by Iefimerida and Flash.gr, with the printed ταυτότητα: 23-25 June 2026, 65% CATI / 35% online, ±2.95%. Intention 100.5 and estimate 100.0 as printed.
- **Pulse 2026-01-19, n=1,123, ΣΚΑΪ.** Full Pulse deck on Ta Nea (`pulse-dimoskopisi-22/23.webp`), footer ταυτότητα 16-19 January 2026. Intention and estimate both 100.0. This clears the last Pulse lead.
- **Real Polls 2024-11-13, n=1,759, ALPHA.** Iefimerida gallery with intention (`real-poll3.png`), estimate (`real-poll1.png`) and the printed `real-poll8.png` ταυτότητα: 12-13 Nov 2024, telephone interviews, ±3%. Estimate 99.7 as printed.

GPO is at 23, Pulse at 28 and Real Polls at 21. The remaining Prorata, Interview, Opinion Poll and Real Polls leads are local/party-primary or thematic surveys, not national vote-intention polls.

### Coverage and leads

- Coverage: **271 of 273 records**, **2,701 article links**. `real-polls-2023-11-29` and `marc-2026-02-22` are uncovered; the latter because the Proto Thema article is outside the 8-outlet corpus, not because the record lacks a document.
- Leads: **102** articles nested under the eight scraped outlets, still naming a pollster but outside every matching poll window:
  - GPO 46, MRB 34, Marc 9, Prorata 6, Interview 3, Opinion Poll 2, Real Polls 2.
- The lead drop (146 → 102) is from the nine new Marc windows. GPO is now the biggest set. Pulse has no leads left.

## Previous work carried forward

- **MRB deep pass:** MRB's OPEN TV decks in the `tvopen.gr` press archive. The 2024 and January 2025 decks include the vote charts and the legal ταυτότητα; later OPEN TV pages are video-only.
- **Ownership map:** `pollsters.meta.json`, `outlets.meta.json`, `pollster-ownership.md`. Key correction: **Metron works for MEGA, MRB works for OPEN TV**. No pollster is owned by one of the ten prototype outlet groups; the links are commissions or “same group as the client”.
- **Iefimerida correction:** the prototype had Iefimerida as Marinakis-owned. It passed to **Intelext/Wide Media (Bakos, Kaymenakis, Exarchou) in January 2026**. Corrected in `web/public/data/elections.json`; that file is **not tracked by git**, so the change is local.
- **Outlet article corpus:** 2,944 poll-related articles from 8 of the 10 outlets:
  - Iefimerida 650, Flash.gr 449, In.gr 477, Ta Nea 371, To Vima 378, Naftemporiki 559, Proto Thema 31, Newsbomb 29.
- **GPO document discovery:** `lead-documents-gpo.json` follows the pre-continuation GPO leads. It still contains 157 articles; it is a discovery artifact, not a live index of the 46 current GPO leads.
- **Interview:** 55 weekly records through 2026-11-22. The 2026-12-08 release is still a gap; the newest presentation PDF is November 2026.

## Files

```
docs/prompts/2026-12-08-elections-polls/
  prompt.md
  prompt-next.md              <- the prompt for the next session
  report.md
  pollster-ownership.md
  poll-extraction-brief.md
  handoff.md                  <- this file

web/scripts/elections/polls/
  alco.json / alco.notes.md
  gpo.json / gpo.notes.md
  interview.json / interview.notes.md
  marc.json / marc.notes.md
  metron-analysis.json / metron-analysis.notes.md
  mrb.json / mrb.notes.md
  opinion-poll.json / opinion-poll.notes.md
  prorata.json / prorata.notes.md
  pulse-rc.json / pulse-rc.notes.md
  real-polls.json / real-polls.notes.md
  pollsters.meta.json
  outlets.meta.json
  coverage.json
  leads.json
  lead-documents-gpo.json
  outlet-articles/
    index.json
    iefimerida.json
    flash.json
    in-gr.json
    tanea.json
    tovima.json
    naftemporiki.json
    protothema.json
    newsbomb.json
    README.md
```

The first pass is `5eab031`; the Alco/GPO continuation is `a043952`; the second GPO pass is `38f97e7`; the Interview pass is `3f9fdb0`; the MRB/Marc/Pulse pass is `0d89155`, `f88fa7b`, `abe77ca`, `ea631e6`, `7a2b369`; the later adds are `0fbef40` (GPO June 2026), `758a29a` (Pulse January 2026), `c0be8c8` (Real Polls November 2024), `673e156` (coverage/leads), `db89553` (docs), `1aa325c` (handoff pointers) and `fb15b88` (count fix); this pass is `496f05c` (six Enikos Marc records), `944763e` (coverage/leads), `f5c3a39` (lead checks), `33653aa` (two Proto Thema PDFs), `58bfb9f` (coverage/leads), `52dde03` (Feb 2026 Marc poll) and `f8766d5` (coverage/leads) on `claude/analyses-restyle`.

## Important data caveats

- **Source rule:** figures only from the pollster's document, never from article text. The outlet corpus is a locator layer; `coverage.json` and `leads.json` are not figures.
- **Party keys:** `kidi` for Κασσελάκης' party (purple `ΚΙΝΗΜΑ ΔΗΜΟΚΡΑΤΙΑΣ`; the orange Interview `ΔΗΜΟΚΡΑΤΕΣ` is `dimokrates`). Loverdos' 2024 party is also `dimokrates`. New keys in use: `no_answer`, `symmachia_ellinon`, `elas`, `elpida`, `kosmos`, `patriotes`, `fl`, `antarsya`.
- **MRB 2025–2026 split charts:** the first image has the seven largest parties; the second has the remainder plus `undecided`/`blank_invalid`. The current fieldwork dates are often not printed on the vote slides; they are the previous-measurement line of the next release or the dates printed in the client coverage.
- **MRB December 2026:** the intention chart prints `ΑΝΤΑΡΣΥΑ 3.2` and no `Συμμαχία Ελλήνων`; the estimate prints `Συμμαχία Ελλήνων 3.9` and no `ΑΝΤΑΡΣΥΑ`.
- **Marc October 2024:** the Iefimerida gallery carries the printed ταυτότητα next to the split vote charts. The 2025-2026 Marc/ANT1 decks on Enikos and the Πρώτο Θέμα PDFs on Proto Thema also carry an identity page. Do not add a Marc record from a chart alone unless the identity page is in the same gallery.
- **Pulse 2026 split charts:** the large lower bar is the current measurement and the small upper box is the previous measurement. This is the reverse of the MRB convention.
- **Pulse September 2026:** the estimate chart was published only for the first eight parties (printed sum 89.5), so the record stores intention only.
- **Pulse November 2026:** the estimate sums to 99.5 as printed.
- **Alco** has no estimate by design. **Real Polls** often has only one side of the pair.
- **`web/public/data/elections.json`** is untracked in this repo snapshot. The Iefimerida owner fix exists only locally.
- **Unrelated working-tree changes** are present under `web/app/**`, `docs/redesign/**` and `docs/prompts/2026-12-08-outlet-group-restyle/`. They are another session's work and must not be touched or committed with this task.

## Ownership answer to carry forward

- **Metron → client MEGA → Alter Ego (Marinakis) → also Ta Nea, To Vima, Proto Thema.**
- **MRB → client OPEN TV → Dimera (Savvidis).** MRB was RPC 56% / WPP 44% until January 2026, then acquired by Choose (Detsis).
- **GPO → client Iefimerida → Wide Media; Opinion Poll → client Action 24 → Wide Media; Flash.gr is in the same group.**
- **Marc → Proto Thema (Alter Ego) and ANT1 (Antenna/In.gr).**
- **Pulse → ΣΚΑΪ (Alafouzos) → Kathimerini.**
- **Prorata → Newsbomb (DPG/Giannakopoulos).**
- **Alco → Alpha (Vardinogiannis); Real Polls → Star (same group).**
- **No ownership edge between any pollster and an outlet group was found.** Do not draw solid ownership lines for commissions. Use two layers: solid ownership, dashed commission.

## Next session starts here

1. **Marc (9 leads; 18 records through 2026-11-12).** Enikos and Proto Thema cleared Jan 2025, Oct 2025–Feb 2026, April–June 2026 and Sept–Nov 2026. The remaining leads are 2025-04-02/03 and 2025-05-17, plus one Newsbomb round-up. The 2025-04-02 Enikos gallery has only TV graphics; the 2025-09-13 double poll, 2026-06-06 and 2026-07-25 are gaps too, but some fall inside neighbouring coverage windows, so they are not in `leads.json`.
2. **GPO (46 leads).** Still missing: 2023; September, October and December 2024; the late-May/early-June release behind the 2025-06-04 article, July, August and November 2025; 2026-01-28, May, August, November and December 2026. The 2026-09-07/08 Star release has charts but no printed identity. The Parapolitika galleries were re-checked; no new `tautotita` was found.
3. **MRB (34 leads).** Mostly 2023, early 2024 and the 2025-2026 thematic releases. The nearest full records are the 2024-12-18 intention first half and the 2026-05-07 estimate second half.
4. **Pulse (no leads).** The remaining gaps are Nov/Dec 2025 and May 2026; their posts do not print dates/sample and the SKAI links do not resolve to the decks.
5. **Real Polls (2 leads).** Both are local/party-primary or already-covered dates; the November 2024 ALPHA deck is now in.
6. **Interview December 2026.** The 2026-12-08 release is still not on `ereynes-2026`; the newest presentation PDF is November 2026. Re-check before leaving it as a gap.
7. **Complete the outlet scrape:** Kathimerini (403; `webfetch` can reach the tag page, scripted requests cannot) and ANT1/antenna.gr (no usable poll tag).
8. **Then build the page layer:** compact fixture from results + polls; two-layer ownership/commission graph; coverage overlay; 2–3 Εκλογές mocks.

Commit/PR status: this pass is `52dde03` (Feb 2026 Marc poll), `f8766d5` (coverage/leads after that add), `33653aa` (two Proto Thema PDFs), `58bfb9f` (coverage/leads after those adds), `496f05c` (six Enikos Marc records), `944763e` (coverage/leads) and `f5c3a39` (lead checks). The earlier passes are listed above. Nothing has been pushed, and no PR is open for this branch yet.

## How to resume

- Read `report.md` and `pollster-ownership.md` first.
- For a pollster's missing months:
  ```
  python3 -I - <<'EOF'
  import json
  d=json.load(open('web/scripts/elections/polls/leads.json'))
  for x in d['leads']:
      if x['pollster']=='marc':
          print(x['date'], x['outlet'], x['title'], x['url'])
  EOF
  ```
  Replace `marc` with `gpo`, `mrb`, `pulse-rc` or `interview`.
- Validate after edits:
  ```
  cd web/scripts/elections/polls
  python3 -I - <<'EOF'
  import json,glob
  for f in glob.glob('*.json'):
      if f in ('pollsters.meta.json','outlets.meta.json','coverage.json','leads.json','lead-documents-gpo.json'): continue
      d=json.load(open(f))
      for p in d['polls']:
          for k in ('intention','estimate'):
              if p.get(k):
                  s=round(sum(p[k].values()),1)
                  if not 99.5<=s<=101.0: print(p['id'],k,s)
  EOF
  ```
- Coverage/leads rule: an article matches a record when it names the pollster's slug and its date is **3 days before to 60 days after** the record's `fieldworkEnd`; a record can match articles already matched by another record. Leads are the remaining articles that name one of the eight lead pollsters (`gpo`, `interview`, `marc`, `mrb`, `opinion-poll`, `prorata`, `pulse-rc`, `real-polls`). There is no committed build script; the pass was done with a short inline Python script, and the handoff's counts are the output. The article slug `metron` maps to the file slug `metron-analysis`.

## Open decisions

- **Marc after 2024:** the Enikos/Proto Thema route added nine records with a printed identity. The remaining 9 leads still need an identity page; a client-printed identity is enough only when it is actually printed (the GPO precedent).
- **MRB partial records:** 2024-12-18 has a complete estimate and only half the intention; 2026-05-07 has a complete intention and only half the estimate. Decide whether to store the one-sided records.
- **Interview December 2026:** wait for the PDF or use the article's printed ταυτότητα if the client page carries one. Do not add it from the chart alone.
- **Ownership graph placement:** keep `?tab=owners` or build a new pollster page. Unchanged.
