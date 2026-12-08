<script setup lang="ts">
import { useElementSize } from '@vueuse/core'
// Εκλογές › Από την ψήφο: one lane for each pollster, the share on the axis. The vertical lines are what the party got on the day of the chosen election; every dot is one poll of the lane for the party (older ones fainter),
// the thread through the dots of a lane is the pollster's own path in time. So the lane shows where a pollster stood next to the real vote, and how far its polls drifted from it.
const props = defineProps<{ data: ElwData, picked: string[] }>()
const { t, locale } = useI18n()
const tooltip = useTooltipStore()
const { pollTip } = useElectionsTip()
const refId = ref(props.data.elections.filter(e => e.type === 'parliament').at(-1)?.id ?? props.data.elections[0]!.id)
const election = computed(() => props.data.elections.find(e => e.id === refId.value)!)
const box = ref<HTMLElement | null>(null)
const { width, height } = useElementSize(box)
const M = { l: 150, r: 36, t: 50, b: 30 }
const W = computed(() => Math.max(420, width.value))
const H = computed(() => Math.max(300, height.value))
const inScope = computed(() => props.data.polls.filter(p => p.scope === election.value.type))
const lanes = computed(() => props.data.pollsters.map(p => ({ name: p.name, n: inScope.value.filter(q => q.pollster === p.name).length })))
const laneH = computed(() => (H.value - M.t - M.b) / lanes.value.length)
const max = computed(() => {
  let m = 0
  for (const k of props.picked) {
    for (const p of inScope.value) m = Math.max(m, elwValue(p, k) ?? 0)
    m = Math.max(m, election.value.results[k] ?? 0)
  }
  return Math.min(60, Math.max(10, Math.ceil((m + 2) / 5) * 5))
})
const x = (v: number) => M.l + v / max.value * (W.value - M.l - M.r)
const days = computed(() => inScope.value.map(p => elwDay(p.to)))
const oldest = computed(() => Math.min(...days.value))
const newest = computed(() => Math.max(...days.value))
const fresh = (p: ElwPoll) => 0.28 + 0.72 * (newest.value === oldest.value ? 1 : (elwDay(p.to) - oldest.value) / (newest.value - oldest.value))
const laneY = (i: number, j: number) => M.t + i * laneH.value + laneH.value * (j + 0.5) / Math.max(1, props.picked.length)

interface Spot { id: string, px: number, py: number, key: string, poll: ElwPoll, lane: number }
const spots = computed<Spot[]>(() => {
  const out: Spot[] = []
  lanes.value.forEach((lane, i) => {
    props.picked.forEach((key, j) => {
      for (const s of elwSeries(inScope.value.filter(p => p.pollster === lane.name), key)) out.push({ id: `${s.p.id}:${key}`, px: x(s.v), py: laneY(i, j), key, poll: s.p, lane: i })
    })
  })
  return out
})
const threads = computed(() => lanes.value.flatMap((lane, i) => props.picked.map((key, j) => ({
  id: `${lane.name}:${key}`,
  key,
  lane: i,
  d: elwSeries(inScope.value.filter(p => p.pollster === lane.name), key).map((s, k) => `${k ? 'L' : 'M'}${x(s.v).toFixed(1)} ${laneY(i, j).toFixed(1)}`).join('')
}))).filter(th => th.d.includes('L')))
const hover = ref<Spot | null>(null)
const move = (e: PointerEvent) => {
  const r = (e.currentTarget as SVGElement).getBoundingClientRect()
  const mx = e.clientX - r.left
  const my = e.clientY - r.top
  let best: Spot | null = null
  let d = 10 * 10
  for (const s of spots.value) { const dd = (s.px - mx) ** 2 + (s.py - my) ** 2; if (dd < d) { d = dd; best = s } }
  hover.value = best
  if (best) tooltip.show(pollTip(best.poll, best.key, election.value.results[best.key] !== undefined ? { label: t(`elw.election.${election.value.type}.short`), value: election.value.results[best.key]! } : undefined), e)
  else tooltip.hide()
}
const leave = () => { hover.value = null; tooltip.hide() }
const ticks = computed(() => elwTicks(max.value))
const refLabel = (e: ElwElection) => `${t(`elw.election.${e.type}.short`)} ${new Intl.DateTimeFormat(locale.value, { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(Date.parse(`${e.date}T00:00:00Z`))}`
// The labels of the lines at the top: each in the first row where it covers no other.
const refs = computed(() => {
  const rows: number[] = []
  return props.picked.filter(k => election.value.results[k] !== undefined).map(k => ({ k, v: election.value.results[k]! })).sort((a, b) => a.v - b.v).map((r) => {
    const px = x(r.v)
    const end = px + 12 + (t(`elw.party.${r.k}`).length + 5) * 6.6
    let row = rows.findIndex(at => at < px)
    if (row < 0) { row = rows.length; rows.push(0) }
    rows[row] = end
    return { ...r, px, row }
  })
})
</script>

