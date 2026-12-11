<script setup lang="ts">
import { athensMidnight } from '~/utils/plegma/plegma-branches'
import { lastCounted, dayTotals } from '~/utils/home-days'
import type { StoriesData } from '~/types/stories'

// Αρχική, under «Η επικαιρότητα»: the topics of the picked day of the calendar as a donut. The topics of a period (October, the week of 17–23 Nov) are their own list,
// so the colours are given per period: its 7 largest topics over its days get --cat-1 to --cat-7, in that fixed order, and every other topic is «Άλλα» (--cat-0).
// A topic keeps its colour on every day of its period; a day picks only the values.
// A click on a slice or on its row of the legend opens on the right of the donut (under it on narrow screens) the stories of that topic on that day (data/stories: a story is in a day when it has articles on it, its days are [day, articles] pairs),
// the most written first, each a link to its page. «Άλλα» lists the stories of all its topics. A story needs 3 articles, so a topic can have articles and no story.
type HomeData = { dates: string[], outlets: { name: string, daily: (number | null)[] }[], issues: { el: string, en?: string, catchAll?: boolean }[], issueDaily: (number | null)[][], weekCovered?: [string, string] }
const { t, locale } = useI18n()
const plegma = usePlegmaStore()
const tooltip = useTooltipStore()
const home = useFixtureLazy<HomeData>('home', { required: ['dates', 'issues', 'issueDaily'], isEmpty: b => b.dates.length === 0 })
const list = useFixtureLazy<StoriesData>('stories', { required: ['dates', 'stories'], isEmpty: b => b.stories.length === 0 })

const SLOTS = 7
const midnightOf = (iso: string) => athensMidnight(Date.parse(`${iso}T12:00:00Z`) / 60000)
const day = computed(() => {
  const d = home.data.value
  if (!d) return null
  const i = plegma.laneDay === null ? -1 : d.dates.map(midnightOf).indexOf(plegma.laneDay)
  return i >= 0 ? i : lastCounted(dayTotals(d.outlets, d.dates.length))
})

const nameOf = (k: number) => {
  const x = home.data.value!.issues[k]!
  return locale.value === 'en' && x.en ? x.en : x.el
}

// Ημέρα or Εβδομάδα: the picked day alone, or the 7 days that end on it (only the days of its period that have numbers).
const span = ref<'day' | 'week'>('day')
const pie = computed(() => {
  const d = home.data.value
  const i = day.value
  if (!d || i === null) return null
  const live = d.issueDaily.map((row, k) => (row[i] !== null && row[i] !== undefined ? k : -1)).filter(k => k >= 0)
  if (!live.length) return null
  // The days of the period: the days the topics of this day have numbers on.
  const days = d.dates.map((_, j) => j).filter(j => d.issueDaily[live[0]!]![j] !== null)
  const total = (k: number) => days.reduce((a, j) => a + (d.issueDaily[k]![j] ?? 0), 0)
  const ranked = live.filter(k => !d.issues[k]!.catchAll).sort((a, b) => total(b) - total(a) || a - b)
  const named = ranked.slice(0, SLOTS)
  const range = span.value === 'week' ? days.filter(j => j <= i && j > i - 7) : [i]
  const value = (k: number) => range.reduce((a, j) => a + (d.issueDaily[k]![j] ?? 0), 0)
  const slices = named.map((k, s) => ({ name: nameOf(k), value: value(k), color: `var(--cat-${s + 1})`, topics: [k] }))
  const others = live.filter(k => !named.includes(k))
  const rest = others.reduce((a, k) => a + value(k), 0)
  slices.push({ name: t('home.pie.other'), value: rest, color: 'var(--cat-0)', topics: others })
  const sum = slices.reduce((a, s) => a + s.value, 0)
  const inWeek = !!d.weekCovered && d.dates[i]! >= d.weekCovered[0] && d.dates[i]! <= d.weekCovered[1]
  return { date: d.dates[i]!, from: d.dates[range[0]!]!, range: range.map(j => d.dates[j]!), sum, inWeek, slices: slices.map(s => ({ ...s, share: sum ? s.value / sum : 0 })) }
})

