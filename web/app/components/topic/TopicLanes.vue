<script setup lang="ts">
import { useElementSize } from '@vueuse/core'
import type { StoriesData } from '~/types/stories'
import type { StoryDetailData } from '~/types/story-detail'
import type { TopicRow } from '~/types/topics'
import type { GroupsData } from '~/utils/groups'
import { athensMidnight } from '~/utils/plegma/plegma-branches'

// Θέματα as lanes (the lanes of a topic one level up): a lane for each topic of the period, as thick as its articles each day, in the order of its busiest day, so the period
// reads from top to bottom; a node for each story at its first article of the period (data/story-times), in the colour of the group whose outlet wrote its first article, the largest
// filled. The full name of the topic at the start of its lane, with its share and its change against the period of the same length before it. The pointer on a lane greys the others,
// names its larger stories, joins it to the topics with stories about the same thing (data/story-related) and shows its numbers; a click opens the topic.
// `lit`: stories (their ids) the rings of an outlet's page point at: their nodes and the lanes of their topics stay, the rest fade.
// `only`: the place (in the outlets of storyDetail) of one outlet, whose articles alone are counted (an outlet's page).
const props = defineProps<{ rows: TopicRow[], dates: string[], range: readonly [number, number], only?: number, lit?: Set<number> | null }>()
const { t } = useI18n()
const tooltip = useTooltipStore()
const list = useFixtureLazy<StoriesData>('stories', { required: ['issues', 'stories'], isEmpty: b => b.stories.length === 0 })
const detail = useFixtureLazy<StoryDetailData>('storyDetail', { required: ['outlets', 'stories'], isEmpty: b => b.stories.length === 0 })
const groups = useFixtureLazy<GroupsData>('groups', { required: ['groups'], isEmpty: b => b.groups.length === 0 })
const { times, related } = useAllStoryTimes()
const colorOfGroup = computed(() => groupColors(groups.data.value?.groups ?? []))

const box = ref<HTMLElement>()
const { width } = useElementSize(box)
const LABEL = 270
const ROW = 50
const PAD = 24
// A change needs this many articles in the period before, as on Τάσεις.
const MIN_BEFORE = 30
const NAMED = 6
const NAMED_ON = 4
const LINKS = 6

const sum = (a: (number | null)[], i0: number, i1: number) => a.slice(Math.max(0, i0), i1 + 1).reduce<number>((s, v) => s + (v ?? 0), 0)
const minuteOf = (date: string) => Date.parse(`${date}T12:00:00Z`) / 60000
// The period in minutes: from the start of its first day to the end of its last, in Athens.
const span = computed(() => {
  const [i0, i1] = props.range
  const a = props.dates[i0]
  const b = props.dates[i1]
  return a && b ? { from: athensMidnight(minuteOf(a)), to: athensMidnight(minuteOf(b) + 1440), days: i1 - i0 + 1 } : null
})
const x = (m: number) => {
  const s = span.value!
  return LABEL + ((m - s.from) / (s.to - s.from)) * Math.max(1, width.value - LABEL - PAD)
}

interface LaneStory { id: number, name: string, t: number, n: number, color: string }
// Every story with articles in the period: its first article in it, its articles in it and the colour of the group that broke it.
const stories = computed(() => {
  const s = span.value
  const l = list.data.value
  const dd = detail.data.value
  const out = new Map<number, LaneStory[]>()
  if (!s || !l || !dd || !times.value.size) return out
  for (const st of l.stories) {
    if (st.generic) continue
    const row = times.value.get(st.id)
    if (!row) continue
    let n = 0
    let first = Infinity
    for (let k = 2; k < row.length; k += 2) { if (props.only !== undefined && row[k - 1] !== props.only) continue; const m = row[0]! + row[k]!; if (m >= s.from && m < s.to) { n++; if (m < first) first = m } }
    if (!n) continue
    const group = dd.outlets[props.only ?? row[1]!]?.group ?? null
    const lane = out.get(st.issue) ?? []
    lane.push({ id: st.id, name: storyName(st), t: first, n, color: (group && colorOfGroup.value.get(group)) || NO_GROUP })
    out.set(st.issue, lane)
  }
  for (const lane of out.values()) lane.sort((a, b) => a.n - b.n)
  return out
})
const hit = (k: number) => !!props.lit && (stories.value.get(k) ?? []).some(s => props.lit!.has(s.id))
const issueOf = computed(() => new Map((list.data.value?.stories ?? []).map(s => [s.id, s.issue])))

