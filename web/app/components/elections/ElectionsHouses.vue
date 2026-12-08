<script setup lang="ts">
import { ELW_MAX_SPAN } from '~/composables/useElectionsWindow'
// Εκλογές › Δημοσκοπήσεις: a line chart for every party with a poll in the window, on the same window in time, two months at most. In each, a line for every polling company through its own polls and a dot for each poll.
// The charts stand in as many columns as it takes to have them all on the screen (a scroll only when they cannot be that small); when they are tall enough the name of each company stands at the end of its line, else the name of the company pointed at
// stands at the end of its line in every chart. The elections are only lines (the vote of the party is written on its line). The dates stand under the charts with the strip of all the years, and the names of the elections over them.
const props = defineProps<{ data: ElwData, picked: string[] }>()
const { t } = useI18n()
const tooltip = useTooltipStore()
const { pollTip } = useElectionsTip()
const M = { l: 40, r: 24, t: 40, b: 84 }
const IN = { t: 22, b: 10 }
const CELL_MIN = 84
const CELL_WISH = 118
const NAMES_FROM = 170
interface Spot { id: string, px: number, py: number, key: string, poll: ElwPoll }
const hover = ref<Spot | null>(null)
const focus = ref<string | null>(null)
const cols = ref(1)
// The window opens on the last two months (a company polls about once a month; all of them together every three days); the strip below goes to the earlier ones.
const lastPoll = props.data.polls.reduce((m, p) => Math.max(m, elwDay(p.to)), 0)
const win = useElectionsWindow(M, () => { hover.value = null; focus.value = null }, { from: lastPoll + 10 - ELW_MAX_SPAN, to: lastPoll + 10 }, cols)
const { box, svgEl, W, H, CW, offset, x, inside, dragging, ticks, electionLabel } = win

const houses = computed(() => props.data.pollsters)
const polls = computed(() => props.data.polls)
const inWindow = (day: number) => day >= win.view.value.from && day <= win.view.value.to

// The parties with a poll in the window, in the order of the data.
const shownParties = computed(() => props.picked.filter(k => polls.value.some(p => inWindow(elwDay(p.to)) && elwValue(p, k) !== undefined)))
const n = computed(() => shownParties.value.length)
// The fewest columns that leave a chart tall enough, else the most there are room for.
watchEffect(() => {
  const h = Math.max(1, H.value - 2)
  cols.value = [1, 2, 3, 4].find(c => h / Math.ceil(Math.max(1, n.value) / c) >= CELL_WISH) ?? 4
})
const rows = computed(() => Math.ceil(Math.max(1, n.value) / cols.value))
const cellH = computed(() => Math.max(CELL_MIN, (H.value - 2) / rows.value))
const svgH = computed(() => rows.value * cellH.value)
const roomy = computed(() => cellH.value >= NAMES_FROM)

