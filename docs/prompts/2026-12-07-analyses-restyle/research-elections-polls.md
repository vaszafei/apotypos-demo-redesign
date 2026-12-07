# Research: free Greek election results and per-poll data, 2019 to December 2026

Date: 2026-12-07. Method: HTTP fetches with `curl` and WebFetch, Wikipedia MediaWiki API (`action=parse`), and parsing with pandas/BeautifulSoup. The scratch copies are in the session scratchpad and are not committed.
Every claim below is marked **[fetched]** (I fetched the page or file and saw this) or **[not verified]** (from a search snippet or from memory, not confirmed by a fetch).

---

## 0. Elections since mid-2024: none

- **[fetched]** `https://ekloges.ypes.gr/` still shows **«Ευρωεκλογές 9ης Ιουνίου 2024»** as the current election. The May/June 2023 national and October 2023 local tiles are commented out in the HTML and moved to "previous elections". No 2025 or 2026 national election, European election or referendum appears.
- **[fetched]** English Wikipedia now titles the next election "2027 Greek parliamentary election" ("to be held by 25 July 2027"). Its background section lists the 2025 presidential election, which Parliament elects, so it is not a popular vote. It records no national vote after June 2024.
- Conclusion: the popular votes in scope are **7 Jul 2019 (national)**, **26 May 2019 (EU)**, **21 May 2023 (national)**, **25 Jun 2023 (national)**, **8/15 Oct 2023 (regional + municipal)** and **9 Jun 2024 (EU)**. The next national election is due by July 2027 at the latest.

---

## A. Official election results

### A1. Ministry of Interior results sites (ekloges.ypes.gr + archive), primary source

| Election | URL | Status |
|---|---|---|
| EU 9 Jun 2024 | `https://ekloges.ypes.gr/current/e/home/` | live **[fetched]** |
| National 25 Jun 2023 | `http://ekloges-prev.singularlogic.eu/2023/june/v/home/index.html` | archive **[fetched]** |
| National 21 May 2023 | `http://ekloges-prev.singularlogic.eu/2023/may/v/home/index.html` | archive **[fetched]** |
| National 7 Jul 2019 | `http://ekloges-prev.singularlogic.eu/2019/v/home/index.html` | archive **[fetched]** |
| EU 26 May 2019 | `http://ekloges-prev.singularlogic.eu/2019/e/home/index.html` | archive **[fetched]** (`resultUrl` = `/2019/dyn1/e/epik_1.js`) |
| Regional / municipal Oct 2023 | `.../2023/october/p/home/` and `.../2023/october/d/home/` | archive, note only **[fetched: HTTP 200]** |

The SingularLogic sites (built 2019–2024, Vue apps) have **no download button**. Every page does, however, embed a `<script type="application/json">` block with the URLs of the JSON files it loads. Those files are plain JSON, even though the extension is `.js`. I followed them **[fetched]**:

| Level | URL pattern (EU 2024 shown; archives use the `/2023/june/…` prefix and `v` for national) | Example verified |
|---|---|---|
| National | `/current/dyn1/e/epik_1.js` (results) + `/current/stat/e/epik_1.js` (metadata) | `{"EPIK_ID":1,"Updated":"2024-06-27 14:02:19","Gramenoi":9849154,"Egkyra":3976086,"Akyra":55295,"Leyka":30714,"NumTm":18617,…,"official":1,"party":[{"PARTY_ID":2,"VOTES":1125510,"Perc":28.31,"EdresEpik":7,"Rank":1,…}]}` |
| All districts at once (winner + runner-up only) | `/current/dyn1/e/eps.js` | `[{"EP_ID":1,"PARTY_ID":2,"PARTY_ID_2":106,"Perc":29.4,…}]` |
| Electoral district (εκλογική περιφέρεια, 59 + abroad) | `/current/dyn/e/ep_{EP_ID}.js` + `/current/stat/e/ep_{EP_ID}.js` | `ep_1` = Έβρου, full party list with `VOTES`, `Perc`, `Rank`. The metadata has `ElectionAreaGr/En`, `NOMOS_ID`, `Population`, `Edres` and `prev` (previous-election votes per party) |
| Municipality (δήμος) | `/current/dyn/e/dhm_{DHM_ID}.js` + `/current/stat/e/dhm_{DHM_ID}.js` | `dhm_9006` (Αλεξανδρούπολη): `Gramenoi, Egkyra, Akyra, Leyka, party[{PARTY_ID, VOTES}]` |
| Polling station (εκλογικό τμήμα) | `/current/dyn/e/{EP_ID}/tm_{TM_ID}.js` + `/current/stat/e/{EP_ID}/tm_{TM_ID}.js` | `tm_19058`: `Gramenoi, TotalVotes, Egkyra, Akyra, Leyka, party[{PARTY_ID, VOTES}]` |
| Candidates (preference votes) | `/current/dyn/e/ep_ec_{EP_ID}.js`; national archives `ep_vc_{EP_ID}.js` | URL seen in page JSON, file not opened |

- **Party names** are not in the data files. They are baked into the per-election JS bundle (`/current/e/home/dist/model.el.js`: `{2:{id:2,name:"ΝΕΑ ΔΗΜΟΚΡΑΤΙΑ",color:"0C99FF",…}, 4:{…"ΣΥΝΑΣΠΙΣΜΟΣ ΡΙΖΟΣΠΑΣΤΙΚΗΣ ΑΡΙΣΤΕΡΑΣ-ΠΡΟΟΔΕΥΤΙΚΗ ΣΥΜΜΑΧΙΑ"…}}`) **[fetched]**. ND = `PARTY_ID 2` in 2019, 2023 and 2024, but I did not check that IDs are stable for every party across elections.
- **Field glossary**: Gramenoi = registered voters, Egkyra = valid, Akyra = invalid, Leyka = blank, NumTm = stations counted, Edres = seats, the `_T` suffix = abroad/postal subset, `_P` = in-country subset.
- **Municipality and station IDs** come from dropdown JSON on the district page (`/current/e/home/districts/{EP_ID}/`: `items[{id,text,url}]`) **[fetched]**. Ordinary station IDs are entered in a text box, so a full station crawl means enumerating IDs (the stat metadata may list them, not checked).
- **Regions (13 περιφέρειες)**: the result files have **no periphery level**. Regional totals have to be built by summing districts (`EP_ID` → region mapping, e.g. all Attica districts → Αττική). The metadata gives `NOMOS_ID` (prefecture), which makes that mapping straightforward.
- **Official vs provisional**: the info page says **"τα αποτελέσματα… είναι ανεπίσημα. Τα επίσημα αποτελέσματα θα ανακοινωθούν εν καιρώ από τα κατά τόπους Πρωτοδικεία"** **[fetched]**. EU 2024 national JSON carries `"official":1` (updated 2024-06-27). June 2023 national JSON carries `"official":0` (last updated 2023-07-12) **[fetched]**. For EU 2024 the EP site marks the figures OFFICIAL (A4). For national elections the legally official totals are the court-certified ones. In practice the 100% count is what everyone cites.
- **Licence / terms**: the results site states **no licence** **[fetched: homepage and info page, no terms text]**. data.gov.gr lists the results as dataset `sygkentrotika-apotelesmata-olon-ton-eklogikon-anametriseon-apo-1996` (Υπουργείο Εσωτερικών) with **`license_id: null`**, and its only resource is a link to `https://ekloges.ypes.gr/` (metadata modified 2026-06-29) **[fetched via CKAN API]**. Law 4727/2020 art. 61 §1 says public-sector documents are **«ελεύθερα προς περαιτέρω χρήση και αξιοποίηση για εμπορικούς ή μη εμπορικούς σκοπούς»**, subject to arts 64–66, 69, 70 **[fetched, lawspot.gr]**. I could not read art. 66 (licences), because it is paywalled on taxheaven and the lawspot URL returned 404. Election results are official public data, so reuse with attribution ("Πηγή: Υπουργείο Εσωτερικών / ekloges.ypes.gr") is the safe reading. No explicit CC BY grant exists.
- **Extraction effort**: low for national + 59 districts (≈60 JSON GETs per election), moderate for ~330 municipalities, high and fragile for ~21,000 polling stations. No robots.txt (404) **[fetched]**. The live site is hosted by SingularLogic. URLs may move when the next election takes over `/current/`, so **archive the JSON once**.

