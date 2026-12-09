<script setup lang="ts">
import { useElementSize } from '@vueuse/core'
// Εκλογές › Κοινοβούλιο as a plegma: the hall of the Vouli on a day (components/elections/ParliamentHall.vue) and, under it, the seats of each group through the term, with the affairs of the timeline.
// The day is dragged on the chart (or stepped with the arrow keys, or played), and is in the address (?date=2025-07-01) so the page can be sent as it is.
const props = defineProps<{ data: ParData, scandals: ElwScandal[] }>()
const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()
const tooltip = useTooltipStore()
const { scandalTip } = useElectionsTip()
const { eventTip, groupName } = useParliamentTip()

const d0 = parDay(props.data.start)
const d1 = parDay(props.data.end)
const isoOf = (d: number) => new Date(d * 86400000).toISOString().slice(0, 10)
const asked = typeof route.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(route.query.date) ? route.query.date : null
const iso = ref(asked && asked >= props.data.start && asked <= props.data.end ? asked : props.data.end)
const focus = ref<string | null>(null)
const sitting = computed(() => parSitting(props.data, iso.value))
const counts = computed(() => parCounts(sitting.value))
const first = computed(() => parCounts(parSitting(props.data, props.data.start)))
watch(iso, (v) => { if (!playing.value) router.replace({ query: { ...route.query, date: v === props.data.end ? undefined : v } }) })

// The groups of the legend: those that ever had a deputy, in the order of the house.
const everGroups = computed(() => {
  const seen = new Set<string>()
  for (const mp of props.data.mps) for (const [, g] of mp.seq) seen.add(g)
  return [...PAR_ORDER.filter(g => seen.has(g)), ...[...seen].filter(g => !PAR_ORDER.includes(g))]
})
const legend = computed(() => [...everGroups.value].sort((a, b) => (counts.value[b] ?? 0) - (counts.value[a] ?? 0) || PAR_ORDER.indexOf(a) - PAR_ORDER.indexOf(b))
  .map(g => ({ key: g, name: groupName(g), n: counts.value[g] ?? 0, delta: (counts.value[g] ?? 0) - (first.value[g] ?? 0) })))

// The seats of each group on every day of the term.
const series = computed(() => {
  const out: Record<string, [number, number][]> = {}
  for (const g of everGroups.value) out[g] = []
  for (let d = d0; d <= d1; d++) {
    const day = isoOf(d)
    const n: Record<string, number> = {}
    for (const mp of props.data.mps) if (parSits(mp, day)) { const g = parGroupAt(mp, day); n[g] = (n[g] ?? 0) + 1 }
    for (const g of everGroups.value) { const arr = out[g]!; const v = n[g] ?? 0; if (!arr.length || arr[arr.length - 1]![1] !== v) arr.push([d, v]) }
  }
  return out
})
const top = computed(() => Math.max(10, ...Object.values(series.value).flatMap(a => a.map(p => p[1]))))