// The donut: each slice an arc from the top, clockwise, with a 2px gap of the card's surface between slices (the stroke).
const R = 78
const r = 50
const C = 90
const point = (a: number, rad: number) => `${(C + rad * Math.sin(a)).toFixed(2)} ${(C - rad * Math.cos(a)).toFixed(2)}`
const arcs = computed(() => {
  const p = pie.value
  if (!p || !p.sum) return []
  let a = 0
  return p.slices.filter(s => s.value > 0).map((s) => {
    const span = s.share * Math.PI * 2
    const a0 = a
    const a1 = a + span
    a = a1
    if (span >= Math.PI * 2 - 1e-6) {
      return { ...s, d: `M ${point(0, R)} A ${R} ${R} 0 1 1 ${point(Math.PI, R)} A ${R} ${R} 0 1 1 ${point(0, R)} M ${point(0, r)} A ${r} ${r} 0 1 0 ${point(Math.PI, r)} A ${r} ${r} 0 1 0 ${point(0, r)} Z` }
    }
    const big = span > Math.PI ? 1 : 0
    return { ...s, d: `M ${point(a0, R)} A ${R} ${R} 0 ${big} 1 ${point(a1, R)} L ${point(a1, r)} A ${r} ${r} 0 ${big} 0 ${point(a0, r)} Z` }
  })
})
const pct = (x: number) => `${(x * 100).toFixed(x < 0.1 ? 1 : 0)}%`
const hover = ref<string | null>(null)
const show = (s: { name: string, value: number, share: number }, e: PointerEvent) => { hover.value = s.name; tooltip.show({ title: `${s.name}: ${fmtInt(s.value)} ${t('home.pie.articles')} (${pct(s.share)})` }, e) }
const leave = () => { hover.value = null; tooltip.hide() }

// The picked slice, by name; it closes on a second click and when the day changes.
const picked = ref<string | null>(null)
// The topics of the picked slice go up to the section (HomeToday.vue), which shows only their stories in the flow of the day; null when nothing is picked.
// list: false where the flow of the day beside it lists the picked topic's stories (HomeToday.vue); the pie then only filters.
const { list: withList = true } = defineProps<{ list?: boolean }>()
const emit = defineEmits<{ topics: [topics: number[] | null], span: [days: [number, number] | null], slices: [slices: { name: string, color: string, topics: number[] }[] | null] }>()
const pick = (name: string) => { picked.value = picked.value === name ? null : name }
watch(() => [pie.value?.date, span.value], () => { picked.value = null })
const pickedSlice = computed(() => pie.value?.slices.find(s => s.name === picked.value) ?? null)
watch(() => pickedSlice.value?.topics.join(','), () => emit('topics', pickedSlice.value ? [...pickedSlice.value.topics] : null))
// The days the pie counts (one, or the 7 that end on the picked day) go up too: the flow of the day draws the same span.
watch(() => pie.value?.range.join(','), () => {
  const d = home.data.value
  const r = pie.value?.range
  emit('span', d && r?.length ? [d.dates.indexOf(r[0]!), d.dates.indexOf(r.at(-1)!)] : null)
}, { immediate: true })
// The slices themselves (name, colour, topics) go up for the stance card under the donut (HomeStance.vue), which keeps the same colours and order.
watch(() => pie.value?.slices.map(x => `${x.name}:${x.topics.join('.')}`).join(','), () => emit('slices', pie.value ? pie.value.slices.map(x => ({ name: x.name, color: x.color, topics: [...x.topics] })) : null), { immediate: true })
onBeforeUnmount(() => { emit('topics', null); emit('span', null); emit('slices', null) })
// The days of a story are pairs: the index of a day and its articles on it.
const countOn = (days: number[], day: number) => { for (let j = 0; j < days.length; j += 2) if (days[j] === day) return days[j + 1]!; return 0 }
const stories = computed(() => {
  const s = pickedSlice.value
  const d = list.data.value
  const p = pie.value
  if (!s || !d || !p) return []
  const range = p.range.map(x => d.dates.indexOf(x)).filter(j => j >= 0)
  if (!range.length) return []
  const topics = new Set(s.topics)
  return d.stories
    .filter(x => topics.has(x.issue) && !x.generic)
    .map(x => ({ id: x.id, outlets: x.outlets, name: locale.value === 'en' && x.en ? x.en : x.el, n: range.reduce((a, j) => a + countOn(x.days, j), 0) }))
    .filter(x => x.n > 0)
    .sort((a, b) => b.n - a.n || b.outlets - a.outlets)
})
</script>

