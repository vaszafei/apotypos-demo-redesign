<script setup lang="ts">
import { useElementSize } from '@vueuse/core'
// Εκλογές › Στον χρόνο: the date is the axis, and the axis is a window on the years since 2019 that is dragged (and zoomed with the wheel). Every election is a line with its date; its vote for each party is a large dot on it.
// Every poll is a small dot on the day its fieldwork ended, at what it says for the party (filled: the vote estimate; a ring: the intention over the valid vote; a square: the European question).
// The soft line is the median of the polls, named at its end; the dashed line carries the last parliamentary vote forward. Under the chart the whole range stands small, with the window on it.
const props = defineProps<{ data: ElwData, picked: string[] }>()
const { t, locale } = useI18n()
const tooltip = useTooltipStore()
const { pollTip, electionTip } = useElectionsTip()
const box = ref<HTMLElement | null>(null)
const { width, height } = useElementSize(box)
const M = { l: 46, r: 24, t: 44, b: 84 }
const MINI = { top: 46, h: 22 }
const FULL = { from: elwDay('2019-03-01'), to: elwDay('2027-06-01') }
const MIN_SPAN = 120
const view = reactive({ from: elwDay('2023-04-01'), to: elwDay('2027-04-01') })
const W = computed(() => Math.max(320, width.value))
const H = computed(() => Math.max(260, height.value))
const PW = computed(() => W.value - M.l - M.r)
const span = computed(() => view.to - view.from)
const x = (day: number) => M.l + (day - view.from) / span.value * PW.value
const mx = (day: number) => M.l + (day - FULL.from) / (FULL.to - FULL.from) * PW.value
const inside = (px: number, pad = 0) => px >= M.l - pad && px <= W.value - M.r + pad
const clamp = (from: number, to: number) => {
  const s = Math.min(FULL.to - FULL.from, Math.max(MIN_SPAN, to - from))
  const f = Math.min(FULL.to - s, Math.max(FULL.from, from))
  view.from = f
  view.to = f + s
}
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
const polls = computed(() => props.data.polls)
const lines = computed(() => props.picked.map((key) => {
  const series = elwSeries(polls.value.filter(p => p.scope === 'parliament'), key)
  const trend = series.length ? elwTrend(series, series[0]!.day, series[series.length - 1]!.day) : []
  const last = lastParliament.value
  const seen = trend.filter(s => s.day >= view.from && s.day <= view.to)
  const end = seen[seen.length - 1]
  return {
    key,
    trend: trend.map((s, i) => `${i ? 'L' : 'M'}${x(s.day).toFixed(1)} ${y(s.v).toFixed(1)}`).join(''),
    ref: last?.results[key] !== undefined ? { y: y(last.results[key]!), x0: Math.max(M.l, x(elwDay(last.date))) } : null,
    end: end ? { px: x(end.day), py: y(end.v), v: end.v } : null
  }
}))
// The names at the end of the lines (when there is room for them before the edge), pushed apart a line at least.
const ends = computed(() => {
  const list = lines.value.flatMap(l => (l.end && l.end.px + 92 <= W.value ? [{ key: l.key, px: l.end.px, py: l.end.py, v: l.end.v, ty: l.end.py }] : [])).sort((a, b) => a.py - b.py)
  for (let i = 1; i < list.length; i++) list[i]!.ty = Math.max(list[i]!.ty, list[i - 1]!.ty + 14)
  return list
})