### A2. data.gov.gr, Ministry of Interior datasets (no results)

**[fetched]** via the CKAN API `https://data.gov.gr/api/3/action/package_search?q=εκλογές` (46 hits):
- `sygkentrotika-statistika-eklogikoy-somatos-voyleytikes-ekloges`: **electorate statistics** XLS/XLSX for national 2019, May 2023 and June 2023 (registered voters, not votes). `license_id: null`.
- `…-eyroekloges` and `…-aytodioikitikes-ekloges`: electorate statistics for EU and local elections.
- Older 2012/2014 electorate files are tagged **cc-by**.
- `minstate_election_age` and `minstate_election_distribution`: CSV of voters by age and by region × sex.
- **No vote-results dataset**. The results entry only links to ekloges.ypes.gr. Useful for turnout denominators, nothing more.

### A3. Election Resources on the Internet (Manuel Álvarez-Rivera)

- `http://www.electionresources.org/gr/data/` **[fetched]**: one CSV per election year with columns `Constituency (blank = national), Election, Party or Statistic, Votes, Percent, Seats`. The CSVs cover 2004–2023.
- **`2023.csv` holds only the May 2023 election** (792 rows; valid votes 5,902,850 = May) **[fetched]**. **June 2023 is missing**, and so are EU elections.
- Copyright notice "© 2007-2023 Manuel Álvarez-Rivera", with no open licence **[fetched]**. A convenient cross-check, not a source to republish.

### A4. European Parliament results site (EU 2024)

- `https://results.elections.europa.eu/en/tools/download-datasheets/` **[fetched]** offers JSON, XML and CSV per country for 2024–2029 plus history from 1979.
- Greece: `https://results.elections.europa.eu/data-sheets/csv/2024-2029/election-results/results-parties/results-parties-el.csv` **[fetched]** → `PARTY_ID;TYPE;VOTES_PERCENT;UPDATE_STATUS;UPDATE_TIME`, e.g. `EL01;PARTY;28.31;OFFICIAL;2024-07-16 09:44`. JSON at `.../json/2024-2029/election-results/el.json` (4.5 KB) **[fetched: 200]**.
- **National level only, percentages only** (no vote counts in the CSV), and party labels sit in a separate labels file.
- Legal notice `https://elections.europa.eu/en/legal-notice/` **[fetched]**: reuse is allowed for personal, non-commercial and commercial dissemination if the source is acknowledged and the whole item is reproduced. No CC licence is named.

### A5. ParlGov

- `https://www.parlgov.org/data-info/` **[fetched]**: the latest is the "development version (4 Nov 2023)", with CSV/SQLite/Excel at `parlgov.org/data/parlgov-development_csv-utf-8/`. Coverage is "1900 to 2023", and the project posted "Retiring from ParlGov" on 2024-10-01. **National totals only, no 2024 EU, no regional breakdown.** Licence not checked. Only useful as a party-ID crosswalk (it links to Party Facts).

### A6. Wikipedia result tables

- The `2024_European_Parliament_election_in_Greece` page has a results table (party, votes, %, seats) and a "largest/smallest % by constituency" table **[fetched]**. The 2023 pages have similar national tables (not parsed). Licence **CC BY-SA 4.0** **[fetched: page footer]**. Not needed when A1 exists.

### A7. GitHub scrapers

