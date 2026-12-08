---
artifact_contract: "ce-handoff/v1"
created_at: "2026-12-08T14:03:00Z"
title: "Εκλογές: 211 poll records, pollster ownership map, and 2,944 outlet poll articles"
summary: "Poll extraction now covers 10 pollsters and 211 records. 24 records were added in this continuation: all remaining Alco 2025–2026 releases and eight GPO 2024–2026 releases. Alco is complete as published; GPO has 84 leads left. 2,024 article links cover 210 of 211 records. The next session must continue adding records for GPO, Interview, Pulse, Marc and MRB."
keywords: ["elections", "ekloges", "polls", "dimoskopiseis", "metron-analysis", "opinion-poll", "mrb", "alco", "gpo", "marc", "interview", "prorata", "pulse-rc", "real-polls", "ownership", "outlets", "coverage", "leads"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Continue adding poll records: GPO 2023–2026, then Interview/Pulse/Marc/MRB. After that, build the two-layer ownership/commission view for the Εκλογές page."
repository: "github.com/vaszafei/apotypos-demo-redesign"
repo_root_sha: "7e07496eb580d9bb6dcf0c9d72f5c103f293bd53"
branch: "claude/analyses-restyle"
head: "53926a2"
---

# Εκλογές: polls, ownership, outlet coverage

## What the user asked

- Original: extract every national Greek poll from the pollsters' own releases, fieldwork **2023-06-26 → 2026-12-08**, both πρόθεση and εκτίμηση, with gaps marked. No Wikipedia, Europe Elects, dimoskopiseis.gr, PolitPro or aggregators. A news article may only help **locate** a release.
- Then: "search deeper for MRB" and "there are more than 3 big polls enterprises".
- Then: enrich the data with **the companies behind the pollsters and whether they are connected to the groups we have**, and scrape **our outlets' articles about polls**.
- Then: "yes" to continue with GPO/Alco from the leads.

## Current result

| Pollster | Records | First fieldwork | Last fieldwork | Status |
|---|---:|---|---|---|
| Metron Analysis | 35 | 2023-09-26 | 2026-11-17 | complete as found |
| Opinion Poll | 30 | 2023-09-26 | 2026-11-13 | complete as found |
| MRB | 8 | 2024-01-24 | 2025-12-12 | deep pass, 6 polls |
| Alco | 32 | 2023-09-28 | 2026-11-17 | complete as published |
| GPO | 14 | 2024-01-11 | 2026-10-19 | partial |
| Marc | 8 | 2023-11-16 | 2024-06-05 | partial |
| Interview | 28 | 2023-12-08 | 2025-09-22 | partial |
| Prorata | 16 | 2023-11-20 | 2026-12-02 | as published |
| Pulse RC | 20 | 2023-09-27 | 2025-10-20 | partial |
| Real Polls | 20 | 2023-11-29 | 2026-11-09 | partial |
| **Total** | **211** | | | 10 pollsters |

Counts are records, not distinct polls: MRB, Prorata and Pulse have separate European/parliamentary records from the same fieldwork. Metron and Opinion Poll also have EU records.

## What was finished in this session

- **MRB deep pass:** found MRB's OPEN TV decks in the `tvopen.gr` press archive. These are MRB-branded slides with the legal ταυτότητα, hosted by the client, so they fit `pollster-document`. Recorded Jan 2024 (parliament + EU), Feb 2024 (parliament + EU), Aug 2024, Oct 2024, Jan 2025 and Dec 2025 ΤΑΣΕΙΣ. Documented why the rest could not be used.
- **Ownership map:** `pollsters.meta.json`, `outlets.meta.json`, `pollster-ownership.md`. Key correction: **Metron works for MEGA, MRB works for OPEN TV**. No pollster is owned by one of the ten prototype outlet groups; the links are commissions or “same group as the client”.
- **Iefimerida correction:** the prototype had Iefimerida as Marinakis-owned. It passed to **Intelext/Wide Media (Bakos, Kaymenakis, Exarchou) in January 2026**. Corrected in `web/public/data/elections.json`; that file is **not tracked by git**, so the change is local.
- **Outlet article corpus:** 2,944 poll-related articles from 8 of the 10 outlets:
  - Iefimerida 650, Flash.gr 449, In.gr 477, Ta Nea 371, To Vima 378, Naftemporiki 559, Proto Thema 31, Newsbomb 29.
  - `coverage.json`: 210 of 211 records matched to articles (2,024 links).
  - `leads.json`: 359 articles naming a pollster but matching no record: GPO 84, Interview 88, MRB 76, Marc 61, Pulse 39.
- **GPO document discovery:** `lead-documents-gpo.json` follows the GPO leads. 82 articles contain GPO chart images (314 images); 5 link PDFs.
- **Twenty-nine polls added from the leads, the Alco decks and the GPO chart images** (the first five — GPO March/June 2025 and Alco May/June/September 2025 — are in `5eab031`; the other 24 are in this continuation):
  - GPO March 2025 (fieldwork 6–10 Mar, n=1,100, Flash.gr), intention.
  - GPO June 2025 (10–13 Jun, n=1,000, Παραπολιτικά 90,1 FM), estimate only — the intention table is a five-month trend row that does not map reliably.
  - GPO January 2024 (9–11 Jan, n=1,000, Παραπολιτικά), parliament and European questions.
  - GPO February 2024 (26–29 Feb, n=1,000, Παραπολιτικά), European intention and estimate.
  - GPO May 2024 (13–22 May, n=2,900, Παραπολιτικά), European intention and estimate. The table carries the ταυτότητα.
  - GPO November 2024 (18–22 Nov, n=1,000, Παραπολιτικά 90,1 FM), parliament.
  - GPO April 2025 (31 Mar–4 Apr, n=1,000, Παραπολιτικά 90,1 FM), parliament.
  - GPO September 2025 (8–10 Sep, n=1,000, Παραπολιτικά), parliament.
  - GPO April 2026 (20–23 Apr, n=1,000, Παραπολιτικά), parliament.
  - Alco May 2025 (28–30 Apr + 2–3 May, n=1,000, Alpha), intention.
  - Alco June 2025 (10–14 Jun, n=1,001, Alpha), intention.
  - Alco September 2025 (23–27 Sep, n=1,000, Alpha), intention.
  - Alco February 2025 (11–16 Feb, n=1,001, Alpha), intention. This wave still has a Σπαρτιάτες bar.
  - Alco March 2025 (12–16 Mar, n=1,000, Alpha), intention.
  - Alco November 2025 (29 Oct–2 Nov, n=1,000, Alpha), intention.
  - Alco December 2025 (9–13 Dec, n=1,000, Alpha), intention. The chart header says 9–11/12; the ταυτότητα says 9–13.
  - Alco January 2026 (27–31 Jan, n=1,000, Alpha).
  - Alco March 2026 (2–7 Mar, n=1,000, Alpha).
  - Alco April 2026 (31 Mar–4 Apr, n=1,000, Alpha).
  - Alco May 2026 (5–9 May, n=1,001, Alpha) and Flash.gr (26–28 May, n=1,000).
  - Alco June 2026 (9–13 Jun, n=1,000, Alpha) and Flash.gr (22–26 Jun, n=1,000). ΝΕΑ ΑΡΙΣΤΕΡΑ is absent; ΕΛΠΙΔΑ and ΕΛ.Α.Σ appear.
  - Alco July 2026 for Εφημερίδα των Συντακτών (6–9 Jul, n=1,000), cited from the Wayback copy of the release page.
  - Alco September 2026 (15–19 Sep, n=1,000, Alpha).
  - Alco October 2026 Flash.gr (8–13 Oct, n=1,000) and Alpha (26–30 Oct, n=1,000; the chart header says 22–30). ΣΥΜΜΑΧΙΑ ΕΛΛΗΝΩΝ appears.
  - Alco November 2026 Flash.gr (13–17 Nov, n=1,000).

The Alpha charts from September 2026 onward, and all 2026 Flash.gr and EfSyn charts, print valid-vote percentages only, so those records have no `blank_invalid`/`abstain` keys and their `intention` is the valid-vote distribution.

The eight GPO records come from GPO-branded chart/table images plus GPO's printed `tautotita` (or the article's printed identity) on the Parapolitika article pages; no GPO PDF exists for those releases.

