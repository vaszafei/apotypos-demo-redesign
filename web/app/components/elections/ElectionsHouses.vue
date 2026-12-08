<script setup lang="ts">
import { ELW_MAX_SPAN } from '~/composables/useElectionsWindow'
// Εκλογές › Δημοσκοπήσεις: a line chart for every party picked, one above the other on the same window in time. In each, a line for every polling company through its own polls, a dot for each poll,
// and the name of the company at the end of its line. A line for every election goes through all the charts, and the vote of the party in it is a large dot on the line. Pointing at a poll lights that company in all the charts.
const props = defineProps<{ data: ElwData, picked: string[] }>()
const { t } = useI18n()
const tooltip = useTooltipStore()
const { pollTip, electionTip } = useElectionsTip()
const M = { l: 46, r: 24, t: 44, b: 84 }
const IN = { t: 22, b: 8 }
interface Spot { id: string, px: number, py: number, key: string, poll?: ElwPoll, election?: ElwElection }
const hover = ref<Spot | null>(null)
const focus = ref<string | null>(null)
// The window shows three months at most, and opens on the last three (a company polls about once a month; all of them together every three days); the strip below goes to the earlier ones.
const lastPoll = props.data.polls.reduce((m, p) => Math.max(m, elwDay(p.to)), 0)
const win = useElectionsWindow(M, () => { hover.value = null; focus.value = null }, { from: lastPoll + 10 - ELW_MAX_SPAN, to: lastPoll + 10 })
const { box, svgEl, W, H, PW, x, inside, dragging, ticks, electionLabel } = win

const houses = computed(() => props.data.pollsters)
const polls = computed(() => props.data.polls)
const panelH = computed(() => (H.value - M.t - M.b) / Math.max(1, props.picked.length))
const bottom = computed(() => H.value - M.b)

