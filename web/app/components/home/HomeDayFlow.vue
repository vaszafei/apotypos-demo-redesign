<script setup lang="ts">
import type { StoriesData } from '~/types/stories'
import type { StoryDetailData } from '~/types/story-detail'
import type { GroupsData } from '~/utils/groups'
import { groupColors, NO_GROUP, shortName } from '~/utils/groups'
import { athensMidnight } from '~/utils/plegma/plegma-branches'
import { STORY_TIME_SHARDS, shardOf, storyClaimsOf } from '~/composables/useStoryTimes'

// Αρχική › «Η επικαιρότητα»: the stories of the picked day (or of its week, with the pie's switch) as a flow (proposal A of docs/prompts/2026-12-06-nov-week-data/day-view-options.html).
// One row per story: its title, then one shared scale of the day 00:00–24:00 with a dot for each article of the day, in the colour of the outlet's group,
// the first article larger, and the number of articles. The most written first, or in order of the first article. A topic picked in the pie keeps only its stories.
// The times are data/story-times (one file per shard, the shards of the day's stories only); the stance of the week test (data/story-claims) is in the tooltip.
// from..to: the days of the pie (one day, or the week that ends on the picked day), as indexes of the dates.
const raw = defineProps<{ from: number, to: number, topics: number[] | null }>()
// A missing or broken end (the pie not ready yet) falls back to the other end, so the flow always has at least one day.
const props = reactive({
  get from() { return Number.isInteger(raw.from) && raw.from >= 0 ? raw.from : (Number.isInteger(raw.to) && raw.to >= 0 ? raw.to : 0) },
  get to() { return Number.isInteger(raw.to) && raw.to >= this.from ? raw.to : this.from },
  get topics() { return raw.topics },
})
const { t, locale } = useI18n()
const tooltip = useTooltipStore()
const list = useFixtureLazy<StoriesData>('stories', { required: ['dates', 'issues', 'stories'], isEmpty: b => b.stories.length === 0 })
const detail = useFixtureLazy<StoryDetailData>('storyDetail', { required: ['outlets', 'stories', 'base'], isEmpty: b => b.stories.length === 0 })
const groups = useFixtureLazy<GroupsData>('groups', { required: ['groups'], isEmpty: b => b.groups.length === 0 })
const colorOf = computed(() => groupColors(groups.data.value?.groups ?? []))

const countOn = (days: number[], day: number) => { for (let j = 0; j < days.length; j += 2) if (days[j] === day) return days[j + 1]!; return 0 }
// The stories with articles on the day, before the topic filter.
const dayStories = computed(() => {
  const d = list.data.value
  if (!d) return []
  const inSpan = (days: number[]) => { for (let j = props.from; j <= props.to; j++) if (countOn(days, j) > 0) return true; return false }
  return d.stories.filter(x => !x.generic && inSpan(x.days))
})

// The rows of story-times and story-claims of the day's stories, loaded per shard.
const times = shallowRef(new Map<number, number[]>())
const claims = shallowRef(new Map<number, ReturnType<typeof storyClaimsOf>>())
const loading = ref(false)
watch(dayStories, async (stories) => {
  loading.value = true
  const keys = [...new Set(stories.map(s => s.id % STORY_TIME_SHARDS))]
  const [tf, cf] = await Promise.all([
    Promise.all(keys.map(k => shardOf<number>('story-times', k))),
    Promise.all(keys.map(k => shardOf<[string, string, string, string, string] | null>('story-claims', k))),
  ])
  const tm = new Map<number, number[]>()
  const cm = new Map<number, ReturnType<typeof storyClaimsOf>>()
  for (const s of stories) {
    const k = keys.indexOf(s.id % STORY_TIME_SHARDS)
    const row = tf[k]?.[s.id] as number[] | undefined
    if (row) tm.set(s.id, row)
    cm.set(s.id, storyClaimsOf(cf[k]?.[s.id] as ([string, string, string, string, string] | null)[] | undefined))
  }
  times.value = tm
  claims.value = cm
  loading.value = false
}, { immediate: true })

