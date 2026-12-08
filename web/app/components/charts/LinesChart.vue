<script setup lang="ts">
import { useElementSize } from '@vueuse/core'
import type { Series } from '~/types/topics'
import type { Tip } from '~/stores/tooltip'

// Dash.LinesChart of assets/dash.js, same layout and arithmetic: the names sit at the line ends where there is room, else a legend names the lines.
// band: the indexes of a period that is tinted. tall: the height on a wide card. sparse: the lines are 0 most of the time (stories), so the tooltip leaves out the lines that are 0 on the day and cuts long names.
// opacity: the opacity of the lines (1 by default). lit: the key of a line that comes forward (thicker, on top) while the others step back.
// roomy: more room for the names at the line ends (wider, further apart). With `lit` the name of that line is written in ink and bold, the others step back.
// plain: one line that the title of the card already names, so no name at its end and no legend. sqrt: the vertical axis is the square root of the value. hrefOf: the page of a line (the topic page by default).
// at: the place of each point on the axis (a number that grows, as a day count), when the points are not evenly spaced; tickLabel: the text under a point (a date by default); with `at` the labels that would touch the one before are left out.
// tipOf: what the tooltip of a day reads, instead of the values of the lines. The day under the pointer is emitted as `hover` (null when the pointer leaves).
const props = defineProps<{ dates: string[], series: Series[], caption: string, band?: { from: number, to: number }, tall?: number, sparse?: boolean, sqrt?: boolean, plain?: boolean, opacity?: number, lit?: string | null, roomy?: boolean, hrefOf?: (s: Series) => string, tipOf?: (i: number) => Tip, at?: number[], tickLabel?: (d: string) => string }>()
const emit = defineEmits<{ hover: [i: number | null] }>()
const linkOf = (s: Series) => (props.hrefOf ? props.hrefOf(s) : topicHref(s.key))
const tooltip = useTooltipStore()

const holder = ref<HTMLElement | null>(null)
const { width: measured } = useElementSize(holder)
const width = computed(() => Math.floor(measured.value) || 640)
const height = computed(() => (width.value < 520 ? (props.tall && props.plain ? props.tall : 190) : props.tall || (width.value < 640 ? 280 : 380)))
const labelled = computed(() => width.value >= 520 && !props.plain)
const long = computed(() => width.value >= 700)
const pad = computed(() => ({ top: 10, right: labelled.value ? (long.value ? (props.roomy ? 270 : 205) : 135) : 12, bottom: 24, left: 44 }))
const n = computed(() => props.dates.length)
const plotW = computed(() => width.value - pad.value.left - pad.value.right)
const plotH = computed(() => height.value - pad.value.top - pad.value.bottom)

const peak = computed(() => Math.max(...props.series.flatMap(s => s.values), 1))
const tickStep = computed(() => niceStep(peak.value / (height.value < 300 ? 4 : 6)))
const yMax = computed(() => Math.ceil(peak.value / tickStep.value) * tickStep.value)
const X = (i: number) => pad.value.left + (props.at && props.at.length === n.value && n.value > 1 ? (props.at[i]! - props.at[0]!) / Math.max(1, props.at[n.value - 1]! - props.at[0]!) : i / Math.max(n.value - 1, 1)) * plotW.value
const f = (v: number) => (props.sqrt ? Math.sqrt(v) : v)
const Y = (v: number) => pad.value.top + plotH.value - (f(v) / f(yMax.value)) * plotH.value

