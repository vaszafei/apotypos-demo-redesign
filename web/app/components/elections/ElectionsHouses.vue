<script setup lang="ts">
// Εκλογές › Ανά εταιρεία: the same window in time, one lane for every polling company. In a lane the polls of that company only: a dot for each poll at what it says for each party picked, and a thread through its own polls, so the way
// a company moves (and where it stands against the others) is read in its own lane. All the lanes have the same scale (the one written in the card); a line for every election goes through them all.
const props = defineProps<{ data: ElwData, picked: string[] }>()
const { t } = useI18n()
const tooltip = useTooltipStore()
const { pollTip } = useElectionsTip()
const M = { l: 118, r: 24, t: 44, b: 84 }
const hover = ref<Spot | null>(null)
const win = useElectionsWindow(M, () => { hover.value = null })
const { box, svgEl, W, H, PW, x, inside, dragging, ticks, monthName, electionLabel } = win

const houses = computed(() => props.data.pollsters)
const laneH = computed(() => (H.value - M.t - M.b) / Math.max(1, houses.value.length))
const laneTop = (i: number) => M.t + i * laneH.value
const PAD = 7
// One scale for the lanes: from a round number under the lowest poll of the parties picked to one over the highest.
const domain = computed(() => {
  const all = props.picked.flatMap(k => props.data.polls.map(p => elwValue(p, k)).filter((v): v is number => v !== undefined))
  if (!all.length) return { lo: 0, hi: 40 }
  return { lo: Math.max(0, Math.floor((Math.min(...all) - 1) / 5) * 5), hi: Math.ceil((Math.max(...all) + 1) / 5) * 5 }
})
const y = (i: number, v: number) => laneTop(i) + PAD + (1 - (v - domain.value.lo) / (domain.value.hi - domain.value.lo)) * (laneH.value - 2 * PAD)

interface Spot { id: string, px: number, py: number, key: string, poll: ElwPoll, lane: number }
const lanes = computed(() => houses.value.map((h, i) => {
  const own = props.data.polls.filter(p => p.pollster === h.name)
  const parties = props.picked.map((key) => {
    const series = elwSeries(own, key)
    return { key, path: series.map((s, k) => `${k ? 'L' : 'M'}${x(s.day).toFixed(1)} ${y(i, s.v).toFixed(1)}`).join(''), dots: series.filter(s => inside(x(s.day), 6)).map(s => ({ id: `${s.p.id}:${key}`, px: x(s.day), py: y(i, s.v), key, poll: s.p, lane: i }) as Spot) }
  })
  return { name: h.name, n: h.n, top: laneTop(i), parties }
}))
const spots = computed(() => lanes.value.flatMap(l => l.parties.flatMap(p => p.dots)))
const near = (e: PointerEvent) => {
  const r = (e.currentTarget as SVGElement).getBoundingClientRect()
  const mxp = e.clientX - r.left
  const myp = e.clientY - r.top
  if (myp > H.value - M.b + 6) return null
  let best: Spot | null = null
  let d = 10 * 10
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
  if (s) tooltip.show(pollTip(s.poll, s.key), e)
  else tooltip.hide()
}
const leave = () => { if (dragging.value) return; hover.value = null; tooltip.hide() }

const sideOf = (e: ElwElection) => {
  const i = props.data.elections.indexOf(e)
  const next = props.data.elections[i + 1]
  return next && x(elwDay(next.date)) - x(elwDay(e.date)) < 150 ? 'end' : 'start'
}
const shown = computed(() => props.data.elections.filter(e => inside(x(elwDay(e.date)), 2)))
const bottom = computed(() => H.value - M.b)
</script>

<template>
  <div class="elw-time">
    <div ref="box" class="elw-canvas" :class="{ 'is-dragging': dragging }">
      <svg ref="svgEl" :width="W" :height="H" :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="t('elw.view.houses')" @pointerdown="win.onDown" @pointermove="move" @pointerup="win.up" @pointercancel="win.up" @pointerleave="leave" @wheel="win.onWheel">
        <defs><clipPath id="elw-houses-plot"><rect :x="M.l" :y="0" :width="PW" :height="bottom + 2" /></clipPath></defs>
        <g class="elw-grid">
          <g v-for="q in ticks" :key="q.day">
            <line class="elw-tick" :class="{ 'is-year': q.m === 0 }" :x1="x(q.day)" :x2="x(q.day)" :y1="M.t - 10" :y2="bottom" />
            <text class="elw-axis" :x="x(q.day) + 4" :y="bottom + 18">{{ q.m === 0 ? q.yr : monthName(q.yr, q.m) }}</text>
          </g>
        </g>
        <g v-for="(l, i) in lanes" :key="l.name" class="elw-lane" :class="{ 'is-hover': hover?.lane === i }">
          <rect class="elw-lane-bg" :x="0" :y="l.top" :width="W" :height="laneH" />
          <line class="elw-lane-rule" :x1="M.l" :x2="W - M.r" :y1="l.top + laneH" :y2="l.top + laneH" />
          <text class="elw-lane-name" :x="M.l - 12" :y="l.top + laneH / 2 - 1" text-anchor="end">{{ l.name }}</text>
          <text class="elw-lane-count" :x="M.l - 12" :y="l.top + laneH / 2 + 12" text-anchor="end">{{ fmtInt(l.n) }}</text>
        </g>
        <g v-for="e in shown" :key="e.id" class="elw-election">
          <line :x1="x(elwDay(e.date))" :x2="x(elwDay(e.date))" :y1="M.t - 14" :y2="bottom" />
          <text class="elw-election-label" :x="x(elwDay(e.date)) + (sideOf(e) === 'end' ? -6 : 6)" :y="M.t - 22" :text-anchor="sideOf(e)">{{ electionLabel(e) }}</text>
        </g>
        <g clip-path="url(#elw-houses-plot)">
          <g v-for="(l, i) in lanes" :key="`p${l.name}`" :class="{ 'is-dim': hover && hover.lane !== i }">
            <g v-for="p in l.parties" :key="p.key">
              <path class="elw-thread is-lane" :d="p.path" :stroke="elwColor(p.key)" />
              <template v-for="s in p.dots" :key="s.id">
                <rect v-if="s.poll.scope === 'european'" :x="s.px - 2.6" :y="s.py - 2.6" width="5.2" height="5.2" :fill="elwIsEstimate(s.poll) ? elwColor(s.key) : 'none'" :stroke="elwColor(s.key)" :class="{ 'is-hover': hover?.id === s.id }" />
                <circle v-else :cx="s.px" :cy="s.py" :r="hover?.id === s.id ? 4.6 : 2.7" :fill="elwIsEstimate(s.poll) ? elwColor(s.key) : 'none'" :stroke="elwColor(s.key)" :class="{ 'is-hover': hover?.id === s.id }" />
              </template>
            </g>
          </g>
        </g>
        <ElectionsStrip :win="win" :polls="data.polls" :elections="data.elections" />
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
        </ul>
        <p class="elw-note">{{ t('elw.houses.hint', { lo: domain.lo, hi: domain.hi }) }}</p>
      </section>
    </aside>
  </div>
</template>
