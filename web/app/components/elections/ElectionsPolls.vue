<script setup lang="ts">
import { ELW_MAX_SPAN } from '~/composables/useElectionsWindow'
import PlegmaRing from '~/components/plegma/PlegmaRing.vue'
import type { RingMiddle, RingPart } from '~/components/plegma/PlegmaRing.vue'
import type { Tip } from '~/stores/tooltip'
// Εκλογές › Δημοσκοπήσεις: one chart, the date on the axis (a window of four months at most, dragged and zoomed, with the strip of all the years under it) and the share on the other. Every poll of the kind of the tab is a dot for each party, in the color
// of the party, with a smooth line of each party through its dots and its name at the end of the line. The scale is stretched for the small parties (the square root of the share), so they stand apart. A line for every election in the window,
// with the result of each party on it as a bar with its percentage (the votes are also in the tooltip of the line). Pointing at a dot lights the dots of that company; the rings at the right count the polls of the window.
const props = defineProps<{ data: ElwData, picked: string[] }>()
const { t } = useI18n()
const tooltip = useTooltipStore()
const { pollTip, scandalTip } = useElectionsTip()
const M = { l: 46, r: 176, t: 40, b: 84 }
const IN = { t: 12, b: 8 }
interface Spot { id: string, px: number, py: number, key: string, poll: ElwPoll }
const hover = ref<Spot | null>(null)
const focus = ref<string | null>(null)
// A company and one of its outlets, pointed at in the second ring.
const focusPair = ref<{ c: string, o: string } | null>(null)
// An ownership group (or the polls with none: '\u0000'), pointed at in the third ring.
const focusGroup = ref<string | null>(null)
const NONE = '\u0000'
// The window opens on the last four months (a company polls about once a month; all of them together every three days); the strip below goes to the earlier ones.
const lastPoll = props.data.polls.reduce((m, p) => Math.max(m, elwDay(p.to)), 0)
const win = useElectionsWindow(M, () => { hover.value = null; focus.value = null; focusPair.value = null; focusGroup.value = null }, { from: lastPoll + 10 - ELW_MAX_SPAN, to: lastPoll + 10 })
const { box, svgEl, W, H, CW, x, inside, dragging, ticks, electionLabel, span } = win

const inWindow = (day: number) => day >= win.view.value.from && day <= win.view.value.to
const polls = computed(() => props.data.polls)
const seen = computed(() => polls.value.filter(p => inWindow(elwDay(p.to))))
const top = computed(() => {
  let m = 0
  for (const p of seen.value) for (const k of props.picked) m = Math.max(m, elwValue(p, k) ?? 0)
  return Math.max(10, Math.ceil((m + 1) / 5) * 5)
})
const y = (v: number) => IN.t + (1 - Math.sqrt(Math.max(0, v) / top.value)) * (H.value - IN.t - IN.b)
// The ticks of the stretched scale: 0, 1, 2, 3, 5, 8, 10 and every 5 after, as many as stand 22 px apart.
const yTicks = computed(() => {
  const out: number[] = []
  for (const v of [0, 1, 2, 3, 5, 8, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60]) if (v <= top.value && (!out.length || y(out[out.length - 1]!) - y(v) >= 22)) out.push(v)
  return out
})