- The GitHub search API (unauthenticated) found only `gioiliop7/greek-elections-2023` ("Another view of elections data", last push 2023-06-25, no licence) and `nasosdeliadis97/elections-2023-analysis` (no licence) **[fetched: API listing only, repos not opened]**. Further searches hit the rate limit. No maintained, licensed scrape of ypes turned up, so scraping A1 ourselves is the realistic path.

---

## B. Opinion polls, one row per poll

### B1. English Wikipedia poll tables, the only free per-poll table found

| Page | Coverage | Polls (rows parsed) | Party columns |
|---|---|---|---|
| `Opinion_polling_for_the_May_2023_Greek_parliamentary_election` | 7 Jul 2019 → 21 May 2023 | **315** | ND, SYRIZA, PASOK, KKE, EL, MeRA25, XA, PE, EKE, ED, NIKI |
| `Opinion_polling_for_the_June_2023_Greek_parliamentary_election` | 21 May → 25 Jun 2023 | **32** | ND, SYRIZA, PASOK, KKE, EL, NIKI, PE, MeRA25, Sp. |
| `Opinion_polling_for_the_2027_Greek_parliamentary_election` | 25 Jun 2023 → 2 Dec 2026 (page edited 7 Dec 2026) | **348** main table, plus 2 scenario tables (Samaras party; Tsipras/Karystianou) and an aggregator table | ND, SYRIZA, PASOK, KKE, SP, EL, NIKI, PE, M25, FL, NA, SE, DPK, ELPIDA, ELAS |
| `2024_European_Parliament_election_in_Greece` §Opinion polling | 26 May 2019 → 9 Jun 2024 (EU vote intention) | **61** | adds EP group labels |

All **[fetched]** through `https://en.wikipedia.org/w/api.php?action=parse&page=<title>&prop=text&format=json&formatversion=2` and parsed with `pandas.read_html`.

- **Columns**: `Polling firm/commissioner` (one cell, "Pulse RC/Skai"), `Fieldwork date` (free text: "25 Nov–2 Dec 2026", "9–12 Jan 2026"), `Sample size` ("1,125"), one column per party, `Lead`. Seat projections share the % cell ("29.3 115"). The election-result rows are mixed into the table.
- **Per-row source**: 345 of 348 rows in the 2027 table carry a `<ref>` with an external URL. Top domains: politic.gr 32, skai.gr 24, protothema.gr 23, parapolitika.gr 22, megatv.com 18 **[fetched]**. That URL is the only route to the publication date.
- **Missing fields**: **no publication date**, **no method** (CATI/CAWI/mixed), **no client as a separate field**, **no undecided/abstain share**, **no "others" column**.
- **Intention vs estimate (important)**: the page lead says **[fetched]** that refusals are generally excluded and that "Polls that show their results without disregarding those respondents who were undecided… have been **re-calculated by disregarding these numbers… through a simple rule of three**". Cross-check: ALCO/Alpha 22–30 Oct 2026 has raw intention ND 23.4% on dimoskopiseis.gr and **27.8** on Wikipedia. Interview 22–25 Oct 2026 has 27.4% raw and **30.1** on Wikipedia. Metron/Mega 14–20 Oct has 24.9% raw and 30.0 on Wikipedia, which looks like Metron's own εκτίμηση. **Wikipedia therefore mixes pollster-published estimates with editor-rescaled intention, and no row is flagged.** That is fine for trends. It is not the same number a newspaper headline quotes.
- **Data-quality traps seen [fetched]**: pollster names written with Greek capitals that look Latin («Μarc», «Μetron Analysis», «Αbout People» with Greek Μ/Α); "Pulse" vs "Pulse RC"; "ProRata" vs "Prorata"; joint polls "Pulse–Alco–GPO–Marc–Metron–MRB" (exit polls); one `rowspan` artefact (a row whose firm parses as "28.6"); election-result rows inside the table.
- **Licence**: CC BY-SA 4.0 **[fetched: footer]**. Attribution plus share-alike applies to the compiled table. The underlying poll numbers are facts.
- **Effort**: low to medium. One API call per page, then cell clean-up, date parsing (en-dash ranges across months/years), splitting firm/client, and stripping seat numbers. Revisions are pinned by `revid` (2027 page revid 1390092989 at fetch time).
- **Completeness**: about 100 polls a year, all major pollsters present. Counts in the 2027 table: Interview 55, GPO 47, Metron 36, Alco 32, Opinion Poll 32, MRB 29, Marc 24, Real Polls 20, Pulse RC 19+14, Prorata 17, Palmos 11. I did not audit it against the pollsters' own archives. Greek Wikipedia has a poll page only for 2019 **[fetched: el.wikipedia search]**.

