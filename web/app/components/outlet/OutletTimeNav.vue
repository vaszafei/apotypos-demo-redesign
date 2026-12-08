<script setup lang="ts">
import { useElementSize } from '@vueuse/core'

// Moving in time on an outlet's Θέματα, drawn as the overview of Μέσα › Ιστορίες is (utils/plegma/stage/stage-lanes.ts drawOverview): the articles of each day as a smooth line with dotted rules
// and their values, the days under it with a tick at each midnight, the days in view as the part of the line in the accent with a soft area under it and their range above it. A drag
// anywhere on it moves the days in view (the point grabbed stays under the pointer), a click puts them there, the wheel widens and narrows them. Whole days (`from` and `to` are places in `dates`).
// `bins`: the articles in each `step` minutes from the first day on (the same bins and smoothing as the overview of the stage), over all the `dates`.
const props = defineProps<{ dates: string[], bins: number[], step: number, from: number, to: number, label?: string }>()
const emit = defineEmits<{ change: [from: number, to: number] }>()
const box = ref<HTMLElement>()
const { width } = useElementSize(box)
const LEFT = 270
const PAD = 24
const HEAD = 22
const PLOT = 46
const H = HEAD + PLOT + 30
const MIN = 2
const n = computed(() => props.dates.length)
const slot = computed(() => Math.max(1, width.value - LEFT - PAD) / Math.max(1, n.value))
const edge = (i: number) => LEFT + i * slot.value
const y1 = HEAD + PLOT
const niceTop = (v: number) => { const e = 10 ** Math.floor(Math.log10(Math.max(1, v))); return [1, 2, 2.5, 5, 10].map(k => k * e).find(k => k >= v)! }
const top = computed(() => niceTop(Math.max(1, ...props.bins)))
const Y = (v: number) => y1 - (v / top.value) * PLOT
const rules = computed(() => [[0, false], [top.value / 2, true], [top.value, true]] as const)
// The line through the middle of each day, as the stage draws it: a quadratic curve through the midpoints.
const line = computed(() => {
  const p = props.bins.map((v, b) => [edge(((b + 0.5) * props.step) / 1440), Y(v)] as const)
  if (p.length < 2) return ''
  let d = `M${p[0]![0]},${p[0]![1]}`
  for (let q = 1; q < p.length - 1; q++) d += ` Q${p[q]![0]},${p[q]![1]} ${(p[q]![0] + p[q + 1]![0]) / 2},${(p[q]![1] + p[q + 1]![1]) / 2}`
  return `${d} L${p.at(-1)![0]},${p.at(-1)![1]}`
})
const area = computed(() => (line.value ? `${line.value} L${edge((props.bins.length - 0.5) * props.step / 1440)},${y1} L${edge(0.5 * props.step / 1440)},${y1} Z` : ''))
const frame = computed(() => ({ x0: edge(props.from), x1: Math.max(edge(props.from) + 4, edge(props.to + 1)) }))
const days = computed(() => props.dates.map((d, i) => ({ d, x: edge(i), mid: edge(i + 0.5), on: i >= props.from && i <= props.to })).filter((_, i) => slot.value >= 56 || i % 2 === 0))
const head = computed(() => (props.from === props.to ? fmtDay(props.dates[props.from] ?? '') : `${fmtDay(props.dates[props.from] ?? '')} – ${fmtDay(props.dates[props.to] ?? '')}`))
const headX = computed(() => Math.min(width.value - PAD - 60, Math.max(LEFT + 60, (frame.value.x0 + frame.value.x1) / 2)))

const clamp = (a: number, b: number) => {
  const size = Math.min(n.value, Math.max(MIN, b - a + 1))
  const from = Math.min(Math.max(0, a), n.value - size)
  return [from, from + size - 1] as const
}
const set = (a: number, b: number) => { const [f, t] = clamp(a, b); if (f !== props.from || t !== props.to) emit('change', f, t) }
let grab: { offset: number } | null = null
const local = (e: PointerEvent) => e.clientX - box.value!.getBoundingClientRect().left
const place = (x: number) => {
  const size = props.to - props.from + 1
  const first = (x - LEFT) / slot.value - size / 2
  set(Math.round(first), Math.round(first) + size - 1)
}
const down = (e: PointerEvent) => {
  const x = local(e)
  const { x0, x1 } = frame.value
  grab = { offset: x >= x0 && x <= x1 ? x - (x0 + x1) / 2 : 0 }
  place(x - grab.offset)
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}
const move = (e: PointerEvent) => { if (grab) place(local(e) - grab.offset) }
const up = () => { grab = null }
const wheel = (e: WheelEvent) => {
  e.preventDefault()
  const step = e.deltaY > 0 ? 1 : -1
  set(props.from - step, props.to + step)
}
</script>

<template>
  <div ref="box" class="outlet-nav" role="group" :aria-label="label" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @wheel="wheel">
    <svg :width="width" :height="H">
      <defs>
        <linearGradient id="on-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="var(--accent)" stop-opacity="0.18" />
          <stop offset="1" stop-color="var(--accent)" stop-opacity="0.02" />
        </linearGradient>
        <clipPath id="on-clip"><rect :x="frame.x0" :y="HEAD - 6" :width="Math.max(0, frame.x1 - frame.x0)" :height="PLOT + 8" /></clipPath>
      </defs>
      <g v-for="[v, dash] in rules" :key="v">
        <line :x1="LEFT" :x2="width - PAD" :y1="Math.round(Y(v)) + 0.5" :y2="Math.round(Y(v)) + 0.5" class="on-rule" :class="{ 'is-dash': dash }" />
        <text v-if="v > 0" :x="LEFT - 8" :y="Y(v)" class="on-scale">{{ fmtInt(v) }}</text>
      </g>
      <path :d="line" class="on-line" />
      <g clip-path="url(#on-clip)">
        <path :d="area" fill="url(#on-fade)" />
        <path :d="line" class="on-line is-in" />
      </g>
      <g v-for="d in days" :key="d.d">
        <line :x1="Math.round(d.x) + 0.5" :x2="Math.round(d.x) + 0.5" :y1="y1" :y2="y1 + 4" class="on-rule" />
        <text :x="d.mid" :y="y1 + 20" class="on-tick" :class="{ 'is-on': d.on }">{{ fmtDay(d.d) }}</text>
      </g>
      <text :x="headX" :y="HEAD - 10" class="on-head">{{ head }}</text>
    </svg>
  </div>
</template>
