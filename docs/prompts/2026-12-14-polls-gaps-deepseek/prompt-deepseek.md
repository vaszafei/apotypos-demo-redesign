# Prompt for DeepSeek: fill the poll gaps of one pollster (2023-06-26 to 2026-12-14)

## For the user (not part of the prompt)

- Run it once per pollster. Change only the two lines `YOUR POLLSTER` and `REPO`.
- Start it in a checkout of `main` with no uncommitted poll files. The main checkout (`/home/zafnitlab/Documents/apotypos-demo-redesign`) has uncommitted Marc work (stages 1-5, 55 records), so do not run it there and do not run Marc until that work is committed.
- Suggested order, most to find first: `gpo` (46 leads), `mrb` (34), `marc` (9), `prorata` (6), `real-polls`, `palmos`, `opinion-poll`, `interview`, `alco`, `pulse-rc`, `metron-analysis`.
- When a run comes back, in `web/`:
  1. `node scripts/elections/check-polls.mjs <slug>`: must say `No errors`. It checks the shape of every record, the source rules a script can see (no aggregator URL, no 0, one decimal, sums 99.5-101 or explained, dates and sample printed), and that no line of the existing records changed since `HEAD`.
  2. `node scripts/elections/build-fixture.mjs` then `npm test`.
  3. Read the new `<slug>.notes.md` section and the agent's report; open a few `documentUrl`s by hand, especially any chart that also carries the client's graphics credit.
  4. Regenerate the gap list: `node scripts/elections/poll-gaps.mjs --to <today> > ../docs/prompts/2026-12-14-polls-gaps-deepseek/gaps.md`.

---

YOUR POLLSTER: **<slug>** (one of `alco`, `gpo`, `interview`, `marc`, `metron-analysis`, `mrb`, `opinion-poll`, `palmos`, `prorata`, `pulse-rc`, `real-polls`)

REPO: **<absolute path of the checkout>**

## Job

The poll dataset of this repo has one file per pollster, `web/scripts/elections/polls/<slug>.json`. For YOUR POLLSTER, find the national Greek vote polls with **fieldwork from 2023-06-26 to 2026-12-14** that are not in the file yet, and add each one **exactly as printed** in the pollster's own document: the πρόθεση ψήφου (intention) and, when printed, the εκτίμηση ψήφου (estimate).

Most of the file is done. This run is about what is left: the months with no record, the leads (articles that name the pollster but match no record), and anything published after 2026-12-08, when the last pass stopped.

Finding nothing is a valid result. A gap written down with where you looked is worth more than a record with a guessed figure.

## Read first, in this order

1. `docs/prompts/2026-12-08-elections-polls/poll-extraction-brief.md`: the record schema, the party keys, the source rules and the notes style. Its window and its scratch path are old; use the ones in this prompt. Everything else in it applies.
2. `docs/prompts/2026-12-14-polls-gaps-deepseek/gaps.md`, your pollster's section: the months with no record and the leads, each with date, outlet, title and URL.
3. `web/scripts/elections/polls/<slug>.notes.md`, all of it: where this pollster's releases are hosted, how they were found, the format quirks, and the **Gaps** already searched for. Do not search again for a gap the notes already closed unless you have a new place to look.
4. `docs/prompts/2026-12-09-elections-polls-gaps/report.md`: the last gap pass for all pollsters and the web checks made then.
5. `web/scripts/elections/polls/<slug>.json`: 2 or 3 records, for the exact shape and formatting.

## Before you start

In `REPO/web`, run `node scripts/elections/check-polls.mjs <slug>`. It must print `0 new since HEAD` for your file. If it shows new records already, someone's unfinished work is in the file: stop and report that; change nothing.

## Hard source rules (the user's; no exceptions)

- Figures only from **the pollster's own document**: its PDF or slide deck with the ταυτότητα (client, fieldwork dates, sample, method), a chart image branded by the pollster and hosted by the client, or the pollster's own site or social account.
- **Never** use Wikipedia, dimoskopiseis.gr, Europe Elects, PolitPro, Politico, KalpiCast or any aggregator, not even for a date or a sample.
- A news article or an outlet page may only **locate** a release. Figures written in an article's text, and graphics a TV channel or newspaper drew itself, are not a source.
- No printed fieldwork dates **or** no printed sample (in the pollster's document, or in an identity block quoted in the client's article) = a **gap**: write it in the notes with its date, client and where you saw it, and give **no figures**.
- `sourceTier` is `pollster-site` (the pollster's own domain, or a Wayback copy of it, with `archiveUrl`) or `pollster-document` (the pollster's document hosted elsewhere, with `documentUrl`).
- A chart with the pollster's logo that also carries the client's graphics credit (for example "infographics | PARAPOLITIKA.gr") is accepted only when the full ταυτότητα is printed in the same release; say so in `notes` and in your report.

