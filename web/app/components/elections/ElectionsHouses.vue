<script setup lang="ts">
import { ELW_MAX_SPAN } from '~/composables/useElectionsWindow'
// Εκλογές › Δημοσκοπήσεις: a line chart for every party picked, one above the other (they scroll when there are many) on the same window in time, two months at most. In each, a line for every polling company through its own polls,
// a dot for each poll, and the name of the company at the end of its line. A line for every election in the window goes through all the charts, and the vote of the party in it is a large dot on the line.
// Pointing at a poll lights that company in all the charts. The dates stand under the charts, with the strip of all the years, and the labels of the elections over them, so they stay in view while the charts scroll.
const props = defineProps<{ data: ElwData, picked: string[] }>()
const { t } = useI18n()
const tooltip = useTooltipStore()
const { pollTip, electionTip } = useElectionsTip()
const M = { l: 46, r: 24, t: 40, b: 84 }
const IN = { t: 22, b: 10 }
const PANEL_MIN = 150
interface Spot { id: string, px: number, py: number, key: string, poll?: ElwPoll, election?: ElwElection }
const hover = ref<Spot | null>(null)
const focus = ref<string | null>(null)
// The window opens on the last two months (a company polls about once a month; all of them together every three days); the strip below goes to the earlier ones.
const lastPoll = props.data.polls.reduce((m, p) => Math.max(m, elwDay(p.to)), 0)
const win = useElectionsWindow(M, () => { hover.value = null; focus.value = null }, { from: lastPoll + 10 - ELW_MAX_SPAN, to: lastPoll + 10 })
const { box, svgEl, W, H, PW, x, inside, dragging, ticks, electionLabel } = win

const houses = computed(() => props.data.pollsters)
const polls = computed(() => props.data.polls)
const inWindow = (day: number) => day >= win.view.value.from && day <= win.view.value.to

// The parties with a poll in the window, in the order of the data.
const shownParties = computed(() => props.picked.filter(k => polls.value.some(p => inWindow(elwDay(p.to)) && elwValue(p, k) !== undefined)))
const panelH = computed(() => Math.max(PANEL_MIN, (H.value - 2) / Math.max(1, shownParties.value.length)))
const svgH = computed(() => shownParties.value.length * panelH.value)