// Everything the pointer can be on, with its place: the nearest within a few pixels is the one the tooltip tells about.
interface Spot { id: string, px: number, py: number, key: string, poll?: ElwPoll, election?: ElwElection }
const spots = computed<Spot[]>(() => {
  const out: Spot[] = []
  for (const key of props.picked) {
    for (const e of props.data.elections) {
      const px = x(elwDay(e.date))
      if (e.results[key] !== undefined && inside(px, 2)) out.push({ id: `${e.id}:${key}`, px, py: y(e.results[key]!), key, election: e })
    }
    for (const s of elwSeries(polls.value, key)) {
      const px = x(s.day)
      if (inside(px, 6)) out.push({ id: `${s.p.id}:${key}`, px, py: y(s.v), key, poll: s.p })
    }
  }
  return out
})
const hover = ref<Spot | null>(null)
const focusPollster = ref<string | null>(null)
const near = (e: PointerEvent) => {
  const r = (e.currentTarget as SVGElement).getBoundingClientRect()
  const mxp = e.clientX - r.left
  const myp = e.clientY - r.top
  if (myp > H.value - M.b + 6) return null
  let best: Spot | null = null
  let d = 11 * 11
  for (const s of spots.value) {
    const dd = (s.px - mxp) ** 2 + (s.py - myp) ** 2
    if (dd < d || (best && dd < d + 30 && s.election && !best.election)) { d = Math.min(d, dd); best = s }
  }
  return best
}

// Drag the window in time, the wheel zooms it at the pointer; on the small strip a press moves the window there.
const svgEl = ref<SVGSVGElement>()
let drag: { x: number, from: number, to: number, moved: boolean } | null = null
const dragging = ref(false)
const onDown = (e: PointerEvent) => {
  if (e.button !== 0) return
  const r = svgEl.value!.getBoundingClientRect()
  if (e.clientY - r.top > H.value - M.b + 6) return
  drag = { x: e.clientX, from: view.from, to: view.to, moved: false }
}
const move = (e: PointerEvent) => {
  if (drag) {
    const dx = e.clientX - drag.x
    if (!drag.moved && Math.abs(dx) < 4) return
    if (!drag.moved) { drag.moved = true; dragging.value = true; svgEl.value?.setPointerCapture(e.pointerId); hover.value = null; focusPollster.value = null; tooltip.hide() }
    const days = dx / PW.value * (drag.to - drag.from)
    clamp(drag.from - days, drag.to - days)
    return
  }
  const s = near(e)
  hover.value = s
  focusPollster.value = s?.poll?.pollster ?? null
  if (s) tooltip.show(s.poll ? pollTip(s.poll, s.key) : electionTip(s.election!, s.key), e)
  else tooltip.hide()
}
const up = () => { drag = null; dragging.value = false }
const leave = () => { if (drag) return; hover.value = null; focusPollster.value = null; tooltip.hide() }
const onWheel = (e: WheelEvent) => {
  e.preventDefault()
  tooltip.hide()
  const r = svgEl.value!.getBoundingClientRect()
  const at = view.from + (e.clientX - r.left - M.l) / PW.value * span.value
  const k = Math.exp(e.deltaY * (e.ctrlKey ? 0.012 : 0.0016))
  const s = Math.min(FULL.to - FULL.from, Math.max(MIN_SPAN, span.value * k))
  const f = at - (at - view.from) / span.value * s
  clamp(f, f + s)
}
let mini = false
const toMini = (e: PointerEvent) => {
  const r = svgEl.value!.getBoundingClientRect()
  const day = FULL.from + (e.clientX - r.left - M.l) / PW.value * (FULL.to - FULL.from)
  clamp(day - span.value / 2, day + span.value / 2)
}
const miniDown = (e: PointerEvent) => { mini = true; svgEl.value?.setPointerCapture(e.pointerId); tooltip.hide(); toMini(e) }
const miniMove = (e: PointerEvent) => { if (mini) toMini(e) }
const miniUp = () => { mini = false }

const dim = (p: ElwPoll) => (focusPollster.value && p.pollster !== focusPollster.value ? 0.1 : 0.7)
const thread = computed(() => {
  if (!focusPollster.value) return []
  return props.picked.map((key) => ({ key, d: elwSeries(polls.value.filter(p => p.pollster === focusPollster.value), key).map((s, i) => `${i ? 'L' : 'M'}${x(s.day).toFixed(1)} ${y(s.v).toFixed(1)}`).join('') }))
})

