---
artifact_contract: "ce-handoff/v1"
created_at: "2026-11-17T00:00:00Z"
title: "Outlet and group pages on the Plegma: what is done, what the user has not seen"
summary: "The outlet page (PR #184, merged) and the group page (PR #185, open) now have the story/theme Plegma layout; the next session continues with both pages, starting from the user's look at the group preview."
keywords: ["plegma", "outlet-page", "group-page", "OutletDetail", "GroupDetail", "pr-184", "pr-185", "handoff"]
cwd: "/home/zafnitlab/Documents/apotypos-demo-redesign"
resume_focus: "Continue the redesign of the two pages, outlet (/outlet?slug=) and group (/group?g=), on the Plegma. The user's request said 'redesign bot pages'; I read it as both pages."
repository: "apotypos-demo-redesign (github vaszafei/apotypos-demo-redesign)"
repo_root_sha: "84524173"
branch: "claude/group-plegma (pushed, PR #185 open, not merged)"
head: "4f4711d"
---

# Outlet and group pages on the Plegma

Written for the next agent. "User" marks the user's own words; the rest is my reading or my call. The request text said "redesign bot pages"; I read "bot" as "both" (outlet + group). Check with the user if the next job is something else.

## State (verifiable)

- **PR #184 merged** (main `51f6638`): outlet page `/outlet?slug=` in the story/theme layout. The user said "merge" after the third round of fixes.
- **PR #185 open** (`claude/group-plegma`, HEAD `4f4711d`, 1 commit): group page `/group?g=` on the Plegma. **Not merged.** The user wrote "add the group on the plegma ... and merge", but had not seen the group design, so I opened the PR and held the merge (my call). The user reviews on the Netlify deploy preview and says "lets merge". Merge command: `gh api -X PUT repos/vaszafei/apotypos-demo-redesign/pulls/185/merge -f merge_method=merge` (`gh pr merge` fails here: Projects classic).
- Tests: `cd web && node --test scripts/*.test.mjs` = 186 pass, 4 fail. The 4 failures (`move.test.mjs`, three in `visitor-script.test.mjs`, tab-slide direction) fail on clean main too; not caused by this work.
- `docs/prompts/*` handoffs are untracked by habit; do not stage them unless asked.

## Outlet page (done, merged) — what it is now

Files: `web/app/components/outlet/OutletDetail.vue`, `web/app/assets/css/plegma.css` (the `.plegma-orbit.is-outlet` block, about lines 56-75; also the shared `:is(.is-story, .is-theme, .is-outlet)` rules).

