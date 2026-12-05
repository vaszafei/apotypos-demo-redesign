<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
import { UN_VIEW_WIDE, UN_VIEW_STAGE } from '~/utils/un-hall'
import type { Tip } from '~/stores/tooltip'

// The Plegma of Αναλύσεις › ΟΗΕ: a dot for each of the 192 countries, in the seats of the hall of the General Assembly. A tab asks for another arrangement (the topics, who attacked whom, who named Greece and Cyprus) and the dots move there
// from left to right, then the curves draw in. The hall is drawn, not measured: the order of the seats is the UN's, the rows and aisles are schematic (the note under the plan says so).
const props = defineProps<{
  countries: UnCountry[]
  seats: Map<string, UnSeat>
  tab: UnTab
  // The page of Παλαιστίνη–Ισραήλ: the dots grow with their minutes on the topic, and the arrangement is the attackers of Israel.
  israel?: boolean
  region: string | null
  active?: boolean
  // The speeches (the tooltip of a dot tells about its speech) and the country in focus (hovered or picked in the hall or in the list): its dot gets a ring.
  speeches?: UnSpeech[]
  focus?: string | null
  // The countries that stay lit (the region and the day picked); null: all.
  visible?: Set<string> | null
  // The attacks tab: how the countries that attacked more than once are grouped. Not set: the old arrangement in the seats.
  attackBy?: UnAttackBy
  // The hall and the attacks of the page of the speeches share one plan, so a tab moves the dots without changing the view. The names of the countries on their seats are left out when names is false.
  stage?: boolean
  // Which side of the attacks the pointer is on, in the other plegma too: 'from' a country that attacked, 'to' a target.
  focusSide?: 'from' | 'to'
  // The topics picked: the lanes of the others dim in the speakers plegma.
  topics?: Set<string> | null
  // The countries picked on the page: the hall names them, each beside its seat.
  named?: Set<string> | null
  names?: boolean
}>()
const emit = defineEmits<{ hover: [country: string | null, side?: 'from' | 'to'] }>()
const { t, te, locale } = useI18n()
const { speechTip } = useUnTip()
const tooltip = useTooltipStore()
const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')

// The data has the English names; a Greek page shows the Greek name of a country, and of a topic when it has one (a cluster of the others is «Άλλα»).
const nameOf = (country: string) => (locale.value === 'el' ? UN_COUNTRY_EL[country] ?? country : country)
const topicName = (key: string) => (key === '*' ? t('un.other') : locale.value === 'el' && te(`un.topic.${key}`) ? t(`un.topic.${key}`) : key)
const dayName = (d: string) => new Intl.DateTimeFormat(locale.value, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8)))
const groupName = (key: string) => (te(`un.group.${key}`) ? t(`un.group.${key}`) : t(`un.region.${key}`).replace(/ (&|και) .*$/, ''))
const input = computed<UnLayoutInput>(() => ({ countries: props.countries, seats: props.seats, nameOf, clusterName: topicName, firstSeat: t('un.hall.first'), attackBy: props.israel ? undefined : props.attackBy, groupName, dayName, stage: props.stage }))
const maxMinutes = computed(() => Math.max(...props.countries.map(c => c.israelMinutes), 1))
const layout = computed(() => (props.israel && props.tab === 'attacks' ? unIsraelLayout(input.value) : unLayout(props.tab, input.value)))
const base = computed(() => unHallLayout(input.value))
// The plan each arrangement is drawn on: the hall alone starts under its wall, the speakers on their branches have a wider one.
const view = computed(() => (props.israel ? UN_VIEW : props.stage && (props.tab === 'hall' || props.tab === 'attacks') ? UN_VIEW_STAGE : props.tab === 'branches' ? (layout.value.view ?? UN_VIEW_WIDE) : props.tab === 'speakers' ? UN_VIEW_WIDE : props.tab === 'hall' ? UN_VIEW_HALL : UN_VIEW))
const lines = computed(() => unHallLines(props.seats))
const arranged = (to: UnLayout): UnLayout => (props.names === false && to.hall ? { ...to, labels: [] } : to)
const hallOpacity = computed(() => (layout.value.hall ? 1 : 0))