// The axis: a tick every three months of a wide window, every month of a narrow one, the year at January.
const monthName = (yr: number, m: number) => new Intl.DateTimeFormat(locale.value, { month: 'short', timeZone: 'UTC' }).format(Date.UTC(yr, m, 1))
const ticks = computed(() => {
  const step = span.value > 1500 ? 6 : span.value > 520 ? 3 : 1
  const out: { day: number, yr: number, m: number }[] = []
  const y0 = new Date(view.from * 86400000).getUTCFullYear()
  const y1 = new Date(view.to * 86400000).getUTCFullYear()
  for (let yr = y0; yr <= y1; yr++) for (let m = 0; m < 12; m += step) { const day = Date.UTC(yr, m, 1) / 86400000; if (day >= view.from && day <= view.to) out.push({ day, yr, m }) }
  return out
})
const years = computed(() => {
  const out: number[] = []
  for (let yr = new Date(FULL.from * 86400000).getUTCFullYear(); yr <= 2027; yr++) out.push(yr)
  return out
})
const yTicks = computed(() => elwTicks(max.value))
const electionLabel = (e: ElwElection) => `${t(`elw.election.${e.type}.short`)} ${new Intl.DateTimeFormat(locale.value, { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(Date.parse(`${e.date}T00:00:00Z`))}`
// The name and the votes of an election stand on the right of its line, on the left when the next election is close behind it.
const sideOf = (e: ElwElection) => {
  const i = props.data.elections.indexOf(e)
  const next = props.data.elections[i + 1]
  return next && x(elwDay(next.date)) - x(elwDay(e.date)) < 150 ? 'end' : 'start'
}
const shown = computed(() => props.data.elections.filter(e => inside(x(elwDay(e.date)), 2)))
const pollsMini = computed(() => polls.value.map(p => mx(elwDay(p.to))))
</script>

