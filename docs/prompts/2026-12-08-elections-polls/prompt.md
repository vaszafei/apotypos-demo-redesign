# Prompt (2026-12-08, resumed from handoff-elections.md)

`/ce-handoff resume docs/prompts/2026-12-07-analyses-restyle/handoff-elections.md`, then:

> go ahead with the three pollsters

Scope: extract every national poll (fieldwork 2023-06-26 → 2026-12-08) from the own releases of Metron Analysis, Opinion Poll and MRB, both πρόθεση and εκτίμηση ψήφου, gaps marked. Output `web/scripts/elections/polls/<pollster>.json` + `<pollster>.notes.md`. No Wikipedia, Europe Elects, dimoskopiseis.gr, PolitPro or aggregators; a news article may only help locate a release. PDFs stay out of the repo. Report count, coverage, gaps and effort per pollster, then wait for the user before adding pollsters.

Earlier user words that carry over: "lets try not to use wikipedia, but official greek gov data"; "we dont want the outlets now here for now"; polls "with timestamp".

## Follow-up (same session)

> we have to search deeper for mrb, and also i think there are more than 3 big polls enterprises

Second pass: MRB OPEN TV slide decks, plus seven extra pollsters (Alco, GPO, Marc, Interview, Prorata, Pulse RC, Real Polls). The result is in `report.md`; per-pollster notes are beside the JSON files.

## Enrichment pass (same session)

> lets try to enriched the data. can we find more for the polls? first for the companies behind and if are connected with the groups we have ... then we have to try for our outlets to scrape explicit on those the articles about polls

Done: `pollster-ownership.md`, `pollsters.meta.json`, `outlets.meta.json`, and the `outlet-articles/` corpus (2,944 articles from 8 outlets), plus `coverage.json` and `leads.json`.

## Continuation: GPO + Alco

> yes

Applied the Iefimerida ownership correction to `web/public/data/elections.json` (the file is not tracked by git). Added 5 polls from the outlet leads: GPO March 2025 and June 2025; Alco May, June and September 2025. Total is now 187 records. Coverage and leads were regenerated.

## Continuation: Alco 2025 gaps

> continue

Added Alco February, March, November and December 2025, then all 12 releases of 2026 (Alpha, Flash.gr and EfSyn). Alco is now 32 records and complete as published. Then added eight GPO records from GPO chart/table images and printed `tautotita`: January 2024 (parliament + European), February 2024 (European), May 2024 (European, n=2,900), November 2024 (parliament), April 2025, September 2025 and April 2026 (parliament). Total is 211. `coverage.json` is 210 of 211 records (2,024 links); `leads.json` is 359. The first pass is committed in `5eab031`; this continuation is uncommitted.

Handoff for the next session: `handoff.md` in this folder.
