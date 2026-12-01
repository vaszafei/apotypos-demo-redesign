# ΟΗΕ: Θέματα card and /un-israel-palestine (branch claude/ohe-israel)

Done (commands run in web/): `npm test` 183 pass, `npm run typecheck` no TS errors, `npm run generate` no errors; screenshots with headless Chrome at 1918x960 (el), 1440x900 (en), 390x844 (el), reduced motion.
Interactions checked with playwright on the generated site (en): Θέματα card click turns the tab on and the card gets `is-on`; hover on a sunburst slice shows the white tooltip and dims 32 outer slices; clicking the tab that is on turns it off (both pages); on the Israel page the card click turns the tab on again.

1. `components/charts/Sunburst.vue` + `utils/un-topics.ts` (`unTopicMinutes`, `unAgenda`, `unTopicColors`): the agenda card of /speeches, in the aside column, follows the Θέματα tab.
2. `pages/un-israel-palestine.vue`, `utils/un-israel.ts`, `components/ui/StatCard.vue`: layout of the mock v8-topic (hall left; leaders + table middle; 2x2 stats + attackers card right).
3. Fixes found by the checks: missing text `un.hint.hall.il`; `SegmentedControl` did not emit on a click on the choice that is on (new `again` event); phone: map height fixed at 70vw hid the region chips under the list.

Decisions to tell the user:
- The 48 vs 50 attacks on Israel: cause found. Two joint targets, "United States and Israel" and "Russia and Israel" (1 each), count for Israel on the static page (`includes('Israel')`) and not in the hall (`^Israel`). The hall now counts them too: 50 attacks, 21 leaders, in both. The «Ποιος δέχτηκε τις επιθέσεις» card on /speeches still lists the exact target "Israel" (48 · 19 leaders), as before.
- The region donut of the static page is not on the new page: the mock did not have it and the chips are the regions (like the heatmap on /speeches).
- The table has 3 columns (leader, minutes, share), as the mock; the country is under the name; the columns «Στο Ισραήλ», «Στη Χαμάς» are not there (they did not fit the column at 1440). New text `unpi.table.info.short`.
- At 1750 px and under the four stat cards stack in one column.

Not checked: Safari/Firefox, a real GPU frame rate, the user's own view.
