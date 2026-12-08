---
artifact_contract: "ce-handoff/v1"
created_at: "2026-12-08T13:24:00Z"
title: "Εκλογές: 219 poll records, GPO extended to 22, 2,125 outlet poll articles"
summary: "GPO now has 22 records after eight additions from Parapolitika chart images with a printed ταυτότητα; the June 2025 record also gained its intention table. Coverage is 218 of 219 records with 2,125 links. Leads are 325, with Interview (88) now the biggest set. The next session should start with Interview."
keywords: ["elections", "ekloges", "polls", "dimoskopiseis", "metron-analysis", "opinion-poll", "mrb", "alco", "gpo", "parapolitika", "marc", "interview", "prorata", "pulse-rc", "real-polls", "ownership", "outlets", "coverage", "leads"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Add Interview records from the missing PDFs, then finish GPO 2023/2024/2025 gaps, then Pulse/Marc/MRB. After that, build the two-layer ownership/commission view for the Εκλογές page."
repository: "github.com/vaszafei/apotypos-demo-redesign"
repo_root_sha: "7e07496eb580d9bb6dcf0c9d72f5c103f293bd53"
branch: "claude/analyses-restyle"
head: "38f97e7"
---

# Εκλογές: polls, ownership, outlet coverage

## What the user asked

- Original: extract every national Greek poll from the pollsters' own releases, fieldwork **2023-06-26 → 2026-12-08**, both πρόθεση and εκτίμηση, with gaps marked. No Wikipedia, Europe Elects, dimoskopiseis.gr, PolitPro or aggregators. A news article may only help **locate** a release.
- Then: "search deeper for MRB" and "there are more than 3 big polls enterprises".
- Then: enrich the data with **the companies behind the pollsters and whether they are connected to the groups we have**, and scrape **our outlets' articles about polls**.
- Then: "yes" to continue with GPO/Alco from the leads.
- This session: read the handoff and continue. The chosen path was the recommended one — finish the GPO lead pass before Interview.

## Current result

| Pollster | Records | First fieldwork | Last fieldwork | Status |
|---|---:|---|---|---|
| Metron Analysis | 35 | 2023-09-26 | 2026-11-17 | complete as found |
| Opinion Poll | 30 | 2023-09-26 | 2026-11-13 | complete as found |
| MRB | 8 | 2024-01-24 | 2025-12-12 | deep pass, 6 polls |
| Alco | 32 | 2023-09-28 | 2026-11-17 | complete as published |
| GPO | 22 | 2024-01-11 | 2026-10-19 | eight added; 2023 and parts of 2024–2026 missing |
| Marc | 8 | 2023-11-16 | 2024-06-05 | partial |
| Interview | 28 | 2023-12-08 | 2025-09-22 | partial; 27+ later PDFs listed |
| Prorata | 16 | 2023-11-20 | 2026-12-02 | as published |
| Pulse RC | 20 | 2023-09-27 | 2025-10-20 | partial |
| Real Polls | 20 | 2023-11-29 | 2026-11-09 | partial |
| **Total** | **219** | | | 10 pollsters |

Counts are records, not distinct polls: MRB, Prorata and Pulse have separate European/parliamentary records from the same fieldwork. Metron, Opinion Poll and GPO also have EU records.

## What was finished in this session

### GPO continuation

Eight records added from GPO-branded charts on the Parapolitika article pages, each with a printed ταυτότητα in the article text or in a `tautotita` image:

- 2024-04-22, European, n=1,400, Παραπολιτικά — identity printed in the article text. Intention and estimate.
- 2025-01-29, parliament, n=1,000, Παραπολιτικά — ταυτότητα image in the 2025-02-03 article.
- 2025-02-14, parliament, n=1,000, Παραπολιτικά 90,1 FM — ταυτότητα image in the 2025-02-19 article.
- 2025-04-30, parliament, n=1,000, Παραπολιτικά — identity printed in the article text (`ΠΕΡΙΟΔΟΣ 28-30/04/25`).
- 2025-10-11, parliament, n=1,000, Παραπολιτικά 90,1 FM — ταυτότητα image; intention and estimate.
- 2025-12-13, parliament, n=1,000, Παραπολιτικά 90,1 FM — Βαρόμετρο 2025; intention and estimate.
- 2026-01-15, parliament, n=1,000, Παραπολιτικά — ταυτότητα image; intention and estimate.
- 2026-09-16, parliament, n=1,000, Παραπολιτικά — ταυτότητα image; intention and estimate. The intention bars sum to 100.3 as printed.

The June 2025 PDF's p.23 intention chart was also read, so `gpo-2025-06-13` now has both intention and estimate instead of estimate only. The p.24 estimate table is unchanged.

### Coverage and leads

- Coverage: **218 of 219 records**, **2,125 article links**. `real-polls-2023-11-29` is still the only record without coverage.
- Leads: **325** articles nested under the eight scraped outlets, still naming a pollster but outside every matching poll window:
  - Interview 88, MRB 76, Marc 61, GPO 50, Pulse 39, Prorata 6, Real Polls 3, Opinion Poll 2.
- The GPO leads fell from 84 to 50. The five March 2025 GPO articles that the old leads list omitted remain outside coverage because they predate the 2025-03-10 fieldwork end by more than three days.

## Previous work carried forward

- **MRB deep pass:** MRB's OPEN TV decks in the `tvopen.gr` press archive. These are MRB-branded slides with the legal ταυτότητα, hosted by the client. Recorded Jan 2024 (parliament + EU), Feb 2024 (parliament + EU), Aug 2024, Oct 2024, Jan 2025 and Dec 2025 ΤΑΣΕΙΣ. The rest of the candidate releases are documented with reasons in `mrb.notes.md`.
- **Ownership map:** `pollsters.meta.json`, `outlets.meta.json`, `pollster-ownership.md`. Key correction: **Metron works for MEGA, MRB works for OPEN TV**. No pollster is owned by one of the ten prototype outlet groups; the links are commissions or “same group as the client”.
- **Iefimerida correction:** the prototype had Iefimerida as Marinakis-owned. It passed to **Intelext/Wide Media (Bakos, Kaymenakis, Exarchou) in January 2026**. Corrected in `web/public/data/elections.json`; that file is **not tracked by git**, so the change is local.
- **Outlet article corpus:** 2,944 poll-related articles from 8 of the 10 outlets:
  - Iefimerida 650, Flash.gr 449, In.gr 477, Ta Nea 371, To Vima 378, Naftemporiki 559, Proto Thema 31, Newsbomb 29.
- **GPO document discovery:** `lead-documents-gpo.json` follows the pre-continuation GPO leads. It still contains 157 articles; it is a discovery artifact, not a live index of the 50 current leads.

## Files

```
docs/prompts/2026-12-08-elections-polls/
  prompt.md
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

The first pass is `5eab031`; the Alco/GPO continuation is `a043952`; this GPO pass is `38f97e7` on `claude/analyses-restyle`.

## Important data caveats

- **Source rule:** figures only from the pollster's document, never from article text. The outlet corpus is a locator layer; `coverage.json` and `leads.json` are not figures.
- **Party keys:** `kidi` for Κασσελάκης' party, including its 2026 “ΔΗΜΟΚΡΑΤΕΣ” label. Loverdos' 2024 party is `dimokrates`. New keys in use: `no_answer`, `symmachia_ellinon`, `elas`, `elpida`, `kosmos`, `patriotes`, `fl`, `dimokrates`. `nea_aristera` is absent from the June 2026 Alco charts onward.
- **GPO June 2025** now has both intention and estimate. The intention chart is p.23 of the Naftemporiki-hosted PDF; the estimate is p.24.
- **GPO December 2025, January 2026 and September 2026** print only `Λευκό/Άκυρο` and `Αναποφάσιστοι` in the intention chart, with no separate `Δεν θα ψηφίσω` bar. Those records have no `abstain` key.
- **GPO April 2024** is a European poll with n=1,400, larger than the usual 1,000. The chart prints the 3 April 2024 previous measurement.
- **Alco** has no estimate by design. Alpha's `intention` through May 2026 is the total-sample base; the Alpha September/October 2026 records and all 2026 Flash.gr/EfSyn records store the valid-vote distribution and have no `blank_invalid`/`abstain`.
- **MRB Feb 2024 EU** has `estimate: null` because the slide prints only six parties (sum 82.7). **MRB split charts:** the top value is current, the grey box is the previous measurement. `Λευκό / Άκυρο / Αποχή` is one figure.
- **Interview** has 18 records with `estimate: null` because the PDF prints only a range.
- **Real Polls** often has only one side of the pair: 2026 records have only `estimate`, 2025 records mostly only `intention`.
- **`web/public/data/elections.json`** is untracked in this repo snapshot. The Iefimerida owner fix exists only locally.
- **Unrelated working-tree changes** are present under `web/app/**`, `docs/redesign/**` and `docs/prompts/2026-12-08-outlet-group-restyle/`. They are another session's work and must not be touched or committed with this task.

## Ownership answer to carry forward

- **Metron → client MEGA → Alter Ego (Marinakis) → also Ta Nea, To Vima, Proto Thema.**
- **MRB → client OPEN TV → Dimera (Savvidis).** MRB was RPC 56% / WPP 44% until January 2026, then acquired by Choose (Detsis).
- **GPO → client Iefimerida → Wide Media; Opinion Poll → client Action 24 → Wide Media; Flash.gr is in the same group.** This is the strongest cross-pollster group link.
- **Marc → Proto Thema (Alter Ego) and ANT1 (Antenna/In.gr).**
- **Pulse → ΣΚΑΪ (Alafouzos) → Kathimerini.**
- **Prorata → Newsbomb (DPG/Giannakopoulos).**
- **Alco → Alpha (Vardinogiannis); Real Polls → Star (same group).**
- **No ownership edge between any pollster and an outlet group was found.** Do not draw solid ownership lines for commissions. Use two layers: solid ownership, dashed commission.

## Next session starts here

1. **Interview (88 leads; 28 records through 2025-09-22).** This is now the recommended first target. The later PDFs were in the previous session scratchpad and are gone; re-fetch them from `interview.gr` / the URLs in `interview.json` and the article leads. The vote chart is page 8/7/8/7/7 in the later PDFs, with the estimate on the next page. Party names are logos only, so map the order by eye. Use `/tmp/opencode/int-*.png` and `int-compare.png` if they survive; they are page renders, not the PDFs.
2. **GPO remaining (50 leads).** Still missing:
   - 2023: October PDF has no ταυτότητα; November/December charts have no sample.
   - 2024: September, October, December.
   - 2025: the late-May/early-June release behind the 2025-06-04 article, July, August, November.
   - 2026: 2026-01-28, May, June (the 2026-06-27 release), August, November, December.
   The Parapolitika article galleries for these leads were checked for `tautotita` images; none were found. Do not add them from the chart alone.
3. **Pulse RC / Marc / MRB (39 + 61 + 76 leads).** The scratchpads and candidate lists are gone. Re-fetch if needed. MRB's later 2026 releases may be on OPEN TV; Marc's post-2024 releases are not on `marc.gr`.
4. **Complete the outlet scrape:** Kathimerini (403; `webfetch` can reach the tag page, scripted requests cannot) and ANT1/antenna.gr (no usable poll tag).
5. **Then build the page layer:** compact fixture from results + polls; two-layer ownership/commission graph; coverage overlay; 2–3 Εκλογές mocks.

Commit/PR status: the GPO data pass is `38f97e7` on `claude/analyses-restyle`. The docs update follows. Nothing has been pushed, and no PR is open for this branch yet.

## How to resume

- Read `report.md` and `pollster-ownership.md` first.
- For a pollster's missing months:
  ```
  python3 -I - <<'EOF'
  import json
  d=json.load(open('web/scripts/elections/polls/leads.json'))
  for x in d['leads']:
      if x['pollster']=='interview':
          print(x['date'], x['outlet'], x['title'], x['url'])
  EOF
  ```
  Replace `interview` with `gpo`, `pulse-rc`, `marc` or `mrb`.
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
                  if not 98<=s<=102: print(p['id'],k,s)
  EOF
  ```
- Coverage/leads rule used in this pass: an article matches a record when it names the pollster's slug and its date is **3 days before to 60 days after** the record's `fieldworkEnd`; a record can match articles already matched by another record. Leads are the remaining articles that name one of the eight covered pollsters. There is no committed build script; the pass was done with a short inline Python script, and the handoff's counts are the output.

## Open decisions

- **Interview extraction route:** re-fetch the 27+ later PDFs and rebuild the page map, or use the surviving page renders where the party logos are legible. Recommendation: re-fetch, because the PDFs carry the ταυτότητα and the estimate range.
- **GPO chart-only releases with no printed ταυτότητα:** the current rule is still "only add when a printed ταυτότητα or a printed `ΧΡΟΝΙΚΗ ΠΕΡΙΟΔΟΣ / ΔΕΙΓΜΑ` identity is available". This leaves September/October/December 2024, July/August/November 2025 and May/June/August 2026 out even though chart images exist. Decide whether a broadcast identity slide (e.g. “GPO για STAR, 20-22/10, n=1.000”) is acceptable; if yes, those can be added in a later pass.
- **Ownership graph placement:** keep `?tab=owners` or build a new pollster page. Unchanged.
