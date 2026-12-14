# Report: fill the remaining poll gaps

Date: 2026-12-09. Branch: `claude/elections-polls-gpo`. Fixture: **311 polls**.

## Counts

| Pollster | Records |
|---|---:|
| Alco | 33 |
| GPO | 29 |
| Interview | 56 |
| Marc | 22 |
| Metron Analysis | 35 |
| MRB | 30 |
| Opinion Poll | 30 |
| Palmos Analysis | 8 |
| Prorata | 16 |
| Pulse RC | 31 |
| Real Polls | 21 |
| **Total** | **311** |

The fixture has 218 polls with an estimate, 307 with an intention, 301 with a party group, 19 parties and 11 pollsters.

## New records in this pass (8)

| Record | Identity source |
|---|---|
| `alco-2026-12-05` | Alco deck on Issuu; ταυτότητα p.2: 1-5 Dec, n=1,000, CATI, client ALPHA |
| `interview-2026-12-05` | Interview slides in client Political PDF (`POLITICAL-T-1604.pdf`); identity block: 2-5 Dec, n=3,306, CAWI, ±1.8 |
| `mrb-2024-07-04` | MRB ΤΑΣΕΙΣ July 2024 PDF (hosted by euro2day); 27 Jun-4 Jul, n=2,000, F2F+CAWI |
| `marc-2025-09-02` | Marc double-poll PDF hosted by Proto Thema; 27 Aug-2 Sep, n=1,193, CATI+CAWI |
| `marc-2025-09-11` | Same Marc PDF; 8-11 Sep, n=1,208 |
| `palmos-2025-12-29` | Palmos PDF on palmosanalysis.com; ταυτότητα p.2: 22-24 and 27-29 Dec, n=1,005, 59% CATI + 41% CAWI, ±3.1 |
| `palmos-2026-09-18` | Palmos deck hosted by TheOpinion; ταυτότητα p.2: 14-18 Sep, n=1,021, 73% CATI + 27% CAWI, ±3.1 |
| `marc-2026-07-23` | Marc PDF hosted by Proto Thema (`πανελλαδικη_πρωτο_θεμα_ιουλιος_2026.pdf`); ταυτότητα p.2: 20-23 Jul, n=1,178, CATI+CAWI, ±2.9 |

Also fixed `gpo-2024-06-07`: the estimate is a printed min-max band, so `estimate` is null and the band is in the notes.

## Remaining gaps

- **GPO 2025-11 (Parapolitika).** GPO chart with both vote sets exists, but no printed fieldwork dates or sample. GPO has no data on its own site; its Facebook page is login-walled; the Parapolitika print page has no inside pages or e-paper; client Instagram reels expose only a thumbnail.
- **GPO 2024-11-16 (Parapolitika).** GPO chart exists, no printed identity. Same checks, no result.
- **GPO 2026-11 (Parapolitika).** A 25 Nov 2026 secondary analysis of a GPO November survey exists, but no GPO vote chart, PDF or ταυτότητα was found. Probes of Parapolitika file paths and the typosthes/flash GPO PDF patterns returned nothing.
- **GPO Star releases.** Broadcast graphics only; no GPO-made PDF or ταυτότητα.
- **Marc 2025-05-17.** Proto Thema carries only the intention chart and article text; no full Marc PDF or ταυτότητα. Probes of the May 2025 Proto Thema PDF paths returned 404.
- **Marc 2026-06-06.** Client article prints neither fieldwork dates nor sample; no Marc deck found.
- **MRB 2026-05, 2026-10 and the 2025 leads (2025-04-10, 2025-05-29, 2025-06-26).** Figures exist in client articles, but no MRB deck or printed ταυτότητα. MRB's WordPress media/search endpoints are blocked by Wordfence.
- **Palmos 2026-06 and 2026-11.** June: client article text only; no Palmos deck or chart. November: a Palmos ταυτότητα deck for the 2030 special and one estimate chart exist, but no intention chart or full vote release.
- **Interview Jul 2024 and Jul 2025.** No national vote release; the July material is regional/thematic.
- **One-off months.** The remaining Alco, Opinion Poll, Pulse, Metron, Prorata and Real Polls gaps are months with no release in the published series. Opinion Poll's 22/04/2024 estimate appears only in another poll's trend table.

## Web checks made

- Marc: `marc.gr` archive ends in June 2024; Proto Thema PDF paths were probed and the July 2026 deck was found.
- GPO: `gpo.gr` has no posts or media after 2020; typosthes hosts the October 2026 PDF (record already present); flash.gr hosts the July 2026 PDF (record already present); Parapolitika's PDF pattern and article sitemap were searched.
- MRB: `mrb.gr` project index and December 2025 slide deck inspected; further media/API access blocked.
- Palmos: portfolios sitemap inspected; no June or November 2026 portfolio.
- Parapolitika: article sitemap shards checked for a main GPO November 2026 article; only the secondary analysis exists.

## Repo state

No push and no PR. `scandals.json` untouched. PDFs and images stayed in `/tmp/opencode/polls`.
