# Μέσα › Θέματα: research for the redesign (2026-12-02)

## The Plegma world in the app (read from the code and screenshots in `world/` of the scratchpad run)

| Screen | Template | Plegma form |
|---|---|---|
| Αρχική | hero over the whole world | every story at a fixed place (`data/plegma.json`: x = first day, y = seeded), each a small web (`webShape`) |
| Μέσα › Ιδιοκτησία | MediaPlegma `is-groups`: web on the left after the tabs, a card under it, cards in a column on the right | groups as nodes, outlets as circles around them |
| Μέσα › Ιστορίες | MediaPlegma `is-stories`: list on the left, web on the right | the period as a dot in the middle, each story a small web, a spoke to each, the ring of the outlets (arcs by group colour, "Parapolitika 7,0%") |
| Όμιλος / Μέσο | orbit | group: centre dot, outlets around, ring in group colour; outlet: a cloud per day |
| Ιστορία | orbit | Κλαδιά: branches per outlet over time |
| Θέμα | orbit `is-theme.no-left` | lanes: a lane per story over the days, zoom and drag |

Θέματα is the level between Ιστορίες (stories of the period) and Θέμα (one topic), so it should read as one of those one level up. The user wants the layout of Ιδιοκτησία: the web first on the left, the cards on the right.

## Professional tools and research (background agent; links in the session)

| Source | Take |
|---|---|
| Talkwalker Conversation Clusters (marketing) | position means one thing: centre = connected topics, edge = isolated; size = volume; zoom to articles |
| Meltwater Radarly / Brandwatch Topic Wheel | two levels only (topic → stories); hide the long tail by default |
| Ground News Bias Bar / Blindspot | a group bar per item and a flag when a group is missing |
| Media Cloud attention | daily attention against a baseline: spike = event, plateau = baseline |
| NewsWhip Spike (marketing) | rank by "overperforming", not raw volume |
| Feedly clustering vs dedup | stories ≠ copies; a minimum of outlets before a story is a dot |
| Newslifespan (Schema / Google Trends) | topics have 4 shapes of attention (balanced, slow rise/fast fall, fast rise/slow fall, many peaks) |
| Rhythm of Food (Truth & Beauty) | an organic radial form can still read well |
| ThemeRiver / TextFlow / TopicFlow | rivers clutter from ~15 topics (Malik 2013): do not stack 40 bands |
| RoseRiver | keep each topic's place stable when the period changes (mental map) |
| EventRiver, Bubble Sets | stories as blobs in time; topics as soft outlines around their stories, drawn over a layout without moving it |
| IN-SPIRE Galaxy / ThemeView | documents as stars, themes as terrain |
| Shneiderman's mantra | overview first, zoom and filter, details on demand |

Best practices kept for the options: one meaning per channel (area = articles, distance = shared stories, colour = group); names on 8–12 items only; stable seeded places; hover greys the rest; exact numbers in the cards; links shown on focus.

## The options (mock: `topics-mock-2.mjs`, images in `options-2/`)

1. **Νεφέλες** — Ιστορίες one level up. The period in the middle, a cloud per topic (its 12 largest stories as small webs in the colour of the group that broke them), clouds of topics with shared stories pulled together (centre = connected, edge = isolated), the ring of the outlets around them. No time.
2. **Λωρίδες** — Θέμα one level up (the user's idea). A lane per topic over the 14 days, ordered by its busiest day so the fortnight reads top to bottom; a node per story at its first article; the busiest day shaded; 16 of 40 in view, drag for the rest.
3. **Πεδία** — the world one level up (EventRiver + Bubble Sets). Every story as a small web at its first article; the 10 largest topics as soft fields around their stories, side by side when they share stories, named at their busiest day; the other 30 topics faint behind.
