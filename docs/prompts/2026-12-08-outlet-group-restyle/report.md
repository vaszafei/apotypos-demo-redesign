# Report: group and outlet pages restyled (2026-12-08)

Branch `claude/outlet-group-restyle`. Screenshots at 1440×900 (and 1906×955) were taken with `shots.mjs`, `shot1.mjs`, `shot-tab.mjs` in this folder; the PNGs are not committed (11 MB).

## Group page (`/group?g=`)
- Map on the left = the ownership bubbles of Μέσα › Ιδιοκτησία with this group alone (`GroupsNetwork`, centered, largest outlet at most a quarter of the height); the outlets table is gone.
- Right: four rings (`PlegmaGroupViews.vue`): Μέσα, Μερίδιο στα άρθρα, Ιστορίες που ξεκινά, Αντίγραφα. Stories and copies come from `data/story-times` + `data/story-copies` (`useGroupStories.ts`): e.g. Politis 144 stories broken (5,9%), 990 copies (22,2% of its 4,452 articles in stories).
- A first try with the story page's branches (a node per article, a node per outlet and day) was rejected and removed: 4,452 nodes form one block.

## Outlet page (`/outlet?slug=`)
- Two tabs only: Θέματα (`TopicLanes`, one outlet via the new `only` prop) and Ιστορίες (the stage lanes of `/stories` with the outlet's articles, `useStoryLanes` `only`). Επισκόπηση, its similarity card, the bars and the right-hand cards are removed from the template.
- No date picker: Θέματα moves in time with `OutletTimeNav.vue`, drawn like the Ιστορίες overview and fed by the same bins (3 hours, smoothed), so both tabs show the same numbers (50/25 on Insider.gr). Drag moves the days in view (checked: 21–27 Οκτ → 17–23 Οκτ); the wheel resizes them (not tested).
- Rings (`PlegmaOutletViews.vue`, max radius 62): the ring of the tab on its own row (Θέματα or Ιστορίες που ξεκινά), then Μερίδιο στα άρθρα and Αντιγράφει από. Hovering an arc lights its stories on the lanes (new highlight `{ lanes }`, `TopicLanes` `lit`).
- Fixed: horizontal scrollbar in `TopicLanes` at wide windows (`overflow-x: hidden`).

## Checks
`node --test scripts/*.test.mjs`: 223 pass, 0 fail. `vue-tsc`: no errors in the touched files. Not checked: narrow screens, Safari.

## Open
- Rings on the group page do not light the map yet.
- Μερίδιο / Αντιγράφει από stay on both outlet tabs (my reading, not confirmed).
