# Prompt: extend the Εκλογές poll dataset back to the July 2019 election

Branch `claude/elections-polls-2019-2023` (from `claude/elections-polls-gpo`, head 8ed9899, local only; no push, no PR until the user asks).

## Why

The app shows official results from 2019 (European 2019-05, national 2019-07, 2023-05, 2023-06, European 2024-06), but the polls start at 2023-06-26. The user chose to extend the polls back to the 2019-07-07 election, in stages, newest first.

## Rules (the user's, hard, same as `docs/prompts/2026-12-08-elections-polls/poll-extraction-brief.md`)

- Figures only from the pollster's own document (a PDF or deck with the ταυτότητα, a pollster-branded chart image hosted by the client, or the pollster's own site or social account). No Wikipedia, dimoskopiseis.gr (its archive starts in Sep 2024 anyway), Europe Elects, PolitPro, Politico, KalpiCast or any aggregator, not even for dates or sample.
- A news article, or an outlet page, may only locate a release. A poll whose dates or sample are not printed in the pollster's document is a gap: list it, with no figures.
- Broadcast graphics redrawn by a channel are not a pollster document.
- Never write 0 for a party that is not printed. Method stays null when not printed. A min-max band is never stored as a point estimate.
- Figures exactly as printed; one-decimal numbers kept as text in the JSON; each set sums to 99.5-101.0 or is justified in `notes`.
- No push, no PR, do not edit `scandals.json`, keep PDFs and images out of the repo (scratch folder only).

## Stages (newest first)

1. **2023-01-01 to 2023-06-25**: the run-up to the May and June 2023 elections.
2. 2022-01-01 to 2022-12-31.
3. 2021.
4. 2020.
5. 2019-07-08 to 2019-12-31.

After each stage: rebuild the fixture (`cd web && node scripts/elections/build-fixture.mjs`), update each pollster's `.notes.md`, commit with a conventional message, and note the counts and gaps in `report.md` here.

## Open points

- The brief and the pollster files say "window 2023-06-26 to 2026-12-08". The notes should say the new window.
- Parties that exist only before 2023 (for example ΑΝΕΛ, Χρυσή Αυγή, ΚΙΝΑΛ naming) need keys; labels follow the printed text. `anel` and `xa` already exist in `build-fixture.mjs`.
- How the app displays polls before 2023-06-26 is not checked yet. Check once stage 1 is in the fixture.