### B2. dimoskopiseis.gr, Greek aggregator, explicit intention/estimate split

- `https://dimoskopiseis.gr/prothesi-psifoy/` (πρόθεση ψήφου) and `/ektimisi-psifoy/` («ΕΚΤΙΜΗΣΗ – ΑΝΑΓΩΓΗ») **[fetched via WebFetch]**: the header range reads **"Σεπτέμβριος 2023 – Οκτώβριος 2026"**, with a monthly archive at `/category/monthly/`. Each poll is a text block with pollster/outlet, fieldwork dates, sample, % per party (party names only as logo alt-text), Δ vs previous poll, and an «ΑΔ/ΣΤΗ» (undecided) column on the intention page. There is a monthly «ΜΕΣΟΣ ΟΡΟΣ» after αναγωγή, and charts are Flourish embeds.
- Its αναγωγή is its own: «εφαρμογή στατιστικών μοντέλων διαφοροποιημένα ανά εταιρεία», with no formula published.
- **Terms** `https://dimoskopiseis.gr/terms/` **[fetched]**: «Απαγορεύεται ρητά η οποιαδήποτε χρήση, αναπαραγωγή, αναδημοσίευση, αντιγραφή, αποθήκευση…» without written/email permission. Flourish graphics may be re-embedded unaltered with the source. **Not reusable without permission.** It is still the best place to look up the raw intention figure for a given poll and to see which figure is which.

### B3. Europe Elects

- `https://europeelects.eu/greece/` **[fetched]**: no polls or data in the HTML. The "Polling Database" link goes to `/data-access-request/`, which rendered empty for me.
- The old open CSVs (`storage.googleapis.com/asapop-website-20220812/_csv/gr.csv`, `gr.v1.csv`, `gr.v2.csv`) now return a single line: **"Please contact Europe Elects at contact@europeelects.eu for access to the CSV files"** **[fetched]**.
- The old open repo `filipvanlaenen/eopaod` (GPL-3.0, last push 2024-03-30) has no Greek file. Its README says files moved to "APOPOD" **[fetched]**. `github.com/filipvanlaenen/apopod` and `github.com/Europe-Elects/apopod` both return 404 **[fetched]**.
- **[not verified, search snippet]**: access is limited to non-commercial academic use, costs a €15 processing fee per country, and forbids redistribution. Treat as **not freely reusable**.

### B4. PolitPro

- `https://politpro.eu/en/greece` **[fetched]**: a weighted-average "Election Trend" (as of 6 Dec 2026, latest poll 26 Nov 2026). The country page shows no per-poll table.
- API `https://politpro.eu/en/api` **[fetched]**: trend averages only ("Individual polls are not included"), Bearer token required, **paid** (private from €29/election or €119/year; commercial from €149/€390).
- Terms **[fetched]**: personal non-commercial use only, and no machine extraction ("extract data by means of a machine (robot, spider, crawler…)"). **Not usable.**

### B5. POLITICO Poll of Polls