<template>
  <div class="elw-time elw-lanes">
    <div ref="box" class="elw-canvas">
      <svg :width="W" :height="H" :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="t('elw.view.lanes')" @pointermove="move" @pointerleave="leave">
        <g v-for="(lane, i) in lanes" :key="lane.name" class="elw-lane" :class="{ 'is-hover': hover?.lane === i, 'is-empty': !lane.n }">
          <rect class="elw-lane-bg" :x="0" :y="M.t + i * laneH" :width="W" :height="laneH" />
          <line class="elw-lane-rule" :x1="M.l" :x2="W - M.r" :y1="M.t + (i + 1) * laneH" :y2="M.t + (i + 1) * laneH" />
          <text class="elw-lane-name" :x="M.l - 12" :y="M.t + i * laneH + laneH / 2 + 4" text-anchor="end">{{ lane.name }}</text>
          <text class="elw-axis" :x="W - M.r + 8" :y="M.t + i * laneH + laneH / 2 + 4">{{ lane.n || '' }}</text>
        </g>
        <g class="elw-grid">
          <g v-for="v in ticks" :key="v">
            <line :x1="x(v)" :x2="x(v)" :y1="M.t" :y2="H - M.b" />
            <text class="elw-axis" :x="x(v)" :y="H - M.b + 18" text-anchor="middle">{{ v }}%</text>
          </g>
        </g>
        <g v-for="r in refs" :key="`r${r.k}`">
          <line class="elw-ref is-vote" :x1="r.px" :x2="r.px" :y1="M.t - 8 - r.row * 0" :y2="H - M.b" :stroke="elwColor(r.k)" />
          <text class="elw-value" :x="r.px + 5" :y="M.t - 14 - r.row * 14" :fill="elwColor(r.k)">{{ t(`elw.party.${r.k}`) }} {{ fmtDec(r.v) }}</text>
        </g>
        <path v-for="th in threads" :key="th.id" class="elw-thread is-lane" :d="th.d" :stroke="elwColor(th.key)" :opacity="hover && hover.lane !== th.lane ? 0.06 : 0.4" />
        <g class="elw-polls">
          <circle v-for="s in spots" :key="s.id" :cx="s.px" :cy="s.py" :r="hover?.id === s.id ? 5 : 3.4" :fill="elwIsEstimate(s.poll) ? elwColor(s.key) : 'none'" :stroke="elwColor(s.key)" :opacity="hover && hover.lane !== s.lane ? 0.15 : fresh(s.poll)" :class="{ 'is-hover': hover?.id === s.id }" />
        </g>
      </svg>
    </div>
    <aside class="elw-side">
      <section class="elw-card">
        <h3 class="plegma-view-title">{{ t('elw.lanes.ref') }}</h3>
        <ul class="elw-choice">
          <li v-for="e in data.elections" :key="e.id"><button type="button" :aria-pressed="tf(e.id === refId)" @click="refId = e.id">{{ refLabel(e) }}</button></li>
        </ul>
        <p class="elw-note">{{ t(election.type === 'european' ? 'elw.lanes.noteEuropean' : 'elw.lanes.noteParliament') }}</p>
      </section>
      <section class="elw-card">
        <h3 class="plegma-view-title">{{ t('elw.legend.title') }}</h3>
        <ul class="elw-legend">
          <li><svg viewBox="0 0 16 16"><path d="M8 1v14" stroke="var(--ink)" stroke-width="1.4" stroke-dasharray="3 2" /></svg>{{ t('elw.legend.vote') }}</li>
          <li><svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="3.5" fill="var(--ink)" /></svg>{{ t('elw.kind.estimate') }}</li>
          <li><svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="3.3" fill="none" stroke="var(--ink)" stroke-width="1.3" /></svg>{{ t('elw.kind.intention') }}</li>
          <li><svg viewBox="0 0 16 16"><circle cx="4" cy="8" r="3" fill="var(--ink)" opacity="0.3" /><circle cx="12" cy="8" r="3" fill="var(--ink)" /></svg>{{ t('elw.legend.fresh') }}</li>
        </ul>
      </section>
    </aside>
  </div>
</template>
