<script setup lang="ts">
import { ELW_MAX_SPAN } from '~/composables/useElectionsWindow'
import type { Tip } from '~/stores/tooltip'
// Εκλογές › Δημοσκοπήσεις: one chart, the date on the axis (a window of four months at most, dragged and zoomed, with the strip of all the years under it) and the share on the other. Every poll of the kind of the tab is a dot for each party, in the color
// of the party, and a smooth line of each color goes through the dots of each company. The name of each party stands at the right, at the median of its polls in the window. A line for every election in the window (the votes of the parties are in its tooltip).
// Pointing at a dot (or a company of the list) lights the dots of that company.
const props = defineProps<{ data: ElwData, picked: string[] }>()
const { t } = useI18n()
const tooltip = useTooltipStore()
const { pollTip } = useElectionsTip()
const M = { l: 46, r: 176, t: 40, b: 84 }
const IN = { t: 12, b: 8 }
interface Spot { id: string, px: number, py: number, key: string, poll: ElwPoll }
const hover = ref<Spot | null>(null)
const focus = ref<string | null>(null)
// The window opens on the last four months (a company polls about once a month; all of them together every three days); the strip below goes to the earlier ones.
const lastPoll = props.data.polls.reduce((m, p) => Math.max(m, elwDay(p.to)), 0)
const win = useElectionsWindow(M, () => { hover.value = null; focus.value = null }, { from: lastPoll + 10 - ELW_MAX_SPAN, to: lastPoll + 10 })
const { box, svgEl, W, H, CW, x, inside, dragging, ticks, electionLabel } = win

const inWindow = (day: number) => day >= win.view.value.from && day <= win.view.value.to
const polls = computed(() => props.data.polls)
const seen = computed(() => polls.value.filter(p => inWindow(elwDay(p.to))))
const top = computed(() => {
  let m = 0
  for (const p of seen.value) for (const k of props.picked) m = Math.max(m, elwValue(p, k) ?? 0)
  return Math.max(10, Math.ceil((m + 1) / 5) * 5)
})
const y = (v: number) => IN.t + (1 - v / top.value) * (H.value - IN.t - IN.b)
const yTicks = computed(() => Array.from({ length: top.value / 5 + 1 }, (_, k) => k * 5))

const dots = computed(() => seen.value.flatMap(p => props.picked.flatMap((key) => {
  const v = elwValue(p, key)
  return v !== undefined && inside(x(elwDay(p.to)), 6) ? [{ id: `${p.id}:${key}`, px: x(elwDay(p.to)), py: y(v), key, poll: p } as Spot] : []
})))
// The names of the parties at the right of the chart, at the median of their polls in the window, a line apart at least.
const GAP = 12.5
const names = computed(() => {
  const list = props.picked.flatMap((key) => {
    const vs = seen.value.map(p => elwValue(p, key)).filter((v): v is number => v !== undefined).sort((a, b) => a - b)
    if (!vs.length) return []
    const mid = vs.length >> 1
    const v = vs.length % 2 ? vs[mid]! : (vs[mid - 1]! + vs[mid]!) / 2
    return [{ key, v, py: y(v), ty: y(v) }]
  }).sort((a, b) => a.py - b.py)
  const from = IN.t + 6
  const to = H.value - IN.b
  for (let it = 0; it < 80; it++) {
    for (let k = 1; k < list.length; k++) {
      const gap = list[k]!.ty - list[k - 1]!.ty
      if (gap < GAP) { const d = (GAP - gap) / 2; list[k - 1]!.ty -= d; list[k]!.ty += d }
    }
    if (list.length) { list[0]!.ty = Math.max(from, list[0]!.ty); list[list.length - 1]!.ty = Math.min(to, list[list.length - 1]!.ty) }
  }
  return list
})
// A smooth line for every company and party, through all its polls (the part of it in the window shows).
const lines = computed(() => props.data.pollsters.flatMap(h => props.picked.flatMap((key) => {
  const series = elwSeries(props.data.polls.filter(p => p.pollster === h.name), key)
  return series.length > 1 ? [{ id: `${h.name}:${key}`, name: h.name, key, d: elwSmooth(series.map(s => ({ x: x(s.day), y: y(s.v) }))) }] : []
})))
const companies = computed(() => props.data.pollsters.map(h => ({ name: h.name, n: seen.value.filter(p => p.pollster === h.name).length })).filter(h => h.n > 0))