const sort = ref<'n' | 't'>('n')
type Dot = { outlet: string, group: string | null, minute: number, color: string, stance?: string, claim?: string }
const rows = computed(() => {
  const d = list.data.value
  const outs = detail.data.value?.outlets
  if (!d || !outs) return []
  const iso = d.dates[props.from]
  if (!iso) return []
  const end = span.value * 1440
  const midnight = athensMidnight(Date.parse(`${iso}T12:00:00Z`) / 60000)
  const keep = props.topics ? new Set(props.topics) : null
  const out = dayStories.value.filter(s => !keep || keep.has(s.issue)).flatMap((s) => {
    const row = times.value.get(s.id)
    if (!row) return []
    const cl = claims.value.get(s.id)
    const dots: Dot[] = []
    for (let i = 1, a = 0; i < row.length; i += 2, a++) {
      const minute = row[0]! + row[i + 1]! - midnight
      if (minute < 0 || minute >= end) continue
      const o = outs[row[i]!]
      const c = cl?.[a]
      dots.push({ outlet: o?.name ?? '', group: o?.group ?? null, minute, color: (o?.group && colorOf.value.get(o.group)) || NO_GROUP, stance: c && c.stance !== 'none' ? c.stance : undefined, claim: c?.claim })
    }
    if (!dots.length) return []
    dots.sort((a, b) => a.minute - b.minute)
    const topic = d.issues[s.issue]
    return [{ id: s.id, name: locale.value === 'en' && s.en ? s.en : s.el, topic: topic ? (locale.value === 'en' && topic.en ? topic.en : topic.el) : '', dots, first: dots[0]!.minute, last: dots.at(-1)!.minute }]
  })
  return out.sort(sort.value === 'n' ? (a, b) => b.dots.length - a.dots.length || a.first - b.first : (a, b) => a.first - b.first)
})

// With no topic picked, the 10 most written stories, the rest behind a button (an October day has some 500); with a topic, all of its stories.
// A new day, topic or order starts short again.
const LIMIT = computed(() => (props.topics ? Infinity : 10))
const all = ref(false)
watch(() => [props.from, props.to, props.topics?.join(','), sort.value], () => { all.value = false })
const shown = computed(() => (all.value ? rows.value : rows.value.slice(0, LIMIT.value)))

const legend = computed(() => {
  const seen = new Map<string, string>()
  for (const r of rows.value) for (const d of r.dots) seen.set(d.group ?? '', d.color)
  return [...seen].sort((a, b) => (a[0] === '' ? 1 : b[0] === '' ? -1 : a[1].localeCompare(b[1], undefined, { numeric: true }))).map(([g, color]) => ({ label: g ? shortName(g) : t('home.flow.noGroup'), color }))
})

// The scale: 00:00–24:00 for one day; for more days a tick at each midnight, named by the weekday and the date.
const span = computed(() => Math.max(1, props.to - props.from + 1))
const pct = (m: number) => `${(m / (span.value * 1440) * 100).toFixed(2)}%`
const two = (n: number) => String(n).padStart(2, '0')
const hm = (m: number) => `${two(Math.floor((m % 1440) / 60))}:${two(m % 60)}`
const dayName = computed(() => new Intl.DateTimeFormat(locale.value === 'en' ? 'en-GB' : 'el-GR', { weekday: 'short', day: 'numeric', timeZone: 'UTC' }))
const dayOf = (k: number) => {
  const iso = list.data.value?.dates[props.from + k]
  return iso ? dayName.value.format(new Date(`${iso}T12:00:00Z`)) : ''
}
const ticks = computed(() => (span.value === 1
  ? [0, 6, 12, 18, 24].map(h => ({ at: h * 60, label: `${two(h)}:00` }))
  : Array.from({ length: span.value }, (_, k) => ({ at: k * 1440 + 720, label: dayOf(k) }))))
// The time of an article: the clock alone for one day, the day and the clock for a week.
const when = (m: number) => (span.value === 1 ? hm(m) : `${dayOf(Math.floor(m / 1440))} ${hm(m)}`)
const tip = (r: { name: string }, d: Dot, first: boolean, e: PointerEvent) => tooltip.show({
  title: `${d.outlet} · ${when(d.minute)}${first ? ` · ${t('home.flow.first')}` : ''}`,
  rows: [
    { label: t('home.flow.group'), value: d.group ? shortName(d.group) : t('home.flow.noGroup'), color: d.color },
    ...(d.stance ? [{ label: t('home.flow.stance'), value: t(`story.claims.stance.${d.stance}`) }] : []),
  ],
  note: d.claim ? `«${d.claim}»` : r.name,
}, e)
</script>

