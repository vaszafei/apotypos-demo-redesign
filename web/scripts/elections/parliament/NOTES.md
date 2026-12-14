# Κοινοβούλιο: how the data was made (2026-12-09)

`derive-parliament.mjs` builds `mps.json` and `events.json` from the files in `sources/` and `moves.json`; `build-parliament.mjs` turns them into the fixture.

## Sources

- `sources/current-mps.json`: the 297 deputies of hellenicparliament.gr on 2026-12-09 (name, constituency, group), crawled from `/Vouleftes/Ana-Koinovouleftiki-Omada/` with the 5 s delay of its robots.txt. The MP bios on that site could **not** give the dated group changes: 78 of 297 are empty and about 17 mention a change.
- `sources/departures.json`: seat events (resignations, deaths, oaths) and group events, each dated on the page of a news outlet or the Parliament.
- `sources/cabinet.json`: the changes of the government (27 events, 202 rows); the Government Gazette decrees were read through a mirror (e-nomothesia.gr) and cited by ΦΕΚ number.
- `sources/origins.json`: the group of each deputy the events did not explain, and later moves (PASOK joiners, readmissions).
- `moves.json`: the group changes of `departures.json`, coded by hand. Left out: the expulsion of Katsivardas, Dimitrokallis and Kontis (31 Aug 2023) and the exit of Manousos (2 Sep 2023), reversed within weeks on dates no source gives.

## Checks against the official seats

- 2023-06-25: reconstructed ND 157, SYRIZA 48, PASOK 32, KKE 21, Spartiates 12, EL 12, Niki 10, Plefsi 8 = 300. Official: ND 158, SYRIZA 47 (one seat off between ND and SYRIZA: see Kedikoglou).
- 2026-12-09: reconstructed ND 155, PASOK 38, KKE 21, SYRIZA 14, EL 11, Niki 8, Plefsi 6, independents 43 (296 seats). The Parliament list says ND 156, PASOK 37, SYRIZA 13, independents 45 (297).

## Open points

- **Kedikoglou (Evia):** the Parliament list shows him in ND; two news pages say a SYRIZA MP of that name resigned his seat on 2026-07-20 and Akriotou (SYRIZA) took it. The data follows the news pages. If he was ND all along, the start is exact (ND 158, SYRIZA 47) and today's ND is 156.
- **The Parliament list lags the news:** Poulou joined PASOK on 2026-12-08 and Meikopoulos resigned the same day; the list of 2026-12-09 shows neither. Karipidis (sworn 2026-07-24 per two sources) is not in the list.
- **Approximate dates:** moves with a third value of 1 in `seq` are known only to be no later than that date (Kasimati left SYRIZA by 2026-06-03 and joined PASOK by 2026-12-09). Oath dates not found (Stavropoulos, Amyras, Vardakis, Kyriakopoulos, Rakovalis) take the day the seat was left; Konomodi's is 2026-11-30 (single source); Karageorgopoulou's exit and Chatzianastasiadi's oath (about 2026-12-02) come from search summaries.
- **Titles of the events are in English only** (the Greek tooltip shows the same text); the posts of the ministers are in English too.
- Not explained: Panas and Karpouchtsis appear in the 2023 lists and not today.