const total = computed(() => props.rows.reduce((s, r) => s + r.count, 0))
const lanes = computed(() => {
  const [i0, i1] = props.range
  const len = i1 - i0 + 1
  return props.rows.map((r) => {
    const days = r.daily.slice(i0, i1 + 1).map(v => v ?? 0)
    const before = i0 - len >= 0 ? sum(r.daily, i0 - len, i0 - 1) : 0
    return { r, days, peak: days.indexOf(Math.max(...days)), change: before >= MIN_BEFORE ? (r.count - before) / before : null }
  }).sort((a, b) => a.peak - b.peak || b.r.count - a.r.count).map((l, i) => ({ ...l, y: ROW * (i + 0.5) }))
})
const height = computed(() => ROW * lanes.value.length)
const most = computed(() => Math.max(1, ...lanes.value.flatMap(l => l.days)))
const largest = computed(() => Math.max(1, ...[...stories.value.values()].flat().map(s => s.n)))
const named = computed(() => new Set([...stories.value.values()].flat().sort((a, b) => b.n - a.n).slice(0, NAMED).map(s => s.id)))
// The larger stories of the lane under the pointer, named above and under it in turn.
const namedOn = computed(() => { const k = on.value; return new Map((k === null ? [] : (stories.value.get(k) ?? []).slice().sort((a, b) => b.n - a.n).slice(0, NAMED_ON)).map((s, i) => [s.id, i % 2 ? 1 : -1])) })