- Title card: «Όμιλος: <link to group page>» at the top right (the `meta` slot, like the story card's theme), facts Άρθρα + Ιστορίες only. User removed: the period line, owner, news share, clickbait.
- Left narrow column: «Τελευταίες ιστορίες του μέσου» (name / theme + date, no reach, no count). Column is 2.4fr so the title stays on one line at 1912 px (still wraps at 1440).
- Map: `usePlegmaRegion` with `clear: true` (side 440, ringPerSide 0.45), web look untouched (solid colored nodes by theme).
- Ring tabs beside the title card: Θέματα | Ιστορίες | Πρόσωπα (only for outlets with the ΜΜΕ & πρόσωπα profile, `live`). Θέματα = «Τι τονίζει» + «Στάση προς την κυβέρνηση» + «Στάση ανά θέμα»; Ιστορίες = «Ιστορίες που δεν έτρεξε» | «Ιστορίες που σπρώχνει» (`OutletCoverage.vue` has a `part` prop); Πρόσωπα = «Αναφορά προσώπων» (`OutletVoices` with `title`) | «Πώς παρουσιάζει τα πρόσωπα». Outlets without the profile get no tabs: stance + emphasis.
- Under row: «Το μέσο στον χρόνο» = plain bars of the outlet's articles per day (`DayBars`), card ends at the web column; «Τελευταία άρθρα» on the right (grid areas `under under latest latest`).
- Removed by the user: «Πώς γράφει», «Η ατζέντα του» (`OutletWeekly.vue` deleted), the story lines chart.

## Group page (done in PR #185, unseen by the user)

Files: `web/app/components/group/GroupDetail.vue` (rewritten), `web/app/pages/group.vue` (`plegma: true`), `web/app/utils/plegma/plegma-route.ts` (new focus kind `group`, default slug `politis`), `web/app/utils/plegma/stage/stage-core.ts` (`focusOutlet`/`webFocus` treat `group` like an outlet), `web/app/utils/group-detail.ts` (`groupOutletsOfStory`), message key `group.map.note` in `docs/redesign/prototypes/assets/messages-spread.js`. The root element is `plegma-orbit is-outlet is-group`, so it uses the outlet CSS.

Layout: title card («Ιδιοκτήτης: …» top right; facts Τάση, Μέσα, Άρθρα), left = «Ιστορίες του ομίλου» (the 12 stories the web shows, hover lights the web sector, no sparklines), web (group at center, stories around it in theme colors, around each story the group's outlets that wrote it), col one = stance + «Πώς γράφει», col two = «Θέματα του ομίλου», under = `DailyCard` bars (with the Ειδήσεις/Θέματα switch) + the outlets table (`card-latest` class reused for the grid area; all rows, scrolls inside, sideways at 1440).

Screenshots taken at 1912×905 (Politis Group, Melissanidis) and 1440×810 (Politis). Not checked: phones / <1024 px, 1100 px, other groups with many stories, `check:pixel`, `check:stage`.

## Open questions for the user (not decided)

- Group page: no tabs, «Πώς γράφει» kept (the user removed it only on the outlet page), period dropped from the title card by analogy with the outlet. None of these were asked; the user has not reacted.
- Outlet: the left list is «latest stories» while the web shows the largest 12 (hover lights a sector only when the story is in the web). Asked in PR #184; the user did not answer, kept going.
- Outlet web look (solid colored nodes) vs the theme's hollow gray circles: asked, not answered.
- «Στάση προς την κυβέρνηση» sits under Θέματα on the outlet by my call (the user's tab list had no stance tab).

## User's working rules that applied (from memory notes, still valid)

Compact, rectangular controls (6 px); options with screenshots before big layout changes; no unrequested changes; read option picks literally; commit/push to an open PR is the normal flow (the user checks the Netlify preview); merge only on their word. Greek UI strings come from `docs/redesign/prototypes/assets/messages-*.js`, then `cd web && node scripts/build-messages.mjs` (`web/i18n/locales/*.json` are generated and git-ignored).

## How to run and check

- Dev server: `cd web && npx nuxt dev --port 3100` (~25 s). Stop with `ps -eo pid,args | awk '/[n]uxt.*--port 3100/{print $1}' | xargs -r kill` (never `pkill -f` with a pattern in your own command line).
- Screenshots: `playwright-core` is in `web/node_modules`; launch with `executablePath` `~/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` (machine-local). Viewport 1912×905, wait for `.plegma-orbit.is-in`, then about 4 s. Outlet with the profile: `/outlet?slug=17661f5754` (Rosa.gr); one without tabs behavior to try: any outlet not in `public/data/mme.json`. Groups: `public/data/groups.json` slugs (politis, alter-ego, dpg, bakou, skai, savvidis, vardinogiannis, melissanidis). The scratch scripts were in the old session's scratchpad and are gone; recreate (about 15 lines).

## Plausible next steps

One path: wait for the user's screenshot or words on the group preview, fix from it on `claude/group-plegma`, merge #185 on their word. Then the same polish pass the outlet got (their style: tabs, one-line titles, widths). Separate forks only if the user names them: the Μέσα section's other pages (`pages/groups.vue`, `pages/media/*`) are not in the Plegma layout.