## What not to guess

- No figure from an article's text, from a bar's length, or from a chart with no printed numbers.
- No fieldwork date taken from the publication date, and no sample taken from another poll of the same series.
- No 0 for a party that is not printed: leave the key out.
- No point estimate from a min-max band: `estimate` is null and the band goes in `notes`.
- No estimate computed from the intention, and no rescaling or rounding.
- No party order guessed from colours alone: when a chart has logos only, check the order against the estimate or seat table of the same release and say so in `notes`; if nothing confirms it, it is a gap.
- `method` stays null when it is not printed. `published` is the date of the page or article, never the on-air date.

## What is out of scope (skip, and say so in the notes)

- Regional, municipal or district polls (`scope` is always `national`). Several leads are of this kind (for example the 2023 local elections).
- Polls with no vote question (popularity of ministers, issues only). If a release has a vote question, it is in scope even when the headline is about something else.
- Scenario questions: one line each in the record's `notes`, never a record.

## Leads

Every lead of your section in `gaps.md` must end as one of:
- **added**: the record id;
- **already in the file**: the record id (the lead matcher used a narrow window; check by client and fieldwork before adding anything);
- **gap**: why (no ταυτότητα, document not found, chart unreadable) and where you looked;
- **out of scope**: regional, thematic, not a vote poll.

Put this list in the notes section (one line per lead, the date and the outcome).

## Output (write only these two files)

- New records in `web/scripts/elections/polls/<slug>.json`. Keep every existing record **byte for byte**; keep the list sorted by `fieldworkEnd`; insert new records **as text**, because a JSON round trip rewrites `6.0` as `6`. You may set the top-level `generated` to today. The id is `<slug>-<fieldworkEnd>`, with `-2` when it clashes.
- A new section at the end of `web/scripts/elections/polls/<slug>.notes.md`: **"Gap pass 2026-12-14 (2023-06-26 to 2026-12-14)"**, with: Sources, Count (new records by tier and question, first and last fieldwork), Leads (the list above), Months with no record (one line each: "no release found, looked at …" or "no release in the series"), Gaps, Skipped, Format quirks, Sum check failures, New keys, Effort.
- New party keys: snake_case, listed in the notes with the printed name.

## Do not

- Do not use git to change anything (read-only `git status` and `git diff` are fine). Do not run `build-fixture.mjs`. Do not touch any other repo file: not `scandals.json`, not `leads.json` or `coverage.json`, not another pollster's files.
- Do not put PDFs or images in the repo (the pollster holds the copyright). Scratch folder for every download: `/tmp/opencode/polls-gaps/<slug>`.

## Work in this order, and write as you go

1. Candidate list first, in the scratch folder: one line per lead and per month with no record, with what you will check. Sources: the pollster's site and the hosting patterns in the notes; the client's site; the Wayback CDX API (`http://web.archive.org/cdx/search/cdx?url=<domain>/*&output=json&fl=timestamp,original,mimetype&collapse=urlkey`) when `robots.txt` blocks the live site; the scraped articles in `web/scripts/elections/polls/outlet-articles/` to locate releases.
2. Extract poll by poll, newest first. Rewrite the JSON after every 3-5 polls. After each poll, check that the intention and the estimate each sum to 99.5-101.0; explain any other sum in `notes` with the word "sum".
3. Write the notes section.
4. Verify: in `REPO/web`, `node scripts/elections/check-polls.mjs <slug>` prints `No errors` (warnings on old records are expected). Fix every error it names in your new records; never edit an old record to silence a warning.

Be polite to servers: about 1 request a second, a normal browser User-Agent, no personal details in any request.

## Tools

`curl`, `pdftotext -layout`, `pdftoppm`, `tesseract -l ell+eng`, `python3 -I` for scripts that read downloaded files, and an image viewer to read charts by eye.

## Final report (under 250 words)

New records by tier and their date range; each lead's outcome in one line or a count by outcome; each gap with date and client; sum failures; new keys; anything doubtful, especially any chart with a client graphics credit; the checker's last line; effort. Say plainly what you could not find.
