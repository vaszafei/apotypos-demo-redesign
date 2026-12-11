<script setup lang="ts">
import type { StoriesData } from '~/types/stories'
import { dayTotals, lastCounted } from '~/utils/home-days'
import { athensMidnight } from '~/utils/plegma/plegma-branches'

// «Η επικαιρότητα» under the hero (the section #home-today of index.html): the calendar of the days floating over the Plegma, under it «Θέματα της ημέρας» (HomeTopicsPie.vue)
// and the stories of the picked day as a flow, one row per story on one scale of the day (HomeDayFlow.vue). The calendar picks the day (stores/plegma.ts laneDay).
// The section is drawn in the browser (the data of the stories is 2.8 MB that the prerendered page should not carry).
type HomeData = { dates: string[], outlets: { name: string, daily: (number | null)[] }[], issues: StoriesData['issues'], issueDaily: (number | null)[][] }
const { t } = useI18n()
const plegma = usePlegmaStore()
const home = useFixtureLazy<HomeData>('home', { required: ['dates', 'outlets', 'issues', 'issueDaily'], isEmpty: b => b.dates.length === 0 })

const totals = computed(() => (home.data.value ? dayTotals(home.data.value.outlets, home.data.value.dates.length) : []))
// The calendar starts on now: the last day that has articles, which is the last tile of the row.
const day = ref<number | null>(null)
watch(() => home.data.value, (d) => { if (d && day.value === null) day.value = lastCounted(totals.value) }, { immediate: true })

// A topic picked in «Θέματα της ημέρας» (HomeTopicsPie.vue) keeps only its stories in the flow (HomeDayFlow.vue).
const topics = ref<number[] | null>(null)
// The days of the pie (the picked day, or its week), drawn by the flow too.
const span = ref<[number, number] | null>(null)
// The slices of the donut (name, colour, topics): the stance card under it (HomeStance.vue) keeps their order and colours.
const slices = ref<{ name: string, color: string, topics: number[] }[] | null>(null)
// The picked day as the minute of its Athens midnight, both ways (the Plegma behind follows it).
const midnightOf = (iso: string) => athensMidnight(Date.parse(`${iso}T12:00:00Z`) / 60000)
const midnights = computed(() => (home.data.value?.dates ?? []).map(midnightOf))
watch([day, midnights], ([d, ms]) => plegma.setLaneDay(d === null ? null : ms[d] ?? null), { immediate: true })
watch(() => plegma.laneDay, (m) => {
  const i = m === null ? -1 : midnights.value.indexOf(m)
  if (i >= 0 && i !== day.value) day.value = i
})

// The Plegma behind steps back to a dim map while the section is in view; it goes back to the best of the week with the hero in view.
const root = ref<HTMLElement>()
const inView = ref(false)
let watcher: IntersectionObserver | null = null
onMounted(() => {
  watcher = new IntersectionObserver(([entry]) => { inView.value = !!entry?.isIntersecting }, { threshold: 0.45 })
  if (root.value) watcher.observe(root.value)
})
watch([inView, day], () => {
  plegma.setHomeDay(inView.value ? day.value : null)
  plegma.pickHome(null)
})
onBeforeUnmount(() => {
  watcher?.disconnect()
  plegma.setHomeDay(null)
  plegma.pickHome(null)
  plegma.setLaneDay(null)
  plegma.setHoverStory(null)
})
</script>

<template>
  <section id="home-today" ref="root" class="home-today" :aria-label="t('home.today.title')">
    <template v-if="home.data.value && day !== null">
      <div class="dash-grid home-today-grid">
        <div class="c-7 card-col">
          <div class="home-today-days"><HomeCalendar v-model="day" :dates="home.data.value.dates" :totals="totals" /></div>
          <HomeDailyBars v-model="day" :dates="home.data.value.dates" :totals="totals" />
        </div>
        <div class="c-5 card-col">
          <HomeTopicsPie :list="false" @topics="topics = $event" @span="span = $event" @slices="slices = $event" />
          <HomeStance :from="span?.[0] ?? day" :to="span?.[1] ?? day" :topics="topics" :slices="slices" />
        </div>
        <div class="c-12 card-col"><HomeDayFlow :from="span?.[0] ?? day" :to="span?.[1] ?? day" :topics="topics" /></div>
      </div>
    </template>
  </section>
</template>
