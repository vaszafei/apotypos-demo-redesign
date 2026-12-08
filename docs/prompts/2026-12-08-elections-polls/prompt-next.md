# Next-session prompt: continue the Εκλογές poll dataset

Continue the Εκλογές poll dataset in `/home/zafnitlab/Documents/apotypos-demo-redesign` on branch `claude/analyses-restyle`. Read these first:

1. `docs/prompts/2026-12-08-elections-polls/handoff.md`
2. `docs/prompts/2026-12-08-elections-polls/report.md`
3. `docs/prompts/2026-12-08-elections-polls/poll-extraction-brief.md`
4. `docs/prompts/2026-12-08-elections-polls/pollster-ownership.md`

## State at handoff (2026-12-08)

- **264 records**, 10 pollsters: Metron 35, Opinion Poll 30, MRB 15, Alco 32, GPO 23, Marc 9, Interview 55, Prorata 16, Pulse RC 28, Real Polls 21.
- **Coverage:** 263 of 264 records, **2,638 article links**. Only `real-polls-2023-11-29` is uncovered.
- **Leads:** **146** articles: Marc 53, GPO 46, MRB 34, Prorata 6, Interview 3, Opinion Poll 2, Real Polls 2. Pulse has none.
- All JSON valid. Every intention/estimate sums to 99.5–101.0 except the known `opinion-poll-2024-01-12` estimate (`98.5` as printed). `mrb-2024-02-27-2` has `estimate: null` (printed top-six sum 82.7).
- Latest commits: `fb15b88` (handoff), `db89553` (docs), `673e156` (coverage/leads), `c0be8c8` (Real Polls Nov 2024), `758a29a` (Pulse Jan 2026), `0fbef40` (GPO Jun 2026).

## Goal

Every **national Greek vote-intention poll** by the ten covered pollsters, fieldwork **2023-06-26 → 2026-12-08**, both πρόθεση and εκτίμηση, exactly as printed. Figures only from the pollster's own document (PDF or branded chart) with a **printed ταυτότητα** — client, fieldwork dates, sample and method. A news article may only **locate** a release. Do not add a record from a chart alone. Do not use Wikipedia, Europe Elects, dimoskopiseis.gr, PolitPro, Politico or aggregators.

Do not add local, mayoral, regional, party-primary or purely thematic surveys even when they name a pollster. If a lead is one of those, document it as a non-record and move on.

## Priorities

1. **Marc — 53 leads, 9 records through 2024-10-26.**
   - The Dec 2024 → Nov 2026 charts are complete on Iefimerida/Flash.gr/Naftemporiki, but no checked article carries the printed ταυτότητα.
   - Start with the **Sept 2026** release: Iefimerida has the full chart set (`38-a`…`38-d` intention, `42-a`…`42-c` estimate), and the client coverage gives fieldwork 14-16 Sept 2026, but sample/method are not printed.
   - Look for the full Marc deck or a `tautotita` image on ANT1, Proto Thema, Ta Nea/To Vima or Marc's social accounts. If none, leave the release as a lead and write the reason in `marc.notes.md`.

2. **GPO — 46 leads, 23 records through 2026-10-19.**
   - Still missing: 2023; September, October and December 2024; the late-May/early-June release behind the 2025-06-04 article, July, August and November 2025; 2026-01-28, May, August, November and December 2026.
   - Use the Parapolitika/Iefimerida galleries and look for GPO `tautotita` images. The June 2026 release is the model: `dhmoskophsh-prothesi-ektimisi-psifou-parap.jpg` carries the full identity block.
   - The 2023 October/November/December charts are readable but print no sample; keep them as gaps unless the identity is found.

3. **MRB — 34 leads, 15 records through 2026-11-27.**
   - Mostly 2023, early 2024 and the 2025-2026 thematic releases.
   - Re-check the 2024-12-18 OPEN TV gallery for the missing first half of the intention chart; the estimate is complete and the identity slide is in the gallery.
   - Re-check the 2026-05-07 galleries for the missing second half of the estimate; the intention is complete.
   - If you decide to store one-sided records, use `intention: null` or `estimate: null`, state the missing side in `notes`, and do not invent the missing figures.

4. **Pulse — no leads, but two data gaps: Nov/Dec 2025 and May 2026.**
   - The Pulse posts for those months do not print dates/sample and their SKAI links do not resolve to the full deck.
   - Ta Nea galleries sometimes carry the full deck as `pulse-dimoskopisi-*.webp` with the footer identity, as they did for January 2026. Check Ta Nea and Flash.gr for the three missed months.
   - If no deck/identity is found, leave them as gaps.

