<script setup lang="ts">
import type { StoriesData } from '~/types/stories'
import type { TopicsData } from '~/types/topics'

// The hero of Αρχική (Home.Hero of assets/home.js): the masthead, the large search, the topics of the last day to search for and the size of the data (articles, stories, topics).
// The Plegma is behind it (PlegmaStage.vue) where the static page drew its own field.
const { t } = useI18n()
type HomeData = TopicsData & { outlets: { name: string, daily: (number | null)[] }[] }
const { data: home } = await useFixture<HomeData>('home', { required: ['dates', 'issues', 'issueDaily'], isEmpty: b => b.dates.length === 0 })
// Only the count is kept: the payload of the prerendered page carries what the fetch returns, and the whole list is over a megabyte (the stage reads it on its own).
const { data: storyCount } = useAsyncData('fixture:stories-count', () => $fetch<StoriesData>('/data/stories.json'), { lazy: true, transform: d => d.stories.filter(s => !s.generic).length, default: () => null })
const search = ref<{ open: (query?: string) => void }>()
// The entrance of the hero (home.css) waits until the main thread is quiet (no long task for 250 ms, at most 2.5 s): the logo animates on the main thread, and the hydration stalled it in the first second.
const ready = ref(false)
// The entrance of the hero takes 3.9 s once it starts (home.css); «Η επικαιρότητα» (HomeToday.vue) waits for the end of it before it loads its lanes.
const done = useState('home-hero-done', () => false)
done.value = false
const ENTRANCE_MS = 3900
let doneTimer: ReturnType<typeof setTimeout> | undefined
watch(ready, (now) => {
  if (now) doneTimer = setTimeout(() => { done.value = true }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ENTRANCE_MS)
})
onMounted(() => {
  let quietSince = performance.now()
  let observer: PerformanceObserver | undefined
  try {
    observer = new PerformanceObserver((list) => { for (const e of list.getEntries()) quietSince = Math.max(quietSince, e.startTime + e.duration) })
    observer.observe({ type: 'longtask', buffered: true })
  }
  catch { observer = undefined }
  const from = performance.now()
  let frame = 0
  const check = () => {
    const now = performance.now()
    if (!observer || now - quietSince > 250 || now - from > 2500) { observer?.disconnect(); ready.value = true; return }
    frame = requestAnimationFrame(check)
  }
  frame = requestAnimationFrame(check)
  onBeforeUnmount(() => { cancelAnimationFrame(frame); observer?.disconnect(); clearTimeout(doneTimer) })
})

// The topics have no count after the coded days, so the last day is the last one that has a count (as Θέματα does).
const last = computed(() => (home.value ? home.value.issueDaily.reduce((m, row) => Math.max(m, row.findLastIndex(v => v !== null)), 0) : 0))
// The news topics with the most articles on the last day. The catch-all topics ("Άλλα", "Άλλα διεθνή") are not something to search for.
const chips = computed(() => {
  const d = home.value
  if (!d) return []
  return d.issues.map((x, k) => ({ x, n: d.issueDaily[k]![last.value] ?? 0 }))
    .filter(r => !r.x.soft && !r.x.catchAll && !/^Άλλα(\s|$)/.test(r.x.el) && r.n > 0)
    .sort((a, b) => b.n - a.n).slice(0, 4)
})
const collected = computed(() => home.value?.outlets.reduce((sum, o) => sum + o.daily.reduce<number>((s, v) => s + (v ?? 0), 0), 0) ?? 0)
// Capitals have no tonos, whatever the browser does with toLocaleUpperCase.
const upper = (s: string, locale: string) => s.normalize('NFD').replace(/\u0301/g, '').normalize('NFC').toLocaleUpperCase(locale)
const tail = computed(() => upper(t('home.hero.eyebrow'), useNuxtApp().$i18n.locale.value))
</script>

