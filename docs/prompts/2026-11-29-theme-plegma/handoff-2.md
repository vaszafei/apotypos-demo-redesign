---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-29T17:32:49Z"
title: "Θέμα page: rings layout built (local), web still the old circle; 5 options on a sheet, user's pick pending"
summary: "Theme page took the story page's layout (3 local commits on claude/theme-plegma-options); about 12 web mocks; 5 on a published sheet; the user has not picked one"
keywords: ["plegma", "theme-page", "topic", "PlegmaThemeView", "PlegmaThemeViews", "mock", "branches", "clouds", "story-related", "handoff"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Get the user's pick of a web for the Θέμα page from the sheet, then build it into the theme stage"
repository: "vaszafei/apotypos-demo-redesign"
repo_root_sha: "845241736ed4"
branch: "claude/theme-plegma-options"
head: "babf4bb"
---

# Handoff: the Θέμα page web (session 2)

The first handoff for this task is `handoff.md` in this folder.

## Where it stands

- **Built (3 local commits on `claude/theme-plegma-options`, not pushed, no PR):** the theme page now uses the story page's layout. The user asked for each change.
  - 1f6d686: «Πώς γράφεται» removed; the stories card moved to the right.
  - 98be21b: the line-chart card «Ιστορίες του θέματος στον χρόνο» removed. The user: "as you add linechart on bottom of plegma you have to remove linechart card".
  - babf4bb: «Ποια μέσα το γράφουν» replaced by the story page's rings: new `web/app/components/plegma/PlegmaThemeViews.vue`, with Μέσα, Όμιλοι and Αντίγραφα. The copies come from `useThemeCopies` at the end of `web/app/composables/useStoryTimes.ts`. «Ιστορίες του θέματος» was shortened and placed under the rings, styled like «Σχετικές ιστορίες». CSS: the `.plegma-orbit.is-theme.no-left` rules in `web/app/assets/css/plegma.css` (around line 58). Dead theme CSS removed (`card-ring`, `theme-foot`, `theme-diff-grid`).
  - Checks: web tests 223 pass / 0 fail; `nuxt typecheck` clean.
- **Still the old circle:** the web itself (`stage-theme.ts`). Pointing at a ring arc lights nothing on the map; the theme stage has no highlight support.
- **Uncommitted, on purpose:** `/topic` removed from `HIDDEN_ROUTES` in `web/app/utils/window-pages.ts`, so the page can be seen locally. Whether to unhide it in the app or the PR is the user's call; they haven't said.
- **Not changed:** the title card still shows «Άρθρα 2.339», but the Μέσα ring shows 1.490. The title counts all the topic's articles; the ring counts only articles in stories. I raised it; the user didn't answer.

## The web options (all overlays, none built)

- **Published sheet with the 5 options:** https://claude.ai/artifact/F1jmekTfHXX8H4N2hmmgdi (private, owner only). Its source: `sheet/index.html` and `sheet/img/` in this folder.
- **Order on the sheet**, which is mine:
  1. S, Κλαδιά ιστοριών, recommended. The user described this one: "branches like stories with first dot the thema, the stories like now the omiloi … displaying on the end". Related stories are bracketed together, from `story-related`.
  2. K, Σύννεφα συνδεδεμένων ιστοριών. The user's last ask: "clouds, one last time with connected stories". My verdict: weak (7–11 groups per topic, clouds crowd the first week).
  3. C, a lane per story.
  4. E, a cloud per day.
  5. F, story circles packed in one circle. The user asked for it: "stories on circular with the biggest bigger".
- **The user's reactions (their words):**
  - A–D: "you didnt made any progress or big alternative change".
  - E and F: "neither i think".
  - G (topic in the centre, branch per outlet): "i dont think that this is good as we cannot see the timeline of the topic".
  - The timeline-first layout (a curve with named peaks above story lanes): "no of course not, forget that last one". The code and its screenshots were deleted. Don't bring it back.
  - The user asked why the last two weren't in the sheet. K had been left out and was then added; G was swapped out.
- **No pick yet.**
- **Mock tool:** `mock.mjs` in this folder. Usage: `node mock.mjs <topics> <A|Ag|B|C|D|Dg|E|F|G|Gg|H|K|S>`, with the dev server on :3000. It writes `shots/<opt>-t<i>-1912.png`. Each option is one `if (opt === …)` block in `page.evaluate`. It hides the stage's focus canvas and draws SVG over the page.

## Data facts that matter for the build

- **Fixtures cover all 2,453 stories:** `story-times`, `story-titles`, `story-core` (50 shards each, `id % 50`). `story-copies` covers 1,337 stories, `story-related` 1,300.
- **Related-story cosines run 0.700–0.981.** Groups within a topic are small: 2–3 groups among a topic's top 20 stories; 7–11 groups per topic at ≥ 0.75. The biggest groups at 0.70 mix unrelated things.
- **The VM** (`narratives.ta_blepo`, user `vasilis_reader`, see memory `reference-narratives-db-vm`) is unchanged: 3 tables. It adds nothing to 14–27 Oct; the fixtures came from the October dump.
- **Per-topic insights for all 40 topics:** `topic_insights.tsv` (script `topic_insights.py`). Columns: daily shape, peak, trend, top story share, story life, copies, outlet and group over-indexing, the outlet that breaks most stories, the neighbour topic. The user asked "do we have any insight for topics?" and got this, but chose to keep mocking webs.
- **Research notes:** `research.md` (GDELT Cloud lanes, newsLens, storyline layout rules, radial vs linear time).

## Machine-local state (labelled)

- **Possibly still running when this session ends:** the dev server on :3000 (`cd web && npm run dev`) and an SSH tunnel on :5433. Stop the dev server with `ps -eo pid,args | awk '/[n]uxt dev/{print $1}' | xargs -r kill`.
- **Untracked:** `web/.shots-tmp.mjs` (not from this session) and this whole prompt folder, like the other prompt folders (#208).

## Plausible next step

Ask the user which option from the sheet to build, or what to change. If it's S, the story stage's branch layout (`web/app/utils/plegma/plegma-branches.ts`, `stage-articles.ts`) is the closest code to start from. Push and open a PR only on the user's word (memory `feedback-prototype-workflow-no-ce-loop`: branch, small commits, early PR, Netlify preview).