<template>
  <div class="elw-time">
    <div ref="box" class="elw-canvas" :class="{ 'is-dragging': dragging }">
      <svg ref="svgEl" :width="W" :height="H" :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="t('elw.view.time')" @pointerdown="onDown" @pointermove="move" @pointerup="up" @pointercancel="up" @pointerleave="leave" @wheel="onWheel">
        <defs><clipPath id="elw-plot"><rect :x="M.l" :y="0" :width="PW" :height="H - M.b + 2" /></clipPath></defs>
        <g class="elw-grid">
          <g v-for="v in yTicks" :key="v">
            <line :x1="M.l" :x2="W - M.r" :y1="y(v)" :y2="y(v)" />
            <text class="elw-axis" :x="M.l - 8" :y="y(v) + 4" text-anchor="end">{{ v }}%</text>
          </g>
          <g v-for="q in ticks" :key="q.day">
            <line class="elw-tick" :class="{ 'is-year': q.m === 0 }" :x1="x(q.day)" :x2="x(q.day)" :y1="M.t - 10" :y2="H - M.b" />
            <text class="elw-axis" :x="x(q.day) + 4" :y="H - M.b + 18">{{ q.m === 0 ? q.yr : monthName(q.yr, q.m) }}</text>
          </g>
        </g>
        <g v-for="e in shown" :key="e.id" class="elw-election">
          <line :x1="x(elwDay(e.date))" :x2="x(elwDay(e.date))" :y1="M.t - 14" :y2="H - M.b" />
          <text class="elw-election-label" :x="x(elwDay(e.date)) + (sideOf(e) === 'end' ? -6 : 6)" :y="M.t - 22" :text-anchor="sideOf(e)">{{ electionLabel(e) }}</text>
        </g>
        <g clip-path="url(#elw-plot)">
          <g v-for="l in lines" :key="`l${l.key}`">
            <line v-if="l.ref" class="elw-ref" :x1="l.ref.x0" :x2="W - M.r" :y1="l.ref.y" :y2="l.ref.y" :stroke="elwColor(l.key)" />
            <path class="elw-trend" :d="l.trend" :stroke="elwColor(l.key)" />
          </g>
          <path v-for="th in thread" :key="`t${th.key}`" class="elw-thread" :d="th.d" :stroke="elwColor(th.key)" />
          <g class="elw-polls">
            <template v-for="s in spots" :key="s.id">
              <template v-if="s.poll">
                <rect v-if="s.poll.scope === 'european'" :x="s.px - 2.6" :y="s.py - 2.6" width="5.2" height="5.2" :fill="elwIsEstimate(s.poll) ? elwColor(s.key) : 'none'" :stroke="elwColor(s.key)" :opacity="dim(s.poll)" :class="{ 'is-hover': hover?.id === s.id }" />
                <circle v-else :cx="s.px" :cy="s.py" :r="hover?.id === s.id ? 5 : 2.9" :fill="elwIsEstimate(s.poll) ? elwColor(s.key) : 'none'" :stroke="elwColor(s.key)" :opacity="dim(s.poll)" :class="{ 'is-hover': hover?.id === s.id }" />
              </template>
            </template>
          </g>
        </g>
        <g class="elw-ends">
          <text v-for="n in ends" :key="n.key" :x="n.px + 10" :y="n.ty + 4" :fill="elwColor(n.key)">{{ t(`elw.party.${n.key}`) }} {{ fmtDec(n.v) }}</text>
        </g>
        <g class="elw-results">
          <template v-for="s in spots" :key="s.id">
            <g v-if="s.election" :class="{ 'is-hover': hover?.id === s.id }">
              <rect v-if="s.election.type === 'european'" :x="s.px - 7" :y="s.py - 7" width="14" height="14" :fill="elwColor(s.key)" />
              <circle v-else :cx="s.px" :cy="s.py" r="7.5" :fill="elwColor(s.key)" />
              <text class="elw-value" :x="s.px + (sideOf(s.election) === 'end' ? -12 : 12)" :y="s.py + 4" :text-anchor="sideOf(s.election)">{{ fmtDec(s.election.results[s.key]!) }}</text>
            </g>
          </template>
        </g>
        <g class="elw-mini" @pointerdown.stop="miniDown" @pointermove="miniMove" @pointerup="miniUp" @pointercancel="miniUp">
          <rect class="elw-mini-hit" :x="M.l" :y="H - MINI.top - 6" :width="PW" :height="MINI.h + 12" />
          <line class="elw-mini-base" :x1="M.l" :x2="W - M.r" :y1="H - MINI.top + MINI.h" :y2="H - MINI.top + MINI.h" />
          <line v-for="(px, i) in pollsMini" :key="i" class="elw-mini-poll" :x1="px" :x2="px" :y1="H - MINI.top + MINI.h - 7" :y2="H - MINI.top + MINI.h" />
          <g v-for="yr in years" :key="yr">
            <line class="elw-mini-year" :x1="mx(Date.UTC(yr, 0, 1) / 86400000)" :x2="mx(Date.UTC(yr, 0, 1) / 86400000)" :y1="H - MINI.top + MINI.h" :y2="H - MINI.top + MINI.h + 4" />
            <text class="elw-axis" :x="mx(Date.UTC(yr, 0, 1) / 86400000) + 3" :y="H - MINI.top + MINI.h + 14">{{ yr }}</text>
          </g>
          <line v-for="e in data.elections" :key="e.id" class="elw-mini-election" :x1="mx(elwDay(e.date))" :x2="mx(elwDay(e.date))" :y1="H - MINI.top" :y2="H - MINI.top + MINI.h" />
          <rect class="elw-mini-window" :x="mx(view.from)" :y="H - MINI.top - 2" :width="Math.max(6, mx(view.to) - mx(view.from))" :height="MINI.h + 4" rx="3" />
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
        <p class="elw-note">{{ t('elw.time.hint') }}</p>
      </section>
      <section class="elw-card">
        <h3 class="plegma-view-title">{{ t('elw.pollsters.title') }} · {{ data.pollsters.length }}</h3>
        <ul class="elw-pollsters">
          <li v-for="p in data.pollsters" :key="p.name" :class="{ 'is-focus': focusPollster === p.name }" @pointerenter="focusPollster = p.name" @pointerleave="focusPollster = null"><span>{{ p.name }}</span><b>{{ fmtInt(p.n) }}</b></li>
        </ul>
      </section>
    </aside>
  </div>
</template>
