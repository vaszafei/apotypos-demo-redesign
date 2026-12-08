---
artifact_contract: "ce-handoff/v1"
created_at: "2026-12-08T14:03:00Z"
title: "Εκλογές: 187 poll records, pollster ownership map, and 2,944 outlet poll articles"
summary: "Poll extraction now covers 10 pollsters and 187 records. MRB was deepened through OPEN TV slide decks. A sourced ownership/commission map and a 2,944-article outlet corpus were added; 487 leads point at the remaining missing polls. Five polls were added from the leads. Nothing is committed."
keywords: ["elections", "ekloges", "polls", "dimoskopiseis", "metron-analysis", "opinion-poll", "mrb", "alco", "gpo", "marc", "interview", "prorata", "pulse-rc", "real-polls", "ownership", "outlets", "coverage", "leads"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Continue the poll enrichment from the outlet leads, then build the two-layer ownership/commission view for the Εκλογές page."
repository: "github.com/vaszafei/apotypos-demo-redesign"
repo_root_sha: "7e07496eb580d9bb6dcf0c9d72f5c103f293bd53"
branch: "claude/analyses-restyle"
head: "7e07496"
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
| Alco | 16 | 2023-09-28 | 2025-09-27 | partial |
| GPO | 6 | 2025-03-10 | 2026-10-19 | partial |
| Marc | 8 | 2023-11-16 | 2024-06-05 | partial |
| Interview | 28 | 2023-12-08 | 2025-09-22 | partial |
| Prorata | 16 | 2023-11-20 | 2026-12-02 | as published |
| Pulse RC | 20 | 2023-09-27 | 2025-10-20 | partial |
| Real Polls | 20 | 2023-11-29 | 2026-11-09 | partial |
| **Total** | **187** | | | 10 pollsters |

Counts are records, not distinct polls: MRB, Prorata and Pulse have separate European/parliamentary records from the same fieldwork. Metron and Opinion Poll also have EU records.

## What was finished in this session

- **MRB deep pass:** found MRB's OPEN TV decks in the `tvopen.gr` press archive. These are MRB-branded slides with the legal ταυτότητα, hosted by the client, so they fit `pollster-document`. Recorded Jan 2024 (parliament + EU), Feb 2024 (parliament + EU), Aug 2024, Oct 2024, Jan 2025 and Dec 2025 ΤΑΣΕΙΣ. Documented why the rest could not be used.
- **Ownership map:** `pollsters.meta.json`, `outlets.meta.json`, `pollster-ownership.md`. Key correction: **Metron works for MEGA, MRB works for OPEN TV**. No pollster is owned by one of the ten prototype outlet groups; the links are commissions or “same group as the client”.
- **Iefimerida correction:** the prototype had Iefimerida as Marinakis-owned. It passed to **Intelext/Wide Media (Bakos, Kaymenakis, Exarchou) in January 2026**. Corrected in `web/public/data/elections.json`; that file is **not tracked by git**, so the change is local.
- **Outlet article corpus:** 2,944 poll-related articles from 8 of the 10 outlets:
  - Iefimerida 650, Flash.gr 449, In.gr 477, Ta Nea 371, To Vima 378, Naftemporiki 559, Proto Thema 31, Newsbomb 29.
  - `coverage.json`: 186 of 187 records matched to articles (1,742 links).
  - `leads.json`: 487 articles naming a pollster but matching no record: GPO 132, Interview 88, Alco 80, MRB 76, Marc 61, Pulse 39.
- **GPO document discovery:** `lead-documents-gpo.json` follows the GPO leads. 82 articles contain GPO chart images (314 images); 5 link PDFs.
- **Five polls added from the leads:**
  - GPO March 2025 (fieldwork 6–10 Mar, n=1,100, Flash.gr), intention.
  - GPO June 2025 (10–13 Jun, n=1,000, Παραπολιτικά 90,1 FM), estimate only — the intention table is a five-month trend row that does not map reliably.
  - Alco May 2025 (28–30 Apr + 2–3 May, n=1,000, Alpha), intention.
  - Alco June 2025 (10–14 Jun, n=1,001, Alpha), intention.
  - Alco September 2025 (23–27 Sep, n=1,000, Alpha), intention.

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

All are untracked. Nothing is committed or pushed.

## Important data caveats

- **Source rule:** figures only from the pollster's document, never from article text. The outlet corpus is a locator layer; `coverage.json` and `leads.json` are not figures.
- **Party keys:** `kidi` for Κασσελάκης' party, including its 2026 “ΔΗΜΟΚΡΑΤΕΣ” label. Loverdos' 2024 party is `dimokrates`. New keys in use: `no_answer`, `symmachia_ellinon`, `elas`, `elpida`, `kosmos`, `patriotes`, `fl`, `dimokrates`.
- **GPO June 2025** has `intention: null`. **Alco** has no estimate by design (prints only valid-vote intention). **MRB Feb 2024 EU** has `estimate: null` because the slide prints only six parties (sum 82.7).
- **MRB split charts:** the top value is current, the grey box is the previous measurement. `Λευκό / Άκυρο / Αποχή` is one figure.
- **Interview** has 18 records with `estimate: null` because the PDF prints only a range.
- **Real Polls** often has only one side of the pair: 2026 records have only `estimate`, 2025 records mostly only `intention`.
- **`web/public/data/elections.json`** is untracked in this repo snapshot. The Iefimerida owner fix exists only locally.
- **Unrelated working-tree changes** are present and must not be touched:
  - `web/app/assets/css/plegma.css` (M)
  - `web/app/components/group/GroupDetail.vue` (M)
  - `web/app/components/group/GroupBranches.vue` (??)
  - `docs/prompts/2026-12-08-outlet-group-restyle/` (??)
  They look like another session's work.

## Ownership answer to carry forward

- **Metron → client MEGA → Alter Ego (Marinakis) → also Ta Nea, To Vima, Proto Thema.**
- **MRB → client OPEN TV → Dimera (Savvidis).** MRB was RPC 56% / WPP 44% until January 2026, then acquired by Choose (Detsis).
- **GPO → client Iefimerida → Wide Media; Opinion Poll → client Action 24 → Wide Media; Flash.gr is in the same group.** This is the strongest cross-pollster group link.
- **Marc → Proto Thema (Alter Ego) and ANT1 (Antenna/In.gr).**
- **Pulse → ΣΚΑΪ (Alafouzos) → Kathimerini.**
- **Prorata → Newsbomb (DPG/Giannakopoulos).**
- **Alco → Alpha (Vardinogiannis); Real Polls → Star (same group).**
- **No ownership edge between any pollster and an outlet group was found.** Do not draw solid ownership lines for commissions. Use two layers: solid ownership, dashed commission.

## Next steps, in priority order

1. **Continue Alco October–December 2025.** The Alco portfolio has the decks; the old scratchpad images may be gone. Each is the same chart shape as May/June/September and takes a few minutes.
2. **GPO 2023–2024.** Use `leads.json` filtered to `gpo`, then `lead-documents-gpo.json`. The 2023-10 PDF is image-only; the 2024-03 chart images have both intention and estimate but no printed fieldwork/sample, so they need an identity source before they can be records.
3. **Interview/Pulse/Marc/MRB leads.** The candidate lists and old scratchpads are in `/tmp/claude-1000/.../scratchpad/polls/` if still present. Re-fetch if not.
4. **Complete the outlet scrape:** Kathimerini (403; `webfetch` can reach the tag page, scripted requests cannot) and ANT1/antenna.gr (no usable poll tag).
5. **Build the page layer:** compact fixture from results + polls; two-layer ownership/commission graph; coverage overlay; 2–3 Εκλογές mocks.
6. **Decide commit/PR.** The branch is `claude/analyses-restyle`; the user has not approved a commit yet.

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

- Commit and open the PR now, or finish more polls first?
- Which series first: Alco 2025, GPO 2023–2024, or Interview/Pulse?
- Should the ownership graph live on the existing `?tab=owners` view or a new pollster page?
- For GPO chart-only releases, is a client-hosted chart image with no printed ταυτότητα acceptable, or must the record wait for a PDF?
