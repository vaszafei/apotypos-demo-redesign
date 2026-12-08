<script setup lang="ts">
import { useElementSize } from '@vueuse/core'
// Εκλογές › Στον χρόνο: the date is the axis. The elections are the real nodes (the vote of each party, a large dot on the day of the election); every poll is a dot on the day its fieldwork ended, at what it says for the party
// (filled: the vote estimate; a ring: the intention over the valid vote; a square: the European question). A dashed line carries the last parliamentary vote forward, the soft line is the median of the polls.
const props = defineProps<{ data: ElwData, picked: string[] }>()
const { t, locale } = useI18n()
const tooltip = useTooltipStore()
const { pollTip, electionTip } = useElectionsTip()
const box = ref<HTMLElement | null>(null)
const { width, height } = useElementSize(box)
const M = { l: 46, r: 30, t: 44, b: 30 }
const FROM = elwDay('2023-04-10')
const TO = elwDay('2027-01-08')
const W = computed(() => Math.max(320, width.value))
const H = computed(() => Math.max(260, height.value))
const x = (day: number) => M.l + (day - FROM) / (TO - FROM) * (W.value - M.l - M.r)
const max = computed(() => {
  let m = 0
  for (const k of props.picked) {
    for (const p of props.data.polls) m = Math.max(m, elwValue(p, k) ?? 0)
    for (const e of props.data.elections) m = Math.max(m, e.results[k] ?? 0)
  }
  return Math.min(60, Math.max(10, Math.ceil((m + 2) / 5) * 5))
})
const y = (v: number) => H.value - M.b - v / max.value * (H.value - M.t - M.b)

const lastParliament = computed(() => [...props.data.elections].reverse().find(e => e.type === 'parliament'))
const lines = computed(() => props.picked.map((key) => {
  const series = elwSeries(props.data.polls.filter(p => p.scope === 'parliament'), key)
  const trend = elwTrend(series, elwDay('2023-09-20'), elwDay('2026-12-05'))
  const last = lastParliament.value
  return {
    key,
    trend: trend.map((s, i) => `${i ? 'L' : 'M'}${x(s.day).toFixed(1)} ${y(s.v).toFixed(1)}`).join(''),
    ref: last?.results[key] !== undefined ? { y: y(last.results[key]!), v: last.results[key]!, x0: x(elwDay(last.date)) } : null
  }
}))

// Everything the pointer can be on, with its place: the nearest within a few pixels is the one the tooltip tells about.
interface Spot { id: string, px: number, py: number, key: string, poll?: ElwPoll, election?: ElwElection }
const spots = computed<Spot[]>(() => {
  const out: Spot[] = []
  for (const key of props.picked) {
    for (const e of props.data.elections) if (e.results[key] !== undefined) out.push({ id: `${e.id}:${key}`, px: x(elwDay(e.date)), py: y(e.results[key]!), key, election: e })
    for (const s of elwSeries(props.data.polls, key)) out.push({ id: `${s.p.id}:${key}`, px: x(s.day), py: y(s.v), key, poll: s.p })
  }
  return out
})
const hover = ref<Spot | null>(null)
const focusPollster = ref<string | null>(null)
const near = (e: PointerEvent) => {
  const r = (e.currentTarget as SVGElement).getBoundingClientRect()
  const mx = e.clientX - r.left
  const my = e.clientY - r.top
  let best: Spot | null = null
  let d = 11 * 11
  for (const s of spots.value) {
    const dd = (s.px - mx) ** 2 + (s.py - my) ** 2
    if (dd < d || (best && dd < d + 30 && s.election && !best.election)) { d = Math.min(d, dd); best = s }
  }
  return best
}
const move = (e: PointerEvent) => {
  const s = near(e)
  hover.value = s
  focusPollster.value = s?.poll?.pollster ?? null
  if (s) tooltip.show(s.poll ? pollTip(s.poll, s.key) : electionTip(s.election!, s.key), e)
  else tooltip.hide()
}
const leave = () => { hover.value = null; focusPollster.value = null; tooltip.hide() }

const dim = (p: ElwPoll) => (focusPollster.value && p.pollster !== focusPollster.value ? 0.12 : 0.78)
const thread = computed(() => {
  if (!focusPollster.value) return []
  return props.picked.map((key) => ({ key, d: elwSeries(props.data.polls.filter(p => p.pollster === focusPollster.value), key).map((s, i) => `${i ? 'L' : 'M'}${x(s.day).toFixed(1)} ${y(s.v).toFixed(1)}`).join('') }))
})

const years = [2024, 2025, 2026, 2027]
const quarters = computed(() => years.flatMap(yr => [0, 3, 6, 9].map(m => ({ yr, m, day: Date.UTC(yr, m, 1) / 86400000 }))).filter(q => q.day < TO))
const monthName = (m: number) => new Intl.DateTimeFormat(locale.value, { month: 'short', timeZone: 'UTC' }).format(Date.UTC(2024, m, 1))
const ticks = computed(() => elwTicks(max.value))
const electionLabel = (e: ElwElection) => `${t(`elw.election.${e.type}.short`)} ${new Intl.DateTimeFormat(locale.value, { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(Date.parse(`${e.date}T00:00:00Z`))}`
const labelSide = (e: ElwElection) => (e.id === props.data.elections[0]?.id ? 'end' : 'start')
</script>