// Each chart has its own scale, from a round number under the lowest poll of its party in the window to one over the highest, in steps of 1, 2 or 5 points by how far they are apart.
const scale = (key: string) => {
  const seen = polls.value.filter(p => inWindow(elwDay(p.to))).map(p => elwValue(p, key)).filter((v): v is number => v !== undefined)
  if (!seen.length) return { lo: 0, hi: 10, step: 5 }
  const range = Math.max(...seen) - Math.min(...seen)
  const step = range <= 6 ? 1 : range <= 14 ? 2 : 5
  const lo = Math.max(0, Math.floor((Math.min(...seen) - 0.4) / step) * step)
  return { lo, hi: Math.max(Math.ceil((Math.max(...seen) + 0.4) / step) * step, lo + 2 * step), step }
}
const GAP = 12.5
const inWin = computed(() => props.data.elections.filter(e => inside(x(elwDay(e.date)), 2)))
const charts = computed(() => shownParties.value.map((key, i) => {
  const ox = offset(i % cols.value)
  const top = Math.floor(i / cols.value) * cellH.value
  const { lo, hi, step } = scale(key)
  const y = (v: number) => top + IN.t + (1 - (v - lo) / (hi - lo)) * (cellH.value - IN.t - IN.b)
  const lines = houses.value.map((h) => {
    const series = elwSeries(polls.value.filter(p => p.pollster === h.name), key)
    const dots = series.filter(s => inside(x(s.day), 6)).map(s => ({ id: `${s.p.id}:${key}`, px: x(s.day) + ox, py: y(s.v), key, poll: s.p }) as Spot)
    return { name: h.name, path: series.map((s, k) => `${k ? 'L' : 'M'}${(x(s.day) + ox).toFixed(1)} ${y(s.v).toFixed(1)}`).join(''), dots, last: dots[dots.length - 1] }
  })
  // The name of a company stands at the end of its line, a line apart from the others when their ends are close.
  const ends = lines.flatMap(l => (l.last ? [{ name: l.name, px: l.last.px, py: l.last.py, ty: l.last.py }] : [])).sort((a, b) => a.py - b.py)
  const from = top + IN.t
  const to = top + cellH.value - 4
  for (let it = 0; it < 60; it++) {
    for (let k = 1; k < ends.length; k++) {
      const gap = ends[k]!.ty - ends[k - 1]!.ty
      if (gap < GAP) { const d = (GAP - gap) / 2; ends[k - 1]!.ty -= d; ends[k]!.ty += d }
    }
    if (ends.length) { ends[0]!.ty = Math.max(from, ends[0]!.ty); ends[ends.length - 1]!.ty = Math.min(to, ends[ends.length - 1]!.ty) }
  }
  const names = ends.map(e => ({ ...e, nx: Math.min(e.px + 9, ox + M.l + CW.value - e.name.length * 6.4) }))
  const votes = inWin.value.flatMap(e => (e.results[key] !== undefined ? [{ id: e.id, px: x(elwDay(e.date)) + ox, text: fmtDec(e.results[key]!), end: sideOf(e) === 'end' }] : []))
  const all = Array.from({ length: Math.floor((hi - lo) / step) + 1 }, (_, k) => lo + k * step)
  const yTicks = cellH.value >= 130 ? all : [all[0]!, all[all.length - 1]!]
  return { key, ox, top, y, lines, names, votes, yTicks }
}))
const colsList = computed(() => Array.from({ length: Math.min(cols.value, Math.max(1, n.value)) }, (_, c) => c))
const spots = computed(() => charts.value.flatMap(c => c.lines.flatMap(l => l.dots)))
const near = (e: PointerEvent) => {
  const r = (e.currentTarget as SVGElement).getBoundingClientRect()
  const mxp = e.clientX - r.left
  const myp = e.clientY - r.top
  let best: Spot | null = null
  let d = 9 * 9
  for (const s of spots.value) {
    const dd = (s.px - mxp) ** 2 + (s.py - myp) ** 2
    if (dd < d) { d = dd; best = s }
  }
  return best
}
const move = (e: PointerEvent) => {
  if (win.dragMove(e)) return
  const s = near(e)
  hover.value = s
  focus.value = s?.poll.pollster ?? null
  if (s) tooltip.show(pollTip(s.poll, s.key), e)
  else tooltip.hide()
}
const leave = () => { if (dragging.value) return; hover.value = null; focus.value = null; tooltip.hide() }
const fade = (name: string) => (focus.value && focus.value !== name ? 0.12 : 1)
function sideOf(e: ElwElection) {
  const next = props.data.elections[props.data.elections.indexOf(e) + 1]
  return next && x(elwDay(next.date)) - x(elwDay(e.date)) < 150 ? 'end' : 'start'
}
const dotR = computed(() => (cellH.value >= 130 ? 3 : 2.5))
</script>

