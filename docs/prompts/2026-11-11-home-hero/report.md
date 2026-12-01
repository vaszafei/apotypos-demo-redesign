# Report: Home hero (branch claude/home-hero, 2 commits, not pushed)

## Built
- `web/app/utils/plegma-hero.ts` (new, pure): the hero web (hub, 2-5 clusters, heads joined in a ring, bridges between neighbour clusters), loose positions of nodes, the wave of a click (600 px/s, 240 px front), the lantern.
- `PlegmaStage.vue`: `drawHero` is used while the hero is in view (`focus` null, `homeDay` null). Fog = black nodes on the back canvas, blurred by CSS (`.plegma-stage.is-fog`, 5px). A click at a point starts a wave; where it passes, the web is cleared on the crisp canvas: colors, nodes gather from loose to clusters, lines draw in, signals run along two lines. The camera takes a step toward the click (3 steps, x1.1 each, at most x1.35 of the home framing), eased, no pull back. Before the first click the pointer is a lantern and a ring goes out from the largest web every 6.5 s after 3.2 s. A click in the hero opens no story (any pointer type). Tooltips in the hero show only on cleared ground.
- `utils/home-leave.ts`: the search field flies to the middle of the top of the body (16 px under the top bar, at most 560 px wide, the height of the top-bar field), rests 380 ms, dissolves upward; then the top-bar field returns.

## Measured
- `npm test` 175 pass (6 new in `scripts/plegma-hero.test.mjs`), `nuxt typecheck` exit 0.
- Headless Chromium at 1918x960, 1440x900, 390x844: fog frame, lantern, wave at 0.7 s, mid, cleared; scroll to the section and back (camera returns to the framing, ground stays cleared); search pick of a theme (frames at 0.3 s and 0.6 s after Enter). No console or page errors.

## Not checked
- Safari and Firefox (the blur is a CSS filter on the canvas, not `ctx.filter`, so it should work there); touch devices by hand; reduced motion by eye (code path: everything clears at the first click, no wave, no lantern).
- The search landing: what stays at the top center after the dissolve is my reading (the top-bar field returns). If the user wants a search field to stay in the body there, that is a new element.
- The unreachable `onHome` branches in `draw` of the stage are left (the hero has its own `drawHero`); a cleanup would be a separate commit.

## Update (after the user's screenshot of the fog)
- The fog was dirty speckle with no web shapes. Now the background dots are faint (alpha 0.17), the webs keep their shape while unsettled (`HERO_LOOSE` 0.5), their nodes are larger and darker (the best webs of the week darker than the rest), the lines show faintly, blur 3.5px.
- The scroll to «Η επικαιρότητα» that I added was wrong (the user: "i said to modify the plegma world positioning"). Removed with the blur-in of the day web. The click stays in the hero: the wave clears the fog and the webs move to their places, each node (`HERO_LOOSE` 0.7) and each web as a whole (`HERO_AWAY` 70 px), and the camera takes its step forward.

## Update: the search stays at the top of the body on story and theme pages
- User: the search field leaves the top bar on a specific page and stays at the middle of the top of the body, then merge.
- `layouts/default.vue`: on a Plegma view page (`route.meta.plegma`, not the hero page, width 1024 and up) the top bar has no search and `.body-search` holds it; a phone keeps it in the bar. `plegma.css`: the field is the look of the large one (44px, pill), 16px under the bar, 560px wide, and the view leaves 60px above its title. `home-leave.ts`: the copy lands on it and fades out over the real field (no more dissolve upward).
- Checked at 1440x900: theme and story pages (no overlap with the title card), the panel opens from the field, Μέσα keeps the field in the bar. Not checked: widths between 1024 and 1300 with long titles (the title card can reach the field), phones, Safari.