const box = ref<HTMLElement | null>(null)
const { width: W, height: H } = useElementSize(box)
const M = { l: 34, r: 112, t: 36, b: 24 }
const CW = computed(() => Math.max(10, W.value - M.l - M.r))
const x = (d: number) => M.l + (d - d0) / (d1 - d0) * CW.value
const y = (v: number) => M.t + (1 - Math.sqrt(Math.max(0, v) / top.value)) * (H.value - M.t - M.b)
const yTicks = computed(() => [0, 5, 10, 20, 50, 100, 150].filter(v => v <= top.value))
const paths = computed(() => everGroups.value.map((g) => {
  const pts = series.value[g]!
  let d = ''
  pts.forEach(([day, v], i) => { d += i === 0 ? `M${x(day).toFixed(1)} ${y(v).toFixed(1)}` : `H${x(day).toFixed(1)}V${y(v).toFixed(1)}` })
  return { g, d: d + `H${x(d1).toFixed(1)}` }
}))
const ends = computed(() => {
  const list = everGroups.value.map(g => ({ g, v: counts.value[g] ?? 0, ty: y(counts.value[g] ?? 0) })).filter(l => l.v > 0).sort((a, b) => a.ty - b.ty)
  for (let it = 0; it < 60; it++) for (let k = 1; k < list.length; k++) { const gap = list[k]!.ty - list[k - 1]!.ty; if (gap < 12) { const m = (12 - gap) / 2; list[k - 1]!.ty -= m; list[k]!.ty += m } }
  return list
})
const nowX = computed(() => x(parDay(iso.value)))
// The years of the axis.
const ticks = computed(() => {
  const out: { d: number, label: string }[] = []
  const y0 = new Date(d0 * 86400000).getUTCFullYear()
  const y1 = new Date(d1 * 86400000).getUTCFullYear()
  for (let yy = y0; yy <= y1; yy++) for (const m of [0, 6]) {
    const d = Date.UTC(yy, m, 1) / 86400000
    if (d > d0 + 20 && d < d1 - 20) out.push({ d, label: m === 0 ? String(yy) : new Intl.DateTimeFormat(locale.value, { month: 'short', timeZone: 'UTC' }).format(d * 86400000) })
  }
  return out
})

// The affairs (the same squares as the timeline of the polls), in rows when close.
const affairs = computed(() => {
  const rows: number[] = []
  return props.scandals.filter(s => s.date >= props.data.start && s.date <= props.data.end).map((s) => {
    const px = x(parDay(s.date))
    const row = rows.findIndex(e => px - e >= 14)
    const r = row < 0 ? rows.length : row
    rows[r] = px
    return { s, px, row: r }
  })
})
const happenings = computed(() => props.data.events.map(e => ({ e, px: x(parDay(e.date)) })))