<template>
  <DashCard :title="t(span > 1 ? 'home.flow.titleWeek' : 'home.flow.title')" :info="t('home.flow.info')">
    <template #tools>
      <SegmentedControl v-model="sort" :label="t('home.flow.sort')" :options="[{ value: 'n', label: t('home.flow.sortN') }, { value: 't', label: t('home.flow.sortT') }]" />
    </template>
    <ChartLegend :items="legend" />
    <div class="flow" role="list" :aria-busy="loading">
      <div class="flow-axis" aria-hidden="true">
        <span>{{ t('home.flow.story') }}</span>
        <div class="flow-ticks" :class="{ 'is-days': span > 1 }"><span v-for="k in ticks" :key="k.at" :style="{ left: pct(k.at) }">{{ k.label }}</span></div>
        <span class="flow-n">{{ t('home.flow.articles') }}</span>
      </div>
      <NuxtLink v-for="r in shown" :key="r.id" :to="storyHref(r.id)" class="flow-row" role="listitem">
        <span class="flow-title" :title="r.name">{{ r.name }}<small>{{ r.topic }} · {{ r.dots[0]!.outlet }} {{ when(r.first) }}</small></span>
        <span class="flow-track" :style="{ '--cells': span > 1 ? span : 4 }">
          <i class="flow-span" :style="{ left: pct(r.first), width: pct(r.last - r.first) }" />
          <i v-for="(d, k) in r.dots" :key="k" class="flow-dot" :class="{ 'is-first': k === 0 }" :style="{ left: pct(d.minute), background: d.color }" @pointermove="tip(r, d, k === 0, $event)" @pointerleave="tooltip.hide()" />
        </span>
        <span class="flow-n">{{ fmtInt(r.dots.length) }}</span>
      </NuxtLink>
      <button v-if="rows.length > LIMIT" type="button" class="flow-more" @click="all = !all">{{ all ? t('home.flow.less') : t('home.flow.more', { n: fmtInt(rows.length) }) }}</button>
      <p v-if="!rows.length && !loading" class="dcard-sub">{{ t('home.flow.empty') }}</p>
    </div>
  </DashCard>
</template>

<style scoped>
.flow { display: grid; margin-top: var(--space-3); container-type: inline-size; }
.flow-axis, .flow-row { display: grid; grid-template-columns: minmax(150px, 320px) minmax(0, 1fr) 48px; gap: 12px; align-items: center; }
.flow-axis { font-size: 12px; color: var(--text-secondary); padding-bottom: 4px; border-bottom: 1px solid var(--divider); }
.flow-ticks { position: relative; height: 16px; }
.flow-ticks span { position: absolute; transform: translateX(-50%); white-space: nowrap; font-variant-numeric: tabular-nums; }
.flow-ticks:not(.is-days) span:first-child { transform: none; }
.flow-ticks:not(.is-days) span:last-child { transform: translateX(-100%); }
.flow-row { padding: 6px 4px; border-bottom: 1px solid var(--divider); color: inherit; text-decoration: none; border-radius: 4px; }
.flow-row:hover, .flow-row:focus-visible { background: var(--surface-page); }
.flow-title { font-size: 13.5px; line-height: 1.3; color: var(--text-primary); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.flow-title small { display: block; font-size: 12px; color: var(--text-secondary); }
.flow-track { position: relative; height: 26px; background: repeating-linear-gradient(90deg, transparent 0 calc(100% / var(--cells) - 1px), var(--divider) calc(100% / var(--cells) - 1px) calc(100% / var(--cells))); }
.flow-span { position: absolute; top: 50%; height: 2px; background: var(--cat-0); opacity: 0.55; transform: translateY(-50%); }
.flow-dot { position: absolute; top: 50%; width: 10px; height: 10px; border-radius: 50%; transform: translate(-50%, -50%); box-shadow: 0 0 0 2px var(--surface-card); }
.flow-dot.is-first { width: 14px; height: 14px; }
.flow-more { justify-self: start; margin-top: var(--space-3); min-height: 36px; padding: 4px 14px; font: inherit; font-size: 13px; color: var(--text-primary); background: var(--surface-card); border: 1px solid var(--border); border-radius: 999px; cursor: pointer; }
.flow-n { font-size: 13px; text-align: right; font-variant-numeric: tabular-nums; color: var(--text-secondary); }
:deep(.segmented) { flex-wrap: nowrap; }
:deep(.segmented button) { white-space: nowrap; }
@container (max-width: 640px) {
  .flow-axis, .flow-row { grid-template-columns: minmax(0, 1fr) 36px; }
  .flow-axis > span:first-child { display: none; }
  .flow-title { grid-column: 1 / -1; }
}
</style>