// The lines of the grid: every tickStep on a linear axis; on a square root axis the round values that are at least 24 px apart, from the top down, with the top and 0 always there.
const ticks = computed(() => {
  const t: number[] = []
  if (props.sqrt) {
    const round = [10, 25, 50, 100, 150, 200, 300, 500, 750, 1000, 1500, 2000, 3000, 5000].filter(v => v < yMax.value).concat(yMax.value).reverse()
    for (const v of round) if ((!t.length || Y(v) - Y(t[t.length - 1]!) >= 24) && Y(0) - Y(v) >= 24) t.push(v)
    t.push(0)
  } else for (let v = 0; v <= yMax.value; v += tickStep.value) t.push(v)
  return t
})
const xTicks = computed(() => {
  if (props.at) {
    const out: { d: string, i: number }[] = []
    for (let i = 0; i < n.value; i++) if (!out.length || X(i) - X(out[out.length - 1]!.i) >= 64) out.push({ d: props.dates[i]!, i })
    return out
  }
  const step = plotW.value / Math.max(n.value - 1, 1)
  const fit = Math.max(1, Math.ceil(72 / step))
  const every = fit > 7 ? Math.ceil(fit / 7) * 7 : fit
  const out: { d: string, i: number }[] = []
  for (let i = 0; i < n.value; i += every) out.push({ d: props.dates[i]!, i })
  return out
})
// A period inside the whole window: a tint behind the lines, at least 3 px wide, so a single day can be seen.
const bandBox = computed(() => {
  if (!props.band) return null
  const step = plotW.value / Math.max(n.value - 1, 1)
  const x0 = Math.max(pad.value.left, X(props.band.from) - step / 2)
  const x1 = Math.min(width.value - pad.value.right, X(props.band.to) + step / 2)
  return { x: x0, width: Math.max(3, x1 - x0) }
})
const paths = computed(() => {
  const list = props.series.slice().reverse().map(s => ({ s, d: smoothPath(s.values.map((v, i) => [X(i), Y(v)] as [number, number])) }))
  return props.lit ? [...list.filter(p => p.s.key !== props.lit), ...list.filter(p => p.s.key === props.lit)] : list
})

const gap = computed(() => (props.roomy ? 15 : 13))
// Where two ends are less than 13 px apart (15 when roomy) the names move apart, each by half of what is missing; the names stay inside the plot.
const ends = computed(() => {
  if (!labelled.value) return []
  const marks = props.series.map((s, i) => { const y = Y(s.values[n.value - 1] ?? 0); return { s, i, y, at: y } }).sort((a, b) => a.y - b.y)
  for (let round = 0; round < 40; round++) {
    let moved = false
    for (let k = 1; k < marks.length; k++) {
      const miss = gap.value - (marks[k]!.y - marks[k - 1]!.y)
      if (miss > 0.1) { marks[k - 1]!.y -= miss / 2; marks[k]!.y += miss / 2; moved = true }
    }
    if (!moved) break
  }
  const [lo, hi] = [pad.value.top + 4, pad.value.top + plotH.value + 4]
  for (let k = marks.length - 1; k >= 0; k--) marks[k]!.y = Math.min(marks[k]!.y, k === marks.length - 1 ? hi : marks[k + 1]!.y - gap.value)
  for (let k = 0; k < marks.length; k++) marks[k]!.y = Math.max(marks[k]!.y, k === 0 ? lo : marks[k - 1]!.y + gap.value)
  return marks
})
const maxChars = computed(() => (long.value ? (props.roomy ? 44 : 32) : 17))
// The names of the ends: the lit one is in ink and bold, the others fainter while one is lit.
const endStyle = (key: string) => (props.lit ? (key === props.lit ? 'fill: var(--ink); font-weight: 700' : 'opacity: 0.4') : undefined)
const cut = (s: string) => (s.length > maxChars.value ? `${s.slice(0, maxChars.value - 1)}…` : s)

const hover = ref<number | null>(null)
const read = (e: PointerEvent) => {
  const box = (e.currentTarget as SVGElement).ownerSVGElement!.getBoundingClientRect()
  const mx = e.clientX - box.left
  const i = props.at ? props.dates.reduce((best, _, k) => (Math.abs(X(k) - mx) < Math.abs(X(best) - mx) ? k : best), 0) : Math.max(0, Math.min(n.value - 1, Math.round(((mx - pad.value.left) / plotW.value) * (n.value - 1))))
  if (hover.value !== i) emit('hover', i)
  hover.value = i
  if (props.tipOf) { tooltip.show(props.tipOf(i), e); return }
  tooltip.show({
    title: fmtDate(props.dates[i]!),
    rows: props.series.filter(s => !props.sparse || (s.values[i] ?? 0) > 0).map(s => ({ label: props.sparse && s.name.length > 44 ? `${s.name.slice(0, 43)}…` : s.name, value: fmtInt(Math.round(s.values[i] ?? 0)), color: s.color }))
      .sort((a, b) => Number(b.value.replace(/\D/g, '')) - Number(a.value.replace(/\D/g, '')))
  }, e)
}
const leave = () => { hover.value = null; tooltip.hide(); emit('hover', null) }
</script>