- `https://www.politico.eu/europe-poll-of-polls/greece/` returned HTTP 200 to curl, but WebFetch was refused ("unable to fetch from www.politico.eu"). `pollofpolls.eu/GR` redirects there **[fetched: redirect]**. **Not verified**: whether a per-poll list or download exists and on what terms. Historically it is proprietary (© POLITICO), so I would not rely on it.

### B6. KalpiCast

- `https://kalpicast.gr/en/election-forecast/?type=pollsOnly` **[fetched]**: a JS app, and the fetched HTML had only a title. Contents and terms are **not verified**.

### B7. Pollster sites (primary source per poll)

Homepages fetched **[fetched]**:
- Pulse RC: per-poll posts at `pulserc.gr/<id>/δημοσκόπηση-σκαϊ-pulse-…`. The Nov 2026 post had dates (11–14 Nov 2026) and the sample (1,109), but **no party figures, no PDF**, only a link to skai.gr and a video.
- Metron Analysis: `metronanalysis.gr/metron-polls/`, `/category/surveys/`.
- MRB: `mrb.gr/project/article_DD_MM_YYYY/`.
- GPO: `gpo.gr/πανελλαδική-έρευνα-<month>/`.
- Marc: `marc.gr/research-file.php?id=…`.
- Opinion Poll: `opinionpoll.gr/research/<slug>` with a PDF at `/api/public/research/<slug>/pdf`. There is no public JSON list (`/api/public/research` → 404).
- Prorata: `prorata.gr/politikes-ereunes/`, dated posts.
- Real Polls: `realpolls.gr/surveys/demoskopese-real-polls-gia-to-protagon-DD-MM-YYYY`.
- Palmos Analysis: `palmosanalysis.com/portfolios_category/politikes-ereunes/`.
- Alco: the homepage had no poll links.
- Interview: `www.interviewresearch.gr` did not resolve, and the real domain was not found. Its polls appear via politic.gr / political.gr PDFs.

**Format**: mostly PDF reports or news posts. Each PDF usually has both the raw «πρόθεση ψήφου» (with undecided/blank) and the «εκτίμηση ψήφου» (on valid votes). This is the authoritative source for the method, client, publication date and the intention/estimate pair, but it means **manual or PDF extraction per poll**. Copyright belongs to the pollster/client. Quoting the figures as facts with attribution is normal press practice, but bulk republication of the PDFs is not.

### B8. Legal framework: what the law makes public

Law **3603/2007** (ΦΕΚ 188/Α/8.8.2007), text at `dsanet.gr/Epikairothta/Nomothesia/n3603_07.htm` **[fetched]**:
- **Art. 4 §1**: every published poll must carry the client («εντολέας»), fieldwork period and year, sample size and geographic coverage, sampling method, collection method, margin of error, weighting and question wording.
- **Art. 4 §5**: «Τα αποτελέσματα της δημοσκόπησης πρέπει να διακρίνονται σαφώς από τυχόν εκτιμήσεις», so raw results and estimates must be kept apart by law, which is why both figures exist.
- **Art. 4 §7**: the ταυτότητα goes "ταυτοχρόνως" to the client and to the **ΕΣΡ**.
- **Art. 5 §5ε**: all poll data go to the poll-auditing non-profit the next day, and its findings go to the ΕΣΡ.
- **Art. 6 §3**: pollsters «οφείλουν να αναρτούν στη σελίδα τους στο διαδίκτυο όλα τα στοιχεία της δημοσκόπησης». In practice not all do (Pulse post above).
- **Art. 3 §7**: national vote-intention samples must be at least 1,000.
- **Art. 7** publication blackout, amended by **law 4315/2014 art. 32**: now **one day before the parliamentary election until 19:00 on polling day** **[fetched: taxheaven]**. The original 15-day ban no longer applies.
- **ΕΣΡ registry** («Μητρώο Φορέων και Επιχειρήσεων Δημοσκοπήσεων»): registration is required to publish **[not verified: search snippets, mitos.gov.gr]**. I found **no public list of deposited polls** on esr.gr (homepage links scanned, nothing relevant) **[fetched]**. **There is no official, public, machine-readable poll register.**