const dragging = ref(false)
const setFrom = (ev: PointerEvent) => {
  const r = (ev.currentTarget as SVGElement).getBoundingClientRect()
  const d = Math.round(d0 + (ev.clientX - r.left - M.l) / CW.value * (d1 - d0))
  iso.value = isoOf(Math.min(d1, Math.max(d0, d)))
}
const down = (ev: PointerEvent) => { if ((ev.target as Element).closest('.elw-affair-mark, .elp-event')) return; playing.value = false; dragging.value = true; (ev.currentTarget as SVGElement).setPointerCapture(ev.pointerId); setFrom(ev) }
const move = (ev: PointerEvent) => { if (dragging.value) setFrom(ev) }
const up = () => { dragging.value = false }
const key = (ev: KeyboardEvent) => {
  const step = ev.shiftKey ? 30 : 1
  const d = parDay(iso.value)
  if (ev.key === 'ArrowLeft') iso.value = isoOf(Math.max(d0, d - step))
  else if (ev.key === 'ArrowRight') iso.value = isoOf(Math.min(d1, d + step))
  else if (ev.key === 'Home') iso.value = props.data.start
  else if (ev.key === 'End') iso.value = props.data.end
  else return
  ev.preventDefault()
}
const playing = ref(false)
let timer: ReturnType<typeof setInterval> | undefined
const play = () => {
  if (playing.value) { playing.value = false; return }
  if (parDay(iso.value) >= d1) iso.value = props.data.start
  playing.value = true
}
watch(playing, (on) => {
  clearInterval(timer)
  if (on) timer = setInterval(() => { const d = parDay(iso.value) + 6; if (d >= d1) { iso.value = props.data.end; playing.value = false } else iso.value = isoOf(d) }, 90)
  else router.replace({ query: { ...route.query, date: iso.value === props.data.end ? undefined : iso.value } })
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <div class="plegma-orbit elw is-parliament">
    <div class="elw-bar">
      <h3 class="plegma-view-title">{{ t('elp.title') }}</h3>
      <button type="button" class="elp-play" :aria-pressed="playing" @click="play">{{ playing ? t('elp.pause') : t('elp.play') }}</button>
    </div>
    <div class="elp-main">
      <ParliamentHall class="elp-hallbox" :sitting="sitting" :mps="data.mps" :iso="iso" :seats="data.seats" :focus="focus" :posts="data.posts" @hover="focus = $event" />
      <div ref="box" class="elp-chart">
        <svg
          :width="W" :height="H" tabindex="0" role="slider" :aria-label="t('elp.slider')" :aria-valuemin="d0" :aria-valuemax="d1" :aria-valuenow="parDay(iso)" :aria-valuetext="fmtDate(iso)"
          :class="{ 'is-dragging': dragging }" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @keydown="key"
        >
          <g class="elw-grid">
            <line v-for="q in ticks" :key="q.d" class="elw-tick" :x1="x(q.d)" :x2="x(q.d)" :y1="M.t" :y2="H - M.b" />
            <g v-for="v in yTicks" :key="v">
              <line :x1="M.l" :x2="M.l + CW" :y1="y(v)" :y2="y(v)" />
              <text class="elw-axis" :x="M.l - 6" :y="y(v) + 4" text-anchor="end">{{ v }}</text>
            </g>
            <text v-for="q in ticks" :key="q.d" class="elw-axis" :x="x(q.d) + 3" :y="H - 8">{{ q.label }}</text>
          </g>
          <g class="elw-affairs">
            <line v-for="a in affairs" :key="a.s.id" :class="{ 'is-unconfirmed': !a.s.confirmed }" :x1="a.px" :x2="a.px" :y1="M.t" :y2="H - M.b" />
          </g>
          <g class="elp-lines">
            <path v-for="p in paths" :key="p.g" :d="p.d" :stroke="parColor(p.g)" :opacity="focus && focus !== p.g ? 0.18 : 1" />
          </g>
          <g class="elp-names">
            <text v-for="l in ends" :key="l.g" :x="M.l + CW + 8" :y="l.ty + 4" :fill="parColor(l.g)">{{ groupName(l.g) }} {{ l.v }}</text>
          </g>
          <g class="elp-events">
            <path v-for="h in happenings" :key="h.e.date + h.e.title.en" class="elp-event" :d="`M${h.px - 4} ${H - M.b + 1}h8l-4 -6z`" @pointerenter="tooltip.show(eventTip(h.e, locale), $event)" @pointerleave="tooltip.hide()" @click="tooltip.pin(eventTip(h.e, locale), $event)" />
          </g>
          <g v-for="a in affairs" :key="a.s.id" class="elw-affair-mark" tabindex="0" role="button" :aria-label="a.s.title.el" @pointerenter="tooltip.show(scandalTip(a.s), $event)" @pointerleave="tooltip.hide()" @click="tooltip.pin(scandalTip(a.s), $event)">
            <rect :x="a.px - 6" :y="3 + a.row * 14" width="12" height="12" rx="3" :class="{ 'is-unconfirmed': !a.s.confirmed }" />
            <path :d="`M${a.px} ${6.5 + a.row * 14}v3.5M${a.px} ${11.6 + a.row * 14}v.6`" />
          </g>
          <g class="elp-now">
            <line :x1="nowX" :x2="nowX" :y1="M.t - 4" :y2="H - M.b" />
            <rect :x="nowX - 4" :y="M.t - 10" width="8" height="12" rx="2" />
          </g>
        </svg>
      </div>
    </div>
    <aside class="elw-side">
      <h3 class="plegma-view-title">{{ t('elp.groups') }}</h3>
      <ul class="elw-map-legend is-column">
        <li v-for="g in legend" :key="g.key" :class="{ 'is-on': focus === g.key }" @pointerenter="focus = g.key" @pointerleave="focus = null">
          <i class="elw-dot" :style="{ background: parColor(g.key) }" />{{ g.name }}
          <small v-if="g.delta">{{ g.delta > 0 ? '+' : '' }}{{ g.delta }}</small><b>{{ g.n }}</b>
        </li>
      </ul>
    </aside>
  </div>
</template>