<template>
  <div ref="holder" class="fit">
    <ul v-if="!labelled && !plain" class="legend">
      <li v-for="s in series" :key="s.key"><span class="swatch" :style="{ background: s.color }" />{{ s.name }}</li>
    </ul>
    <svg class="chart line-draw" :width="width" :height="height" :viewBox="`0 0 ${width} ${height}`" role="img" :aria-label="caption">
      <template v-for="v in ticks" :key="v">
        <line class="grid-line" :x1="pad.left" :x2="width - pad.right" :y1="Y(v)" :y2="Y(v)" />
        <text :x="pad.left - 6" :y="Y(v) + 4" text-anchor="end">{{ fmtInt(v) }}</text>
      </template>
      <text v-for="t in xTicks" :key="t.d" :x="X(t.i)" :y="height - 6" text-anchor="middle">{{ tickLabel ? tickLabel(t.d) : fmtDay(t.d) }}</text>
      <rect v-if="bandBox" class="line-band" :x="bandBox.x" :y="pad.top" :width="bandBox.width" :height="plotH" />
      <path v-for="p in paths" :key="p.s.key" class="line-series" :d="p.d" :stroke="p.s.color" stroke-width="1.5" :style="lit && p.s.key === lit ? 'stroke-width: 2.8px' : undefined" :stroke-opacity="lit ? (p.s.key === lit ? 1 : 0.18) : opacity ?? 1" pathLength="1" />
      <template v-for="m in ends" :key="m.s.key">
        <line v-if="Math.abs(m.y - m.at) > 6" class="line-leader" :x1="X(n - 1)" :y1="m.at" :x2="X(n - 1) + 8" :y2="m.y" :stroke="m.s.color" />
        <circle class="line-dot" :cx="X(n - 1)" :cy="m.at" :r="lit === m.s.key ? 4.5 : 3" :fill="m.s.color" :style="`--m-i: ${m.i};`" />
        <NuxtLink v-if="portedPath(linkOf(m.s))" :to="linkOf(m.s)" class="line-end-link"><title>{{ m.s.name }}</title><text class="line-end" :style="endStyle(m.s.key)" :x="X(n - 1) + 10" :y="m.y + 4">{{ cut(m.s.name) }}</text></NuxtLink>
        <a v-else-if="linkOf(m.s)" :href="linkOf(m.s)" class="line-end-link"><title>{{ m.s.name }}</title><text class="line-end" :style="endStyle(m.s.key)" :x="X(n - 1) + 10" :y="m.y + 4">{{ cut(m.s.name) }}</text></a>
        <text v-else class="line-end" :style="endStyle(m.s.key)" :x="X(n - 1) + 10" :y="m.y + 4">{{ cut(m.s.name) }}</text>
      </template>
      <line class="hover-rule" :y1="pad.top" :y2="pad.top + plotH" stroke="var(--rule)" stroke-width="1" :x1="hover !== null ? X(hover) : 0" :x2="hover !== null ? X(hover) : 0" :visibility="hover !== null ? 'visible' : 'hidden'" />
      <circle
        v-for="s in series" :key="s.key" r="3.5" :fill="s.color" stroke="var(--surface-page)" stroke-width="1.5"
        :cx="hover !== null ? X(hover) : 0" :cy="hover !== null ? Y(s.values[hover] ?? 0) : 0" :visibility="hover !== null ? 'visible' : 'hidden'"
      />
      <rect :x="pad.left" :y="pad.top" :width="plotW" :height="plotH" fill="transparent" @pointermove="read" @pointerenter="read" @pointerleave="leave" />
    </svg>
    <div class="visually-hidden">
      <table>
        <caption>{{ caption }}</caption>
        <tbody><tr v-for="s in series" :key="s.key"><th scope="row">{{ s.name }}</th><td>{{ fmtInt(Math.round(s.values[n - 1] ?? 0)) }}</td></tr></tbody>
      </table>
    </div>
  </div>
</template>