// The polls of the window that name a picked party, by company: the ring at the right, which follows the window (drag, wheel, strip).
const shownPolls = computed(() => seen.value.filter(p => props.picked.some(k => elwValue(p, k) !== undefined)))
const ringParts = computed<RingPart[]>(() => {
  const by = new Map<string, number>()
  for (const p of shownPolls.value) by.set(p.pollster, (by.get(p.pollster) ?? 0) + 1)
  const list = [...by].sort((a, b) => b[1] - a[1])
  return list.map(([name, n], i) => ({ key: name, name, group: null, n, color: `color-mix(in srgb, var(--ink) ${Math.round(70 - 45 * i / Math.max(1, list.length - 1))}%, var(--surface-page))` }))
})
const ringMiddle = computed<RingMiddle>(() => ({ big: String(shownPolls.value.length), bigCap: t('elw.ring.polls'), line: '', cap: '' }))
const ringPointed = (p: RingPart): RingMiddle => ({ big: String(p.n), bigCap: t('elw.ring.polls'), line: p.name, cap: `${Math.round(p.n / Math.max(1, shownPolls.value.length) * 100)}%` })
const onRing = (p: RingPart | null) => { focus.value = p?.key ?? null; focusPair.value = null }
// The second ring: the outlets the polls of the window were made for, an arc for each outlet of each company, in the shade of its company and next to the arcs of the same company.
const outletName = (o: string) => (o === ELW_SELF ? t('elw.ring.self') : o)
const outletParts = computed<RingPart[]>(() => {
  const by = new Map<string, { c: string, o: string, n: number }>()
  for (const p of shownPolls.value) {
    const o = elwOutlet(p)
    if (!o) continue
    const key = `${p.pollster}\u0000${o}`
    const e = by.get(key) ?? { c: p.pollster, o, n: 0 }
    e.n++
    by.set(key, e)
  }
  const rank = new Map(ringParts.value.map((r, i) => [r.key, i]))
  return [...by].sort((a, b) => (rank.get(a[1].c)! - rank.get(b[1].c)!) || b[1].n - a[1].n)
    .map(([key, e]) => ({ key, name: outletName(e.o), group: e.c, n: e.n, color: ringParts.value[rank.get(e.c)!]!.color }))
})
const outletMiddle = computed<RingMiddle>(() => ({ big: String(new Set(outletParts.value.map(p => p.name)).size), bigCap: t('elw.ring.outlet'), line: '', cap: '' }))
const outletPointed = (p: RingPart): RingMiddle => ({ big: String(p.n), bigCap: t('elw.ring.polls'), line: p.name, cap: p.group ?? '' })
const onOutlet = (p: RingPart | null) => { focus.value = null; focusPair.value = p ? { c: p.group!, o: p.key.split('\u0000')[1]! } : null }
// The third ring: the ownership groups of those outlets (the polls of an outlet with no group in our data are one thin dashed arc).
const INDEPENDENT = 'independent'
const groupName = (g: string) => (g === INDEPENDENT ? t('elw.ring.independent') : shortName(g))
const groupNames = computed(() => [...new Set(shownPolls.value.flatMap(p => (p.g ? [p.g] : [])))].filter(g => g !== INDEPENDENT))
const groupColor = computed(() => groupColors(groupNames.value.map(name => ({ name }))))
const groupParts = computed<RingPart[]>(() => {
  const by = new Map<string, number>()
  for (const p of shownPolls.value) { const g = p.g ?? NONE; by.set(g, (by.get(g) ?? 0) + 1) }
  const list = [...by].filter(([g]) => g !== NONE).sort((a, b) => b[1] - a[1]).map(([g, n]) => ({ key: g, name: groupName(g), group: g, n, color: g === INDEPENDENT ? 'color-mix(in srgb, var(--ink) 35%, var(--surface-page))' : groupColor.value.get(g) ?? NO_GROUP }) as RingPart)
  return by.has(NONE) ? [...list, { key: NONE, name: t('elw.ring.nogroup'), group: null, n: by.get(NONE)!, color: NO_GROUP, silent: true }] : list
})
const groupMiddle = computed<RingMiddle>(() => ({ big: String(groupParts.value.filter(p => p.key !== NONE).length), bigCap: t('elw.ring.group'), line: '', cap: '' }))
const groupPointed = (p: RingPart): RingMiddle => ({ big: String(p.n), bigCap: t('elw.ring.polls'), line: p.name, cap: '' })
const onGroup = (p: RingPart | null) => { focus.value = null; focusPair.value = null; focusGroup.value = p?.key ?? null }
const anyFocus = computed(() => !!focus.value || !!focusPair.value || focusGroup.value !== null)
const isLit = (p: ElwPoll) => (focusGroup.value !== null ? (p.g ?? NONE) === focusGroup.value : focus.value ? p.pollster === focus.value : !!focusPair.value && p.pollster === focusPair.value.c && elwOutlet(p) === focusPair.value.o)

// The line of each picked party: a smooth curve through its dots (the polls of one day are one point, their mean), drawn on past the window so it does not stop at its edge. Its value at the right edge is where the name stands.
const trends = computed(() => {
  const to = win.view.value.to
  return props.picked.map((key) => {
    const byDay = new Map<number, number[]>()
    for (const p of polls.value) {
      const v = elwValue(p, key)
      if (v !== undefined) byDay.set(elwDay(p.to), [...(byDay.get(elwDay(p.to)) ?? []), v])
    }
    const pts = [...byDay].sort((a, b) => a[0] - b[0]).map(([day, vs]) => ({ day, v: vs.reduce((m, v) => m + v, 0) / vs.length }))
    // A line breaks where the party has no poll for two months.
    const parts: { day: number, v: number }[][] = []
    for (const q of pts) { const cur = parts[parts.length - 1]; if (cur && q.day - cur[cur.length - 1]!.day <= 60) cur.push(q); else parts.push([q]) }
    const before = pts.filter(q => q.day <= to).pop()
    const after = pts.find(q => q.day > to)
    const end = !before || before.day < win.view.value.from ? null : after && after.day - before.day <= 60 ? before.v + (after.v - before.v) * (to - before.day) / (after.day - before.day) : before.v
    return { key, d: parts.map(g => elwSmooth(g.map(q => ({ x: x(q.day), y: y(q.v) })))).join(''), end }
  })
})
const lines = trends

