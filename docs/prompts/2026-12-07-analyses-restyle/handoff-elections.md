---
artifact_contract: "ce-handoff/v1"
created_at: "2026-12-07T13:59:00Z"
title: "Εκλογές: official results archived, per-poll extraction from pollster releases stopped at the usage limit"
summary: "Next session works on Εκλογές only: official Ministry results for May 2023, June 2023 and EU 2024 are archived and committed; extracting polls (June 2023 to now) from Metron Analysis, Opinion Poll and MRB was cut off by the usage limit before any poll file was written."
keywords: ["elections", "ekloges", "polls", "dimoskopiseis", "ypes", "official-data", "metron-analysis", "opinion-poll", "mrb", "analyses-restyle"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Work with Εκλογές: finish the per-poll data from the pollsters' own releases, then turn the official results and polls into page options for /elections"
repository: "github.com/vaszafei/apotypos-demo-redesign"
repo_root_sha: "845241736ed44ba5d26a3871a5922fb530f2fd52"
branch: "claude/analyses-restyle"
head: "7e07496"
---

# Εκλογές: official data first

## What the user asked (their words)

- "lets start with ekloges, lets try not to use wikipedia, but official greek gov data"
- "we dont want the outlets now here for now": press coverage, outlets, owners and bylines stay out of this work.
- "lets start with what i said": from the earlier request, "from now back to 2020, for elections data, these are free, and for δημοσκοπήσεις, with timestamp; there we can do very important and interesting stuff."
- On polls the user answered "1" to my question. That picked: **the pollsters' own releases, June 2023 to now, both vote intention and vote estimate, gaps marked. Start with 2–3 pollsters to measure the effort before doing all of them.**

My reading, not the user's: "official greek gov data" is fully possible for the results. For polls no government body publishes data. Law 3603/2007 art. 6 §3 obliges each pollster to post all of a poll's data on its own site, so the pollster's release is the official primary source. The user accepted this by choosing option 1.

## Done (committed on `claude/analyses-restyle`, not pushed, no PR)

- `85a9b71` discovery docs in this folder:
  - `inventory-france-cases-elections.md`, the Εκλογές section: what today's `elections.js` holds and its flaws. `polls` is 12 monthly averages for 2025 typed by hand. `vote2023` is the June 2023 % without Σπαρτιάτες. The press part has a 161-day gap.
  - `research-elections-polls.md`: §A1 has the Ministry URL patterns and field glossary (Gramenoi, Egkyra, Akyra, Leyka, Edres). §B7 lists the pollster sites. §B8 covers the law. §B9 explains intention vs estimate. §B10 lists the new parties of 2024–2026. §C has the proposed record shapes.
  - `report.md`: the results of the discovery session.
- `7e07496`: `web/scripts/elections/fetch.mjs` and `web/scripts/elections/raw/{gr-national-2023-05,gr-national-2023-06,gr-european-2024-06}.json`, about 1.1 MB each.
  - Each raw file has: `parties` (id → name, shortName, colour from the site's `model.el.js`), `national {result, meta}`, `districts` (60 = 59 + Εξωτερικού, each with `result`, `meta` and its municipality ids), `municipalities` (332), and `map` (the site's district map JSON).
  - Sources: the 2023 data is from `ekloges-prev.singularlogic.eu`, the Ministry's contractor archive. EU 2024 is from `ekloges.ypes.gr/current`, which the next election will overwrite. That is why the files are archived.
  - Verified: the national % match the known results (June 2023 ΝΔ 40.56, ΣΥΡΙΖΑ 17.83, ΠΑΣΟΚ 11.84; EU 2024 ΝΔ 28.31). District valid votes add up exactly to the national total for all three elections.
  - Not explained yet: municipality valid votes add up to less than national, by 76,315 (May 2023), 84,727 (June 2023) and 113,799 (EU 2024). My guess is special-station and postal votes not tied to a municipality. Not checked.
  - The 2023 national JSON has `official: 0` (unofficial until the courts certify). EU 2024 has `official: 1`.
- PR #239 (`claude/un-israel-plegma`) got its `report.md` in `ed0c5ee`, pushed. That PR is still open and is separate work.

## In progress: polls (nothing written to the repo yet)

Three background agents were extracting polls, one per pollster: Metron Analysis, Opinion Poll and MRB. Fieldwork window 2023-06-26 → 2026-12-07. All three stopped on the 5-hour usage limit (reset 17:00 Europe/Athens on 2026-12-07) before writing any output. They cannot be resumed from a new session.

Their partial state is **machine-local and may be gone**, in this session's scratchpad `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/4bb5c2bb-1f20-4695-9e39-084bfc7acb8c/scratchpad/polls/`:
- `opinion-poll/`: `slugs.txt` (38 slugs, e.g. `panelladiki-ereyna-action-24-septemvrios-2023`), 38 PDFs in `pdf/`, `listing.txt`, `sitemap.xml`. PDF URL pattern: `opinionpoll.gr/api/public/research/<slug>/pdf`.
- `metron-analysis/`: `cand.txt` (45 candidate post URLs, many not polls, e.g. "Metron Forum"), 87 files in `raw/`.
- `mrb/`: `sitemap_index.xml`, WordPress `media_all*.json`, `projfull.json`, and 8 table images in `sheets/` (some MRB figures are images and will need reading by eye).

Intended outputs (agreed in my prompts, not yet in the repo): `web/scripts/elections/polls/<pollster>.json` and `<pollster>.notes.md`. PDFs are kept out of the repo (pollster copyright); the JSON keeps only the figures and the source URL. Record shape (my call):

```
{ id: "<pollster-slug>-<fieldworkEnd>", pollster, client, fieldworkStart, fieldworkEnd, published|null,
  sample, method|null, scope: "national", sourceUrl, documentUrl|null,
  intention: { <party>: %, other, undecided, blank_invalid, abstain },   // πρόθεση ψήφου, exactly as printed
  estimate: { <party>: %, other } | null,                                // εκτίμηση ψήφου, exactly as printed
  labels: { <party>: "<pollster's label>" }, notes|null }
```
Party keys: nd, syriza, pasok, kke, el, niki, plefsi, spartiates, mera25, nea_aristera, fl, kidi (Κασσελάκης), elas (Τσίπρας, 2026), elpida (Καρυστιανού, 2026), other. Add new ones when needed.

Rules for poll data, all from the user: not Wikipedia, not Europe Elects, dimoskopiseis.gr, PolitPro or news aggregators. A news article may only help locate a release. Pulse RC's own posts had no party figures (research §B7).

## Not started

- A build step that turns `raw/*.json` into a compact fixture for the Nuxt page (`useFixture` reads `web/public/data/<key>.json`; see `web/scripts/sync-prototype.mjs`), and the mapping of party ids across elections (ΝΔ = 2 in all three; others not checked).
- The 13 regions, built by summing districts (district `meta.NOMOS_ID`).
- Any page work. No Nuxt `/elections` page exists. The old one is `docs/redesign/prototypes/elections-v2.html` (5 tabs). The outlet-based tabs are out of scope by the user's words above.
- Left out on purpose (my call, told to the user): the 7 July 2019 national election (before the user's "2020"), and the October 2023 regional and municipal elections (candidates, not parties). Archive URLs for both are in research §A1.

## Constraints that carry over (memory notes)

Options are mocked on the real page with screenshots before building. Small commits and an early PR with a Netlify preview, judged at about 1916 px, desktop only. Rectangular controls. One line-chart style (`LinesChart`) and one date picker. Plegma webs are full screens, never inside a card, and not circular/radial. Αναλύσεις pages need `localStorage['proto-user']` in Playwright (`docs/solutions/workflow/checks-must-sign-in-for-gated-pages.md`). Read `docs/solutions/` before planning. Save the new session's prompt in its own `docs/prompts/<date>-<name>/prompt.md` (CLAUDE.md).

## Plausible next step (one path)

Rerun the poll extraction for the same three pollsters, reusing the scratchpad lists above if they still exist. Review the per-pollster notes for effort and gaps, and show the user the count, coverage and effort before adding more pollsters. Then build the compact fixture from results + polls and mock 2–3 Εκλογές views on the real page for the user to choose from.
