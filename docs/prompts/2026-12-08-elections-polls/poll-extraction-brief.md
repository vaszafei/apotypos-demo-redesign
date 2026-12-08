# Brief: extract one pollster's national polls

This brief is shared by every poll-extraction agent. Your own prompt names the pollster, the slug and any leads.

## Goal

Find every national Greek political poll by your pollster with fieldwork from **2023-06-26 to 2026-12-08**, and extract both the πρόθεση ψήφου (intention) and the εκτίμηση ψήφου (estimate) **exactly as printed**.

This is data work only:
- Write only your two output files.
- Don't touch any other repo file.
- Don't use git.

- Repo: `/home/zafnitlab/Documents/apotypos-demo-redesign`
- Output:
  - `web/scripts/elections/polls/<slug>.json`
  - `web/scripts/elections/polls/<slug>.notes.md`
- Scratch folder: `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/b1b31c1e-3f5c-4cfa-adf9-5c0034c10c4f/scratchpad/polls/<slug>`. Put all downloads here. PDFs and images never go in the repo, because the pollster holds the copyright.
- Worked examples (read them first, then match their shape and notes style): `web/scripts/elections/polls/metron-analysis.json` and `metron-analysis.notes.md`.

## Source rules (the user's, hard)

Figures may come only from **the pollster's own release document**. Every record gets a `sourceTier`:
- `"pollster-site"`: the pollster's own domain, or a Wayback Machine copy of a page or file on the pollster's own domain. When it's a Wayback copy, put the archive URL in `archiveUrl`.
- `"pollster-document"`: the pollster's own report, i.e. the PDF or slide deck with the pollster's branding and the legal ταυτότητα (client, dates, sample, method). It is hosted elsewhere: on the client's site, or on the pollster's own social account (X, Facebook, LinkedIn, Instagram, YouTube). The file must be the pollster's document, not a journalist's retelling. Put the hosting URL in `documentUrl`, and say who hosts it in `notes`.

Never use these:
- Figures written in a news article's text, or a TV graphic re-drawn by the channel.
- Wikipedia, Europe Elects, dimoskopiseis.gr, PolitPro, Politico or KalpiCast.
- Any aggregator.

Those may only help you **locate** a release, for example to learn a fieldwork date or a client. A poll you can find only in those sources is a **gap**. List it in the notes with its date, its client and where you saw it, and give no figures.

When `robots.txt` disallows crawling, prefer the Wayback CDX API (`http://web.archive.org/cdx/search/cdx?url=<domain>/*&output=json&fl=timestamp,original,mimetype&collapse=urlkey`) over the live site, and keep live requests few.

Be polite in general:
- About 1 request a second.
- A normal browser User-Agent.
- No personal details in any request.

## Record shape

The file's top level is `{ "pollster": "<slug>", "generated": "<ISO date>", "polls": [...] }`, sorted by `fieldworkEnd`. Each poll is:

```
{ "id": "<slug>-<fieldworkEnd>", "pollster": "<Display Name>", "client": "...", "clientSlug": "<slug in outlets.meta.json>" | null,
  "fieldworkStart": "YYYY-MM-DD", "fieldworkEnd": "YYYY-MM-DD", "published": "YYYY-MM-DD" | null,
  "sample": 1000, "method": "CATI" | "CAWI" | "CATI+CAWI" | "F2F" | ... | null, "scope": "national",
  "sourceTier": "pollster-site" | "pollster-document",
  "sourceUrl": "<release page>", "documentUrl": "<pdf/image url>" | null, "archiveUrl": "<wayback url>" | null,
  "question": "parliament" | "european",
  "intention": { "<party>": 22.5, ..., "other": x, "undecided": x, "no_answer": x, "blank_invalid": x, "abstain": x },
  "estimate": { "<party>": 29.1, ..., "other": x } | null,
  "labels": { "<party>": "<label exactly as printed>" },
  "notes": "..." | null }
```

- `client` is the outlet the poll was made for, in a normalised spelling. `clientSlug` is its entry in `outlets.meta.json`; it is `null` only when the document prints no client. When the printed client spelling differs from the normalised one (for example the `Αυτοχρηματοδοτούμενη …` variants, `ALPHA`, `ΠΡΩΤΟ ΘΕΜΑ`), keep the printed text in `notes`.
- Store values exactly as printed. Don't rescale, round, or compute one figure set from the other.
- If "Άκυρο/Λευκό/Αποχή" is printed as one figure, store it under `blank_invalid` and say so in `notes`.
- If only the valid-vote chart ("επί των εγκύρων") exists, store it as `intention` and flag it in `notes`.
- Keep ΔΑ under `no_answer`, apart from `undecided`, when it is printed apart.
- A party that a poll doesn't show gets no key. Never write 0 for "not polled".
- The main vote question goes in the record. Scenario questions go in `notes`, one line each.
- If an id clashes with another, add `-2`.
- When a poll's party labels are logos only, compare the order with the estimate table or the seat table, and note it.

## Party keys

| Key | Party |
|---|---|
| `nd` | Νέα Δημοκρατία |
| `syriza` | ΣΥΡΙΖΑ |
| `pasok` | ΠΑΣΟΚ |
| `kke` | ΚΚΕ |
| `el` | Ελληνική Λύση |
| `niki` | Νίκη |
| `plefsi` | Πλεύση Ελευθερίας |
| `spartiates` | Σπαρτιάτες |
| `mera25` | ΜέΡΑ25 |
| `nea_aristera` | Νέα Αριστερά |
| `fl` | Φωνή Λογικής |
| `kidi` | Κασσελάκης' Κίνημα Δημοκρατίας, **including its 2026 names "ΔΗΜΟΚΡΑΤΕΣ" / "ΔΗΜΟΚΡΑΤΕΣ-ΠΡΟΟΔΕΥΤΙΚΟ ΚΕΝΤΡΟ"** |
| `dimokrates` | Loverdos' ΔΗΜΟΚΡΑΤΕΣ, 2024 only |
| `elas` | Τσίπρας' ΕΛ.Α.Σ., 2026 |
| `elpida` | Καρυστιανού's Ελπίδα για τη Δημοκρατία, 2026 |
| `symmachia_ellinon` | Συμμαχία Ελλήνων |
| `kosmos` | ΚΟΣΜΟΣ |
| `antarsya` | ΑΝΤΑΡΣΥΑ |
| `patriotes` | Πατριώτες |
| `other` | any other party |

For any other party, add a new snake_case key and list it in the notes.

## Write as you go

An earlier run of this job hit a usage limit and lost everything. So:
- Write your candidate URL list to the scratch folder first.
- Rewrite the JSON file after every 3–5 polls.
- After each poll, check that the intention and the estimate each sum to about 100. Note any sum outside 98–102.

## Notes file

Plain, short English, with these sections:
- **Sources:** how you found the releases (URL patterns and list sources).
- **Count:** how many polls, by tier and by question, with the first and last fieldwork dates.
- **Gaps:** months with no poll; known polls with no usable document, each with its date and client.
- **Skipped:** what you skipped and why.
- **Format quirks.**
- **Sum check failures.**
- **New keys.**
- **Effort:** fetches, which steps were scripted and which by eye, and the rough time.

## Report back

In under 250 words: count by tier, date range, gaps, sum failures, effort, and anything doubtful.

## Tools

- `curl`
- `pdftotext -layout`
- `pdftoppm`
- `tesseract` (ell+eng)
- `python3 -I`, for any script that reads downloaded files
- The Read tool, to look at images and read charts by eye
