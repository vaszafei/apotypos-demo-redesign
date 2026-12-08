# Outlet poll-article scrape

Window: 2023-06-26 → 2026-12-08. Built 2026-12-08.

## What this is

Poll-related articles from the ten outlets used by the Εκλογές prototype. It is a **locator layer**, not a figures layer: a news article can tell us that a poll exists and who commissioned it, but figures must come from the pollster's own document.

- `index.json` — counts, date ranges and top pollsters per outlet.
- `<outlet>.json` — one file per outlet: date, title, URL, detected pollsters, scope (`greece`/`other`).
- `../coverage.json` — each poll record matched to articles published within 3 days before / 60 days after fieldwork end.
- `../leads.json` — articles that name a pollster but do not match an existing poll record. These are leads to missing polls, not verified records.

## Coverage

| Outlet | Articles | First | Last | Greek-scope | With pollster |
|---|---:|---|---|---:|---:|
| Iefimerida | 650 | 2023-06-28 | 2026-11-16 | 378 | 368 |
| Flash.gr | 449 | 2023-06-30 | 2026-12-08 | 283 | 222 |
| In.gr | 477 | 2023-08-04 | 2026-12-07 | 204 | 53 |
| Ta Nea | 371 | 2023-08-04 | 2026-12-07 | 242 | 183 |
| To Vima | 378 | 2023-07-22 | 2026-12-07 | 208 | 276 |
| Naftemporiki | 559 | 2023-07-03 | 2026-12-08 | 295 | 236 |
| Proto Thema | 31 | 2026-09-21 | 2026-12-08 | 21 | 17 |
| Newsbomb | 29 | 2025-05-05 | 2026-11-19 | 24 | 16 |
| **Total** | **2944** | | | **1655** | **1371** |

## Method

- **Iefimerida:** tag page `https://www.iefimerida.gr/tag/dimoskopisi`, paginated with `?page=N`, 64 pages. Article cards parsed from `<article class="i-article">`.
- **Ta Nea, In.gr, To Vima, Naftemporiki:** WordPress REST API, `search=δημοσκόπηση`, date window, `per_page=100` (20 for In.gr/To Vima), paginated. Title and excerpt used for pollster detection.
- **Flash.gr:** search page `https://www.flash.gr/search/term?q=δημοσκόπηση`, 30 pages.
- **Newsbomb:** tag page `https://www.newsbomb.gr/tag/dhmoskophseis`, 2 pages; date taken from the image path.
- **Proto Thema:** tag page, only the first two pages could be reached; the endless-scroll endpoint did not paginate reliably.
- **Kathimerini:** 403 to scripted requests. Not scraped.
- **ANT1 / antenna.gr:** no usable poll tag/search found. Not scraped.

All requests used a normal browser User-Agent, about 0.2–0.4 s apart. No article bodies were stored, only metadata.

## What the leads show

The lead list identifies the months where the current poll JSON is thin:

| Pollster | Lead articles | Months with leads |
|---|---:|---|
| GPO | 139 | 2023-06, 2023-10 → 2026-09 (almost every month) |
| Alco | 105 | 2025-05 → 2026-12 |
| Interview | 88 | 2025-11 → 2026-12 |
| MRB | 76 | 2023-09 → 2026-12 |
| Marc | 61 | 2024-10 → 2026-11 |
| Pulse RC | 39 | 2026-01 → 2026-11 |
| Prorata | 6 | 2023-10, 2024-12, 2025-12 |
| Real Polls | 3 | 2023-10, 2024-09, 2024-11 |

This is the direct answer to “can we find more polls?”: yes, the outlet corpus names the missing months. The next step is to open the lead articles, find the pollster's PDF/image, and extract the figures.

## GPO document discovery

`../lead-documents-gpo.json` follows the GPO leads (157 at the time of the pass; the current lead file has 139 after one poll was added) and records the chart images or PDF links found in each article.

- 82 of those 157 articles contain at least one GPO chart image; 314 images in total.
- 5 articles link a PDF.
- Three PDFs were downloaded for inspection:
  - October 2023 (iefimerida) — image-only.
  - March 2025 (Flash.gr) — fieldwork 6-10 March 2025, n=1,100, client Flash.gr.
  - June 2025 (Parapolitika FM) — n=1,000, client Parapolitika FM.
- The March and June 2025 PDFs are text-based tables; the October 2023 PDF needs OCR or by-eye reading.

This is the working method for the other pollsters: lead article → pollster document → extract.

## Caveats

- Pollster detection is keyword-based on the title (and excerpt for the WordPress outlets). It can miss a pollster named only in the body, and it can over-match a passing mention.
- `scope=other` means the title has no Greek party/pollster cue; many are foreign polls. They are kept because they are still poll articles, but they should not be used for Greek trend lines.
- The article date is the publication date, not the fieldwork date.
- No figures are taken from article text. The article is a locator.