### Latest continuation: what is now in the data

- **Records:** 211 total (was 187 in `5eab031`). This continuation added 24 records:
  - **Alco +16:** February, March, November and December 2025; January, March, April, May (Alpha + Flash.gr), June (Alpha + Flash.gr), July (EfSyn), September, October (Flash.gr + Alpha) and November 2026. Alco is complete as published (32 records).
  - **GPO +8:** January 2024 (parliament + European), February 2024 (European), May 2024 (European, n=2,900), November 2024 (parliament), April 2025, September 2025 and April 2026 (parliament). GPO is now 14 records.
- **Coverage:** 210 of 211 records, 2,024 article links. The only record without coverage is `real-polls-2023-11-29`.
- **Leads:** 359. GPO 84, Interview 88, MRB 76, Marc 61, Pulse 39. Alco has zero leads.
- **Checks:** all JSON validates; every intention/estimate sums 99.5–101.0 (the GPO April 2025 intention chart sums to 101.0 as printed).
- **Committed:** this continuation is in `53926a2` on `claude/analyses-restyle`.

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

The first pass is committed in `5eab031`. This continuation (the 16 Alco 2025–2026 records, the 8 GPO 2024–2026 records, notes, coverage and leads) is committed in `53926a2` on the same branch.

## Important data caveats

