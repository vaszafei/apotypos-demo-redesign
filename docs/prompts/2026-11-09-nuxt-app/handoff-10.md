---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-10T00:00:00Z"
title: "Nuxt app migration: U9 Ιστορίες merged; Ομοιότητα and four detail pages left"
summary: "PR #141 (Ιστορίες as /stories) is merged into main eaf39c1 with pixel 0; Ομοιότητα and the outlet, group, topic and story detail pages of U9 have not started, and the order is not chosen."
keywords: ["nuxt", "migration", "U9", "stories", "similarity", "detail-pages", "handoff"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Continue U9: Ομοιότητα or the detail pages (the user has not chosen which); ask before building"
repository: "vaszafei/apotypos-demo-redesign"
repo_root_sha: "845241736ed44ba5d26a3871a5922fb530f2fd52"
branch: "main"
head: "eaf39c1be8d0f129f940268c3bd5a9c0e68a3bf3"
---

# Handoff 10: U1 to U8, and three pages of U9 merged

Supersedes the State and "Next" of `handoff-9.md` (same folder). The Gotchas, "What U8 shows for the next page", working style and Open decisions of `handoff-8.md` and `handoff-7.md`, and "What the next page should know" of `handoff-9.md`, still hold; read them first.

## State

- Merged on the user's "merge": #141 (`claude/nuxt-stories`), `origin/main` = `eaf39c1`. The user chose Ιστορίες after the previous handoff proposed it ("go with rccomended"). Machine-local: the checkout was still on the merged branch `claude/nuxt-stories`; switch to `main` and pull before starting.
- Ported pages in `web/ported-pages.json`: `/trends`, `/groups`, `/media`, `/media/writing`, `/stories` (`stories-v2.html`).
- Not started in U9: Ομοιότητα (`similarity-v2.html`, 192 lines), `outlet-v2.html` (312), `group-v2.html` (203), `topic-v2.html` (212), `story-v2.html` (242). Then U10 to U17.
- Untracked and not mine: `docs/prompts/2026-11-09-nav-icons/`. `handoff-7.md`, `handoff-8.md`, `handoff-9.md` and this file are untracked too (earlier handoffs were never committed). #107 (giannisni) must stay unmerged.

## What this session built (Ιστορίες)

Report with the numbers: `docs/prompts/2026-11-10-nuxt-stories/report.md` (measured table, three findings, "Not checked").

- `web/app/utils/stories.ts` (pure: stories of a day, of a period, Τάσεις, the lines), tested in `web/scripts/stories.test.mjs` (the day and period lists against the static `assets/home.js` in a vm; Τάσεις and the lines by their rules, because the static code is inline in the page). `composables/useStories.ts` (first visit = last day of the window, as the static page), `components/StoryList.vue` (rows in parts of 100), `pages/stories.vue`, `utils/storyName.ts`, `types/stories.ts`.
- Shared and changed: `LinesChart.vue` has the options `band`, `tall`, `sparse`, `sqrt`, `hrefOf`; `BarList.vue` rows take `tip`; `utils/links.ts` has `storyHref`; `nuxt.config.ts` loads `home.css` with the other sheets. `home.css` is the sheet of Αρχική and `/stories`; U14 (Home) needs no sheet of its own.
- `storyDetail.json` (1.4 MB) is not loaded by `/stories` (the static page loads it for something the page does not draw). The story page (`story-v2.html`) does read it, so it will be the first Nuxt page to need it.

## What the next page should know

- The static links to detail pages are still plain `<a href="/…-v2.html?…">`: story rows and Τάσεις (`storyHref`), outlet tiles and bars (`outletHref`, `groupPageHref`), topic links (`topicHref`, also in `LinesChart` and `TopicDonut`), the `OutletStack` of the static Home. Porting a detail page means changing these (handoff-8, "Links to a page that is not ported"). The query names differ per page: `?id=` story, `?i=` topic, `?slug=` outlet, `?g=` group.
- A client navigation puts the page in before a lazily added stylesheet is loaded: a sheet used by one page must be in the global list in `nuxt.config.ts` (found with `/stories`: the list was `list-style: disc` at the moment it appeared). Check by reading `getComputedStyle` in a MutationObserver when the first element of the new route is inserted.
- The static empty state is `section.dcard.c-12` with the inbox icon, straight in `.dash-grid` (`UI.EmptyState`); `/trends` and `/media` use a shorter form that this page does not copy. A page that shows its date picker only when `status === 'ready'` matches the static page in `?state=empty` (the data is there, but the static page has no picker).
- Checks that worked (this session's scripts are machine-local, in `/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/f83d464c-2a01-4e94-808e-e2da1ce9a37d/scratchpad/`: `stories-checks.mjs` for states, English, presets, list scroll, hover, `nav.mjs` for client navigation, `warn.mjs` for dev warnings, `tabs.mjs`; they import `compareImages` from `web/scripts/pixel-diff.mjs` and `playwright-core` through `createRequire` of `web/package.json`; they may be gone). A date preset is the nth `.dr-preset` then `.dr-foot .button-primary`; the picker has two tab lists, so click `a.section-nav-link` at 1440.
- A foreground `pkill -f '[n]uxt.*dev'` ends the shell with exit 144; it still kills the server. `sleep` in the foreground is blocked; wait for a background command with its notification.

## Open

- From the report: story rows and Τάσεις link to the static `story-v2.html`; Netlify preview, Safari, Firefox, widths other than 1440 and 390 and the page change time are not checked for `/stories`. `/trends` and `/media` still have the short empty-state markup.
- `/trends` at 390 still shows the static page's tab-bar race (2 073 normal, 2 137 night; this session one run gave 0 and one 2 137). On `/stories` at 390 the empty and error states differ by 2 152 pixels in rows 93 to 104 only: the static page leaves the tab bar at scroll 0 there (115 in English), the Nuxt page centers at 138. Not a defect of the Nuxt page; it is the same race.
- The user's open decisions, still unanswered: English first frame (`/en/…` URLs), the 150 ms hold checked off localhost, the 390 tab-bar race, deleting the merged local `claude/nuxt-*` branches (now also `claude/nuxt-media`, `claude/nuxt-stories`; asked several times). Ask before acting on any.

## Next

Another U9 page on its own branch `claude/nuxt-<name>`, one report per PR in `docs/prompts/<date>-nuxt-<name>/report.md`. The user has not chosen which. Two exclusive forks (my reading, not the user's):

1. Ομοιότητα: the last list page, no detail page needed, but it has the biggest static file of the list pages (192 lines); read it before trusting the plan's file list.
2. A detail page, `story-v2.html` first: the Ιστορίες rows and Τάσεις already link to it, so porting it turns those links into Nuxt links; it also needs `storyDetail.json` and probably the outlet stack of `assets/home.js`.

Plan section: `docs/plans/2026-11-09-1742-refactor-nuxt-app-migration-plan.md` lines 360 to 373 (the plan says detail pages keep the static `?id=`-style URLs and an unknown id shows the not-found card). Process: no CE loop (memory `feedback-prototype-workflow-no-ce-loop`), small commits, early draft PR, merge only on the user's word with `gh pr ready N` and `gh api -X PUT repos/{owner}/{repo}/pulls/N/merge -f merge_method=merge`; `--body-file` for a PR body with backticks.
