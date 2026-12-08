---
artifact_contract: "ce-handoff/v1"
created_at: "2026-12-08T18:45:00Z"
title: "Εκλογές: 264 poll records; GPO 23, Pulse 28, Real Polls 21; 2,638 links; 146 leads"
summary: "Eighteen records were added across two continuation passes: seven MRB, one Marc, eight Pulse, one GPO and one Real Polls. Coverage is 263 of 264 records with 2,638 links. Leads fell from 240 to 146: Marc 53, GPO 46, MRB 34, Prorata 6, Interview 3, Opinion Poll 2, Real Polls 2. Pulse has no leads left. The next session should start with the Marc later releases and their missing printed ταυτότητα."
keywords: ["elections", "ekloges", "polls", "dimoskopiseis", "metron-analysis", "opinion-poll", "mrb", "alco", "gpo", "interview", "parapolitika", "marc", "prorata", "pulse-rc", "real-polls", "ownership", "outlets", "coverage", "leads"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Work the 146 leads: Marc's Dec 2024 → Nov 2026 releases need a printed ταυτότητα; then the GPO and MRB gaps. Pulse and Real Polls have only a few leads left. After that, build the two-layer ownership/commission view for the Εκλογές page."
repository: "github.com/vaszafei/apotypos-demo-redesign"
repo_root_sha: "7e07496eb580d9bb6dcf0c9d72f5c103f293bd53"
branch: "claude/analyses-restyle"
head: "fb15b88"
---

# Εκλογές: polls, ownership, outlet coverage

## What the user asked

- Original: extract every national Greek poll from the pollsters' own releases, fieldwork **2023-06-26 → 2026-12-08**, both πρόθεση and εκτίμηση, with gaps marked. No Wikipedia, Europe Elects, dimoskopiseis.gr, PolitPro or aggregators. A news article may only help **locate** a release.
- Then: "search deeper for MRB" and "there are more than 3 big polls enterprises".
- Then: enrich the data with **the companies behind the pollsters and whether they are connected to the groups we have**, and scrape **our outlets' articles about polls**.
- Then: "yes" to continue with GPO/Alco from the leads.
- Then: finish GPO and Interview from the leads, and update the handoff.
- This session: read the handoff and continue with **MRB, then Marc, then Pulse**. For each pollster: use `leads.json`, find the pollster's own document with a printed ταυτότητα, add the records, re-run coverage/leads, validate, update the docs.

## Current result

| Pollster | Records | First fieldwork | Last fieldwork | Status |
|---|---|---:|---|---|
| Metron Analysis | 35 | 2023-09-26 | 2026-11-17 | complete as found |
| Opinion Poll | 30 | 2023-09-26 | 2026-11-13 | complete as found |
| MRB | 15 | 2024-01-24 | 2026-11-27 | seven later releases added; 2023 and parts of 2024–2026 still missing |
| Alco | 32 | 2023-09-28 | 2026-11-17 | complete as published |
| GPO | 23 | 2024-01-11 | 2026-10-19 | June 2026 added; 2023 and parts of 2024–2026 still missing |
| Marc | 9 | 2023-11-16 | 2024-10-26 | October 2024 added; later releases lack a printed ταυτότητα |
| Interview | 55 | 2023-12-08 | 2026-11-22 | Dec 2026 lead pending |
| Prorata | 16 | 2023-11-20 | 2026-12-02 | as published |
| Pulse RC | 28 | 2023-09-27 | 2026-11-14 | January and seven later 2026 releases added; Nov/Dec 2025 and May 2026 still missing |
| Real Polls | 21 | 2023-11-29 | 2026-11-09 | November 2024 added; some polls have only one side of the pair |
| **Total** | **264** | | | 10 pollsters |

Counts are records, not distinct polls: MRB and Prorata have separate European/parliamentary records from the same fieldwork; Metron, Opinion Poll, GPO and Pulse also have EU records.

## What was finished in this session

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

Later Marc releases were found as Marc-branded charts on client sites, but none of the checked articles carries a printed ταυτότητα. The complete Sept 2026 charts and the client-reported fieldwork dates were not enough: sample and method are not printed. They stay leads.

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

- Coverage: **263 of 264 records**, **2,638 article links**. `real-polls-2023-11-29` is still the only record without coverage.
- Leads: **146** articles nested under the eight scraped outlets, still naming a pollster but outside every matching poll window:
  - Marc 53, GPO 46, MRB 34, Prorata 6, Interview 3, Opinion Poll 2, Real Polls 2.
- The lead drop (240 → 146) is from the new MRB/Pulse/Real Polls windows, the GPO June release and the October 2024 Marc record. Marc is now the biggest set because its later charts lack a printed ταυτότητα. Pulse has no leads left.

## Previous work carried forward

- **MRB deep pass:** MRB's OPEN TV decks in the `tvopen.gr` press archive. The 2024 and January 2025 decks include the vote charts and the legal ταυτότητα; later OPEN TV pages are video-only.
- **Ownership map:** `pollsters.meta.json`, `outlets.meta.json`, `pollster-ownership.md`. Key correction: **Metron works for MEGA, MRB works for OPEN TV**. No pollster is owned by one of the ten prototype outlet groups; the links are commissions or “same group as the client”.
- **Iefimerida correction:** the prototype had Iefimerida as Marinakis-owned. It passed to **Intelext/Wide Media (Bakos, Kaymenakis, Exarchou) in January 2026**. Corrected in `web/public/data/elections.json`; that file is **not tracked by git**, so the change is local.
- **Outlet article corpus:** 2,944 poll-related articles from 8 of the 10 outlets:
  - Iefimerida 650, Flash.gr 449, In.gr 477, Ta Nea 371, To Vima 378, Naftemporiki 559, Proto Thema 31, Newsbomb 29.
- **GPO document discovery:** `lead-documents-gpo.json` follows the pre-continuation GPO leads. It still contains 157 articles; it is a discovery artifact, not a live index of the 46 current GPO leads.
- **Interview:** 55 weekly records through 2026-11-22. The 2026-12-08 release is still a lead with no presentation PDF.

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

The first pass is `5eab031`; the Alco/GPO continuation is `a043952`; the second GPO pass is `38f97e7`; the Interview pass is `3f9fdb0`; this pass is `0d89155` (MRB), `f88fa7b` (Marc), `abe77ca` (Pulse), `ea631e6` (coverage/leads), `7a2b369` (docs), `0fbef40` (GPO June 2026), `758a29a` (Pulse January 2026), `c0be8c8` (Real Polls November 2024), `673e156` (coverage/leads), `db89553` (docs), `1aa325c` (handoff pointers) and `fb15b88` (count fix) on `claude/analyses-restyle`.

## Important data caveats

- **Source rule:** figures only from the pollster's document, never from article text. The outlet corpus is a locator layer; `coverage.json` and `leads.json` are not figures.
- **Party keys:** `kidi` for Κασσελάκης' party (purple `ΚΙΝΗΜΑ ΔΗΜΟΚΡΑΤΙΑΣ`; the orange Interview `ΔΗΜΟΚΡΑΤΕΣ` is `dimokrates`). Loverdos' 2024 party is also `dimokrates`. New keys in use: `no_answer`, `symmachia_ellinon`, `elas`, `elpida`, `kosmos`, `patriotes`, `fl`, `antarsya`.
- **MRB 2025–2026 split charts:** the first image has the seven largest parties; the second has the remainder plus `undecided`/`blank_invalid`. The current fieldwork dates are often not printed on the vote slides; they are the previous-measurement line of the next release or the dates printed in the client coverage.
- **MRB December 2026:** the intention chart prints `ΑΝΤΑΡΣΥΑ 3.2` and no `Συμμαχία Ελλήνων`; the estimate prints `Συμμαχία Ελλήνων 3.9` and no `ΑΝΤΑΡΣΥΑ`.
- **Marc October 2024:** the Iefimerida gallery carries the printed ταυτότητα next to the split vote charts; later Marc decks do not. Do not add a later Marc record from the chart alone.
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

1. **Marc (53 leads; 9 records through 2024-10-26).** The Dec 2024 → Nov 2026 charts are on Iefimerida, Flash.gr and Naftemporiki, but no checked article carries the printed ταυτότητα. Look for the full deck or the ταυτότητα on the client pages (ANT1, Proto Thema), or on Marc's social accounts. The Sept 2026 chart set is complete; it is the best next candidate.
2. **GPO (46 leads).** Still missing: 2023; September, October and December 2024; the late-May/early-June release behind the 2025-06-04 article, July, August and November 2025; 2026-01-28, May, August, November and December 2026. The Parapolitika galleries for these leads were checked for `tautotita` images; none were found. The June 2026 release is now in.
3. **MRB (34 leads).** Mostly 2023, early 2024 and the 2025-2026 thematic releases. The nearest full records are the 2024-12-18 intention first half and the 2026-05-07 estimate second half.
4. **Pulse (no leads).** The remaining gaps are Nov/Dec 2025 and May 2026; their posts do not print dates/sample and the SKAI links do not resolve to the decks.
5. **Real Polls (2 leads).** Both are local/party-primary or already-covered dates; the November 2024 ALPHA deck is now in.
6. **Interview December 2026 (3 leads).** The 2026-12-08 release is reported by Flash.gr and Proto Thema but had no presentation PDF on the `ereynes-2026` page. Re-check before leaving it as a gap.
7. **Complete the outlet scrape:** Kathimerini (403; `webfetch` can reach the tag page, scripted requests cannot) and ANT1/antenna.gr (no usable poll tag).
8. **Then build the page layer:** compact fixture from results + polls; two-layer ownership/commission graph; coverage overlay; 2–3 Εκλογές mocks.

Commit/PR status: the MRB pass is `0d89155`, the Marc pass is `f88fa7b`, the Pulse pass is `abe77ca`, the coverage/leads refresh is `ea631e6`, the docs are `7a2b369`, the GPO June add is `0fbef40`, the Pulse January add is `758a29a`, the Real Polls November add is `c0be8c8`, the latest coverage/leads refresh is `673e156`, the docs are `db89553`, and the final cleanup is `1aa325c` / `fb15b88`. Nothing has been pushed, and no PR is open for this branch yet.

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

- **Marc after 2024:** the pollster's site stops at June 2024. The charts are on client sites, but the ταυτότητα is not. Decide whether a client-printed identity is enough (the GPO precedent says yes when the identity is actually printed).
- **MRB partial records:** 2024-12-18 has a complete estimate and only half the intention; 2026-05-07 has a complete intention and only half the estimate. Decide whether to store the one-sided records.
- **Interview December 2026:** wait for the PDF or use the article's printed ταυτότητα if the client page carries one. Do not add it from the chart alone.
- **Ownership graph placement:** keep `?tab=owners` or build a new pollster page. Unchanged.