// The name of the company along a vertical line at each poll (not closer than 12 px to the one before).
const labels = computed(() => {
  let last = -99
  return [...shownPolls.value].sort((a, b) => elwDay(a.to) - elwDay(b.to)).flatMap((p) => {
    const px = x(elwDay(p.to))
    if (!inside(px, -2) || px - last < 12) return []
    last = px
    return [{ id: p.id, px, name: p.pollster, poll: p }]
  })
})

const dots = computed(() => seen.value.flatMap(p => props.picked.flatMap((key) => {
  const v = elwValue(p, key)
  return v !== undefined && inside(x(elwDay(p.to)), 6) ? [{ id: `${p.id}:${key}`, px: x(elwDay(p.to)), py: y(v), key, poll: p } as Spot] : []
})))
// The names of the parties at the right of the chart, at the median of their polls in the window, a line apart at least.
const GAP = 12.5
// Labels (sorted from the top) moved apart until each stands `gap` px under the one before, and inside the plot.
function spread<T extends { ty: number }>(list: T[], gap: number) {
  const from = IN.t + 6
  const to = H.value - IN.b
  for (let it = 0; it < 80; it++) {
    for (let k = 1; k < list.length; k++) {
      const g = list[k]!.ty - list[k - 1]!.ty
      if (g < gap) { const d = (gap - g) / 2; list[k - 1]!.ty -= d; list[k]!.ty += d }
    }
    if (list.length) { list[0]!.ty = Math.max(from, list[0]!.ty); list[list.length - 1]!.ty = Math.min(to, list[list.length - 1]!.ty) }
  }
  return list
}
const names = computed(() => {
  const list = trends.value.flatMap(l => (l.end === null ? [] : [{ key: l.key, v: l.end, py: y(l.end), ty: y(l.end) }])).sort((a, b) => a.py - b.py)
  return spread(list, GAP)
})

const inWin = computed(() => props.data.elections.filter(e => inside(x(elwDay(e.date)), 2)))
// The affairs of the window: a dashed line each, and a small square at its top that tells about it and opens its source.
// Squares closer than 14 px to the one before go one row down.
const affairs = computed(() => {
  const ends: number[] = []
  return (props.data.scandals ?? []).filter(s => inside(x(elwDay(s.date)), 2)).map((s) => {
    const px = x(elwDay(s.date))
    const row = ends.findIndex(e => px - e >= 14)
    const r = row < 0 ? ends.length : row
    ends[r] = px
    return { s, px, row: r }
  })
})
const affairOn = (s: ElwScandal, e: PointerEvent) => tooltip.show(scandalTip(s), e)
const affairPin = (s: ElwScandal, e: MouseEvent) => tooltip.pin(scandalTip(s), e)
// The result of each picked party on the line of an election, with its percentage next to the bar.
const marks = computed(() => inWin.value.flatMap(e => spread(props.picked.flatMap(k => e.results[k] === undefined ? [] : [{ id: `${e.id}:${k}`, px: x(elwDay(e.date)), py: y(e.results[k]!), ty: y(e.results[k]!), key: k, v: e.results[k]! }]).sort((a, b) => a.py - b.py), 11.5)))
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
  const election = best ? null : inWin.value.find(e2 => Math.abs(x(elwDay(e2.date)) - mxp) < 6) ?? null
  return { dot: best, election, affair: best || election ? null : affairs.value.find(a => Math.abs(a.px - mxp) < 5)?.s ?? null }
}
const move = (e: PointerEvent) => {
  if (win.dragMove(e)) return
  const { dot, election, affair } = near(e)
  hover.value = dot
  focus.value = dot?.poll.pollster ?? null
  focusPair.value = null
  focusGroup.value = null
  if (dot) tooltip.show(pollTip(dot.poll, dot.key), e)
  else if (election) tooltip.show(electionTip(election), e)
  else if (affair) tooltip.show(scandalTip(affair), e)
  else tooltip.hide()
}
const leave = () => { if (dragging.value) return; hover.value = null; focus.value = null; focusPair.value = null; focusGroup.value = null; tooltip.hide() }
const fade = (p: ElwPoll) => (anyFocus.value && !isLit(p) ? 0.1 : 0.9)
</script>