<template>
  <section v-if="pie" class="home-topics" :aria-label="t('home.pie.title')">
    <DashCard :title="t(span === 'week' ? 'home.pie.titleWeek' : 'home.pie.title')" :info="t('home.pie.info')">
      <template #tools>
        <SegmentedControl v-model="span" :label="t('home.pie.span')" :options="[{ value: 'day', label: t('home.pie.day') }, { value: 'week', label: t('home.pie.week') }]" />
      </template>
      <p class="dcard-sub"><template v-if="pie.from !== pie.date">{{ fmtDate(pie.from) }} – </template>{{ fmtDate(pie.date) }} · {{ fmtInt(pie.sum) }} {{ t('home.pie.articles') }}<template v-if="pie.inWeek"> · {{ t('home.pie.sample') }}</template></p>
      <div class="home-topics-main" :class="{ 'is-alone': !withList }">
      <div class="home-topics-body">
        <svg class="home-topics-donut" viewBox="0 0 180 180" role="img" :aria-label="t('home.pie.aria', { date: pie.from !== pie.date ? `${fmtDate(pie.from)} – ${fmtDate(pie.date)}` : fmtDate(pie.date) })">
          <path v-for="a in arcs" :key="a.name" :d="a.d" :fill="a.color" fill-rule="evenodd" class="home-topics-slice" :class="{ 'is-dim': (hover ?? picked) && (hover ?? picked) !== a.name }" @pointermove="show(a, $event)" @pointerleave="leave" @click="pick(a.name)" />
          <text x="90" y="88" text-anchor="middle" class="home-topics-total">{{ fmtInt(pie.sum) }}</text>
          <text x="90" y="106" text-anchor="middle" class="home-topics-unit">{{ t('home.pie.articles') }}</text>
        </svg>
        <ul class="home-topics-legend">
          <li v-for="s in pie.slices" :key="s.name" :class="{ 'is-dim': (hover ?? picked) && (hover ?? picked) !== s.name }" @pointerenter="hover = s.name" @pointerleave="hover = null">
            <button type="button" class="home-topics-row" :aria-pressed="picked === s.name" @click="pick(s.name)">
              <span class="home-topics-key" :style="{ background: s.color }" aria-hidden="true" />
              <span class="home-topics-name">{{ s.name }}</span>
              <span class="home-topics-pct">{{ pct(s.share) }}</span>
            </button>
          </li>
        </ul>
      </div>
      <p v-if="!withList" class="dcard-sub home-topics-hint">{{ t(picked ? 'home.pie.hintClear' : 'home.pie.hintFlow') }}</p>
      <p v-else-if="!picked" class="dcard-sub home-topics-hint">{{ t('home.pie.hint') }}</p>
      <div v-else class="home-topics-stories">
        <div class="home-topics-stories-head">
          <span class="home-topics-key" :style="{ background: pickedSlice?.color }" aria-hidden="true" />
          <strong>{{ picked }}</strong>
          <span class="home-topics-pct">{{ t('home.pie.stories', { n: fmtInt(stories.length) }) }}</span>
          <button type="button" class="home-topics-close" :aria-label="t('home.pie.close')" @click="picked = null">×</button>
        </div>
        <ol v-if="stories.length" class="home-topics-list">
          <li v-for="x in stories" :key="x.id">
            <NuxtLink :to="storyHref(x.id)">{{ x.name }}</NuxtLink>
            <span class="home-topics-pct">{{ t('home.pie.storyMeta', { n: fmtInt(x.n), outlets: fmtInt(x.outlets) }) }}</span>
          </li>
        </ol>
        <p v-else class="dcard-sub">{{ t('home.pie.noStories') }}</p>
      </div>
      </div>
    </DashCard>
  </section>