const dust = (() => {
  let seed = 7
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  return Array.from({ length: 420 }, () => ({ x: UN_VIEW.x + rnd() * UN_VIEW_WIDE.w, y: UN_VIEW.y + rnd() * UN_VIEW.h, r: 0.8 + rnd() * 1.1, c: ['var(--cat-0)', 'var(--cat-1)', 'var(--cat-2)', 'var(--cat-3)', 'var(--cat-4)', 'var(--cat-5)'][Math.floor(rnd() * 6)]!, o: 0.1 + rnd() * 0.16 }))
})()

// Each dot lives at (x, y, r, o) and moves to the place of the layout of the tab: left to right, one second each, a little later for the ones on the right.
interface Dot { c: UnCountry, x: number, y: number, r: number, o: number, from: UnPlace & { r: number, o: number }, to: UnPlace & { r: number, o: number }, delay: number }
const radiusOf = (c: UnCountry) => unRadius(c, !!props.israel, maxMinutes.value)
const opacityOf = (c: UnCountry) => unOpacity(c, !!props.israel)
const dots: Dot[] = props.countries.map((c) => {
  const s = props.seats.get(c.name)!
  const st = { x: s.x, y: s.y, r: radiusOf(c), o: opacityOf(c) }
  return { c, ...st, from: st, to: st, delay: 0 }
})
const circles = ref<SVGCircleElement[]>([])
const paint = (d: Dot, i: number) => {
  const e = circles.value[i]
  if (!e) return
  e.setAttribute('cx', d.x.toFixed(1)); e.setAttribute('cy', d.y.toFixed(1)); e.setAttribute('r', Math.max(0, d.r).toFixed(2)); e.setAttribute('opacity', d.o.toFixed(2))
}
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
let raf = 0
let started = 0
const frame = (now: number) => {
  let more = false
  dots.forEach((d, i) => {
    const t = Math.min(1, Math.max(0, (now - started - d.delay) / 1000))
    const k = ease(t)
    d.x = d.from.x + (d.to.x - d.from.x) * k
    d.y = d.from.y + (d.to.y - d.from.y) * k
    d.r = d.from.r + (d.to.r - d.from.r) * k
    d.o = d.from.o + (d.to.o - d.from.o) * k
    if (t < 1) more = true
    paint(d, i)
  })
  raf = more ? requestAnimationFrame(frame) : 0
}

// The curves and the labels of the arrangement: they leave first, and the new ones come after the dots have moved (0.9 s).
const shown = shallowRef<UnLayout>(arranged(base.value))
const drawn = ref(true)
let timer: ReturnType<typeof setTimeout> | undefined
const go = (to: UnLayout, first = false) => {
  const order = [...dots].sort((a, b) => props.seats.get(a.c.name)!.angle - props.seats.get(b.c.name)!.angle).map(d => d.c.name)
  dots.forEach((d) => {
    const p = to.pos.get(d.c.name)!
    d.from = { x: d.x, y: d.y, r: d.r, o: d.o }
    d.to = { x: p.x, y: p.y, r: p.r ?? radiusOf(d.c), o: p.o ?? opacityOf(d.c) }
    d.delay = reduced.value ? 0 : order.indexOf(d.c.name) / dots.length * 380
  })
  clearTimeout(timer)
  if (reduced.value || first) {
    dots.forEach((d, i) => { d.x = d.to.x; d.y = d.to.y; d.r = d.to.r; d.o = d.to.o; paint(d, i) })
    shown.value = arranged(to)
    drawn.value = true
    return
  }
  drawn.value = false
  cancelAnimationFrame(raf)
  started = performance.now()
  raf = requestAnimationFrame(frame)
  timer = setTimeout(() => { shown.value = arranged(to); drawn.value = false; nextTick(() => requestAnimationFrame(() => { drawn.value = true })) }, 900)
}
onMounted(() => go(layout.value, true))
watch(layout, to => go(to))
onBeforeUnmount(() => { cancelAnimationFrame(raf); clearTimeout(timer) })