<template>
  <div class="elw-time">
    <div class="elw-canvas is-stack" :class="{ 'is-dragging': dragging }">
      <svg :width="W" :height="M.t" class="elw-head">
        <g v-for="a in affairs" :key="a.s.id" class="elw-affair-mark" tabindex="0" role="button" :aria-label="a.s.title.el" @pointerenter="affairOn(a.s, $event)" @pointerleave="tooltip.hide()" @click="affairPin(a.s, $event)" @keydown.enter="affairPin(a.s, $event as unknown as MouseEvent)">
          <rect :x="a.px - 6" :y="3 + a.row * 14" width="12" height="12" rx="3" :class="{ 'is-unconfirmed': !a.s.confirmed }" />
          <path :d="`M${a.px} ${6.5 + a.row * 14}v3.5M${a.px} ${11.6 + a.row * 14}v.6`" />
        </g>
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
          <g class="elw-affairs">
            <line v-for="a in affairs" :key="a.s.id" :class="{ 'is-unconfirmed': !a.s.confirmed }" :x1="a.px" :x2="a.px" :y1="0" :y2="H" />
          </g>
          <g class="elw-poll-names">
            <g v-for="l in labels" :key="l.id" :opacity="anyFocus && !isLit(l.poll) ? 0.15 : 1">
              <line :x1="l.px" :x2="l.px" :y1="H - IN.b" :y2="H - IN.b - 8" />
              <text :transform="`translate(${l.px + 3.5} ${H - IN.b - 10}) rotate(-90)`" :font-weight="isLit(l.poll) ? 700 : 400">{{ l.name }}</text>
            </g>
          </g>
          <g clip-path="url(#elw-plot)" class="elw-party-lines">
            <path v-for="l in lines" :key="l.key" :d="l.d" :stroke="elwColor(l.key)" />
          </g>
          <g clip-path="url(#elw-plot)" class="elw-dots">
            <circle v-for="s in dots" :key="s.id" :cx="s.px" :cy="s.py" :r="hover?.id === s.id ? 6 : isLit(s.poll) ? 4.6 : 3.6" :fill="elwColor(s.key)" :opacity="fade(s.poll)" :stroke="isLit(s.poll) ? 'var(--ink)' : 'var(--surface-page)'" />
          </g>
          <g class="elw-results">
            <template v-for="m in marks" :key="m.id">
              <line :x1="m.px" :x2="m.px + 34" :y1="m.py" :y2="m.py" :stroke="elwColor(m.key)" stroke-width="3" stroke-linecap="round" />
              <text class="elw-result-pct" :x="m.px + 39" :y="m.ty + 3.5" :fill="elwColor(m.key)">{{ fmtDec(m.v) }}</text>
            </template>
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
      <h3 class="plegma-view-title">{{ t('elw.ring.title') }}</h3>
      <div class="elw-map-ringbox"><PlegmaRing :min-r="36" :max-r="54" :parts="ringParts" :middle="ringMiddle" :pointed="ringPointed" @hover="onRing" /></div>
      <ul class="elw-map-legend is-column">
        <li v-for="p in ringParts" :key="p.key" :class="{ 'is-on': focus === p.key }" @pointerenter="focus = p.key" @pointerleave="focus = null"><i class="elw-dot" :style="{ background: p.color }" />{{ p.name }} <b>{{ p.n }}</b></li>
      </ul>
      <h3 class="plegma-view-title">{{ t('elw.ring.outlets') }}</h3>
      <div class="elw-map-ringbox"><PlegmaRing :sorted="false" :min-r="36" :max-r="54" :parts="outletParts" :middle="outletMiddle" :pointed="outletPointed" @hover="onOutlet" /></div>
      <ul class="elw-map-legend is-column">
        <li v-for="p in outletParts" :key="p.key" :class="{ 'is-on': focusPair?.c === p.group && focusPair?.o === p.key.split('\u0000')[1] }" @pointerenter="focusPair = { c: p.group!, o: p.key.split('\u0000')[1]! }; focus = null" @pointerleave="focusPair = null"><i class="elw-dot" :style="{ background: p.color }" />{{ p.name }} <small>{{ p.group }}</small> <b>{{ p.n }}</b></li>
      </ul>
      <h3 class="plegma-view-title">{{ t('elw.ring.groups') }}</h3>
      <div class="elw-map-ringbox"><PlegmaRing :sorted="false" :min-r="36" :max-r="54" :parts="groupParts" :middle="groupMiddle" :pointed="groupPointed" @hover="onGroup" /></div>
      <ul class="elw-map-legend is-column">
        <li v-for="p in groupParts" :key="p.key" :class="{ 'is-on': focusGroup === p.key }" @pointerenter="focusGroup = p.key; focus = null; focusPair = null" @pointerleave="focusGroup = null"><i class="elw-dot" :style="{ background: p.color }" />{{ p.name }} <b>{{ p.n }}</b></li>
      </ul>
    </aside>
  </div>
</template>