// A smooth line through points (Catmull-Rom as cubic Béziers).
const smooth = (P: [number, number][]) => {
  let d = `M${P[0]![0]},${P[0]![1]}`
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[i - 1] ?? P[i]!
    const p1 = P[i]!
    const p2 = P[i + 1]!
    const p3 = P[i + 2] ?? p2
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`
  }
  return d
}
const seeded = (id: number) => { const v = Math.sin(id * 12.9898) * 43758.5453; return v - Math.floor(v) - 0.5 }
const drawn = computed(() => {
  const s = span.value
  if (!s || !width.value) return []
  const dayW = (x(s.to) - x(s.from)) / s.days
  return lanes.value.map((l) => {
    const y = l.y
    const th = l.days.map(v => 1 + Math.sqrt(v / most.value) * ROW * 0.36)
    const mid = (d: number) => x(s.from) + dayW * (d + 0.5)
    const up = smooth([[x(s.from), y], ...l.days.map((_, d): [number, number] => [mid(d), y - th[d]!]), [x(s.to), y]])
    const down = smooth([[x(s.to), y], ...l.days.map((_, d): [number, number] => [mid(d), y + th[d]!]).reverse(), [x(s.from), y]])
    const nodes = (stories.value.get(l.r.k) ?? []).map(st => ({ ...st, cx: Math.max(x(s.from) + 3, x(st.t)), cy: y + seeded(st.id) * ROW * 0.34, r: 1.5 + 6 * Math.sqrt(st.n / largest.value) }))
    return { ...l, ribbon: `${up} L${down.slice(1)} Z`, nodes, x0: x(s.from), x1: x(s.to) }
  })
})
const days = computed(() => {
  const s = span.value
  if (!s || !width.value) return []
  const dayW = (x(s.to) - x(s.from)) / s.days
  return props.dates.slice(props.range[0], props.range[1] + 1).map((d, i) => ({ d, x: x(s.from) + dayW * i, mid: x(s.from) + dayW * (i + 0.5) }))
})

// The lane under the pointer: the others grey, its larger stories are named, curves join it to the lanes of topics with stories about the same thing.
const on = ref<number | null>(null)
const links = computed(() => {
  const k = on.value
  if (k === null) return []
  const by = new Map<number, number>()
  for (const st of stories.value.get(k) ?? []) for (const o of related.value.get(st.id) ?? []) { const j = issueOf.value.get(o); if (j !== undefined && j !== k) by.set(j, (by.get(j) ?? 0) + 1) }
  const from = drawn.value.find(l => l.r.k === k)
  if (!from) return []
  const top = [...by].sort((a, b) => b[1] - a[1]).slice(0, LINKS).map(([j]) => j)
  return drawn.value.filter(l => top.includes(l.r.k)).map((l) => {
    const n = by.get(l.r.k)!
    const xa = LABEL - 8
    const bow = 14 + Math.min(30, Math.abs(l.y - from.y) / 12)
    return { k: l.r.k, n, d: `M${xa},${from.y} C${xa + bow},${from.y} ${xa + bow},${l.y} ${xa},${l.y}` }
  })
})
const pct = (v: number) => fmtPct(v)
const changeText = (c: number | null) => (c === null ? '' : `${c > 0 ? '▲' : '▼'} ${fmtInt(Math.abs(Math.round(c * 100)))}%`)
const enter = (l: (typeof drawn.value)[number], e: PointerEvent) => {
  on.value = l.r.k
  tooltip.show({
    title: topicName(l.r.issue),
    rows: [
      { label: t('entity.fact.articles'), value: fmtInt(l.r.count) },
      { label: t('entity.fact.stories'), value: fmtInt(stories.value.get(l.r.k)?.length ?? 0) },
      { label: t('topics3.share'), value: pct(l.r.count / Math.max(1, total.value)) },
      ...(l.change === null ? [] : [{ label: t('topics3.change'), value: changeText(l.change) }]),
      { label: t('topics3.peak'), value: fmtDay(days.value[l.peak]?.d ?? '') }
    ],
    note: t('topics3.open')
  }, e)
}
const move = (l: (typeof drawn.value)[number], e: PointerEvent) => { if (on.value === l.r.k) enter(l, e) }
const leave = () => { on.value = null; tooltip.hide() }
onBeforeUnmount(leave)
</script>

<template>
  <div ref="box" class="topic-lanes" :aria-label="t('topics3.lanes.label')" role="img" :class="{ 'is-on': on !== null, 'is-lit': !!lit }">
    <div class="topic-lanes-scroll">
      <div class="topic-lanes-body" :style="{ height: `${height}px` }">
        <svg :width="width" :height="height" class="topic-lanes-svg">
          <line v-for="d in days" :key="d.d" :x1="d.x" :x2="d.x" y1="0" :y2="height" class="tl-day" />
          <g v-for="l in drawn" :key="l.r.k" class="tl-lane" :class="{ 'is-on': on === l.r.k, 'is-hit': hit(l.r.k) }" @pointerenter="enter(l, $event)" @pointermove="move(l, $event)" @pointerleave="leave" @click="navigateTo(topicHref(l.r.k))">
            <rect :x="0" :y="l.y - ROW / 2" :width="width" :height="ROW" class="tl-hit" />
            <path :d="l.ribbon" class="tl-ribbon" />
            <line :x1="l.x0" :x2="l.x1" :y1="l.y" :y2="l.y" class="tl-axis" />
            <template v-for="s in l.nodes" :key="s.id">
              <circle v-if="s.n >= 50" :cx="s.cx" :cy="s.cy" :r="s.r * 2.3" :fill="s.color" class="tl-glow" />
              <circle :cx="s.cx" :cy="s.cy" :r="lit?.has(s.id) ? s.r * 1.5 : s.r" :stroke="s.color" :fill="s.n >= 50 || lit?.has(s.id) ? s.color : 'var(--surface-page)'" class="tl-node" :class="{ 'is-hit': lit?.has(s.id) }" />
            </template>
            <template v-for="s in l.nodes" :key="`n${s.id}`">
              <text v-if="(on === null && named.has(s.id)) || (on === l.r.k && namedOn.has(s.id))" :x="s.cx + s.r + 5" :y="s.cy + (on === l.r.k ? namedOn.get(s.id)! * 13 : 0)" class="tl-story">{{ s.name.length > 52 ? `${s.name.slice(0, 51)}…` : s.name }}</text>
            </template>
          </g>
          <path v-for="k in links" :key="`l${k.k}`" :d="k.d" class="tl-link" :style="{ strokeWidth: Math.min(2, 0.6 + k.n / 6) }" />
        </svg>
        <NuxtLink v-for="l in lanes" :key="`t${l.r.k}`" :to="topicHref(l.r.k)" class="tl-name" :class="{ 'is-on': on === l.r.k, 'is-off': on !== null && on !== l.r.k }" :style="{ top: `${l.y - ROW / 2}px`, width: `${LABEL - 22}px`, height: `${ROW}px` }" @pointerenter="on = l.r.k" @pointerleave="leave">
          <span class="tl-title">{{ topicName(l.r.issue) }}</span>
          <span class="tl-sub">{{ pct(l.r.count / Math.max(1, total)) }}<template v-if="l.change !== null"> · <span :class="l.change > 0 ? 'is-up' : 'is-down'">{{ changeText(l.change) }}</span></template></span>
        </NuxtLink>
      </div>
    </div>
    <svg :width="width" height="22" class="topic-lanes-days">
      <text v-for="d in days" :key="d.d" :x="d.mid" y="14" class="tl-day-name">{{ fmtDay(d.d) }}</text>
    </svg>
    <slot />
    <p class="plegma-nodes-note">{{ t('topics3.lanes.note') }}</p>
  </div>
</template>