// A speaker in focus keeps its curves lit and the others fade.
// The pointer on a country of the left shows its own attacks; on a target at the right, the attacks it received.
const side = computed(() => props.focusSide ?? 'from')
const isMine = (e: UnEdge) => (side.value === 'to' ? e.to === props.focus : e.country === props.focus)
const edgeOpacity = (e: UnEdge) => (props.focus && e.country ? (props.tab === 'branches' ? 0.04 : isMine(e) ? 0.85 : 0.04) : props.region && e.region && e.region !== props.region ? 0.04 : props.visible && e.country && !props.visible.has(e.country) ? 0.04 : e.o)
// The name of the country the pointer is on, beside its dot, when the attacks do not name it already.
const focusLabel = computed(() => {
  if (!props.focus || props.tab !== 'attacks' || !props.stage || side.value !== 'from') return null
  const p = layout.value.pos.get(props.focus)
  if (!p || p.o === 0 || layout.value.labels.some(l => l.text === nameOf(props.focus!))) return null
  return { x: p.x - (p.r ?? 3) - 7, y: p.y + 4, text: nameOf(props.focus) }
})
// The names of the layout, but the ones the name of the country in focus would cover.
const labelsShown = computed(() => (focusLabel.value ? shown.value.labels.filter(l => !(l.anchor === 'end' && Math.abs(l.y - focusLabel.value!.y) < 11 && Math.abs(l.x - focusLabel.value!.x) < 140)) : shown.value.labels))
const byName = computed(() => new Map(props.countries.map(c => [c.name, c])))
// In the speakers plegma and the hall, no line is drawn: from a country, the countries it attacked light up and are named; from a target, the countries that attacked it.
const attackersOf = computed(() => (props.focus ? props.countries.filter(c => c.attacks.some(([to]) => to === props.focus)).map(c => c.name) : []))
const branchCurves = computed(() => {
  if (props.tab !== 'branches' || !props.focus) return []
  if (side.value === 'to') return []
  const a = layout.value.pos.get(props.focus)
  if (!a) return []
  return (byName.value.get(props.focus)?.attacks ?? []).flatMap(([to, n]) => {
    const b = layout.value.pos.get(to)
    if (!b) return []
    return [{ d: `M${a.x.toFixed(1)} ${a.y.toFixed(1)} L${b.x.toFixed(1)} ${b.y.toFixed(1)}`, w: 1 + n * 0.45, text: nameOf(to), x: b.x + 8, y: b.y + 3.5 }]
  })
})
// The names beside the rings, each in the first place where it does not cover another: to the right of its ring, to the left, then a line above or under.
const branchNames = computed(() => {
  if (props.tab !== 'branches' || !props.focus) return []
  const wanted = side.value === 'from'
    ? branchCurves.value.map(c => ({ at: { x: c.x - 8, y: c.y - 3.5 }, text: c.text }))
    : attackersOf.value.flatMap((name) => { const a = layout.value.pos.get(name); return a ? [{ at: a, text: nameOf(name) }] : [] })
  const placed: { x0: number, x1: number, y: number }[] = []
  const free = (x0: number, x1: number, y: number) => !placed.some(b => Math.abs(b.y - y) < 10.5 && x0 < b.x1 && x1 > b.x0)
  return wanted.sort((a, b) => a.at.y - b.at.y || a.at.x - b.at.x).map(({ at, text }) => {
    const w = text.length * 6.4
    const tries = [[8, 0], [-8, 0], [8, -11], [-8, -11], [8, 11], [-8, 11], [8, -22], [8, 22]] as const
    const [dx, dy] = tries.find(([dx, dy]) => free(dx > 0 ? at.x + dx : at.x + dx - w, dx > 0 ? at.x + dx + w : at.x + dx, at.y + dy)) ?? tries[0]
    const x0 = dx > 0 ? at.x + dx : at.x + dx - w
    placed.push({ x0, x1: x0 + w, y: at.y + dy })
    return { x: at.x + dx, y: at.y + dy + 3.5, text, end: dx < 0 }
  })
})
const branchFocus = computed(() => {
  const a = props.tab === 'branches' && props.focus && side.value === 'from' ? layout.value.pos.get(props.focus) : null
  return a ? { x: a.x + 8, y: a.y + 3.5, text: nameOf(props.focus!) } : null
})
// The names of the countries picked, beside their seats in the hall: each in the first place where it covers no other name (above, under, right, left).
const hallNames = computed(() => {
  if (props.tab !== 'hall' || !props.named || props.named.size > 40) return []
  const wanted = [...props.named].flatMap((name) => { const a = layout.value.pos.get(name); return a ? [{ at: a, text: nameOf(name) }] : [] })
  const placed: { x0: number, x1: number, y: number }[] = []
  const free = (x0: number, x1: number, y: number) => !placed.some(b => Math.abs(b.y - y) < 11 && x0 < b.x1 && x1 > b.x0)
  return wanted.sort((a, b) => a.at.y - b.at.y || a.at.x - b.at.x).map(({ at, text }) => {
    const w = text.length * 6.3
    const tries = [[0, -9, 'middle'], [0, 15, 'middle'], [9, 3, 'start'], [-9, 3, 'end'], [0, -20, 'middle'], [0, 26, 'middle']] as const
    const spans = ([dx, dy, anchor]: readonly [number, number, string]) => { const x = at.x + dx; const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'start' ? x : x - w; return [x0, x0 + w, at.y + dy] as const }
    const pick = tries.find(t => free(...spans(t))) ?? tries[0]
    const [x0, x1, y] = spans(pick)
    placed.push({ x0, x1, y })
    return { x: at.x + pick[0], y: y + 3.5, text, anchor: pick[2] }
  })
})
// In the hall, the country in focus draws its attacks: a curve from its seat to the seat of each country it attacked, and their names.
const hoverTargets = computed(() => (props.tab === 'hall' && props.stage && props.focus ? byName.value.get(props.focus)?.attacks ?? [] : []))
const hoverCurves = computed(() => {
  const from = props.seats.get(props.focus ?? '')
  if (!from || !hoverTargets.value.length) return []
  const a = { x: from.x, y: from.y }
  return hoverTargets.value.flatMap(([to, n]) => {
    const seat = props.seats.get(to)
    if (!seat) return []
    const b = { x: seat.x, y: seat.y }
    return [{ d: `M${a.x.toFixed(1)} ${a.y.toFixed(1)} L${b.x.toFixed(1)} ${b.y.toFixed(1)}`, w: 0.9 + n * 0.4, text: nameOf(to), x: b.x - 7, y: b.y + 4 }]
  })
})
// On the attacks, a country in focus keeps lit what its side of the plegma shows: from the left, itself and the ones it attacked; from the right, the target and the ones that attacked it.
const lit = computed(() => {
  if (props.tab === 'branches' && props.focus) return { dots: side.value === 'to' ? new Set(attackersOf.value) : new Set([props.focus, ...(byName.value.get(props.focus)?.attacks ?? []).map(([to]) => to)]), nodes: new Set<string>() }
  if (props.tab === 'hall' && props.stage && props.focus && hoverTargets.value.length) return { dots: new Set([props.focus, ...hoverTargets.value.map(([to]) => to)]), nodes: new Set<string>() }
  if (!props.focus || props.tab !== 'attacks') return null
  const dots = new Set<string>()
  const nodes = new Set<string>()
  if (side.value === 'to') { nodes.add(props.focus); for (const e of shown.value.edges) if (e.to === props.focus && e.country) dots.add(e.country) }
  else { dots.add(props.focus); for (const e of shown.value.edges) if (e.country === props.focus && e.to) nodes.add(e.to) }
  return { dots, nodes }
})
const dim = (c: UnCountry) => ((props.region && c.region !== props.region) || (props.visible && !props.visible.has(c.name)) || (lit.value && !lit.value.dots.has(c.name)) ? 0.15 : 1)
const dimNode = (name: string) => {
  const c = byName.value.get(name)
  if (!c) return 1
  if ((props.region && c.region !== props.region) || (lit.value && !lit.value.nodes.has(name))) return 0.15
  // With a selection and no country in focus, a target stays lit when it is picked itself or a picked country attacked it.
  if (props.visible && !lit.value && !props.visible.has(name) && !shown.value.edges.some(e => e.to === name && e.country && props.visible!.has(e.country))) return 0.15
  return 1
}
const hint = computed(() => t(props.tab === 'hall' ? (props.israel ? 'un.hint.hall.il' : 'un.hint.hall') : props.israel ? 'un.hint.attacks.il' : `un.hint.${props.tab}`))
const speechOf = computed(() => new Map((props.speeches ?? []).map(r => [r.country, r])))
const tipOf = (c: UnCountry): Tip => {
  const extra = [
    ...(props.israel ? [{ label: t('un.tip.israel'), value: fmtDec(c.israelMinutes) }] : []),
    ...(props.tab === 'attacks' && c.attacksOnIsrael ? [{ label: t('un.tip.attacksIl'), value: fmtInt(c.attacksOnIsrael) }] : [])
  ]
  const r = speechOf.value.get(c.name)
  if (r) return speechTip(r, extra)
  return { title: nameOf(c.name), rows: [{ label: t('un.tip.speaker'), value: c.speaker }, { label: t('un.tip.region'), value: t(`un.region.${c.region}`), color: unRegionColor(c.region) }, { label: t('un.tip.minutes'), value: fmtInt(Math.round(c.seconds / 60)) }, ...extra] }
}
const tip = (c: UnCountry, e: PointerEvent, from: 'from' | 'to' = 'from') => { tooltip.show(tipOf(c), e); emit('hover', c.name, from) }
const leave = () => { tooltip.hide(); emit('hover', null, 'from') }
// A click pins the tooltip beside the dot (it has the button to the speech).
const click = (c: UnCountry, e: MouseEvent) => {
  const box = (e.currentTarget as SVGCircleElement).getBoundingClientRect()
  tooltip.pin(tipOf(c), e, { x: box.left + box.width / 2, y: box.top + box.height / 2, r: box.width / 2 })
}
const ring = () => dots.forEach((d, i) => circles.value[i]?.classList.toggle('is-focus', d.c.name === props.focus && side.value === 'from'))
watch(() => [props.focus, side.value], ring)
onMounted(ring)
</script>

