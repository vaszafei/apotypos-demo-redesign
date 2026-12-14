<script setup lang="ts">
import type { StoriesData } from '~/types/stories'
import type { StoryDetailData } from '~/types/story-detail'
import { dayTotals, lastCounted } from '~/utils/home-days'
import type { GroupsData } from '~/utils/groups'
import { athensMidnight } from '~/utils/plegma/plegma-branches'

// «Η επικαιρότητα» under the hero (the section #home-today of index.html): the calendar of the days floating over the Plegma, under it the stories of the picked day as lanes, as Μέσα › Ιστορίες
// has them (composables/useStoryLanes.ts, drawn by the stage), with the overview of all the days under them. The calendar and a drag on the overview both pick the day (stores/plegma.ts laneDay).
// The section is drawn in the browser (the data of the stories is 2.8 MB that the prerendered page should not carry).
type HomeData = { dates: string[], outlets: { name: string, daily: (number | null)[] }[], issues: StoriesData['issues'], issueDaily: (number | null)[][] }
const { t } = useI18n()
const plegma = usePlegmaStore()
const home = useFixtureLazy<HomeData>('home', { required: ['dates', 'outlets', 'issues', 'issueDaily'], isEmpty: b => b.dates.length === 0 })
const list = useFixtureLazy<StoriesData>('stories', { required: ['dates', 'issues', 'stories'], isEmpty: b => b.stories.length === 0 })
// The detail (1.4 MB) comes after the list of stories.
const detail = useFixtureLazy<StoryDetailData>('storyDetail', { required: ['outlets', 'stories', 'base'], isEmpty: b => b.stories.length === 0 }, { immediate: false })
// The lanes take the detail (0.3 MB), the 150 small files of the times and a long task to lay out. They start once the hero has played (HomeHero.vue) or the section is about to come in,
// not at the first paint: the entrance of the logo runs on the main thread, and this work stalled it.
const heroDone = useState('home-hero-done', () => false)
const near = ref(false)
const wanted = computed(() => heroDone.value || near.value)
watch([() => list.data.value, wanted], ([d, w]) => { if (d && w) detail.refresh() }, { immediate: true })
const groups = useFixtureLazy<GroupsData>('groups', { required: ['groups'], isEmpty: b => b.groups.length === 0 })

const totals = computed(() => (home.data.value ? dayTotals(home.data.value.outlets, home.data.value.dates.length) : []))
// The calendar starts on now: the last day that has articles, which is the last tile of the row.
const day = ref<number | null>(null)
watch(() => home.data.value, (d) => { if (d && day.value === null) day.value = lastCounted(totals.value) }, { immediate: true })

// The lanes of all the stories, framed on the picked day.
const stories = computed(() => (wanted.value ? list.data.value?.stories : undefined))
const lanes = useStoryLanes(stories, detail.data, groups.data, { oneDay: true })
// The picked day as the minute of its Athens midnight, both ways: the calendar moves the lanes, a drag on the overview moves the calendar.
const midnightOf = (iso: string) => athensMidnight(Date.parse(`${iso}T12:00:00Z`) / 60000)
const midnights = computed(() => (home.data.value?.dates ?? []).map(midnightOf))
watch([day, midnights], ([d, ms]) => plegma.setLaneDay(d === null ? null : ms[d] ?? null), { immediate: true })
watch(() => plegma.laneDay, (m) => {
  const i = m === null ? -1 : midnights.value.indexOf(m)
  if (i >= 0 && i !== day.value) day.value = i
})

// The Plegma behind steps back to a dim map while the section is in view and draws the lanes there; it goes back to the best of the week with the hero in view.
const root = ref<HTMLElement>()
const inView = ref(false)
let watcher: IntersectionObserver | null = null
let approach: IntersectionObserver | null = null
onMounted(() => {
  watcher = new IntersectionObserver(([entry]) => { inView.value = !!entry?.isIntersecting }, { threshold: 0.45 })
  if (root.value) watcher.observe(root.value)
  // Half a screen before it comes in, a visitor who scrolls before the hero has played gets the lanes loading.
  approach = new IntersectionObserver(([entry]) => { if (entry?.isIntersecting) { near.value = true; approach?.disconnect() } }, { rootMargin: '0px 0px 50% 0px' })
  if (root.value) approach.observe(root.value)
  watch(lanes, l => plegma.setThemeLanes(l), { immediate: true })
})
watch([inView, day], () => {
  plegma.setHomeDay(inView.value ? day.value : null)
  plegma.pickHome(null)
})
onBeforeUnmount(() => {
  watcher?.disconnect()
  approach?.disconnect()
  plegma.setHomeDay(null)
  plegma.pickHome(null)
  plegma.setLaneDay(null)
  plegma.setHoverStory(null)
  if (lanes.value && plegma.themeLanes === lanes.value) plegma.setThemeLanes(null)
})

// The region of the lanes is the whole cell of the map (composables/usePlegmaRegion.ts), measured again as the page scrolls; `stage` has the box of the stage.
const stage = ref<HTMLElement>()
const map = ref<HTMLElement>()
usePlegmaRegion(stage, map, { fill: () => true, scroll: true })
</script>

<template>
  <section id="home-today" ref="root" class="home-today" :aria-label="t('home.today.title')">
    <div ref="stage" class="home-today-stage" aria-hidden="true" />
    <template v-if="home.data.value && day !== null">
      <div class="home-today-days"><HomeCalendar v-model="day" :dates="home.data.value.dates" :totals="totals" /></div>
      <div ref="map" class="home-today-map">
        <p v-if="!lanes && list.status.value === 'error'" class="home-today-state" role="alert">{{ t('state.failed') }}</p>
        <p v-else-if="!lanes && list.status.value !== 'empty'" class="home-today-state" role="status">{{ t('state.loading') }}</p>
      </div>
    </template>
  </section>
</template>
