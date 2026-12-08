<script setup lang="ts">
import { useElementSize, useWindowSize } from '@vueuse/core'
import PlegmaRing from '~/components/plegma/PlegmaRing.vue'
import type { RingMiddle, RingPart } from '~/components/plegma/PlegmaRing.vue'
import type { Tip } from '~/stores/tooltip'
import type { Series } from '~/types/topics'
// Εκλογές › Επισκόπηση: the official results on the map of Greece, laid out as the map of Αναλύσεις › ΟΗΕ › Ισραήλ–Παλαιστίνη: the country as a lattice of dots, each district its own land, and a column of rings and tables beside it.
// The layers of the map: the party that came first (stronger = it won by more), the share of one party, and the change of that share from the election before (the μεταβολή).
// A click goes into a district (an εκλογική περιφέρεια, a νομός) or into a region (one of the 13 Περιφέρειες, from the list): the column and the chart under the map then tell that place:
// its votes, the parties with their share and change, the districts of its region, its municipalities. Under the map the elections stand in time, as the days of the speeches do under theirs; a point of the chart shows that election on the map.
const props = defineProps<{ data: ElwData, map: ElwMapData }>()
const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()
const tooltip = useTooltipStore()
const W = grMap
const WORLD = W.view

const elections = computed(() => props.data.elections)
const chosen = computed(() => elections.value.find(e => e.id === route.query.e) ?? elections.value.filter(e => e.type === 'parliament').at(-1)!)
// The election a point of the chart under the pointer shows, while the pointer is on it.
const preview = ref<number | null>(null)
const election = computed(() => (preview.value !== null ? elections.value[preview.value] ?? chosen.value : chosen.value))
const layer = computed<'winner' | 'share' | 'swing'>(() => (route.query.layer === 'share' ? 'share' : route.query.layer === 'swing' ? 'swing' : 'winner'))
const party = ref(typeof route.query.party === 'string' && props.data.parties.some(p => p.key === route.query.party) ? route.query.party : 'nd')
const nav = (q: Record<string, string | undefined>) => router.replace({ query: { ...route.query, ...q } })
const dateOf = (e: ElwElection) => new Intl.DateTimeFormat(locale.value, { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(Date.parse(`${e.date}T00:00:00Z`))
const shortDate = (e: ElwElection) => `${t(`elw.election.${e.type}.short`)} ${dateOf(e)}`
const pct = (v: number) => `${fmtDec(v)}%`
const signed = (v: number) => (Math.abs(v) < 0.05 ? fmtDec(0) : fmtSigned(v))
const pp = (v: number) => `${signed(v)} ${t('elw.pp')}`
const prevName = (e: ElwElection) => t(`elw.prev.${e.prev}`)
const regionName = (id: number | null) => (id ? t(`elw.region.${id}`) : '')

// The places of the chosen election: each district with its votes, its parties by share and the one that came first; each region as the sum of its districts; the country as the sum of the districts.
interface Place { id: string, name: string, region: number | null, x: ElwVotes, ranked: [string, number, number][], win: [string, number, number] | null, turnout: number, seats: number | null, population: number | null, towns: number }
const placeOf = (id: string, name: string, x: ElwVotes, extra: Partial<Place> = {}): Place => { const ranked = elwRank(x.v, x.valid); return { id, name, region: null, x, ranked, win: ranked[0] ?? null, turnout: elwTurnout(x), seats: null, population: null, towns: 0, ...extra } }
const districts = computed(() => {
  const m = new Map<string, Place>()
  for (const [id, d] of Object.entries(props.map.districts)) {
    const x = d.e[election.value.id]
    if (!x || !W.grid[id]) continue
    m.set(id, placeOf(id, d.name, x, { region: d.region, seats: d.seats, population: d.population, towns: d.towns }))
  }
  return m
})
const regions = computed(() => {
  const m = new Map<string, Place>()
  for (const g of new Set([...districts.value.values()].map(d => d.region))) {
    if (!g) continue
    const own = [...districts.value.values()].filter(d => d.region === g)
    m.set(String(g), placeOf(String(g), regionName(g), elwSum(own.map(d => d.x)), { region: g, seats: own.reduce((s, d) => s + (d.seats ?? 0), 0), population: own.reduce((s, d) => s + (d.population ?? 0), 0), towns: own.reduce((s, d) => s + d.towns, 0) }))
  }
  return m
})
const nation = computed(() => placeOf('gr', t('elw.map.country'), { valid: election.value.valid, reg: election.value.registered, blank: election.value.blank, invalid: election.value.invalid, v: election.value.v, pvalid: election.value.pvalid, pv: election.value.pv }, { seats: election.value.type === 'parliament' ? 300 : 21, towns: Object.keys(props.map.towns).length }))

// Where the column and the chart look: the whole country, a region or a district.
const focus = ref<{ kind: 'district' | 'region', id: string } | null>(typeof route.query.d === 'string' ? { kind: 'district', id: route.query.d } : typeof route.query.r === 'string' ? { kind: 'region', id: route.query.r } : null)
const scope = computed<Place>(() => (focus.value ? (focus.value.kind === 'district' ? districts.value : regions.value).get(focus.value.id) ?? nation.value : nation.value))
const scopeRegion = computed(() => (focus.value?.kind === 'district' ? districts.value.get(focus.value.id)?.region ?? null : focus.value?.kind === 'region' ? Number(focus.value.id) : null))
const inRegion = computed(() => (scopeRegion.value ? [...districts.value.values()].filter(d => d.region === scopeRegion.value).sort((a, b) => b.x.valid - a.x.valid) : []))
const townsOf = computed(() => {
  const ids = focus.value?.kind === 'district' ? [focus.value.id] : inRegion.value.map(d => d.id)
  return Object.entries(props.map.towns).filter(([, tw]) => focus.value && ids.includes(tw.district)).flatMap(([id, tw]) => {
    const x = tw.e[election.value.id]
    return x ? [{ id, name: tw.name, x, ranked: elwRank(x.v, x.valid) }] : []
  }).sort((a, b) => b.x.valid - a.x.valid)
})
const maxShare = computed(() => Math.max(1, ...[...districts.value.values()].map(r => elwPct(r.x.v, r.x.valid, party.value))))
const maxSwing = computed(() => Math.max(1, ...[...districts.value.values()].map(r => Math.abs(elwSwing(r.x, party.value)?.pp ?? 0))))
const strength = (r: Place) => 0.45 + 0.55 * Math.min(1, Math.max(0, ((r.win?.[1] ?? 0) - 18) / 32))

// The view moves between the whole country and a place, and with the wheel and a drag.
const view = reactive({ ...WORLD })
let raf = 0
const go = (to: GrView) => {
  cancelAnimationFrame(raf)
  const from = { ...view }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { Object.assign(view, to); return }
  const t0 = performance.now()
  const step = (now: number) => {
    const k = Math.min(1, (now - t0) / 700)
    const e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2
    view.x = from.x + (to.x - from.x) * e; view.y = from.y + (to.y - from.y) * e; view.w = from.w + (to.w - from.w) * e; view.h = from.h + (to.h - from.h) * e
    if (k < 1) raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
}
onBeforeUnmount(() => cancelAnimationFrame(raf))
const { height: winH } = useWindowSize()
const MAX_HEIGHT = computed(() => Math.max(460, winH.value - 200 - 200))
const mapEl = ref<HTMLElement>()
const svgEl = ref<SVGSVGElement>()
const { width: mapWidth } = useElementSize(mapEl)
const mapW = computed(() => mapWidth.value || 800)
const px = computed(() => view.w / Math.min(mapW.value, MAX_HEIGHT.value * view.w / view.h))
const DEEPEST = 10
const scale = computed(() => WORLD.w / view.w)
const NAMES_AT = 2.4
const FETCH_AT = { fine: 1.3, deep: 3 }
const SHOW_AT = { fine: 1.8, deep: 4.2 }
const { app } = useRuntimeConfig()
const loaded = shallowReactive(new Map<GrLevelName, Record<string, number[]>>())
const asked = new Set<GrLevelName>()
const ask = (level: GrLevelName) => { if (asked.has(level)) return; asked.add(level); $fetch<Record<string, number[]>>(`${app.baseURL}assets/gr-map/${level}.json`).then(g => loaded.set(level, g)).catch(() => asked.delete(level)) }
watch(scale, () => { for (const level of ['fine', 'deep'] as const) if (scale.value > FETCH_AT[level]) ask(level) }, { immediate: true })
const atPointer = (e: { clientX: number, clientY: number }) => { const r = svgEl.value!.getBoundingClientRect(); return [view.x + (e.clientX - r.left) / r.width * view.w, view.y + (e.clientY - r.top) / r.height * view.h] as const }
const onWheel = (e: WheelEvent) => {
  e.preventDefault()
  cancelAnimationFrame(raf)
  tooltip.hide()
  const [mx, my] = atPointer(e)
  Object.assign(view, grZoomView(view, WORLD, Math.exp(-e.deltaY * (e.ctrlKey ? 0.012 : 0.0025)), mx, my, DEEPEST))
}
let drag: { x: number, y: number, vx: number, vy: number, moved: boolean } | null = null
let dragged = false
const onDown = (e: PointerEvent) => { if (e.button !== 0 || scale.value <= 1.001) return; drag = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, moved: false }; dragged = false }
const onMove = (e: PointerEvent) => {
  if (!drag) return
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y
  if (!drag.moved && Math.hypot(dx, dy) < 4) return
  if (!drag.moved) { drag.moved = true; svgEl.value?.setPointerCapture(e.pointerId); cancelAnimationFrame(raf); tooltip.hide() }
  const r = svgEl.value!.getBoundingClientRect()
  Object.assign(view, grClampView({ ...view, x: drag.vx - dx / r.width * view.w, y: drag.vy - dy / r.height * view.h }, WORLD))
}
const onUp = () => { dragged = !!drag?.moved; drag = null }
const onClickCapture = (e: MouseEvent) => { if (dragged) { e.stopPropagation(); dragged = false } }

const hovered = ref<string | null>(null)
const ringOn = ref<string | null>(null)
const regionOn = ref<number | null>(null)
const boxOfRegion = (g: number): GrView => {
  const bs = [...districts.value.values()].filter(d => d.region === g).map(d => W.mains[d.id]).filter((b): b is GrView => !!b)
  const x0 = Math.min(...bs.map(b => b.x)), y0 = Math.min(...bs.map(b => b.y)), x1 = Math.max(...bs.map(b => b.x + b.w)), y1 = Math.max(...bs.map(b => b.y + b.h))
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }
}
const toCountry = () => { focus.value = null; go(WORLD) }
const openDistrict = (id: string) => { focus.value = { kind: 'district', id }; tooltip.hide(); const m = W.mains[id]; if (m) go(grViewOf(m, WORLD)) }
const openRegion = (g: number) => { focus.value = { kind: 'region', id: String(g) }; tooltip.hide(); go(grViewOf(boxOfRegion(g), WORLD, 0.12)) }
const enter = (id: string, e: PointerEvent) => { hovered.value = id; tooltip.show(districtTip(id), e) }
const leave = () => { hovered.value = null; tooltip.hide() }
onMounted(() => { if (focus.value?.kind === 'district') openDistrict(focus.value.id); else if (focus.value) openRegion(Number(focus.value.id)) })

// The land: a path of dots for each district, from the lattice that fits the zoom (the finer ones only where the view is).
const lod = computed<'world' | GrLevelName>(() => (scale.value >= SHOW_AT.deep && loaded.has('deep') ? 'deep' : scale.value >= SHOW_AT.fine && loaded.has('fine') ? 'fine' : 'world'))
interface LandPath { id: string, d: string, p: number }
const worldLand = Object.entries(W.grid).map(([id, pts]): LandPath => ({ id, d: grDotPath(pts), p: W.pitch }))
const land = computed<LandPath[]>(() => {
  const l = lod.value
  if (l === 'world') return worldLand
  return Object.entries(loaded.get(l)!).map(([id, pts]) => ({ id, d: grDotPath(pts, view), p: W.levels[l].pitch })).filter(c => c.d)
})
const lit = (r: Place) => {
  if (regionOn.value !== null) return r.region === regionOn.value
  if (ringOn.value) return layer.value === 'winner' ? r.win?.[0] === ringOn.value : (r.x.v[ringOn.value] ?? 0) > 0
  return true
}
// The district gone into keeps its colors, the region gone into too; the others step back.
const landStyle = (id: string) => {
  const s = landColors(id)
  const r = districts.value.get(id)
  const here = !focus.value || (focus.value.kind === 'district' ? id === focus.value.id : r?.region === Number(focus.value.id))
  return here ? s : { ...s, o: s.o * 0.22 }
}
const landColors = (id: string) => {
  const r = districts.value.get(id)
  if (!r || !r.win) return { c: 'var(--ink)', o: 0.2, w: 0.5 }
  if (layer.value === 'share') return { c: elwColor(party.value), o: lit(r) ? 0.1 + 0.9 * Math.min(1, elwPct(r.x.v, r.x.valid, party.value) / maxShare.value) : 0.06, w: 0.7 }
  if (layer.value === 'swing') {
    const sw = elwSwing(r.x, party.value)
    if (!sw) return { c: 'var(--ink)', o: 0.15, w: 0.5 }
    return { c: sw.pp >= 0 ? 'var(--emph-more)' : 'var(--emph-less)', o: lit(r) ? 0.12 + 0.88 * Math.min(1, Math.abs(sw.pp) / maxSwing.value) : 0.06, w: 0.7 }
  }
  return { c: elwColor(r.win[0]), o: lit(r) ? strength(r) : 0.1, w: 0.7 }
}
const hoverLand = computed(() => land.value.filter(c => c.id === hovered.value))

// The names of the districts in view, when the map is zoomed in: each at the middle of its land, left out where it would cover another.
const names = computed(() => {
  if (scale.value < NAMES_AT && !focus.value) return []
  const u = px.value
  const placed: { x0: number, x1: number, y: number }[] = []
  return Object.entries(W.mains).flatMap(([id, b]) => {
    const r = districts.value.get(id)
    if (!r) return []
    const x = b.x + b.w / 2, y = b.y + b.h / 2
    const half = r.name.length * 3.2 * u
    if (x - half < view.x || x + half > view.x + view.w || y < view.y || y > view.y + view.h) return []
    return [{ id, text: r.name, x, y, area: b.w * b.h }]
  }).sort((a, b) => b.area - a.area).filter((n) => {
    const w = n.text.length * 6.4 * u
    const box = { x0: n.x - w / 2, x1: n.x + w / 2, y: n.y }
    if (placed.some(p => Math.abs(p.y - box.y) < 12 * u && box.x0 < p.x1 && box.x1 > p.x0)) return false
    placed.push(box)
    return true
  })
})

const districtTip = (id: string): Tip => {
  const r = districts.value.get(id)
  const d = props.map.districts[id]
  if (!r) return { title: d?.name ?? id, rows: [], note: t('elw.map.novote') }
  const sw = (k: string) => { const s = elwSwing(r.x, k); return s ? ` · ${s.isNew ? t('elw.map.new') : pp(s.pp)}` : '' }
  return {
    title: `${r.name} · ${shortDate(election.value)}`,
    rows: [
      ...r.ranked.slice(0, 4).map(([k, v]) => ({ label: t(`elw.party.${k}`), value: `${pct(v)}${sw(k)}`, color: elwColor(k) })),
      { label: t('elw.tip.valid'), value: fmtInt(r.x.valid) },
      { label: t('elw.tip.turnout'), value: pct(r.turnout) },
      ...(election.value.type === 'parliament' && r.seats ? [{ label: t('elw.map.seats'), value: fmtInt(r.seats) }] : [])
    ],
    note: regionName(r.region)
  }
}

// The rings: the votes of the place and the seats of the country. A part under the pointer lights the districts it won; a click picks the party of the layers of share and change.
const REST = '\u0000rest'
const FEW = 1.4
const short = (name: string) => (name.length > 12 ? `${name.slice(0, 11)}…` : name)
const voteParts = computed<RingPart[]>(() => {
  const main = scope.value.ranked.filter(([, v]) => v >= FEW)
  const other = scope.value.ranked.filter(([, v]) => v < FEW).reduce((s, [, v]) => s + v, 0) + elwPct(scope.value.x.v, scope.value.x.valid, 'other')
  const rest = t('elw.map.others')
  return [...main.map(([k, v]) => ({ key: k, name: t(`elw.party.${k}`), label: `${short(t(`elw.party.${k}`))} · ${pct(v)}`, group: null, n: v, color: elwColor(k) })), ...(other > 0.05 ? [{ key: REST, name: rest, label: `${rest} · ${pct(other)}`, group: null, n: other, color: 'var(--bar-track)' }] : [])]
})
const seatParts = computed<RingPart[]>(() => Object.entries(election.value.seats).sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ key: k, name: t(`elw.party.${k}`), label: `${short(t(`elw.party.${k}`))} · ${fmtInt(n)}`, group: null, n, color: elwColor(k) })))
const totalSeats = computed(() => seatParts.value.reduce((s, p) => s + p.n, 0))
const voteMiddle = computed<RingMiddle>(() => ({ big: fmtInt(scope.value.x.valid), bigCap: t('elw.tip.valid'), line: focus.value ? scope.value.name : '', cap: '' }))
const seatMiddle = computed<RingMiddle>(() => ({ big: fmtInt(totalSeats.value), bigCap: t('elw.map.seats'), line: '', cap: '' }))
const votePointed = (p: RingPart): RingMiddle => ({ big: pct(p.n), bigCap: '', line: p.name, cap: '' })
const seatPointed = (p: RingPart): RingMiddle => ({ big: fmtInt(p.n), bigCap: t('elw.map.seats'), line: p.name, cap: fmtPct(p.n / Math.max(1, totalSeats.value)) })
const onRing = (p: RingPart | null) => { ringOn.value = p && p.key !== REST ? p.key : null }
const pick = (p: RingPart) => { if (p.key !== REST) party.value = p.key }