- **Source rule:** figures only from the pollster's document, never from article text. The outlet corpus is a locator layer; `coverage.json` and `leads.json` are not figures.
- **Party keys:** `kidi` for Κασσελάκης' party, including its 2026 “ΔΗΜΟΚΡΑΤΕΣ” label. Loverdos' 2024 party is `dimokrates`. New keys in use: `no_answer`, `symmachia_ellinon`, `elas`, `elpida`, `kosmos`, `patriotes`, `fl`, `dimokrates`. `nea_aristera` is absent from the June 2026 Alco charts onward.
- **GPO June 2025** has `intention: null`. The GPO 2024 records use GPO chart images plus the printed `tautotita` image; there is no GPO PDF for them. The October 2023 PDF has no ταυτότητα; the November/December 2023 charts have no printed sample. **Alco** has no estimate by design. Alpha's `intention` through May 2026 is the total-sample base; the Alpha September/October 2026 records and all 2026 Flash.gr/EfSyn records store the valid-vote distribution and have no `blank_invalid`/`abstain`. **MRB Feb 2024 EU** has `estimate: null` because the slide prints only six parties (sum 82.7).
- **MRB split charts:** the top value is current, the grey box is the previous measurement. `Λευκό / Άκυρο / Αποχή` is one figure.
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

## Next session starts here: keep adding poll records

Alco is complete as published (32 records, 2023-09-28 → 2026-11-17). No further Alco extraction is needed; the missing months have no release. The next session must **continue adding records**, in this order:

1. **GPO remaining (84 leads).** Use `leads.json` filtered to `gpo`, then `lead-documents-gpo.json` and the Parapolitika article pages. Still missing: 2023 (October PDF has no ταυτότητα; November/December charts have no sample), April/September/October/December 2024, January–March 2025, May/July/August/October–December 2025, and January–March/May–June/August–December 2026. Look for a `tautotita` image or a printed “ΧΡΟΝΙΚΗ ΠΕΡΙΟΔΟΣ / ΔΕΙΓΜΑ” line in the article.
2. **Interview (88 leads; 95 PDFs already in the scratchpad).** `interview.json` has 28 records through 2025-09-22. `national.txt` lists the later PDFs; 27+ are not extracted. The vote chart is page 8/7/8/7/7 in the later PDFs, with the estimate on the next page. Party names are logos only, so map the order by eye. Use `interview/scripts/build.py` and `spec.json`.
3. **Pulse RC / Marc / MRB (39 + 61 + 76 leads).** The scratchpads and candidate lists are in `/tmp/claude-1000/.../scratchpad/polls/`. Re-fetch if gone. MRB's later 2026 releases may be on OPEN TV; Marc's post-2024 releases are not on `marc.gr`.
4. **Complete the outlet scrape:** Kathimerini (403; `webfetch` can reach the tag page, scripted requests cannot) and ANT1/antenna.gr (no usable poll tag).
5. **Then build the page layer:** compact fixture from results + polls; two-layer ownership/commission graph; coverage overlay; 2–3 Εκλογές mocks.

Commit/PR status: the first pass is `5eab031`; this continuation is `53926a2` on `claude/analyses-restyle`.

## How to resume

- Read `report.md` and `pollster-ownership.md` first.
- For a pollster's missing months:
  ```
  python3 -I - <<'EOF'
  import json
  d=json.load(open('web/scripts/elections/polls/leads.json'))
  for x in d['leads']:
      if x['pollster']=='alco':
          print(x['date'], x['outlet'], x['title'], x['url'])
  EOF
  ```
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
- Re-run coverage/leads after adding records; the scripts are in the session history and are short (match by pollster key + article date within 3 days before / 60 days after fieldwork end).

## Open decisions

- Next pollster to attack first: GPO (84 leads) or Interview (88 leads, 95 PDFs already downloaded)? Recommendation: GPO first, because the Parapolitika identity/table pattern is already proven; then Interview.
- Should the ownership graph live on the existing `?tab=owners` view or a new pollster page?
- For GPO chart-only releases with no printed ταυτότητα, is a chart image acceptable, or must the record wait for a document? The current rule used in this pass: only add when a printed ταυτότητα or a printed “ΧΡΟΝΙΚΗ ΠΕΡΙΟΔΟΣ / ΔΕΙΓΜΑ” identity is available.
