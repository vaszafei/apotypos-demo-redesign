# Report: Αναλύσεις restyle discovery + elections/polls research (2026-12-07)

Branch `claude/analyses-restyle` (off `main` at `a7ebc68`). Discovery and research only; no code changed.

## Done
- `report.md` of the UN map session committed to PR #239 (`ed0c5ee`, pushed).
- `prompt.md` saved; `docs/solutions/` read (quote-the-user, layout-literal, match-type-and-controls, sign-in-for-gated-pages, PR flow).
- Three background agents, each writing one file here:
  - `inventory-pi-war-coverage.md`: /narrative, /gaza, /israel, /gaza-language, /war, /coverage. Template catalog, data measured per page, 2–3 directions each.
  - `inventory-france-cases-elections.md`: /france-riots, /cases, /elections (5 tabs), the /fingerprints entry.
  - `research-elections-polls.md`: official results and per-poll data, 2019 → Dec 2026, each claim marked fetched / not verified.

## Measured / verified by me
- `elections.js` `vote2023` = June 2023 national % (ΝΔ 40.56 … ΜΕΡΑ25 2.5), 8 parties, no Σπαρτιάτες. `polls` = 12 keys `2025-01`…`2025-12`, one average per party per month, no pollster/fieldwork/sample.
- Output files: inventories 240 + 122 lines, research 268 lines.

## Main findings (from the agents, not re-measured by me)
- All Αναλύσεις pages run on real snapshots of live apotypos.org (`make-politics-world.py`, `make-world-reports.py`); none synthetic. None of their windows overlaps the Nuxt window (14–27 Oct).
- Counts disagree between files (Gaza: 2,648 / 2,592 / 2,517); `gaza.js` is loaded by no page.
- Elections press data: 161-day gap (2025-12-29 → 2026-06-08), 10 outlets, none on the left, ΕΛ.Α.Σ. missing, ΠΛΕΥΣΗ likely undercounted.
- /fingerprints was removed on purpose (`1c7bbb5c`); the ported-pages entry is a redirect; `isPorted('/fingerprints')` still returns true.
- No election since June 2024; next national due by July 2027. Ministry results pages load plain JSON (national, 59 districts, municipalities, stations) for 2019, May/June 2023, EU 2019/2024; no stated licence. Wikipedia poll tables: ~700 national polls Jul 2019 → 2 Dec 2026 + 61 EU polls, with pollster, fieldwork dates, sample, CC BY-SA 4.0; they mix vote estimate and rescaled intention without a flag.

## Not done
- No options mocked on the real pages yet (waiting for the user's pick).
- Politico, KalpiCast, Europe Elects' terms, the ΕΣΡ registry not verified.