<template>
  <div class="elw-time">
    <div ref="box" class="elw-canvas">
      <svg :width="W" :height="H" :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="t('elw.view.time')" @pointermove="move" @pointerleave="leave">
        <g class="elw-grid">
          <g v-for="v in ticks" :key="v">
            <line :x1="M.l" :x2="W - M.r" :y1="y(v)" :y2="y(v)" />
            <text class="elw-axis" :x="M.l - 8" :y="y(v) + 4" text-anchor="end">{{ v }}%</text>
          </g>
          <g v-for="q in quarters" :key="`${q.yr}-${q.m}`">
            <line v-if="x(q.day) > M.l && x(q.day) < W - M.r" class="elw-tick" :class="{ 'is-year': q.m === 0 }" :x1="x(q.day)" :x2="x(q.day)" :y1="M.t - 10" :y2="H - M.b" />
            <text class="elw-axis" :x="x(q.day) + 4" :y="H - M.b + 18">{{ q.m === 0 ? q.yr : monthName(q.m) }}</text>
          </g>
        </g>
        <g v-for="e in data.elections" :key="e.id" class="elw-election">
          <line :x1="x(elwDay(e.date))" :x2="x(elwDay(e.date))" :y1="M.t - 14" :y2="H - M.b" />
          <text class="elw-election-label" :x="x(elwDay(e.date)) + (labelSide(e) === 'end' ? -6 : 6)" :y="M.t - 22" :text-anchor="labelSide(e)">{{ electionLabel(e) }}</text>
        </g>
        <g v-for="l in lines" :key="`l${l.key}`">
          <line v-if="l.ref" class="elw-ref" :x1="l.ref.x0" :x2="W - M.r" :y1="l.ref.y" :y2="l.ref.y" :stroke="elwColor(l.key)" />
          <path class="elw-trend" :d="l.trend" :stroke="elwColor(l.key)" />
        </g>
        <path v-for="th in thread" :key="`t${th.key}`" class="elw-thread" :d="th.d" :stroke="elwColor(th.key)" />
        <g class="elw-polls">
          <template v-for="s in spots" :key="s.id">
            <template v-if="s.poll">
              <rect v-if="s.poll.scope === 'european'" :x="s.px - 3" :y="s.py - 3" width="6" height="6" :fill="elwIsEstimate(s.poll) ? elwColor(s.key) : 'none'" :stroke="elwColor(s.key)" :opacity="dim(s.poll)" :class="{ 'is-hover': hover?.id === s.id }" />
              <circle v-else :cx="s.px" :cy="s.py" :r="hover?.id === s.id ? 5 : 3.3" :fill="elwIsEstimate(s.poll) ? elwColor(s.key) : 'none'" :stroke="elwColor(s.key)" :opacity="dim(s.poll)" :class="{ 'is-hover': hover?.id === s.id }" />
            </template>
          </template>
        </g>
        <g class="elw-results">
          <template v-for="s in spots" :key="s.id">
            <g v-if="s.election" :class="{ 'is-hover': hover?.id === s.id }">
              <rect v-if="s.election.type === 'european'" :x="s.px - 7" :y="s.py - 7" width="14" height="14" :fill="elwColor(s.key)" />
              <circle v-else :cx="s.px" :cy="s.py" r="7.5" :fill="elwColor(s.key)" />
              <text class="elw-value" :x="s.px + (s.election.id === data.elections[0]?.id ? -12 : 12)" :y="s.py + 4" :text-anchor="s.election.id === data.elections[0]?.id ? 'end' : 'start'">{{ fmtDec(s.election.results[s.key]!) }}</text>
            </g>
          </template>
        </g>
      </svg>
    </div>
    <aside class="elw-side">
      <section class="elw-card">
        <h3 class="plegma-view-title">{{ t('elw.legend.title') }}</h3>
        <ul class="elw-legend">
          <li><svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.5" fill="var(--ink)" /></svg>{{ t('elw.legend.result') }}</li>
          <li><svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="3.5" fill="var(--ink)" /></svg>{{ t('elw.kind.estimate') }}</li>
          <li><svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="3.3" fill="none" stroke="var(--ink)" stroke-width="1.3" /></svg>{{ t('elw.kind.intention') }}</li>
          <li><svg viewBox="0 0 16 16"><rect x="4.5" y="4.5" width="7" height="7" fill="none" stroke="var(--ink)" stroke-width="1.3" /></svg>{{ t('elw.question.european') }}</li>
          <li><svg viewBox="0 0 16 16"><path d="M1 8h14" stroke="var(--ink)" stroke-width="1.2" stroke-dasharray="3 2" /></svg>{{ t('elw.legend.ref', { date: lastParliament ? fmtDate(lastParliament.date) : '' }) }}</li>
          <li><svg viewBox="0 0 16 16"><path d="M1 10c4-6 8 2 14-4" fill="none" stroke="var(--ink)" stroke-width="2.4" opacity="0.4" /></svg>{{ t('elw.legend.trend') }}</li>
        </ul>
      </section>
      <section class="elw-card">
        <h3 class="plegma-view-title">{{ t('elw.pollsters.title') }}</h3>
        <ul class="elw-pollsters">
          <li v-for="p in data.pollsters" :key="p.name" :class="{ 'is-focus': focusPollster === p.name }" @pointerenter="focusPollster = p.name" @pointerleave="focusPollster = null"><span>{{ p.name }}</span><b>{{ fmtInt(p.n) }}</b></li>
        </ul>
      </section>
    </aside>
  </div>
</template>