### B9. Vote intention vs vote estimate (for the data model)

- **Πρόθεση ψήφου (vote intention)**: % of the whole sample, including «Αναποφάσιστοι / ΔΓ-ΔΑ», «Άκυρο/Λευκό» and «Αποχή». ND typically shows 22–27% here in late 2026.
- **Εκτίμηση ψήφου (vote estimate / αναγωγή)**: the pollster's projection onto valid votes, with undecided reallocated by its own model. It is comparable to election results, and ND shows about 28–31% here. Not every pollster publishes one (Alco and Interview often publish intention only).
- **Wikipedia** = estimate where the pollster published one, otherwise intention rescaled by rule of three. **dimoskopiseis.gr** = both, kept separate.
- **Recommendation**: store `measure ∈ {intention, estimate, rescaled}` per row and never mix them on one line without a label. For comparison with press coverage, use **estimate when it exists, else rescaled intention**, and mark rescaled points.

### B10. Parties that appeared or changed, 2023 → Dec 2026 (all from the 2027 Wikipedia articles **[fetched]**)

| Code (WP) | Party | Event |
|---|---|---|
| NA | New Left (Νέα Αριστερά) | split from SYRIZA, Nov–Dec 2023 |
| DPK | Movement for Democracy (Κίνημα Δημοκρατίας, Kasselakis), listed later as "Democrats – Progressive Centre" | founded after Kasselakis was ousted and left SYRIZA (Famellos elected SYRIZA leader 24 Nov 2024; the founding date is not in the fetched text) |
| FL | Voice of Reason (Φωνή Λογικής) | polled since 2024, extra-parliamentary |
| SE | Alliance of Greeks (Συμμαχία Ελλήνων) | Spartans split, 3 MPs |
| — | PARON, Hellenic Pulse | splinters of Spartans / Niki |
| ELPIDA | Hope for Democracy (Karystianou) | announced Jan 2026, launched **21 May 2026** |
| ELAS | Greek Left Alliance (ΕΛ.Α.Σ., Tsipras) | launched **26 May 2026**, second in polls since. SYRIZA polls about 2% |
| Samaras | hypothetical Samaras party | scenario polls only |
| — | SP (Spartans) | column now "–", no longer polled separately |

SYRIZA's presidency has been vacant since 9 Jul 2026 (footnote). Parties come and go **mid-series**, so the model needs a `party` table with `founded`/`dissolved`/`successor_of`, a long-format `poll_result` (poll × party), and "not polled" (`null`) kept distinct from 0.

---

## C. Recommendation

### Smallest source set

1. **Official results 2019 → latest (national + regional)**: **ekloges.ypes.gr / ekloges-prev.singularlogic.eu JSON** (A1) for national 2019, EU 2019, May 2023, June 2023 and EU 2024, at national + 59-district level, with municipality level if wanted. Derive the 13 regions by summing districts. Cross-check national EU 2024 against the **EP CSV** (A4). One-off crawl, about 5 × 61 JSON files, stored in the repo as raw snapshots.
2. **Per-poll table 2019 → now with fieldwork dates**: **English Wikipedia** (B1: May 2023, June 2023, 2027 pages, plus the EU 2024 section), about 700 national polls plus 61 EU polls, under CC BY-SA 4.0. Enrich **selectively** from **pollster PDFs / the press links in each row's `<ref>`** (B7) for publication date, method and the raw-intention figure where needed. dimoskopiseis.gr only as a manual lookup, not as a data source. Europe Elects, PolitPro and Politico are out (paid or permission-gated).

### Proposed record shapes

**election**
```
election_id      text   -- 'gr-national-2023-06', 'gr-eu-2024'
type             text   -- national | european | regional | municipal | referendum
date             date
round            int    -- for local runoffs
source_url       text
official         bool   -- from JSON "official"
fetched_at       timestamptz
```

