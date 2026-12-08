# Pollsters, owners and their links to the ten prototype outlets

As of 2026-12-08. The structured version is `web/scripts/elections/polls/pollsters.meta.json` and `outlets.meta.json`.

## The short answer to “OPEN TV and Metron — are they connected?”

No — the pair is mixed up.

- **Metron Analysis works for MEGA**, not OPEN TV.
- **MRB works for OPEN TV.**
- Both are **client relationships**, not ownership. Metron is independent (Fanaras 76%). MRB was independent (RPC/Mavros 56%, WPP 44%) until January 2026, when it was acquired by Choose (Giannis Detsis).
- MEGA belongs to **Alter Ego Media** (Vangelis Marinakis). OPEN TV belongs to **Dimera Media Investments** (Ivan Savvidis; a sale to Dimitris Maris was reported in January 2025, completion not confirmed).

So the real chain for Metron is:

`Metron Analysis → client MEGA → Alter Ego Media → also owns Ta Nea, To Vima, Proto Thema`

And for MRB:

`MRB → client OPEN TV → Dimera (Savvidis)`

## Pollster ownership

The percentages below are the shareholder composition in the Greek polling registry (ESR) export used for this pass. It is an early-2023 snapshot. Changes after that are marked.

| Pollster | Legal entity | Shareholders (registry) | Key person | Main media client |
|---|---|---|---|---|
| Metron Analysis | Στράτος Φαναράς & Σία – Metron Analysis Α.Ε. | Fanaras 76%, Boulamatsis 12%, Stathopoulou 12% | Stratos Fanaras | MEGA (Alter Ego) |
| Opinion Poll | Opinion Poll Μονοπρόσωπη ΕΠΕ | Michalis Diamantis 100% | Michalis Diamantis | Action 24 (Wide Media) |
| MRB | MRB Hellas Α.Ε. | Until 2026: RPC 56% (Mavros family) / WPP Italy 44%. From Jan 2026: Choose Ahead (Detsis) | Dimitris Mavros; Giannis Detsis | OPEN TV (Dimera) |
| Alco | ALCO Δημοσκοπήσεις Α.Ε. | Panagopoulos 51%, Dimosthenous 31%, Diluvion 18% | Kostas Panagopoulos | Alpha (Vardinogiannis) |
| GPO | G.P.O. ΕΡΕΥΝΑ – ΕΠΙΚΟΙΝΩΝΙΑ Α.Ε. | Advice Holdings 68%, Patroklos Koudounis 32% | Dimitris Terzoglou; former chairman Takis Theodorikakos | Iefimerida (Wide Media) |
| Marc | Marketing Research Communication Α.Ε. – MARC | Thomas Gerakis 51%, Sofia Tsiligianni 49% | Thomas Gerakis | Proto Thema (Alter Ego), ANT1 (Antenna) |
| Interview | Vasileiadis Dimitrios – Interview | Dimitris Vasileiadis 100% (registry); control disputed in 2026 press | Dimitris Vasileiadis; Stergios Kalogiros (Vergina TV) | Politic.gr, POLITICAL, Vergina TV |
| Prorata | Prorata Α.Ε. | Anastasios Aranitis 97%, Antigoni Giokari 3% | Anastasios Aranitis | Attica TV, EfSyn, Newsbomb |
| Pulse RC | Pulse RC ΙΚΕ | Georgios Arapoglou 90%, Sarantis Dimitriou 10% | George Arapoglou | ΣΚΑΪ (Alafouzos) |
| Real Polls | RealPolls | Petros Allilomis (press; not in the 2023 ESR export) | Petros Allilomis | Documento, Star, Protagon |
| Palmos Analysis | Palmos Analysis ΙΚΕ | Temekenidis family and others (ESR) | — | Ελεύθερος Τύπος, TheOpinion |
| RASS | RASS Α.Ε. | Alter System 55% (Arvanitopoulou), EBC 45% | — | — |

## The ten prototype outlets and their groups

| Outlet | Group | Owner |
|---|---|---|
| ANT1 | Antenna Group | Kyriakou family |
| In.gr | Antenna Group | Kyriakou family |
| Iefimerida | Wide Media / Intelext (since Jan 2026) | Bakos 40%, Kaymenakis 40%, Exarchou 20% |
| Flash.gr | Wide Media | Bakos, Kaymenakis, Exarchou |
| Kathimerini | Kathimerini / SKAI | Alafouzos family |
| Naftemporiki | Naftemporiki | Melissanidis family |
| Newsbomb | DPG Digital Media | Dimitris Giannakopoulos |
| Proto Thema | Alter Ego Media | Vangelis Marinakis (~74.6%) |
| Ta Nea | Alter Ego Media | Vangelis Marinakis |
| To Vima | Alter Ego Media | Vangelis Marinakis |

**Correction:** the prototype's `elections.json` still lists Iefimerida as Marinakis-owned. It passed to Intelext/Wide Media in January 2026. Before that it belonged to Christos Raptis. This should be fixed before the ownership tab is rebuilt.