<template>
  <section class="home-hero" :class="{ 'is-wait': !ready }" aria-labelledby="home-hero-title">
    <div class="home-hero-inner">
      <h1 id="home-hero-title" class="home-mast" :aria-label="`${t('site.name')} / ${t('home.hero.eyebrow')}`">
        <span class="mast-part mast-name" aria-hidden="true"><svg class="mast-logo" viewBox="0 0 11434 1493" focusable="false"><defs><clipPath id="mast-cl"><path class="mast-cl" d="M-6000 -1600L7142 -1600L2328 4818L-1000 4818Z"/></clipPath><clipPath id="mast-cr"><path class="mast-cr" d="M7618 -1600L20000 -1600L20000 4818L2804 4818Z"/></clipPath></defs><path class="mast-l" clip-path="url(#mast-cl)" d="M684 199 410 942H959ZM570 0H799L1368 1493H1158L1022 1110H349L213 1493H0ZM2724 0V1493H2522V170H1788V1493H1586V0ZM3732 137Q3512 137 3382.5 301.0Q3253 465 3253 748Q3253 1030 3382.5 1194.0Q3512 1358 3732 1358Q3952 1358 4080.5 1194.0Q4209 1030 4209 748Q4209 465 4080.5 301.0Q3952 137 3732 137ZM3732 -27Q4046 -27 4234.0 183.5Q4422 394 4422 748Q4422 1101 4234.0 1311.5Q4046 1522 3732 1522Q3417 1522 3228.5 1312.0Q3040 1102 3040 748Q3040 394 3228.5 183.5Q3417 -27 3732 -27ZM4531 0H5794V170H5264V1493H5061V170H4531Z"/><path class="mast-r" clip-path="url(#mast-cr)" d="M3602 1725H4865V1895H4335V3218H4132V1895H3602ZM4935 1725H5152L5566 2339L5977 1725H6194L5666 2507V3218H5463V2507ZM7529 1725V3218H7327V1895H6593V3218H6391V1725ZM8537 1862Q8317 1862 8187.5 2026Q8058 2190 8058 2473Q8058 2755 8187.5 2919Q8317 3083 8537 3083Q8757 3083 8885.5 2919Q9014 2755 9014 2473Q9014 2190 8885.5 2026Q8757 1862 8537 1862ZM8537 1698Q8851 1698 9039 1908.5Q9227 2119 9227 2473Q9227 2826 9039 3036.5Q8851 3247 8537 3247Q8222 3247 8033.5 3037Q7845 2827 7845 2473Q7845 2119 8033.5 1908.5Q8222 1698 8537 1698ZM9775 3048H10505V3218H9543V3048L10022 2424L9543 1895V1725H10487V1895H9775L10254 2420Z"/><path class="mast-s" d="M6504 -600L6756 -600L3442 3818L3190 3818Z"/></svg></span><span class="mast-slash" aria-hidden="true">/</span><span class="mast-part mast-tail" aria-hidden="true"><span class="mast-tail-in">{{ tail }}</span></span>
      </h1>
      <div class="home-hero-search"><GlobalSearch ref="search" hero /></div>
      <div v-if="chips.length" class="home-hero-try">
        <span class="home-hero-try-label">{{ t('home.hero.try') }}</span>
        <button v-for="r in chips" :key="r.x.el" type="button" class="home-chip" @click="search?.open(topicName(r.x))">{{ topicName(r.x) }}</button>
      </div>
      <div v-if="home" class="home-hero-stats">
        <dl>
          <div class="home-hero-stat"><dt>{{ t('home.hero.articles') }}</dt><dd class="kpi-value">{{ fmtInt(collected) }}</dd></div>
          <div class="home-hero-stat"><dt>{{ t('home.hero.stories') }}</dt><dd class="kpi-value">{{ storyCount === null ? '–' : fmtInt(storyCount) }}</dd></div>
          <div v-if="topicsShown" class="home-hero-stat"><dt>{{ t('home.hero.topics') }}</dt><dd class="kpi-value">{{ fmtInt(home.issues.length) }}</dd></div>
        </dl>
      </div>
    </div>
    <a class="home-hero-more" href="#home-today">{{ t('home.hero.more') }}<AppIcon name="chevron-down" class="icon icon-sm" /></a>
  </section>
</template>