**election_area**
```
area_id          text   -- 'ep:1', 'dhm:9006', 'region:EMTH', 'nation'
level            text   -- nation | region | district | municipality | station
name_el, name_en text
parent_area_id   text
ypes_id          int    -- EP_ID / DHM_ID / TM_ID as in source
```

**election_turnout** (one row per election × area)
```
election_id, area_id, registered (Gramenoi), voted, valid (Egkyra),
invalid (Akyra), blank (Leyka), stations_counted (NumTm), stations_total, updated_at
```

**election_result** (one row per election × area × party)
```
election_id, area_id, party_id, ypes_party_id, votes, pct_valid, seats, rank
```

**party**
```
party_id         text   -- stable own key: 'nd', 'syriza', 'pasok', 'elas', 'elpida', ...
name_el, name_en, short_el, short_en, color
founded, dissolved  date
successor_of     text[] -- e.g. dpk ← syriza, na ← syriza
aliases          text[] -- 'ΠΑΣΟΚ-ΚΙΝΑΛ', 'PASOK – KINAL', ypes names, wiki codes
```

**poll** (one row per poll)
```
poll_id          text   -- hash(pollster, fieldwork_end, client)
pollster         text   -- normalised (fix Greek look-alike capitals, 'Pulse'→'Pulse RC')
client           text   -- outlet/commissioner
fieldwork_start  date
fieldwork_end    date
published_at     date   -- nullable; from ref/PDF
sample_size      int
method           text   -- CATI | CAWI | mixed | F2F | null
scope            text   -- national | european
scenario         text   -- null for the main question; 'samaras-party' etc.
source_url       text   -- ref URL (press or PDF)
wiki_page, wiki_revid  -- provenance + CC BY-SA attribution
```

**poll_result** (long format, one row per poll × party × measure)
```
poll_id, party_id,
measure          text   -- intention | estimate | rescaled
pct              numeric  -- null = not polled; 0 = polled, zero
seats_projected  int     -- when given
```
plus optional `undecided_pct`, `abstain_pct` on `poll` when the intention row is captured.

### Open risks

- **Licence**: the official results carry no explicit licence. Law 4727/2020 art. 61 allows reuse, but I could not read art. 66 (licence terms), so attribute the Ministry and do not imply endorsement. Wikipedia is CC BY-SA 4.0, which means attribution plus share-alike on the derived table. Fine for a public prototype, but keep the provenance columns. dimoskopiseis.gr, PolitPro, Europe Elects and Politico are **not reusable** without permission or payment.
- **Measure mixing**: Wikipedia rows silently mix pollster estimates and editor-rescaled intention. Comparing them with press headlines, which often quote intention, will show gaps of 3–6 pp unless labelled.
- **Gaps**: Wikipedia has no publication date, method or undecided share. Publication date matters for lining polls up with coverage, and it needs one extra fetch per poll (about 700 ref URLs, some dead or paywalled). The 1-day blackout means a small gap before each election. Wikipedia completeness was not audited against pollster archives.
- **Scraping fragility**: the ypes JSON paths are undocumented. `/current/` will be overwritten at the next election (by July 2027), and the archive host `ekloges-prev.singularlogic.eu` is plain HTTP on a contractor's domain, so snapshot now. Wikipedia tables change shape when parties are added (new columns, scenario tables, rowspans), so pin `revid` and re-parse with tests.
- **Party identity over time**: SYRIZA → NA/DPK/ELAS splits, Spartans → SE/PARON, and the new ELPIDA. A per-party line across 2020–2026 needs explicit successor rules, or the chart should break the line.
- **Not reached / not verified**: the Politico poll-of-polls content and terms, KalpiCast, Europe Elects' current access terms (search snippet only), the full text of art. 66 of law 4727/2020, the ESR registry list, the Interview pollster's own site, the stability of ypes `PARTY_ID`s across all elections, and station-ID enumeration for a station-level crawl.