## Who is connected to whom

| Pollster | Connection to a prototype outlet | Type |
|---|---|---|
| Metron Analysis | Ta Nea, To Vima, Proto Thema via client MEGA (Alter Ego) | indirect, client-group |
| Marc | Proto Thema; ANT1; In.gr via ANT1 | direct client (Proto Thema, ANT1), indirect (In.gr) |
| GPO | Iefimerida; Flash.gr via Wide Media | direct client (Iefimerida), indirect (Flash.gr) |
| Opinion Poll | Iefimerida, Flash.gr via Action 24 (Wide Media) | indirect, client-group |
| Pulse RC | Kathimerini via client ΣΚΑΪ (Alafouzos) | indirect, client-group |
| Prorata | Newsbomb | direct client (one poll) |
| Alco | none of the ten; client Alpha is Vardinogiannis | none |
| MRB | none of the ten; client OPEN is Dimera | none |
| Interview | none of the ten | none |
| Real Polls | none of the ten | none |
| Palmos | none of the ten | none |
| RASS | none found | none |

**No pollster is owned by one of the ten outlet groups.** All links are commissions/client relationships, or “same group as the client”. That distinction matters for the page: an ownership tab should not draw an edge between Metron and Ta Nea as if they were the same company.

## What changed inside the window

- **Iefimerida:** Christos Raptis → Intelext/Wide Media (Bakos, Kaymenakis, Exarchou), January 2026. GPO's client therefore changes group inside the poll window.
- **MRB:** RPC/Mavros + WPP → Choose Ahead (Detsis), January 2026, after a judicial rehabilitation process.
- **OPEN TV:** Dimera/Savvidis; a sale to Dimitris Maris was reported in January 2025 but completion was not confirmed.
- **Alter Ego Media:** Marinakis at about 74.6% (November 2026); the group holds MEGA, Ta Nea, To Vima and Proto Thema.
- **Wide Media:** created in 2025 around Action 24, Flash.gr and Athletiko; acquired Iefimerida in January 2026.

## Sources and confidence

- Shareholder percentages: ESR registry export (`datajournalists.co.uk`, early 2023). High confidence for that date, not necessarily for 2026.
- Company structure and people: company sites (Metron, Pulse, Prorata, GPO, Alco, Marc, Palmos), GEMI/GreekLeads, and the companies' own announcements.
- Ownership changes: Mononews/1Voice for MRB; Wikipedia/Newmoney for Iefimerida; OT/Alter Ego for Marinakis; WhoOwnsTheMedia for Wide Media.
- Interview and Real Polls: press reports, because the registry data is old or missing. Treat as contested/reported.
- GPO's Advice Holdings and Opinion Poll's public contracts: reported links; not ownership of an outlet.

## The remaining question for the page

The ownership graph can be drawn in two layers:

1. **Ownership:** outlet group → outlet. Solid lines.
2. **Commission:** pollster → client outlet. Dashed lines.

If the two layers are mixed, the page will imply that Metron is part of Alter Ego, which is false. The data supports the two-layer model.

## Continuation (2026-12-08): client owners completed

The structured map is now complete for every poll client in `outlets.meta.json` (32 entries: the ten prototype outlets plus every client). The client-owner table with sources is in `report.md`, section "Clients and owners".

The changes inside the window that matter for the page:

- **EfSyn:** ΣΥΝΠΕ cooperative → Melissanidis family / Naftemporiki group (51%). Preliminary agreement September 2025; final signature 2025-12-12.
- **Parapolitika / Παραπολιτικά 90,1 FM:** Kourtakis majority; Wide Media acquired 49% in October 2025. The group is Next Step Media Group, not Wide Media.
- **Protagon:** Christos Memis → Giannis Alafouzos / Όμιλος ΣΚΑΪ, 2026-11-03.
- **Attica TV:** owner is the Municipality of Aspropyrgos. Wide Media managed the news programme until May 2025; B Spot took the time lease in 2026. This is management, not ownership.
- **Politic.gr:** George Antinou and Sokratis Taoultsidis.
- **POLITICAL:** Political Media Group, Nikolaos and George Karamanlis.
- **THE TOC:** Attica Media Group, Theocharis Filippopoulos.
- **toManifesto:** Haris Pavlidis and Alexandros Papastathopoulos. Alafouzos talks in October 2026 were not confirmed.
- **Libre:** S P COM IKE, Serafeim Kotrotsos.
- **Ελεύθερος Τύπος:** ΕΤ Ekdotiki I.K.E.; legal representative Thomas Antoniou.
- **THE OPINION:** no owner or controlling company printed in the pages checked; stored as null with the reason.

Palmos now has six records (Dec 2023, Apr 2024, Sep 2024, Dec 2024, Nov 2025, Mar 2026); the Palmos entry in `pollsters.meta.json` is no longer empty. RASS still has no records: no national vote-intention release with a printed ταυτότητα was found.