// Each chart has its own scale, from a round number under the lowest poll or vote of its party in the window to one over the highest, in steps of 1, 2 or 5 points by how far they are apart.
const scale = (key: string) => {
  const seen = [...polls.value.filter(p => inWindow(elwDay(p.to))).map(p => elwValue(p, key)), ...props.data.elections.filter(e => inWindow(elwDay(e.date))).map(e => e.results[key])].filter((v): v is number => v !== undefined)
  if (!seen.length) return { lo: 0, hi: 10, step: 5 }
  const range = Math.max(...seen) - Math.min(...seen)
  const step = range <= 6 ? 1 : range <= 14 ? 2 : 5
  const lo = Math.max(0, Math.floor((Math.min(...seen) - 0.4) / step) * step)
  return { lo, hi: Math.max(Math.ceil((Math.max(...seen) + 0.4) / step) * step, lo + 3 * step), step }
}
const sideOf = (e: ElwElection) => {
  const next = props.data.elections[props.data.elections.indexOf(e) + 1]
  return next && x(elwDay(next.date)) - x(elwDay(e.date)) < 150 ? 'end' : 'start'
}
const GAP = 12.5
const charts = computed(() => shownParties.value.map((key, i) => {
  const top = i * panelH.value
  const { lo, hi, step } = scale(key)
  const y = (v: number) => top + IN.t + (1 - (v - lo) / (hi - lo)) * (panelH.value - IN.t - IN.b)
  const lines = houses.value.map((h) => {
    const series = elwSeries(polls.value.filter(p => p.pollster === h.name), key)
    const dots = series.filter(s => inside(x(s.day), 6)).map(s => ({ id: `${s.p.id}:${key}`, px: x(s.day), py: y(s.v), key, poll: s.p }) as Spot)
    return { name: h.name, path: series.map((s, k) => `${k ? 'L' : 'M'}${x(s.day).toFixed(1)} ${y(s.v).toFixed(1)}`).join(''), dots, last: dots[dots.length - 1] }
  })
  // The name of a company stands at the end of its line, a line apart from the others when their ends are close.
  const ends = lines.flatMap(l => (l.last ? [{ name: l.name, px: l.last.px, py: l.last.py, ty: l.last.py }] : [])).sort((a, b) => a.py - b.py)
  const from = top + IN.t
  const to = top + panelH.value - 4
  for (let it = 0; it < 60; it++) {
    for (let k = 1; k < ends.length; k++) {
      const gap = ends[k]!.ty - ends[k - 1]!.ty
      if (gap < GAP) { const d = (GAP - gap) / 2; ends[k - 1]!.ty -= d; ends[k]!.ty += d }
    }
    if (ends.length) { ends[0]!.ty = Math.max(from, ends[0]!.ty); ends[ends.length - 1]!.ty = Math.min(to, ends[ends.length - 1]!.ty) }
  }
  const names = ends.map(e => ({ ...e, nx: Math.min(e.px + 9, W.value - 6 - e.name.length * 6.4) }))
  const results = props.data.elections.flatMap(e => (e.results[key] !== undefined && inside(x(elwDay(e.date)), 2) ? [{ id: `${e.id}:${key}`, px: x(elwDay(e.date)), py: y(e.results[key]!), key, election: e } as Spot] : []))
  const yTicks = Array.from({ length: Math.floor((hi - lo) / step) + 1 }, (_, k) => lo + k * step)
  return { key, top, y, lines, names, results, yTicks }
}))
const spots = computed(() => charts.value.flatMap(c => [...c.results, ...c.lines.flatMap(l => l.dots)]))
const near = (e: PointerEvent) => {
  const r = (e.currentTarget as SVGElement).getBoundingClientRect()
  const mxp = e.clientX - r.left
  const myp = e.clientY - r.top
  let best: Spot | null = null
  let d = 10 * 10
  for (const s of spots.value) {
    const dd = (s.px - mxp) ** 2 + (s.py - myp) ** 2
    if (dd < d || (best && dd < d + 30 && s.election && !best.election)) { d = Math.min(d, dd); best = s }
  }
  return best
}
const move = (e: PointerEvent) => {
  if (win.dragMove(e)) return
  const s = near(e)
  hover.value = s
  focus.value = s?.poll?.pollster ?? null
  if (s) tooltip.show(s.poll ? pollTip(s.poll, s.key) : electionTip(s.election!, s.key), e)
  else tooltip.hide()
}
const leave = () => { if (dragging.value) return; hover.value = null; focus.value = null; tooltip.hide() }
const fade = (name: string) => (focus.value && focus.value !== name ? 0.12 : 1)
const shown = computed(() => props.data.elections.filter(e => inside(x(elwDay(e.date)), 2)))
</script>

