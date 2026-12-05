import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'
import type { PlegmaRegion } from '../utils/plegma/plegma-camera.ts'
import type { PlegmaArticle, PlegmaHighlight } from '../utils/plegma/plegma-articles.ts'
import type { PlegmaThemeStory } from '../utils/plegma/plegma-theme.ts'
import type { ThemeLaneData } from '../utils/plegma/plegma-lanes.ts'
import { plegmaFocusOf, samePlegmaFocus } from '../utils/plegma/plegma-route.ts'
import type { PlegmaFocus } from '../utils/plegma/plegma-route.ts'

export interface ArticleLinks { pairs: [number, number][], hot: Set<number> | null, focus?: number | null }

// `hero`: the page has the large search of Αρχική, so the search of the top bar waits.
// `backdrop`: a page of tabs (Μέσα) that draws its own web over the map: the stage is only the dim world behind it, and the tabs and the top bar stay.
declare module '#app' { interface PageMeta { plegma?: boolean, hero?: boolean, backdrop?: boolean } }

// The Plegma behind the pages: whether the current route shows it, and what it is focused on. The route is the source of truth (KTD2): `syncRoute` is
// the only way focus changes. The day being stepped and the story being compared live here too and end when the focused story changes.
export const usePlegmaStore = defineStore('plegma', () => {
  // The route has the plegma page meta: the stage is shown. Any other route hides it and halts its loop; the camera and the focus are kept.
  const active = ref(false)
  const focus = ref<PlegmaFocus>(null)
  // The day of the focused story that is stepped to (an index of the dates), or null for the whole range.
  const day = ref<number | null>(null)
  // A second story picked for comparison.
  const compare = ref<number | null>(null)
  // The camera has arrived at the focus (no flight under way): the cards of a view arrive after it lands. A new focus clears it until the stage says it landed.
  const landed = ref(true)
  // The free area of the screen the view of a story leaves for the map (fractions of the stage), measured by the view; null until it is: the camera uses its default.
  const region = ref<PlegmaRegion | null>(null)
  // The articles of the focused story (day, outlet, group), first day first, which the story view reads from its detail; null until it has them. The stage draws one node for each.
  const articles = ref<PlegmaArticle[] | null>(null)
  // The area the names of the ring may use (the free cell of the view) and the boxes in it that they keep out of (the switch of the ring, the title); fractions of the stage. null: no names.
  const labelRoom = ref<{ room: PlegmaRegion, avoid: PlegmaRegion[] } | null>(null)
  // What the pointer is on in the cards, so the map answers it: a group or an outlet (its articles come forward), and a story of the card of the other stories (its line lights up).
  // `related` are the stories that card lists.
  const highlight = ref<PlegmaHighlight | null>(null)
  const hoverStory = ref<number | null>(null)
  const related = ref<number[]>([])
  // Lines between articles of the story web (Κλαδιά): the copies and the earlier articles they copy, as places in `articles` ([copy, source]); `hot` the pairs drawn strong (an outlet under the pointer),
  // `focus` the one of them pointed at in the list of its copies.
  const articleLinks = ref<ArticleLinks | null>(null)
  // The outlets picked on a story (PlegmaStoryPick.vue): the rings show only them; empty, all the outlets.
  const outletPick = ref<Set<string>>(new Set())
  // The picked outlets of no group (Ανεξάρτητα) all have its gray: two or more of them picked, each gets a color slot of its own (1 to 14, the largest first), so they can be compared.
  const pickSlots = computed(() => {
    const slots = new Map<string, number>()
    const gray = new Map<string, number>()
    for (const a of articles.value ?? []) if (a.slot === 0 && outletPick.value.has(a.outlet)) gray.set(a.outlet, a.outletOrder)
    if (gray.size > 1) [...gray].sort((a, b) => a[1] - b[1]).forEach(([name], k) => slots.set(name, (k % 14) + 1))
    return slots
  })
  // The color slot an article (or an outlet) is drawn in: its group's, or its own while it is picked among other outlets of no group.
  const inkSlot = (a: { outlet: string, slot: number }) => pickSlots.value.get(a.outlet) ?? a.slot
  // The branches of a story's Κλαδιά: one for each outlet (in the color of its group) or one for each group. The tabs at the top left of the map (PlegmaStoryView.vue).
  const lanes = ref<'outlets' | 'groups'>('outlets')
  // The time window (minutes) of the articles in view while the story web is zoomed: the rings count only them. null: the whole story.
  const viewSpan = ref<{ from: number, to: number } | null>(null)
  // The article of the focused story open in the drawer (PlegmaArticleDrawer.vue), as a place in `articles`; null: closed.
  const reading = ref<number | null>(null)
  // What the ring of the story web shows: the outlets or the groups (an arc for each) or the stance towards the government (an arc each for critical, neutral and supportive, wide as their share).
  // The stance is a count for the whole story, not for each article, so it is a ring and the nodes keep their sectors. `stance` holds [critical, neutral, supportive].
  const ring = ref<'outlets' | 'groups' | 'stance'>('outlets')
  const stance = ref<number[] | null>(null)
  // The outlets of the focused group (GroupDetail.vue), the nodes of its web (utils/plegma/plegma-theme.ts); null until the view has them.
  const themeStories = ref<PlegmaThemeStory[] | null>(null)
  // All the stories of the focused theme with the times of their articles, for its lanes (utils/plegma/plegma-lanes.ts); null until the theme view has them.
  const themeLanes = shallowRef<ThemeLaneData | null>(null)
  // The arcs of the ring of a group's web, with their articles; null until the view has them.
  const themeGroups = ref<{ name: string, slot: number, n: number }[] | null>(null)
  // The dot picked on the web of a day (Home, Ιστορίες) that dives into a page: the page (`s<story>` or `t<theme>`), the dot's place on the stage (px), its radius and fill (null: a ring of gray).
  // The stage takes it (and sets null) once that page is in view and has its free area (utils/plegma/plegma-dive.ts).
  const diveFrom = ref<{ key: string, x: number, y: number, r: number, fill: string | null } | null>(null)
  // The color slot of the focused group, for the center of its web; 0 for none.
  const outletSlot = ref(0)
  // Home under the hero («Η επικαιρότητα»): the day (an index of the dates) whose best stories are the webs, and the story picked among them. null while the hero is in view:
  // the webs are then the best of the latest week. The section sets and clears them, so no route change has to.
  const homeDay = ref<number | null>(null)
  const homePick = ref<number | null>(null)
  // The day the lanes of «Η επικαιρότητα» show (ThemeLaneData.oneDay): the minute of its Athens midnight. The calendar sets it, and so does a drag on the overview under the lanes.
  const laneDay = ref<number | null>(null)
  // Home's «Μεθοδολογία» (components/home/HomeMethod.vue): the same dim world behind it, with no day.
  const homeDim = ref(false)

  // The view is being left for another page (utils/plegma/plegma-leave.ts): its cards fade and the ring of its web empties before the route changes. Any route change ends it.
  const leaving = ref(false)
  const setLeaving = (value: boolean) => { leaving.value = value; if (value) hoverStory.value = null }

  const backdrop = ref(false)
  const syncRoute = (route: { path: string, query: Record<string, unknown>, meta: { plegma?: boolean, backdrop?: boolean } }) => {
    leaving.value = false
    active.value = route.meta.plegma === true || route.meta.backdrop === true
    backdrop.value = route.meta.backdrop === true
    if (!active.value) return
    const next = plegmaFocusOf(route.path, route.query)
    if (!samePlegmaFocus(next, focus.value)) {
      focus.value = next
      landed.value = false
      day.value = null
      compare.value = null
      articles.value = null
      highlight.value = null
      hoverStory.value = null
      related.value = []
      reading.value = null
      viewSpan.value = null
      // A story or a theme opens on its outlets (the tab Μέσα); an outlet on the groups.
      ring.value = next?.kind === 'story' || next?.kind === 'theme' ? 'outlets' : 'groups'
      stance.value = null
      themeStories.value = null
      themeLanes.value = null
      themeGroups.value = null
      outletSlot.value = 0
    }
  }
  const stepTo = (index: number | null) => { day.value = index }
  const compareWith = (id: number | null) => { compare.value = id }
  const setRegion = (value: PlegmaRegion | null) => { region.value = value }
  const setLanded = (value: boolean) => { landed.value = value }
  const setLabelRoom = (value: { room: PlegmaRegion, avoid: PlegmaRegion[] } | null) => { labelRoom.value = value }
  const setArticles = (value: PlegmaArticle[] | null) => { articles.value = value }
  const setHighlight = (value: PlegmaHighlight | null) => { highlight.value = value }
  const setHoverStory = (id: number | null) => { hoverStory.value = id }
  const setRing = (value: 'outlets' | 'groups' | 'stance') => { ring.value = value }
  const setStance = (value: number[] | null) => { stance.value = value }
  const setRelated = (ids: number[]) => { related.value = ids }
  const setArticleLinks = (value: ArticleLinks | null) => { articleLinks.value = value }
  const setOutletPick = (value: Set<string>) => { outletPick.value = value }
  const read = (value: number | null) => { reading.value = value }
  const setLanes = (value: 'outlets' | 'groups') => { lanes.value = value }
  const setViewSpan = (value: { from: number, to: number } | null) => { viewSpan.value = value }
  const setDiveFrom = (value: { key: string, x: number, y: number, r: number, fill: string | null } | null) => { diveFrom.value = value }
  const setThemeGroups = (value: { name: string, slot: number, n: number }[] | null) => { themeGroups.value = value }
  const setOutletSlot = (value: number) => { outletSlot.value = value }
  const setThemeStories = (value: PlegmaThemeStory[] | null) => { themeStories.value = value }
  const setThemeLanes = (value: ThemeLaneData | null) => { themeLanes.value = value }
  const setHomeDay = (value: number | null) => { homeDay.value = value }
  const setLaneDay = (value: number | null) => { laneDay.value = value }
  const pickHome = (id: number | null) => { homePick.value = id }
  const setHomeDim = (value: boolean) => { homeDim.value = value }

  return { active, backdrop, leaving, setLeaving, focus, day, compare, landed, region, articles, labelRoom, highlight, hoverStory, related, articleLinks, outletPick, pickSlots, inkSlot, reading, read, viewSpan, setViewSpan, lanes, setLanes, ring, stance, themeStories, themeLanes, themeGroups, diveFrom, outletSlot, homeDay, homePick, laneDay, homeDim, syncRoute, stepTo, compareWith, setLanded, setRegion, setLabelRoom, setArticles, setHighlight, setHoverStory, setRelated, setArticleLinks, setOutletPick, setRing, setStance, setThemeStories, setThemeLanes, setThemeGroups, setDiveFrom, setOutletSlot, setHomeDay, setLaneDay, pickHome, setHomeDim }
})