// Each chart has its own scale, from a round number under the lowest poll or vote of its party in the window to one over the highest, in steps of 1, 2 or 5 points by how far they are apart.
const scale = (key: string) => {
  const { from, to } = win.view.value
  const seen = [...polls.value.filter((p) => { const d = elwDay(p.to); return d >= from && d <= to }).map(p => elwValue(p, key)), ...props.data.elections.filter((e) => { const d = elwDay(e.date); return d >= from && d <= to }).map(e => e.results[key])].filter((v): v is number => v !== undefined)
  if (!seen.length) return { lo: 0, hi: 10, step: 5 }
  const range = Math.max(...seen) - Math.min(...seen)
  const step = range <= 6 ? 1 : range <= 14 ? 2 : 5
  return { lo: Math.max(0, Math.floor((Math.min(...seen) - 0.4) / step) * step), hi: Math.max(Math.ceil((Math.max(...seen) + 0.4) / step) * step, Math.floor((Math.min(...seen) - 0.4) / step) * step + 3 * step), step }
}
const sideOf = (e: ElwElection) => {
  const next = props.data.elections[props.data.elections.indexOf(e) + 1]
  return next && x(elwDay(next.date)) - x(elwDay(e.date)) < 150 ? 'end' : 'start'
}
const GAP = 12.5
const charts = computed(() => props.picked.map((key, i) => {
  const top = M.t + i * panelH.value
  const { lo, hi, step } = scale(key)
  const y = (v: number) => top + IN.t + (1 - (v - lo) / (hi - lo)) * (panelH.value - IN.t - IN.b)
  const lines = houses.value.map((h) => {
    const series = elwSeries(polls.value.filter(p => p.pollster === h.name), key)
    const dots = series.filter(s => inside(x(s.day), 6)).map(s => ({ id: `${s.p.id}:${key}`, px: x(s.day), py: y(s.v), key, poll: s.p }) as Spot)
    // Where the line ends in the window: at its last poll, or, when it goes on past the right edge, at the edge (where the line is there).
    const lastAll = series[series.length - 1]
    let last: { px: number, py: number } | undefined
    if (lastAll && x(lastAll.day) >= M.l) {
      if (x(lastAll.day) <= W.value - M.r + 6) last = { px: x(lastAll.day), py: y(lastAll.v) }
      else {
        const k = series.findIndex(s => s.day > win.view.value.to)
        const a = series[k - 1]
        const b = series[k]
        if (a && b) last = { px: W.value - M.r, py: y(a.v + (b.v - a.v) * (win.view.value.to - a.day) / (b.day - a.day)) }
      }
    }
    return { name: h.name, path: series.map((s, k) => `${k ? 'L' : 'M'}${x(s.day).toFixed(1)} ${y(s.v).toFixed(1)}`).join(''), dots, last }
  })
  // The names at the ends of the lines: in a column after the last of them (a leader to each), spread a line apart around where their lines end; a line that stopped long before the others (Marc: more than half the window before them) is named at its own end.
  const all = lines.flatMap(l => (l.last ? [{ name: l.name, px: l.last.px, py: l.last.py, ty: l.last.py }] : []))
  const edge = Math.max(0, ...all.map(e => e.px))
  const ends = all.filter(e => edge - e.px < PW.value * 0.5).sort((a, b) => a.py - b.py)
  const from = top + IN.t
  const to = top + panelH.value - 4
  for (let it = 0; it < 60; it++) {
    for (let k = 1; k < ends.length; k++) {
      const gap = ends[k]!.ty - ends[k - 1]!.ty
      if (gap < GAP) { const d = (GAP - gap) / 2; ends[k - 1]!.ty -= d; ends[k]!.ty += d }
    }
    if (ends.length) { ends[0]!.ty = Math.max(from, ends[0]!.ty); ends[ends.length - 1]!.ty = Math.min(to, ends[ends.length - 1]!.ty) }
  }
  const nameW = Math.max(0, ...ends.map(e => e.name.length)) * 6.4
  const nx = Math.min(edge + 16, W.value - 6 - nameW)
  const names = [...ends.map(e => ({ ...e, nx, lead: nx - 3 > e.px + 4 })), ...all.filter(e => edge - e.px >= PW.value * 0.5).map(e => ({ ...e, nx: e.px + 9, lead: false }))]
  const results = props.data.elections.flatMap(e => (e.results[key] !== undefined && inside(x(elwDay(e.date)), 2) ? [{ id: `${e.id}:${key}`, px: x(elwDay(e.date)), py: y(e.results[key]!), key, election: e } as Spot] : []))
  const yTicks = Array.from({ length: Math.floor((hi - lo) / step) + 1 }, (_, k) => lo + k * step)
  return { key, top, lo, hi, y, lines, names, results, yTicks }
}))
const spots = computed(() => charts.value.flatMap(c => [...c.results, ...c.lines.flatMap(l => l.dots)]))
const near = (e: PointerEvent) => {
  const r = (e.currentTarget as SVGElement).getBoundingClientRect()
  const mxp = e.clientX - r.left
  const myp = e.clientY - r.top
  if (myp > H.value - M.b + 6) return null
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
    <div ref="box" class="elw-canvas" :class="{ 'is-dragging': dragging }">
      <svg ref="svgEl" :width="W" :height="H" :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="t('elw.view.houses')" @pointerdown="win.onDown" @pointermove="move" @pointerup="win.up" @pointercancel="win.up" @pointerleave="leave" @wheel="win.onWheel">
        <defs><clipPath id="elw-houses-plot"><rect :x="M.l" :y="0" :width="PW" :height="bottom + 2" /></clipPath></defs>
        <g class="elw-grid">
          <g v-for="q in ticks" :key="q.day">
            <line class="elw-tick" :class="{ 'is-year': q.year }" :x1="x(q.day)" :x2="x(q.day)" :y1="M.t - 10" :y2="bottom" />
            <text class="elw-axis" :x="x(q.day) + 4" :y="bottom + 18">{{ q.label }}</text>
          </g>
          <g v-for="c in charts" :key="c.key">
            <g v-for="v in c.yTicks" :key="v">
              <line :x1="M.l" :x2="W - M.r" :y1="c.y(v)" :y2="c.y(v)" />
              <text class="elw-axis" :x="M.l - 8" :y="c.y(v) + 4" text-anchor="end">{{ v }}%</text>
            </g>
            <line class="elw-chart-rule" :x1="M.l" :x2="W - M.r" :y1="c.top + panelH" :y2="c.top + panelH" />
          </g>
        </g>
        <g v-for="e in shown" :key="e.id" class="elw-election">
          <line :x1="x(elwDay(e.date))" :x2="x(elwDay(e.date))" :y1="M.t - 14" :y2="bottom" />
          <text class="elw-election-label" :x="x(elwDay(e.date)) + (sideOf(e) === 'end' ? -6 : 6)" :y="M.t - 22" :text-anchor="sideOf(e)">{{ electionLabel(e) }}</text>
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
            <g v-for="n in c.names" :key="n.name" :opacity="fade(n.name)">
              <path v-if="n.lead" class="elw-lead" :d="`M ${n.px + 4} ${n.py} L ${n.nx - 3} ${n.ty}`" :stroke="elwColor(c.key)" />
              <text :x="n.nx" :y="n.ty + 4" :fill="elwColor(c.key)">{{ n.name }}</text>
            </g>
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
        <ElectionsStrip :win="win" :polls="data.polls" :elections="data.elections" />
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