// The tables of the column.
const partyRows = computed(() => scope.value.ranked.slice(0, 8).map(([k, v, n]) => ({ key: k, share: v, votes: n, swing: elwSwing(scope.value.x, k) })))
const facts = computed(() => {
  const s = scope.value
  return [
    { label: t('elw.fact.reg'), value: fmtInt(s.x.reg) },
    { label: t('elw.tip.turnout'), value: pct(s.turnout) },
    { label: t('elw.fact.blank'), value: fmtInt(s.x.blank + s.x.invalid) },
    ...(election.value.type === 'parliament' && s.seats ? [{ label: t('elw.map.seats'), value: fmtInt(s.seats) }] : []),
    ...(s.population ? [{ label: t('elw.fact.population'), value: fmtInt(s.population) }] : []),
    ...(s.towns ? [{ label: t('elw.fact.towns'), value: fmtInt(s.towns) }] : [])
  ]
})
const wins = computed(() => {
  const m = new Map<string, number>()
  for (const r of districts.value.values()) if (r.win) m.set(r.win[0], (m.get(r.win[0]) ?? 0) + 1)
  return [...m].sort((a, b) => b[1] - a[1])
})
const regionRows = computed(() => [...regions.value.values()].sort((a, b) => b.x.valid - a.x.valid))
const swingClass = (v: number) => (v >= 0 ? 'is-up' : 'is-down')