<template>
  <div class="elw-time">
    <div class="elw-canvas is-stack" :class="{ 'is-dragging': dragging }">
      <svg :width="W" :height="M.t" class="elw-head" aria-hidden="true">
        <template v-for="c in colsList" :key="c">
          <g v-for="e in inWin" :key="e.id" class="elw-election">
            <text class="elw-election-label" :x="x(elwDay(e.date)) + offset(c) + (sideOf(e) === 'end' ? -6 : 6)" :y="M.t - 14" :text-anchor="sideOf(e)">{{ electionLabel(e) }}</text>
          </g>
        </template>
      </svg>
      <div ref="box" class="elw-scroll">
        <svg ref="svgEl" :width="W" :height="svgH" :viewBox="`0 0 ${W} ${svgH}`" role="img" :aria-label="t('elw.view.houses')" @pointerdown="win.onDown" @pointermove="move" @pointerup="win.up" @pointercancel="win.up" @pointerleave="leave" @wheel="win.onWheel">
          <defs><clipPath v-for="c in charts" :id="`elw-clip-${c.key}`" :key="c.key"><rect :x="M.l + c.ox" :y="c.top" :width="CW" :height="cellH" /></clipPath></defs>
          <g class="elw-grid">
            <template v-for="c in colsList" :key="c">
              <line v-for="q in ticks" :key="q.day" class="elw-tick" :class="{ 'is-year': q.year }" :x1="x(q.day) + offset(c)" :x2="x(q.day) + offset(c)" :y1="0" :y2="svgH" />
            </template>
            <g v-for="c in charts" :key="c.key">
              <g v-for="v in c.yTicks" :key="v">
                <line :x1="M.l + c.ox" :x2="M.l + c.ox + CW" :y1="c.y(v)" :y2="c.y(v)" />
                <text class="elw-axis" :x="M.l + c.ox - 6" :y="c.y(v) + 4" text-anchor="end">{{ v }}%</text>
              </g>
              <line class="elw-chart-rule" :x1="M.l + c.ox" :x2="M.l + c.ox + CW" :y1="c.top + cellH" :y2="c.top + cellH" />
            </g>
          </g>
          <template v-for="c in colsList" :key="`e${c}`">
            <g v-for="e in inWin" :key="e.id" class="elw-election">
              <line :x1="x(elwDay(e.date)) + offset(c)" :x2="x(elwDay(e.date)) + offset(c)" :y1="0" :y2="svgH" />
            </g>
          </template>
          <g v-for="c in charts" :key="`t${c.key}`">
            <text class="elw-chart-title" :x="M.l + c.ox + 6" :y="c.top + 15" :fill="elwColor(c.key)">{{ t(`elw.party.${c.key}`) }}</text>
            <text v-for="v in c.votes" :key="v.id" class="elw-vote" :x="v.px + (v.end ? -5 : 5)" :y="c.top + 15" :text-anchor="v.end ? 'end' : 'start'">{{ v.text }}</text>
          </g>
          <g>
            <g v-for="c in charts" :key="`c${c.key}`" :clip-path="`url(#elw-clip-${c.key})`">
              <g v-for="l in c.lines" :key="l.name" :opacity="fade(l.name)" class="elw-house">
                <path class="elw-house-line" :d="l.path" :stroke="elwColor(c.key)" :class="{ 'is-focus': focus === l.name }" />
                <template v-for="s in l.dots" :key="s.id">
                  <rect v-if="s.poll.scope === 'european'" :x="s.px - dotR" :y="s.py - dotR" :width="dotR * 2" :height="dotR * 2" :fill="elwIsEstimate(s.poll) ? elwColor(s.key) : 'var(--surface-page)'" :stroke="elwColor(s.key)" />
                  <circle v-else :cx="s.px" :cy="s.py" :r="hover?.id === s.id ? dotR + 2 : dotR" :fill="elwIsEstimate(s.poll) ? elwColor(s.key) : 'var(--surface-page)'" :stroke="elwColor(s.key)" />
                </template>
              </g>
            </g>
          </g>
          <g class="elw-house-names">
            <g v-for="c in charts" :key="`n${c.key}`">
              <template v-for="nm in c.names" :key="nm.name">
                <text v-if="roomy || focus === nm.name" :x="nm.nx" :y="nm.ty + 4" :opacity="fade(nm.name)" :fill="elwColor(c.key)">{{ nm.name }}</text>
              </template>
            </g>
          </g>
        </svg>
      </div>
      <svg :width="W" :height="M.b" class="elw-foot">
        <g class="elw-grid">
          <template v-for="c in colsList" :key="c">
            <text v-for="q in ticks" :key="q.day" class="elw-axis" :x="x(q.day) + offset(c) + 4" :y="18">{{ q.label }}</text>
          </template>
        </g>
        <ElectionsStrip :win="win" :polls="data.polls" :elections="data.elections" :height="M.b" />
      </svg>
    </div>
    <aside class="elw-side">
      <section class="elw-card">
        <h3 class="plegma-view-title">{{ t('elw.legend.title') }}</h3>
        <ul class="elw-legend">
          <li><svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="3.5" fill="var(--ink)" /></svg>{{ t('elw.kind.estimate') }}</li>
          <li><svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="3.3" fill="none" stroke="var(--ink)" stroke-width="1.3" /></svg>{{ t('elw.kind.intention') }}</li>
          <li><svg viewBox="0 0 16 16"><rect x="4.5" y="4.5" width="7" height="7" fill="none" stroke="var(--ink)" stroke-width="1.3" /></svg>{{ t('elw.question.european') }}</li>
          <li><svg viewBox="0 0 16 16"><path d="M1 8h14" stroke="var(--ink)" stroke-width="1.2" opacity="0.7" /></svg>{{ t('elw.houses.thread') }}</li>
          <li><svg viewBox="0 0 16 16"><path d="M8 1v14" stroke="var(--ink)" stroke-width="1.4" /></svg>{{ t('elw.legend.vote') }}</li>
        </ul>
        <p class="elw-note">{{ t('elw.houses.hint') }}</p>
      </section>
    </aside>
  </div>
</template>