const inWin = computed(() => props.data.elections.filter(e => inside(x(elwDay(e.date)), 2)))
function sideOf(e: ElwElection) {
  const next = props.data.elections[props.data.elections.indexOf(e) + 1]
  return next && x(elwDay(next.date)) - x(elwDay(e.date)) < 150 ? 'end' : 'start'
}
const electionTip = (e: ElwElection): Tip => ({
  title: `${t(`elw.election.${e.type}`)} · ${fmtDate(e.date)}`,
  rows: Object.entries(e.results).filter(([k]) => props.picked.includes(k)).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => ({ label: t(`elw.party.${k}`), value: `${fmtDec(v)}%`, color: elwColor(k) })),
  note: t(e.official ? 'elw.tip.official' : 'elw.tip.unofficial')
})
const near = (e: PointerEvent) => {
  const r = (e.currentTarget as SVGElement).getBoundingClientRect()
  const mxp = e.clientX - r.left
  const myp = e.clientY - r.top
  let best: Spot | null = null
  let d = 9 * 9
  for (const s of dots.value) {
    const dd = (s.px - mxp) ** 2 + (s.py - myp) ** 2
    if (dd < d) { d = dd; best = s }
  }
  return { dot: best, election: best ? null : inWin.value.find(e2 => Math.abs(x(elwDay(e2.date)) - mxp) < 6) ?? null }
}
const move = (e: PointerEvent) => {
  if (win.dragMove(e)) return
  const { dot, election } = near(e)
  hover.value = dot
  focus.value = dot?.poll.pollster ?? null
  if (dot) tooltip.show(pollTip(dot.poll, dot.key), e)
  else if (election) tooltip.show(electionTip(election), e)
  else tooltip.hide()
}
const leave = () => { if (dragging.value) return; hover.value = null; focus.value = null; tooltip.hide() }
const fade = (name: string) => (focus.value && focus.value !== name ? 0.1 : 0.9)
</script>

<template>
  <div class="elw-time">
    <div class="elw-canvas is-stack" :class="{ 'is-dragging': dragging }">
      <svg :width="W" :height="M.t" class="elw-head" aria-hidden="true">
        <g v-for="e in inWin" :key="e.id" class="elw-election">
          <text class="elw-election-label" :x="x(elwDay(e.date)) + (sideOf(e) === 'end' ? -6 : 6)" :y="M.t - 14" :text-anchor="sideOf(e)">{{ electionLabel(e) }}</text>
        </g>
      </svg>
      <div ref="box" class="elw-scroll">
        <svg ref="svgEl" :width="W" :height="H" :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="t('elw.view.houses')" @pointerdown="win.onDown" @pointermove="move" @pointerup="win.up" @pointercancel="win.up" @pointerleave="leave" @wheel="win.onWheel">
          <defs><clipPath id="elw-plot"><rect :x="M.l - 6" :y="0" :width="CW + 12" :height="H" /></clipPath></defs>
          <g class="elw-grid">
            <line v-for="q in ticks" :key="q.day" class="elw-tick" :class="{ 'is-year': q.year }" :x1="x(q.day)" :x2="x(q.day)" :y1="0" :y2="H" />
            <g v-for="v in yTicks" :key="v">
              <line :x1="M.l" :x2="M.l + CW" :y1="y(v)" :y2="y(v)" />
              <text class="elw-axis" :x="M.l - 8" :y="y(v) + 4" text-anchor="end">{{ v }}%</text>
            </g>
          </g>
          <g v-for="e in inWin" :key="e.id" class="elw-election">
            <line :x1="x(elwDay(e.date))" :x2="x(elwDay(e.date))" :y1="0" :y2="H" />
          </g>
          <g clip-path="url(#elw-plot)" class="elw-dots">
            <path v-for="l in lines" :key="l.id" class="elw-house-line" :d="l.d" :stroke="elwColor(l.key)" :opacity="focus === l.name ? 1 : focus ? 0.07 : 0.55" :class="{ 'is-focus': focus === l.name }" />
            <circle v-for="s in dots" :key="s.id" :cx="s.px" :cy="s.py" :r="hover?.id === s.id ? 6 : focus === s.poll.pollster ? 4.6 : 3.6" :fill="elwColor(s.key)" :opacity="fade(s.poll.pollster)" :stroke="focus === s.poll.pollster ? 'var(--ink)' : 'var(--surface-page)'" />
          </g>
          <g class="elw-house-names">
            <text v-for="n in names" :key="n.key" :x="M.l + CW + 12" :y="n.ty + 4" :fill="elwColor(n.key)">{{ t(`elw.party.${n.key}`) }} {{ fmtDec(n.v) }}</text>
          </g>
        </svg>
      </div>
      <svg :width="W" :height="M.b" class="elw-foot">
        <g class="elw-grid">
          <text v-for="q in ticks" :key="q.day" class="elw-axis" :x="x(q.day) + 4" :y="18">{{ q.label }}</text>
        </g>
        <ElectionsStrip :win="win" :polls="data.polls" :elections="data.elections" :height="M.b" />
      </svg>
    </div>
    <aside class="elw-side">
      <section class="elw-card">
        <h3 class="plegma-view-title">{{ t('elw.pollsters.title') }} · {{ companies.length }}</h3>
        <ul class="elw-pollsters">
          <li v-for="c in companies" :key="c.name" :class="{ 'is-focus': focus === c.name }" @pointerenter="focus = c.name" @pointerleave="focus = null"><span>{{ c.name }}</span><b>{{ fmtInt(c.n) }}</b></li>
        </ul>
      </section>
    </aside>
  </div>
</template>