// Under the map: the elections in time. A line for each of the parties with at least 4.5% somewhere in the place, its share in each election.
const series = computed<Series[]>(() => {
  const at = elections.value.map((e) => {
    const f = focus.value
    if (!f) return elwSum(Object.values(props.map.districts).flatMap(d => (d.region && d.e[e.id] ? [d.e[e.id]!] : [])))
    if (f.kind === 'district') return props.map.districts[f.id]?.e[e.id]
    return elwSum(Object.values(props.map.districts).filter(d => d.region === Number(f.id) && d.e[e.id]).map(d => d.e[e.id]!))
  })
  const all = [...new Set(at.flatMap(a => (a ? Object.keys(a.v) : [])))].filter(k => k !== 'other')
  const keys = all.filter(k => at.some(a => a && elwPct(a.v, a.valid, k) >= 4.5)).sort((a, b) => Math.max(...at.map(x => (x ? elwPct(x.v, x.valid, b) : 0))) - Math.max(...at.map(x => (x ? elwPct(x.v, x.valid, a) : 0))))
  return keys.map(k => ({ key: k, name: t(`elw.party.${k}`), color: elwColor(k), values: at.map(a => (a ? Math.round(elwPct(a.v, a.valid, k) * 10) / 10 : 0)) }))
})
const dates = computed(() => elections.value.map(e => e.date))
const days = computed(() => dates.value.map(elwDay))
const tickLabel = (d: string) => new Intl.DateTimeFormat(locale.value, { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(Date.parse(`${d}T00:00:00Z`))
const chartTall = computed(() => Math.round(Math.min(300, Math.max(150, winH.value * 0.17))))
const chartTip = (i: number): Tip => {
  const e = elections.value[i]!
  return { title: `${t(`elw.election.${e.type}`)} · ${fmtDate(e.date)}`, rows: series.value.filter(s => s.values[i]! > 0).map(s => ({ label: s.name, value: pct(s.values[i]!), color: s.color, v: s.values[i]! })).sort((a, b) => b.v - a.v).map(({ label, value, color }) => ({ label, value, color })), note: scope.value.id === 'gr' ? t('elw.map.chart.country') : scope.value.name }
}
</script>

<template>
  <div class="elw-map">
    <div class="elw-map-top">
      <h3 class="plegma-view-title">{{ t('elw.map.title') }}{{ focus ? ` · ${scope.name}` : '' }}</h3>
      <div class="elw-map-controls">
        <button v-if="scale > 1.001 || focus" type="button" class="elw-chip" @click="toCountry">{{ t('elw.map.back') }}</button>
        <SegmentedControl :model-value="chosen.id" class="elw-map-tab" :label="t('elw.map.election')" :options="elections.map(e => ({ value: e.id, label: shortDate(e) }))" @update:model-value="v => nav({ e: v })" />
        <SegmentedControl :model-value="layer" class="elw-map-tab" :label="t('elw.map.layer')" :options="[{ value: 'winner', label: t('elw.map.layer.winner') }, { value: 'share', label: t('elw.map.layer.share', { party: t(`elw.party.${party}`) }) }, { value: 'swing', label: t('elw.map.layer.swing', { party: t(`elw.party.${party}`) }) }]" @update:model-value="v => nav({ layer: v === 'winner' ? undefined : v })" />
      </div>
    </div>
    <div class="elw-map-body">
      <div ref="mapEl" class="elw-map-land">
        <svg
          ref="svgEl" :viewBox="`${view.x} ${view.y} ${view.w} ${view.h}`" :class="{ 'is-zoomed': scale > 1.001 }" :style="{ aspectRatio: `${view.w} / ${view.h}`, maxHeight: `${MAX_HEIGHT}px` }" role="img" :aria-label="t('elw.map.aria')"
          @wheel="onWheel" @pointerdown="onDown" @pointermove="onMove" @pointerup="onUp" @pointercancel="onUp" @click.capture="onClickCapture"
        >
          <g fill="none" stroke-linecap="round" class="elw-map-dots">
            <path v-for="c in land" :key="c.id" :d="c.d" :stroke="landStyle(c.id).c" :stroke-width="landStyle(c.id).w * c.p" :stroke-opacity="landStyle(c.id).o" />
          </g>
          <g fill="none" stroke-linecap="round">
            <path v-for="c in land" :key="`h${c.id}`" :d="c.d" class="elw-map-hit" stroke="transparent" :stroke-width="c.p * 2.4" @pointermove="e => enter(c.id, e)" @pointerleave="leave" @click="openDistrict(c.id)" />
            <path v-for="c in hoverLand" :key="`o${c.id}`" :d="c.d" stroke="var(--ink)" :stroke-width="c.p * 0.85" stroke-opacity="0.8" pointer-events="none" />
          </g>
          <g pointer-events="none">
            <text v-for="n in names" :key="n.id" class="un-label" text-anchor="middle" :style="{ fontSize: `${11.5 * px}px`, strokeWidth: `${3 * px}px`, opacity: hovered && hovered !== n.id ? 0.3 : 1 }" :x="n.x" :y="n.y">{{ n.text }}</text>
          </g>
        </svg>
        <p class="elw-note">{{ t(`elw.map.note.${layer}`, { party: t(`elw.party.${party}`), prev: prevName(election) }) }}</p>
        <section class="elw-map-chart">
          <h3 class="plegma-view-title">{{ t('elw.map.chart.title') }} · {{ scope.id === 'gr' ? t('elw.map.country') : scope.name }}</h3>
          <LinesChart :dates="dates" :at="days" :tick-label="tickLabel" :series="series" :caption="t('elw.map.chart.title')" :tall="chartTall" :tip-of="chartTip" @hover="i => (preview = i)" />
        </section>
      </div>
      <aside class="elw-map-side">
        <div class="elw-map-rings">
          <section class="elw-map-ring">
            <h3 class="plegma-view-title">{{ t('elw.map.ring.vote') }}</h3>
            <div class="elw-map-ringbox"><PlegmaRing labels :min-r="40" :parts="voteParts" :middle="voteMiddle" :pointed="votePointed" @hover="onRing" @pick="pick" /></div>
          </section>
          <section class="elw-map-ring">
            <h3 class="plegma-view-title">{{ t('elw.map.ring.seats') }} · {{ t('elw.map.country') }}</h3>
            <div class="elw-map-ringbox"><PlegmaRing labels :min-r="40" :parts="seatParts" :middle="seatMiddle" :pointed="seatPointed" @hover="onRing" @pick="pick" /></div>
          </section>
        </div>

        <section class="elw-card">
          <h3 class="plegma-view-title">{{ focus ? scope.name : t('elw.map.country') }}<template v-if="scopeRegion && focus?.kind === 'district'"> · <button type="button" class="elw-link" @click="openRegion(scopeRegion)">{{ regionName(scopeRegion) }}</button></template><template v-else-if="focus?.kind === 'region'"> · {{ t('elw.map.region') }}</template></h3>
          <dl class="elw-facts">
            <div v-for="f in facts" :key="f.label"><dt>{{ f.label }}</dt><dd>{{ f.value }}</dd></div>
          </dl>
          <table class="elw-table">
            <thead><tr><th>{{ t('elw.map.col.party') }}</th><th>{{ t('elw.map.col.votes') }}</th><th>%</th><th :title="prevName(election)">{{ t('elw.map.col.swing') }}</th></tr></thead>
            <tbody>
              <tr v-for="r in partyRows" :key="r.key" :class="{ 'is-on': party === r.key }" @click="party = r.key" @pointerenter="ringOn = r.key" @pointerleave="ringOn = null">
                <td><i class="elw-dot" :style="{ background: elwColor(r.key) }" />{{ t(`elw.party.${r.key}`) }}</td>
                <td>{{ fmtInt(r.votes) }}</td>
                <td>{{ fmtDec(r.share) }}</td>
                <td :class="r.swing && !r.swing.isNew ? swingClass(r.swing.pp) : ''">{{ r.swing ? (r.swing.isNew ? t('elw.map.new') : signed(r.swing.pp)) : '–' }}</td>
              </tr>
            </tbody>
          </table>
          <p class="elw-note">{{ t('elw.map.swing.note', { prev: prevName(election) }) }}</p>
        </section>

        <section v-if="!focus" class="elw-card">
          <h3 class="plegma-view-title">{{ t('elw.map.regions.title') }}</h3>
          <table class="elw-table is-regions">
            <thead><tr><th>{{ t('elw.map.region') }}</th><th>{{ t('elw.map.col.first') }}</th><th>%</th><th>{{ t('elw.tip.turnout') }}</th></tr></thead>
            <tbody>
              <tr v-for="r in regionRows" :key="r.id" @click="openRegion(Number(r.id))" @pointerenter="regionOn = Number(r.id)" @pointerleave="regionOn = null">
                <td>{{ r.name }}</td>
                <td><i class="elw-dot" :style="{ background: elwColor(r.win![0]) }" />{{ t(`elw.party.${r.win![0]}`) }}</td>
                <td>{{ fmtDec(r.win![1]) }}</td>
                <td>{{ fmtDec(r.turnout) }}</td>
              </tr>
            </tbody>
          </table>
        </section>

        <section v-if="focus && inRegion.length" class="elw-card">
          <h3 class="plegma-view-title">{{ t('elw.map.districts.title', { region: regionName(scopeRegion) }) }}</h3>
          <ul class="elw-map-rows">
            <li v-for="d in inRegion" :key="d.id" :class="{ 'is-on': focus.kind === 'district' && focus.id === d.id }" @pointerenter="hovered = d.id" @pointerleave="hovered = null" @click="openDistrict(d.id)">
              <span>{{ d.name }}</span><i><b class="elw-dot" :style="{ background: elwColor(d.win![0]) }" />{{ t(`elw.party.${d.win![0]}`) }} {{ fmtDec(d.win![1]) }}%</i>
              <span class="elw-map-track"><u :style="{ width: `${d.win![1]}%`, background: elwColor(d.win![0]) }" /></span>
            </li>
          </ul>
        </section>

        <section v-if="focus && townsOf.length" class="elw-card">
          <h3 class="plegma-view-title">{{ t('elw.map.towns.title', { n: townsOf.length }) }}</h3>
          <ul class="elw-map-rows is-scroll">
            <li v-for="tw in townsOf" :key="tw.id">
              <span>{{ tw.name }}</span><i><b class="elw-dot" :style="{ background: elwColor(tw.ranked[0]![0]) }" />{{ t(`elw.party.${tw.ranked[0]![0]}`) }} {{ fmtDec(tw.ranked[0]![1]) }}% · {{ fmtInt(tw.x.valid) }}</i>
            </li>
          </ul>
        </section>

        <section v-if="!focus" class="elw-card">
          <h3 class="plegma-view-title">{{ t('elw.map.wins.title', { n: districts.size }) }}</h3>
          <ul class="elw-map-rows">
            <li v-for="[k, n] in wins" :key="k" :class="{ 'is-on': ringOn === k }" @pointerenter="ringOn = k" @pointerleave="ringOn = null" @click="party = k">
              <span>{{ t(`elw.party.${k}`) }}</span><i>{{ n }}</i>
              <span class="elw-map-track"><u :style="{ width: `${n / districts.size * 100}%`, background: elwColor(k) }" /></span>
            </li>
          </ul>
        </section>
      </aside>
    </div>
  </div>
</template>