</template>

<style scoped>
.home-topics { position: relative; z-index: 2; max-width: 1160px; margin: var(--space-5) auto 0; padding: 0 var(--page-pad); }
.home-topics-body { display: flex; gap: var(--space-5); align-items: center; flex-wrap: wrap; }
.home-topics-donut { width: 180px; height: 180px; flex: none; }
.home-topics-slice { stroke: var(--surface-card); stroke-width: 2px; stroke-linejoin: round; transition: opacity var(--motion-fast); }
.home-topics-slice.is-dim { opacity: 0.35; }
.home-topics-total { font-size: 20px; font-weight: 600; fill: var(--text-primary); font-variant-numeric: tabular-nums; }
.home-topics-unit { font-size: 12px; fill: var(--text-secondary); }
.home-topics-legend { list-style: none; margin: 0; padding: 0; flex: 1 1 300px; display: grid; gap: 6px; }
.home-topics-legend li { transition: opacity var(--motion-fast); }
.home-topics-row { width: 100%; display: grid; grid-template-columns: 12px 1fr auto; gap: 8px; align-items: center; font: inherit; font-size: 13px; color: var(--text-primary); text-align: left; background: none; border: 0; padding: 2px 4px; border-radius: 4px; cursor: pointer; }
.home-topics-row:hover, .home-topics-row[aria-pressed='true'] { background: var(--surface-page); }
.home-topics-slice { cursor: pointer; }
.home-topics-main { display: grid; gap: var(--space-4); }
.home-topics-hint { margin: 0; }
.home-topics-stories { padding-top: var(--space-3); border-top: 1px solid var(--divider); min-width: 0; }
/* Wide: the stories of the picked topic on the right of the donut and its legend. */
@media (min-width: 960px) {
  .home-topics-main.is-alone { grid-template-columns: minmax(0, 1fr); }
  .is-alone .home-topics-body { flex-wrap: nowrap; gap: var(--space-4); }
  .is-alone .home-topics-donut { width: 150px; height: 150px; }
  .is-alone .home-topics-legend { flex: 1 1 0; }
  .home-topics-main.is-alone .home-topics-hint { padding: 0; border: 0; }
  .home-topics-main { grid-template-columns: minmax(0, 620px) minmax(0, 1fr); gap: var(--space-6); align-items: start; }
  .home-topics-stories, .home-topics-hint { padding: 0 0 0 var(--space-5); border-top: 0; border-left: 1px solid var(--divider); align-self: stretch; }
  .home-topics-list { max-height: 210px; }
}
.home-topics-stories-head { display: flex; align-items: center; gap: 8px; font-size: 14px; }
.home-topics-close { margin-left: auto; background: none; border: 0; font-size: 18px; line-height: 1; color: var(--text-secondary); cursor: pointer; }
.home-topics-list { margin: var(--space-3) 0 0; padding-left: 20px; display: grid; gap: 6px; max-height: 320px; overflow-y: auto; font-size: 14px; }
.home-topics-list li { padding-left: 2px; }
.home-topics-list a { color: var(--text-primary); text-decoration: none; }
.home-topics-list a:hover { text-decoration: underline; }
.home-topics-list .home-topics-pct { margin-left: 6px; font-size: 12px; }
.home-topics-legend li.is-dim { opacity: 0.45; }
.home-topics-key { width: 12px; height: 12px; border-radius: 3px; }
.home-topics-pct { color: var(--text-secondary); font-variant-numeric: tabular-nums; }
</style>