<template>
  <figure class="un-hall" :class="{ 'is-ready': active !== false, 'is-branches': tab === 'branches' }">
    <svg :viewBox="`${view.x} ${view.y} ${view.w} ${view.h}`" :style="{ aspectRatio: `${view.w} / ${view.h}` }" :preserveAspectRatio="tab === 'branches' ? 'xMinYMin meet' : 'xMidYMid meet'" role="img" :aria-label="t('un.hall.title')">
      <g class="un-dust"><circle v-for="(p, i) in dust" :key="i" :cx="p.x" :cy="p.y" :r="p.r" :fill="p.c" :opacity="p.o" /></g>
      <g class="un-lines" :style="{ opacity: hallOpacity }">
        <path :d="lines.wall" /><path v-for="(d, i) in lines.arcs" :key="i" :d="d" />
        <circle class="un-rostrum" :cx="lines.rostrum.x" :cy="lines.rostrum.y" r="9" /><circle class="un-rostrum-ring" :cx="lines.rostrum.x" :cy="lines.rostrum.y" r="14" />
        <text class="un-label" :x="lines.rostrum.x" :y="lines.rostrum.y + 32" text-anchor="middle">{{ t('un.hall.rostrum') }}</text>
      </g>
      <g class="un-edges">
        <path v-for="(e, i) in shown.edges" :key="`${tab}${i}`" class="un-edge" :class="{ 'is-in': drawn }" :d="e.d" pathLength="1" :stroke="e.color" :stroke-width="e.country && focus && isMine(e) ? e.w + 0.8 : e.w" :opacity="edgeOpacity(e)" />
      </g>
      <g class="un-hover-edges">
      </g>
      <g class="un-dots">
        <circle
          v-for="(d, i) in dots" :ref="el => { if (el) circles[i] = el as SVGCircleElement }" :key="d.c.name" :fill="unRegionColor(d.c.region)" :fill-opacity="dim(d.c)" :style="tab === 'branches' ? { fill: 'var(--surface-page)', stroke: unRegionColor(d.c.region), strokeWidth: '1.2px', strokeOpacity: dim(d.c) } : undefined"
          @pointermove="e => tip(d.c, e)" @pointerleave="leave" @click="e => click(d.c, e)"
        />
      </g>
      <g class="un-nodes" :class="{ 'is-in': drawn }">
        <circle
          v-for="(n, i) in shown.nodes ?? []" :key="`${tab}${i}`" :cx="n.x" :cy="n.y" :r="n.r" :fill="n.color" :class="{ 'is-node': n.country, 'is-focus': n.country && n.country === focus && side === 'to' }" :fill-opacity="n.country ? dimNode(n.country) : n.topic && topics && !topics.has(n.topic) ? 0.15 : 1"
          @pointermove="e => n.country && tip(byName.get(n.country)!, e, 'to')" @pointerleave="n.country && leave()" @click="e => n.country && click(byName.get(n.country)!, e)"
        />
      </g>
      <g class="un-labels" :class="{ 'is-in': drawn }">
        <text v-for="(l, i) in labelsShown" :key="`${tab}${i}`" class="un-label" :class="{ 'is-small': l.small }" :style="(l.region && region && l.region !== region) || (l.topic && topics && !topics.has(l.topic)) ? { opacity: 0.2 } : undefined" :x="l.x" :y="l.y" :text-anchor="l.anchor ?? (!israel && tab === 'themes' ? 'middle' : 'start')">{{ l.text }}</text>
      </g>
      <text v-for="(c, i) in hallNames" :key="`hn${i}`" class="un-label is-small un-focus-label" :x="c.x" :y="c.y" :text-anchor="c.anchor">{{ c.text }}</text>
      <text v-for="(c, i) in branchNames" :key="`bt${i}`" class="un-label is-small un-focus-label" :x="c.x" :y="c.y" :text-anchor="c.end ? 'end' : 'start'">{{ c.text }}</text>
      <text v-if="branchFocus" class="un-label is-small un-focus-label" :x="branchFocus.x" :y="branchFocus.y" text-anchor="start">{{ branchFocus.text }}</text>
      <text v-for="(c, i) in hoverCurves" :key="`ht${i}`" class="un-label is-small un-focus-label" :x="c.x" :y="c.y" text-anchor="end">{{ c.text }}</text>
      <text v-if="focusLabel" class="un-label is-small un-focus-label" :x="focusLabel.x" :y="focusLabel.y" text-anchor="end">{{ focusLabel.text }}</text>
    </svg>
    <figcaption class="un-hint">{{ hint }}</figcaption>
  </figure>
</template>