<template>
  <div class="elw-time">
    <div class="elw-canvas is-stack" :class="{ 'is-dragging': dragging }">
      <svg :width="W" :height="M.t" class="elw-head" aria-hidden="true">
        <g v-for="e in shown" :key="e.id" class="elw-election">
          <text class="elw-election-label" :x="x(elwDay(e.date)) + (sideOf(e) === 'end' ? -6 : 6)" :y="M.t - 14" :text-anchor="sideOf(e)">{{ electionLabel(e) }}</text>
        </g>
      </svg>
      <div ref="box" class="elw-scroll">
        <svg ref="svgEl" :width="W" :height="svgH" :viewBox="`0 0 ${W} ${svgH}`" role="img" :aria-label="t('elw.view.houses')" @pointerdown="win.onDown" @pointermove="move" @pointerup="win.up" @pointercancel="win.up" @pointerleave="leave" @wheel="win.onWheel">
          <defs><clipPath id="elw-houses-plot"><rect :x="M.l" :y="0" :width="PW" :height="svgH" /></clipPath></defs>
          <g class="elw-grid">
            <line v-for="q in ticks" :key="q.day" class="elw-tick" :class="{ 'is-year': q.year }" :x1="x(q.day)" :x2="x(q.day)" :y1="0" :y2="svgH" />
            <g v-for="c in charts" :key="c.key">
              <g v-for="v in c.yTicks" :key="v">
                <line :x1="M.l" :x2="W - M.r" :y1="c.y(v)" :y2="c.y(v)" />
                <text class="elw-axis" :x="M.l - 8" :y="c.y(v) + 4" text-anchor="end">{{ v }}%</text>
              </g>
              <line class="elw-chart-rule" :x1="M.l" :x2="W - M.r" :y1="c.top + panelH" :y2="c.top + panelH" />
            </g>
          </g>
          <g v-for="e in shown" :key="e.id" class="elw-election">
            <line :x1="x(elwDay(e.date))" :x2="x(elwDay(e.date))" :y1="0" :y2="svgH" />
          </g>
          <g v-for="c in charts" :key="`t${c.key}`">
            <text class="elw-chart-title" :x="M.l + 8" :y="c.top + 15" :fill="elwColor(c.key)">{{ t(`elw.party.${c.key}`) }}</text>
          </g>
          <g clip-path="url(#elw-houses-plot)">
            <g v-for="c in charts" :key="`c${c.key}`">
              <g v-for="l in c.lines" :key="l.name" :opacity="fade(l.name)" class="elw-house">
                <path class="elw-house-line" :d="l.path" :stroke="elwColor(c.key)" :class="{ 'is-focus': focus === l.name }" />
                <template v-for="s in l.dots" :key="s.id">
                  <rect v-if="s.poll!.scope === 'european'" :x="s.px - 2.8" :y="s.py - 2.8" width="5.6" height="5.6" :fill="elwIsEstimate(s.poll!) ? elwColor(s.key) : 'var(--surface-page)'" :stroke="elwColor(s.key)" />
                  <circle v-else :cx="s.px" :cy="s.py" :r="hover?.id === s.id ? 5 : 3" :fill="elwIsEstimate(s.poll!) ? elwColor(s.key) : 'var(--surface-page)'" :stroke="elwColor(s.key)" />
                </template>
              </g>
            </g>
          </g>
          <g class="elw-house-names">
            <g v-for="c in charts" :key="`n${c.key}`">
              <text v-for="n in c.names" :key="n.name" :x="n.nx" :y="n.ty + 4" :opacity="fade(n.name)" :fill="elwColor(c.key)">{{ n.name }}</text>
            </g>
          </g>
          <g class="elw-results">
            <template v-for="c in charts" :key="`r${c.key}`">
              <g v-for="s in c.results" :key="s.id" :class="{ 'is-hover': hover?.id === s.id }">
                <rect v-if="s.election!.type === 'european'" :x="s.px - 6" :y="s.py - 6" width="12" height="12" :fill="elwColor(s.key)" />
                <circle v-else :cx="s.px" :cy="s.py" r="6.5" :fill="elwColor(s.key)" />
                <text class="elw-value" :x="s.px + (sideOf(s.election!) === 'end' ? -11 : 11)" :y="s.py + 4" :text-anchor="sideOf(s.election!)">{{ fmtDec(s.election!.results[s.key]!) }}</text>
              </g>
            </template>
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
        <h3 class="plegma-view-title">{{ t('elw.legend.title') }}</h3>
        <ul class="elw-legend">
          <li><svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.5" fill="var(--ink)" /></svg>{{ t('elw.legend.result') }}</li>
          <li><svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="3.5" fill="var(--ink)" /></svg>{{ t('elw.kind.estimate') }}</li>
          <li><svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="3.3" fill="none" stroke="var(--ink)" stroke-width="1.3" /></svg>{{ t('elw.kind.intention') }}</li>
          <li><svg viewBox="0 0 16 16"><rect x="4.5" y="4.5" width="7" height="7" fill="none" stroke="var(--ink)" stroke-width="1.3" /></svg>{{ t('elw.question.european') }}</li>
          <li><svg viewBox="0 0 16 16"><path d="M1 8h14" stroke="var(--ink)" stroke-width="1.2" opacity="0.7" /></svg>{{ t('elw.houses.thread') }}</li>
        </ul>
        <p class="elw-note">{{ t('elw.houses.hint') }}</p>
      </section>
    </aside>
  </div>
</template>