5. **Interview December 2026 — 3 leads.**
   - The 2026-12-08 release is reported by Flash.gr and Proto Thema. Re-check `interview.com.gr/ereynes-2026` for the presentation PDF. Do not add it from a chart alone.

6. **Small lead sets — Prorata 6, Opinion Poll 2, Real Polls 2.**
   - These are local, party-primary or thematic surveys. Verify each, record in the notes why it is not a national vote-intention record, and do not force a record.

7. **If time allows: complete the outlet scrape.**
   - Kathimerini returns 403 to scripted requests but `webfetch` can reach the tag page.
   - ANT1/antenna.gr has no usable poll tag.

## Workflow for each pollster

List the leads:

```bash
cd /home/zafnitlab/Documents/apotypos-demo-redesign
python3 -I - <<'EOF'
import json
d=json.load(open('web/scripts/elections/polls/leads.json'))
for x in d['leads']:
    if x['pollster']=='marc':
        print(x['date'], x['outlet'], x['title'], x['url'])
EOF
```

Replace `marc` with `gpo`, `mrb`, `pulse-rc`, `prorata`, `interview`, `opinion-poll` or `real-polls`.

For each new record:

- Write `web/scripts/elections/polls/<slug>.json`, sorted by `fieldworkEnd`, with `intention`, `estimate`, `labels`, `notes`, `sourceUrl`, `documentUrl`, `sourceTier` and the rest of the schema from `poll-extraction-brief.md`.
- Put the hosting URL in `sourceUrl` and the pollster's file/image in `documentUrl`. Use `pollster-document` for a pollster-branded deck hosted by a client; `pollster-site` only for the pollster's own domain/Wayback.
- Keep party keys consistent: `kidi` for Κασσελάκης' party (including `ΔΗΜΟΚΡΑΤΕΣ`/`ΔΗΜΟΚΡΑΤΕΣ-ΠΡΟΟΔΕΥΤΙΚΟ ΚΕΝΤΡΟ`), `dimokrates` for Loverdos' 2024 party, `elas`, `elpida`, `symmachia_ellinon`, `kosmos`, `antarsya`, `patriotes`, `fl`. Do not add `0` for a party that is not printed.
- Add labels for every party key in the record.
- Update the pollster’s `.notes.md` with the new count, the new release, the identity source and any new gap.

Validate:

```bash
cd web/scripts/elections/polls
python3 -I - <<'EOF'
import json,glob,os
for f in glob.glob('*.json'):
    if os.path.basename(f) in ('pollsters.meta.json','outlets.meta.json','coverage.json','leads.json','lead-documents-gpo.json'): continue
    d=json.load(open(f))
    ids=set()
    for p in d['polls']:
        assert p['id'] not in ids, p['id']
        ids.add(p['id'])
        for k in ('intention','estimate'):
            if p.get(k) is not None:
                s=round(sum(p[k].values()),1)
                if not 99.5<=s<=101.0: print(p['id'],k,s)
EOF
```

Any sum outside 99.5–101.0 must be either corrected or explicitly justified in `notes` as printed on the chart.

## Rebuild coverage and leads

Rule: an article matches a record when it names the pollster’s slug and its date is **3 days before to 60 days after** the record’s `fieldworkEnd`. A record may match articles already matched by another record. Coverage includes all ten pollsters. Leads are the remaining articles naming one of the eight lead pollsters: `gpo`, `interview`, `marc`, `mrb`, `opinion-poll`, `prorata`, `pulse-rc`, `real-polls`.

Important: the article slug `metron` maps to the file slug `metron-analysis`.

Rebuild both files with a short inline Python script using the outlet files under `web/scripts/elections/polls/outlet-articles/` (8 outlets; `index.json` is metadata). The expected state before the next adds is 263/264 coverage, 2,638 links and 146 leads.

## Update the docs

- `docs/prompts/2026-12-08-elections-polls/report.md`: new counts, new records, checks, gaps, next targets.
- `docs/prompts/2026-12-08-elections-polls/handoff.md`: current result table, what was finished, coverage/leads, next session, commit list, open decisions.
- Keep the `artifact_contract: ce-handoff/v1` frontmatter.

## Commits

Small conventional commits:

```text
feat(elections): add ...
chore(elections): refresh coverage and leads ...
docs(elections): record ...
```

Do not commit unrelated working-tree changes under `web/app/**`, `docs/redesign/**`, `docs/prompts/2026-12-08-outlet-group-restyle/`, `web/scripts/elections/fetch.mjs` or `web/scripts/elections/raw/`. Do not push and do not open a PR.

## End report

Give the new record counts per pollster, coverage/leads, every new record with its identity source, the remaining gaps (with reasons), and the next targets. If a lead is a local/party-primary/thematic poll, say so explicitly instead of adding it.
