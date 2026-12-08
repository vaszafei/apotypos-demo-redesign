<script setup lang="ts">
import { useElementSize, useWindowSize } from '@vueuse/core'
import PlegmaRing from '~/components/plegma/PlegmaRing.vue'
import type { RingMiddle, RingPart } from '~/components/plegma/PlegmaRing.vue'
import type { Tip } from '~/stores/tooltip'
// Αναλύσεις › ΟΗΕ › Ισραήλ–Παλαιστίνη, from its data: the earth as a lattice of dots in 75% of the body, and a column of rings and lists in the other 25%. A country is its own land, tinted by the share of its speech
// on the topic (stronger = deeper), so there is no dot for each country: a dot appears only where a country is too small to have land and on a zoom into a region. A pointer on a country reads its speech,
// a click on the name of a region goes into it, the wheel zooms in and out at the pointer and a drag moves the map, the button changes the layer (the topic, or the attacks on Israel), and a day of the
// chart under the map lights who spoke that day. The change of layer has an order: going to the attacks the land recolours first and the arcs draw in after, from the nearest to the farthest, and the names come last; going back the arcs
// leave first, then the land recolours and the names come.
const props = defineProps<{ rows: UnSpeech[] }>()
const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()
const tooltip = useTooltipStore()
const { speechTip } = useUnTip()
const rows = computed(() => unMapRows(props.rows))
const regionOfCountry = computed(() => new Map(rows.value.map(r => [r.country, r.region])))
const days = computed(() => unMapDays(props.rows))
const page = computed(() => unIsraelPage(props.rows))
const W = unMap
const WORLD = W.view
const layer = computed(() => (route.query.layer === 'attacks' ? 'attacks' : 'topic'))
// What is drawn lags behind the layer asked for: `landLayer` (the colors of the land and the dots), `drawn` (the arcs) and `labelsOn` (the names of the attackers), each after the one before it.
const landLayer = ref<'topic' | 'attacks'>(layer.value)
const drawn = ref(layer.value === 'attacks')
const labelsOn = ref(layer.value === 'attacks')
const switching = ref(false)
let timers: ReturnType<typeof setTimeout>[] = []
const later = (fn: () => void, ms: number) => { timers.push(setTimeout(fn, ms)) }
const clearTimers = () => { timers.forEach(clearTimeout); timers = [] }
const ARC_AT = 650
const ARC_SPREAD = 900
watch(layer, (l) => {
  clearTimers()
  const quick = matchMedia('(prefers-reduced-motion: reduce)').matches
  switching.value = !quick
  later(() => { switching.value = false }, 2600)
  if (l === 'attacks') {
    landLayer.value = 'attacks'; drawn.value = false; labelsOn.value = false
    later(() => { drawn.value = true }, quick ? 0 : ARC_AT)
    later(() => { labelsOn.value = true }, quick ? 0 : ARC_AT + ARC_SPREAD + 750)
  } else {
    drawn.value = false; labelsOn.value = false
    later(() => { landLayer.value = 'topic' }, quick ? 0 : 500)
  }
})
onBeforeUnmount(clearTimers)
const zoom = computed(() => (UN_MAP_ZOOMS.includes(route.query.zoom as string) ? (route.query.zoom as string) : null))
const nav = (q: Record<string, string | undefined>) => router.replace({ query: { ...route.query, ...q } })
const countryName = (c: string) => (locale.value === 'el' ? UN_COUNTRY_EL[c] ?? c : c)
const regionName = (g: string) => t(`un.region.${g}`).replace(/ (&|και) .*$/, '')
const IL = W.dots['Israel']!
// The place on the land each region name points to: the dot of the lattice nearest to the middle of the capitals of the region.
const regionAnchor = (g: string) => {
  const ds = Object.entries(W.dots).filter(([c]) => regionOfCountry.value.get(c) === g && W.grid[W.dots[c]!.a3])
  if (!ds.length) return null
  const mx = ds.reduce((a, [, d]) => a + d.x, 0) / ds.length
  const my = ds.reduce((a, [, d]) => a + d.y, 0) / ds.length
  let best = { x: mx, y: my }, bd = Infinity
  for (const [, d] of ds) { const pts = W.grid[d.a3]!; for (let i = 0; i < pts.length; i += 2) { const dd = (pts[i]! - mx) ** 2 + (pts[i + 1]! - my) ** 2; if (dd < bd) { bd = dd; best = { x: pts[i]!, y: pts[i + 1]! } } } }
  return best
}

// The view moves between the world and a region, and with the wheel and a drag.
const boxOf = (z: string | null) => { if (!z) return WORLD; const b = W.boxes[z]!; return { x: b.x - b.w * 0.04, y: b.y - b.h * 0.04, w: b.w * 1.08, h: b.h * 1.08 } }
const view = reactive({ ...boxOf(zoom.value) })
let raf = 0
const go = (to: typeof WORLD, done?: () => void) => {
  cancelAnimationFrame(raf)
  const from = { ...view }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { Object.assign(view, to); done?.(); return }
  const t0 = performance.now()
  const step = (now: number) => {
    const k = Math.min(1, (now - t0) / 750)
    const e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2
    view.x = from.x + (to.x - from.x) * e; view.y = from.y + (to.y - from.y) * e; view.w = from.w + (to.w - from.w) * e; view.h = from.h + (to.h - from.h) * e
    if (k < 1) raf = requestAnimationFrame(step); else done?.()
  }
  raf = requestAnimationFrame(step)
}
watch(zoom, z => go(boxOf(z)))
onBeforeUnmount(() => cancelAnimationFrame(raf))
// px: how many units of the map a pixel of the screen is, so that dots and names keep their size when the view changes.
const MAX_HEIGHT = 640
const mapEl = ref<HTMLElement>()
const svgEl = ref<SVGSVGElement>()
const { width: mapWidth } = useElementSize(mapEl)
const mapW = computed(() => mapWidth.value || 830)
const px = computed(() => view.w / Math.min(mapW.value, MAX_HEIGHT * view.w / view.h))
// How many times the view is zoomed in from the world (the deepest is DEEPEST). Zoomed in, the names of the countries come and the names of the regions go.
const DEEPEST = 8
const scale = computed(() => WORLD.w / view.w)
const NAMES_AT = 2.2
// The finer lattices: from FETCH_AT on, the tiles of a level in view are fetched; from SHOW_AT on the level is drawn, once all its tiles in view have come.
const { app } = useRuntimeConfig()
const FETCH_AT = { fine: 1.3, deep: 2.6 }
const SHOW_AT = { fine: 1.8, deep: 3.5 }
const loaded = shallowReactive(new Map<string, Record<string, number[]>>())
const asked = new Set<string>()
const ask = (key: string) => { if (asked.has(key)) return; asked.add(key); $fetch<Record<string, number[]>>(`${app.baseURL}assets/un-map/${key}.json`).then(g => loaded.set(key, g)).catch(() => asked.delete(key)) }
const tilesIn = (level: UnMapLevelName) => unTilesIn(W.levels[level], view).map(k => `${level}/${k}`)
watch(() => [scale.value, view.x, view.y], () => { for (const level of ['fine', 'deep'] as const) if (scale.value > FETCH_AT[level]) tilesIn(level).forEach(ask) }, { immediate: true })
// The wheel (and a pinch on a touchpad) zooms at the pointer; zoomed out to the whole world, a region zoomed into is left.
const atPointer = (e: { clientX: number, clientY: number }) => { const r = svgEl.value!.getBoundingClientRect(); return [view.x + (e.clientX - r.left) / r.width * view.w, view.y + (e.clientY - r.top) / r.height * view.h] as const }
const onWheel = (e: WheelEvent) => {
  e.preventDefault()
  cancelAnimationFrame(raf)
  tooltip.hide()
  const [mx, my] = atPointer(e)
  Object.assign(view, unZoomView(view, WORLD, Math.exp(-e.deltaY * (e.ctrlKey ? 0.012 : 0.0025)), mx, my, DEEPEST))
  if (zoom.value && scale.value <= 1) nav({ zoom: undefined })
}
// A drag moves the map while it is zoomed in; a drag is not a click.
let drag: { x: number, y: number, vx: number, vy: number, moved: boolean } | null = null
let dragged = false
const onDown = (e: PointerEvent) => { if (e.button !== 0 || scale.value <= 1.001) return; drag = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, moved: false }; dragged = false }
const onMove = (e: PointerEvent) => {
  if (!drag) return
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y
  if (!drag.moved && Math.hypot(dx, dy) < 4) return
  if (!drag.moved) { drag.moved = true; svgEl.value?.setPointerCapture(e.pointerId); cancelAnimationFrame(raf); tooltip.hide() }
  const r = svgEl.value!.getBoundingClientRect()
  Object.assign(view, unClampView({ ...view, x: drag.vx - dx / r.width * view.w, y: drag.vy - dy / r.height * view.h }, WORLD))
}
const onUp = () => { dragged = !!drag?.moved; drag = null }
const onClickCapture = (e: MouseEvent) => { if (dragged) { e.stopPropagation(); dragged = false } }
const toWorld = () => (zoom.value ? nav({ zoom: undefined }) : go(WORLD))

const hovered = ref<string | null>(null)
const dayOn = ref<number | null>(null)
const regionOn = ref<string | null>(null)
// A pointer on a ring (or on the name of a region) lights the land of the region and does three more things: the countries of the region are named, its attacks on Israel draw in, and a card of the column lists its countries.
const lit = (r: UnMapRow) => (dayOn.value !== null ? r.day === dayOn.value : regionOn.value ? r.region === regionOn.value : true)
const dotR = (m: number) => 2.6 + Math.sqrt(m) * 1.7
interface Dot { r: UnMapRow, a3: string, x: number, y: number, ox: number, oy: number, rr: number }
const base = computed<Dot[]>(() => rows.value.flatMap((r) => { const p = W.dots[r.country]; return p ? [{ r, a3: p.a3, x: p.x, y: p.y, ox: p.x, oy: p.y, rr: r.share ? dotR(r.minutes) : 1.8 }] : [] }))
const byA3 = computed(() => new Map(base.value.map(d => [d.a3, d])))
const inBox = (d: Dot, b: { x: number, y: number, w: number, h: number }) => d.x > b.x && d.x < b.x + b.w && d.y > b.y && d.y < b.y + b.h
// A country with no land on the lattice of the world (Malta, Monaco, the small islands).
const tiny = (d: Dot) => (W.grid[d.a3]?.length ?? 0) < 2
// In a zoom the dots that overlap are pushed apart (a thin line keeps each one tied to its capital).
const relaxed = computed<Dot[]>(() => {
  const list = base.value.map(d => ({ ...d }))
  const z = zoom.value
  if (!z) return list
  const b = boxOf(z)
  const u = b.w / Math.min(mapW.value, MAX_HEIGHT * b.w / b.h)
  const act = list.filter(d => d.r.share && inBox(d, b))
  for (let k = 0; k < 160; k++) for (let i = 0; i < act.length; i++) for (let j = i + 1; j < act.length; j++) {
    const a = act[i]!, c = act[j]!
    let dx = c.x - a.x, dy = c.y - a.y
    const dist = Math.hypot(dx, dy) || 0.001
    const min = (a.rr + c.rr + 6) * u
    if (dist < min) { dx /= dist; dy /= dist; const m = (min - dist) / 2; a.x -= dx * m; a.y -= dy * m; c.x += dx * m; c.y += dy * m }
  }
  return list
})
// The dots that are drawn: on a zoom, every country of the region that spoke on the topic; on the world only the ones too small to have land.
const dots = computed(() => relaxed.value.filter(d => d.r.share && (zoom.value ? inBox(d, boxOf(zoom.value)) : tiny(d))))
const attackers = computed(() => relaxed.value.filter(d => d.r.il))
const arcFrom = (d: Dot) => { const mx = (d.x + IL.x) / 2, my = (d.y + IL.y) / 2; const dist = Math.hypot(IL.x - d.x, IL.y - d.y); return `M${d.x.toFixed(1)} ${d.y.toFixed(1)} Q${mx.toFixed(1)} ${(my - dist * 0.22).toFixed(1)} ${IL.x} ${IL.y}` }
const arcOn = (d: Dot) => (layer.value === 'attacks' && drawn.value && !(regionOn.value && d.r.region !== regionOn.value)) || hovered.value === d.r.country || (!!regionOn.value && d.r.region === regionOn.value && d.r.il > 0)
// The arcs draw in from the nearest to Israel to the farthest, spread over ARC_SPREAD ms; one that a pointer asks for comes at once.
const arcRank = computed(() => new Map([...attackers.value].sort((a, b) => Math.hypot(a.x - IL.x, a.y - IL.y) - Math.hypot(b.x - IL.x, b.y - IL.y)).map((d, i, all) => [d.r.country, i / Math.max(1, all.length - 1)])))
const arcDelay = (d: Dot) => (layer.value === 'attacks' && drawn.value && hovered.value !== d.r.country ? Math.round((arcRank.value.get(d.r.country) ?? 0) * ARC_SPREAD) : 0)
const arcOpacity = (d: Dot) => (hovered.value ? (hovered.value === d.r.country ? 0.95 : 0.08) : dayOn.value !== null || regionOn.value ? (lit(d.r) ? 0.7 : 0.06) : 0.5)

// The land: a path of dots for each country, from the lattice that fits the zoom: the world's, or zoomed in the finer or the deep one (only their tiles in view).
const lod = computed<UnMapLevelName | 'world'>(() => {
  const ready = (level: UnMapLevelName) => scale.value >= SHOW_AT[level] && tilesIn(level).every(k => loaded.has(k))
  return ready('deep') ? 'deep' : ready('fine') ? 'fine' : 'world'
})
// p: the distance between two dots of the path's lattice; the size of a dot is a part of it, so that the land keeps its look at every zoom.
interface LandPath { key: string, a3: string, d: string, p: number }
const paths = (g: Record<string, number[]>, pre: string, p: number): LandPath[] => Object.entries(g).map(([a3, pts]) => ({ key: `${pre}${a3}`, a3, d: unDotPath(pts), p }))
const worldLand = computed(() => paths(W.grid, '', W.pitch))
// The paths of a tile, made once.
const tileLand = new Map<string, LandPath[]>()
const tilePaths = (key: string, p: number) => { if (!tileLand.has(key)) tileLand.set(key, paths(loaded.get(key)!, `${key}:`, p)); return tileLand.get(key)! }
const land = computed(() => {
  const l = lod.value
  const list = l === 'world' ? worldLand.value : tilesIn(l).flatMap(k => tilePaths(k, W.levels[l].pitch))
  return list.map(c => ({ ...c, dot: byA3.value.get(c.a3) }))
})
const depth = (d: Dot | undefined) => (d?.r.share ? 0.4 + Math.min(0.56, d.r.share * 1.6) : 0)
const landStyle = (d: Dot | undefined) => {
  const attack = landLayer.value === 'attacks'
  if (!d?.r.share) return { c: 'var(--ink)', o: attack ? 0.12 : 0.24, w: 0.52 }
  const on = lit(d.r)
  if (attack) return d.r.il ? { c: 'var(--stance-critical)', o: on ? 0.85 : 0.15, w: 0.74 } : { c: unRegionColor(d.r.region), o: (on ? 0.5 : 0.1) * depth(d) / 0.9, w: 0.64 }
  return { c: unRegionColor(d.r.region), o: on ? depth(d) : 0.1, w: 0.62 + Math.min(0.28, d.r.share * 0.7) }
}
// The names of a layer come when its land and its arcs are there.
const namesOn = computed(() => landLayer.value === layer.value && (layer.value === 'topic' || labelsOn.value))
const hoverLand = computed(() => { const a3 = hovered.value ? base.value.find(d => d.r.country === hovered.value)?.a3 : null; return a3 ? land.value.filter(c => c.a3 === a3) : [] })
const hoverDot = computed(() => (hovered.value ? relaxed.value.find(d => d.r.country === hovered.value) ?? null : null))

// Names beside the dots, each in the first place where it covers no other name.
const placeNames = (list: { d: Dot, text: string, r?: number }[], u: number) => {
  const placed: { x0: number, x1: number, y: number }[] = []
  const free = (x0: number, x1: number, y: number) => !placed.some(b => Math.abs(b.y - y) < 11.5 * u && x0 < b.x1 && x1 > b.x0)
  return [...list].sort((a, b) => (b.r ?? b.d.rr) - (a.r ?? a.d.rr)).map(({ d, text, r }) => {
    const rr = r ?? d.rr
    const w = text.length * 6.3 * u
    const tries = [[1, 0], [-1, 0], [1, -1], [-1, -1], [1, 1], [-1, 1], [1, -2], [-1, -2], [1, 2], [-1, 2]] as const
    const spans = (s: number, row: number) => { const x = d.x + s * (rr + 5) * u; const y = d.y + row * 12 * u; return [s > 0 ? x : x - w, s > 0 ? x + w : x, y] as const }
    const pick = tries.find(([s, rw]) => free(...spans(s, rw))) ?? tries[0]
    const [x0, x1, y] = spans(pick[0], pick[1])
    placed.push({ x0, x1, y })
    return { key: d.r.country, x: pick[0] > 0 ? x0 : x1, y: y + 4 * u, text, end: pick[0] < 0 }
  })
}
const names = computed(() => {
  const u = px.value
  if (zoom.value) return placeNames(dots.value.filter(d => lit(d.r)).map(d => ({ d, text: layer.value === 'attacks' && d.r.il ? `${countryName(d.r.country)} · ${d.r.il}` : countryName(d.r.country) })), u)
  // Zoomed in with the wheel: the countries in view that spoke on the topic (or attacked Israel, on that layer), by their capitals.
  if (scale.value >= NAMES_AT) return placeNames(base.value.filter(d => lit(d.r) && (layer.value === 'attacks' ? d.r.il : d.r.share) && inBox(d, view)).map(d => ({ d, text: layer.value === 'attacks' ? `${countryName(d.r.country)} · ${d.r.il}` : countryName(d.r.country), r: 2 })), u)
  if (regionOn.value) return placeNames(base.value.filter(d => d.r.region === regionOn.value && (layer.value === 'attacks' ? d.r.il : d.r.share)).sort((a, b) => (layer.value === 'attacks' ? b.r.il - a.r.il : b.r.minutes - a.r.minutes)).slice(0, 9).map(d => ({ d, text: layer.value === 'attacks' ? `${countryName(d.r.country)} · ${d.r.il}` : `${countryName(d.r.country)} · ${fmtDec(d.r.minutes)}′`, r: 3 })), u)
  if (layer.value === 'attacks') return placeNames(attackers.value.filter(d => lit(d.r) && Math.hypot(d.x - IL.x, d.y - IL.y) > 170).map(d => ({ d, text: `${countryName(d.r.country)} · ${d.r.il}`, r: 3 })), u)
  return []
})

// What the pointer reads.
const dayName = (d: string) => new Intl.DateTimeFormat(locale.value, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8)))
const regions = computed(() => unMapRegions(rows.value))
const regionAnchors = computed(() => Object.fromEntries(UN_REGIONS.map((g) => { const a = regionAnchor(g); const s = UN_MAP_LABEL_SHIFT[g]; return [g, a && s ? { x: a.x + s.x, y: a.y + s.y } : a] })) as Record<string, { x: number, y: number } | null>)
const regionList = computed(() => rows.value.filter(r => r.region === regionOn.value && (layer.value === 'attacks' ? r.il : r.share)).sort((a, b) => (layer.value === 'attacks' ? b.il - a.il : b.minutes - a.minutes)).slice(0, 7))
const dayStats = computed(() => unMapDayStats(rows.value, days.value))
const silent = computed(() => rows.value.filter(r => r.share === 0))
const offTopic = computed(() => rows.value.filter(r => r.share === 0 && r.il))
const ilByRegion = computed(() => { const m = new Map<string, number>(); for (const r of rows.value) if (r.il) m.set(r.region, (m.get(r.region) ?? 0) + r.il); return [...m].sort((a, b) => b[1] - a[1]) })
const rowTip = (d: Dot) => speechTip(d.r.r, [
  { label: t('unil.tip.topic'), value: d.r.share ? t('unil.tip.topic.value', { share: fmtPct(d.r.share), m: fmtDec(d.r.minutes) }) : t('unil.tip.silent') },
  ...(d.r.il ? [{ label: t('unil.tip.il'), value: t('unil.tip.il.value', { n: d.r.il, all: d.r.attacks }) }] : [])
])
const enter = (d: Dot, e: PointerEvent) => { hovered.value = d.r.country; tooltip.show(rowTip(d), e) }
const leave = () => { hovered.value = null; tooltip.hide() }
const pin = (d: Dot, e: MouseEvent) => { tooltip.pin(rowTip(d), e, { x: e.clientX, y: e.clientY, r: 6 }) }
const show = (tip: Tip, e: PointerEvent) => tooltip.show(tip, e)
const regionTip = (g: string): Tip => {
  const s = regions.value.find(x => x.key === g)!
  return { title: regionName(g), rows: [
    { label: t('unil.rtip.speeches'), value: t('unil.rtip.speeches.value', { on: s.on, all: s.speeches }) },
    { label: t('unil.rtip.minutes'), value: `${fmtInt(Math.round(s.minutes))}′` },
    { label: t('unil.rtip.rate'), value: fmtPct(s.rate) },
    { label: t('unil.tip.il'), value: String(ilByRegion.value.find(x => x[0] === g)?.[1] ?? 0) }
  ], note: UN_MAP_ZOOMS.includes(g) ? t('unil.rtip.zoom') : null }
}
const dayTip = (i: number): Tip => {
  const s = dayStats.value[i]!
  const top = rows.value.filter(r => r.day === i && r.share).sort((a, b) => b.minutes - a.minutes).slice(0, 3)
  return { title: dayName(days.value[i]!), rows: [
    { label: t('unil.rtip.speeches'), value: t('unil.rtip.speeches.value', { on: s.on, all: s.speeches }) },
    { label: t('unil.rtip.minutes'), value: t('unil.dtip.minutes.value', { m: fmtInt(Math.round(s.minutes)), rate: fmtPct(s.rate) }) },
    { label: t('unil.tip.il'), value: String(rows.value.filter(r => r.day === i).reduce((a, r) => a + r.il, 0)) }
  ], note: t('unil.dtip.top', { list: top.map(r => `${countryName(r.country)} ${fmtDec(r.minutes)}′`).join(', ') }) }
}
const ilTip = computed<Tip>(() => ({ title: t('unil.il.title'), rows: [{ label: t('unil.il.attacks'), value: t('unil.il.attacks.value', { n: page.value.israelAttacks, k: page.value.israel.length }) }, ...ilByRegion.value.map(([g, n]) => ({ label: regionName(g), value: String(n), color: unRegionColor(g) }))], note: t('unil.il.note') }))

// The chart of the days under the map, as the days of a story: one line, the minutes on the topic (or the attacks on Israel, on that layer). A day under the pointer lights who spoke that day.
const { height: winH } = useWindowSize()
const chartTall = computed(() => Math.round(Math.min(300, Math.max(110, winH.value * 0.12))))
const dayIso = computed(() => days.value.map(d => `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`))
const daySeries = computed(() => (layer.value === 'attacks'
  ? [{ key: 'attacks', name: t('unil.days.attacks'), color: 'var(--stance-critical)', values: days.value.map((_, i) => rows.value.filter(r => r.day === i).reduce((a, r) => a + r.il, 0)) }]
  : [{ key: 'minutes', name: t('unil.days.minutes'), color: 'var(--cat-1)', values: dayStats.value.map(s => Math.round(s.minutes)) }]))

// The lists of the column.
const zoomList = computed(() => rows.value.filter(r => r.share && r.region === zoom.value).sort((a, b) => b.minutes - a.minutes))
const focusList = computed(() => rows.value.filter(r => r.il && (!zoom.value || r.region === zoom.value)).sort((a, b) => b.il - a.il || b.il / b.attacks - a.il / a.attacks).slice(0, 9))
const hamasBy = computed(() => rows.value.filter(r => r.hamas).map(r => countryName(r.country)))
// The leader of Israel: how many attacks, and whether none was on Palestine or Hamas.
const israelRow = computed(() => rows.value.find(r => r.country === 'Israel'))
const israelSparedPalestine = computed(() => !!israelRow.value && israelRow.value.attacks > 0 && !israelRow.value.r.targets.some(([k]) => /Palestin|Hamas|Gaza/.test(k)))
const withoutAttack = computed(() => rows.value.filter(r => r.share && !r.attacks).length)

// The rings: minutes on the topic and attacks on Israel, by region; on a zoom, by country of the region. A part under the pointer lights its region (or country) on the map.
const REST = '\u0000rest'
const ringParts = (value: (r: UnMapRow) => number): RingPart[] => {
  if (!zoom.value) return UN_REGIONS.map(g => ({ key: g, name: regionName(g), group: null, n: rows.value.filter(r => r.region === g).reduce((a, r) => a + value(r), 0), color: unRegionColor(g) }))
  const l = rows.value.filter(r => r.region === zoom.value && value(r) > 0).sort((a, b) => value(b) - value(a))
  const rest = l.slice(6).reduce((a, r) => a + value(r), 0)
  return [...l.slice(0, 6).map(r => ({ key: r.country, name: countryName(r.country), group: null, n: value(r), color: unRegionColor(r.region) })), ...(rest ? [{ key: REST, name: t('unil.ring.others'), group: null, n: rest, color: 'var(--bar-track)' }] : [])]
}
const minuteParts = computed(() => ringParts(r => r.minutes))
const attackParts = computed(() => ringParts(r => r.il))
const sum = (parts: RingPart[]) => parts.reduce((a, p) => a + p.n, 0)
const minuteMiddle = computed<RingMiddle>(() => ({ big: fmtInt(Math.round(sum(minuteParts.value))), bigCap: t('unil.unit.minutes'), line: '', cap: zoom.value ? '' : t('unil.ring.speeches', { n: page.value.speeches }) }))
const attackMiddle = computed<RingMiddle>(() => ({ big: fmtInt(sum(attackParts.value)), bigCap: t('unil.unit.attacks'), line: '', cap: zoom.value ? '' : t('unil.ring.leaders', { n: page.value.israel.length }) }))
const minutePointed = (p: RingPart): RingMiddle => ({ big: fmtInt(Math.round(p.n)), bigCap: t('unil.unit.minutes'), line: p.name, cap: fmtPct(p.n / Math.max(1, sum(minuteParts.value))) })
const attackPointed = (p: RingPart): RingMiddle => ({ big: fmtInt(p.n), bigCap: t('unil.unit.attacks'), line: p.name, cap: fmtPct(p.n / Math.max(1, sum(attackParts.value))) })
const onRing = (p: RingPart | null) => { if (zoom.value) hovered.value = p && p.key !== REST ? p.key : null; else regionOn.value = p?.key ?? null }
</script>

<template>
  <div class="un-il">
    <div class="un-il-top">
      <h3 class="plegma-view-title">{{ t('unil.title') }}</h3>
      <div class="un-il-controls">
        <button v-if="zoom || scale > 1.001" type="button" class="un-il-chip" @click="toWorld">{{ t('unil.back') }}</button>
        <SegmentedControl :model-value="layer === 'attacks' ? 'attacks' : ''" class="un-il-tab" :label="t('unil.layer.label')" :options="[{ value: 'attacks', label: t('unil.layer.attacks') }]" @update:model-value="v => nav({ layer: v })" @again="nav({ layer: undefined })" />
      </div>
    </div>
    <div class="un-il-body">
      <div ref="mapEl" class="un-il-map">
        <svg
          ref="svgEl" :viewBox="`${view.x} ${view.y} ${view.w} ${view.h}`" :class="{ 'is-zoomed': scale > 1.001 }" :style="{ aspectRatio: `${view.w} / ${view.h}`, maxHeight: `${MAX_HEIGHT}px` }" role="img" :aria-label="t('unil.map.aria')"
          @wheel="onWheel" @pointerdown="onDown" @pointermove="onMove" @pointerup="onUp" @pointercancel="onUp" @click.capture="onClickCapture"
        >
          <g fill="none" stroke-linecap="round" class="un-il-land" :class="{ 'is-switching': switching }">
            <path v-for="c in land" :key="c.key" :d="c.d" :stroke="landStyle(c.dot).c" :stroke-width="landStyle(c.dot).w * c.p" :stroke-opacity="landStyle(c.dot).o" />
          </g>
          <g fill="none" stroke-linecap="round">
            <path v-for="c in land.filter(c => c.dot)" :key="`h${c.key}`" :d="c.d" class="un-il-hit" stroke="transparent" :stroke-width="c.p * 2.4" @pointermove="e => enter(c.dot!, e)" @pointerleave="leave" @click="e => pin(c.dot!, e)" />
            <path v-for="c in hoverLand" :key="`o${c.key}`" :d="c.d" stroke="var(--ink)" :stroke-width="c.p * 0.85" stroke-opacity="0.8" pointer-events="none" />
          </g>
          <g fill="none">
            <template v-for="d in attackers" :key="`a${d.r.country}`">
              <path class="un-il-arc" :class="{ 'is-on': arcOn(d) }" pathLength="1" :d="arcFrom(d)" stroke="var(--stance-critical)" :stroke-width="(0.9 + d.r.il * 0.55) * px" :style="{ opacity: arcOn(d) ? arcOpacity(d) : 0, transitionDelay: `${arcDelay(d)}ms` }" pointer-events="none" />
              <circle class="un-il-arc-dot" :cx="d.x" :cy="d.y" :r="2.6 * px" fill="var(--stance-critical)" :style="{ opacity: arcOn(d) ? arcOpacity(d) : 0, transitionDelay: `${arcDelay(d)}ms` }" pointer-events="none" />
            </template>
          </g>
          <g>
            <template v-for="d in dots" :key="d.r.country">
              <line v-if="d.x !== d.ox || d.y !== d.oy" :x1="d.ox" :y1="d.oy" :x2="d.x" :y2="d.y" stroke="var(--ink)" :stroke-width="px" opacity="0.4" />
              <circle :cx="d.x" :cy="d.y" :r="d.rr * px" :fill="d.r.main ? unRegionColor(d.r.region) : 'var(--surface-page)'" :stroke="landLayer === 'attacks' && d.r.il ? 'var(--stance-critical)' : unRegionColor(d.r.region)" :stroke-width="1.5 * px" :opacity="!lit(d.r) ? 0.12 : landLayer === 'attacks' ? (d.r.il ? 1 : 0.4) : 1" />
              <circle v-if="d.r.r.greece.n && layer === 'topic' && lit(d.r)" :cx="d.x" :cy="d.y" :r="(d.rr + 3.5) * px" fill="none" stroke="var(--ink)" :stroke-width="px" :stroke-dasharray="`${2 * px} ${2 * px}`" />
              <circle class="un-il-hit" :cx="d.x" :cy="d.y" :r="Math.max(d.rr, 6) * px" @pointermove="e => enter(d, e)" @pointerleave="leave" @click="e => pin(d, e)" />
            </template>
            <circle :cx="IL.x" :cy="IL.y" :r="(zoom === 'Middle East' ? 9 : 5.5) * px" fill="var(--ink)" />
            <circle class="un-il-hit" :cx="IL.x" :cy="IL.y" :r="9 * px" @pointermove="e => show(ilTip, e)" @pointerleave="tooltip.hide()" />
          </g>
          <g pointer-events="none">
            <text v-for="n in names" :key="n.key" class="un-label un-il-name" :style="{ fontSize: `${11.5 * px}px`, strokeWidth: `${3 * px}px`, opacity: !namesOn ? 0 : hovered && hovered !== n.key ? 0.25 : 1 }" :x="n.x" :y="n.y" :text-anchor="n.end ? 'end' : 'start'">{{ n.text }}</text>
            <text v-if="hoverDot && !names.some(n => n.key === hoverDot!.r.country)" class="un-label" :style="{ fontSize: `${11.5 * px}px`, strokeWidth: `${3 * px}px` }" :x="hoverDot.x + (hoverDot.rr + 5) * px" :y="hoverDot.y + 4 * px">{{ countryName(hoverDot.r.country) }}</text>
          </g>
          <g v-if="!zoom && scale < NAMES_AT">
            <g v-for="g in UN_REGIONS" :key="g" class="un-il-region" :class="{ 'is-link': UN_MAP_ZOOMS.includes(g) }" @pointermove="e => { regionOn = g; show(regionTip(g), e) }" @pointerleave="regionOn = null; tooltip.hide()" @click="UN_MAP_ZOOMS.includes(g) && nav({ zoom: g })">
              <template v-if="regionAnchors[g]">
                <rect :x="regionAnchors[g]!.x - 60 * px" :y="regionAnchors[g]!.y - 20 * px" :width="120 * px" :height="40 * px" fill="transparent" />
                <text class="un-label" text-anchor="middle" :x="regionAnchors[g]!.x" :y="regionAnchors[g]!.y - 2 * px" :style="{ fill: 'var(--ink)', fontSize: `${14 * px}px`, strokeWidth: `${3.5 * px}px` }">{{ regionName(g) }}{{ UN_MAP_ZOOMS.includes(g) ? ' ⌕' : '' }}</text>
                <text class="un-label is-small" text-anchor="middle" :x="regionAnchors[g]!.x" :y="regionAnchors[g]!.y + 13 * px" :style="{ fontSize: `${12 * px}px`, strokeWidth: `${3.5 * px}px` }">{{ fmtPct(regions.find(s => s.key === g)!.rate) }} · {{ fmtInt(Math.round(regions.find(s => s.key === g)!.minutes)) }}′</text>
              </template>
            </g>
          </g>
        </svg>
        <p class="un-il-note">{{ t('unil.note') }}</p>
        <section class="un-il-card">
          <h3 class="plegma-view-title">{{ daySeries[0]!.name }}</h3>
          <LinesChart :dates="dayIso" :series="daySeries" plain :tall="chartTall" :caption="daySeries[0]!.name" :tip-of="dayTip" @hover="i => dayOn = i" />
        </section>
      </div>
      <aside class="un-il-side">
        <div class="un-il-rings">
          <section class="un-il-ring">
            <h3 class="plegma-view-title">{{ t('unil.ring.minutes') }}{{ zoom ? ` · ${regionName(zoom)}` : '' }}</h3>
            <div class="un-il-ringbox"><PlegmaRing :min-r="40" :parts="minuteParts" :middle="minuteMiddle" :pointed="minutePointed" @hover="onRing" /></div>
          </section>
          <section class="un-il-ring">
            <h3 class="plegma-view-title">{{ t('unil.ring.attacks') }}{{ zoom ? ` · ${regionName(zoom)}` : '' }}</h3>
            <div class="un-il-ringbox"><PlegmaRing :min-r="40" :parts="attackParts" :middle="attackMiddle" :pointed="attackPointed" @hover="onRing" /></div>
          </section>
        </div>
        <section v-if="!zoom && regionOn" class="un-il-card">
          <h3 class="plegma-view-title">{{ regionName(regionOn) }}</h3>
          <p class="un-il-note">{{ regionTip(regionOn).rows!.map(r => `${r.label}: ${r.value}`).join(' · ') }}</p>
          <div class="un-il-rows">
            <div v-for="r in regionList" :key="r.country" class="un-il-row" @pointerenter="hovered = r.country" @pointerleave="hovered = null">
              <span>{{ countryName(r.country) }}</span><i>{{ layer === 'attacks' ? t('unil.centrality.value', { n: r.il, all: r.attacks }) : `${fmtDec(r.minutes)}′ · ${fmtPct(r.share)}` }}</i>
              <span class="un-il-track"><u :style="{ width: `${(layer === 'attacks' ? r.il / Math.max(1, r.attacks) : r.share) * 100}%`, background: layer === 'attacks' ? 'var(--stance-critical)' : unRegionColor(r.region) }" /></span>
            </div>
          </div>
        </section>
        <p v-if="!zoom" class="un-il-legend"><span v-for="g in UN_REGIONS" :key="g"><i class="un-il-dot" :style="{ background: unRegionColor(g) }" />{{ regionName(g) }}</span></p>
        <section v-if="zoom" class="un-il-card">
          <h3 class="plegma-view-title">{{ t('unil.speakers.title', { region: regionName(zoom) }) }}</h3>
          <div class="un-il-rows is-scroll">
            <div v-for="r in zoomList" :key="r.country" class="un-il-row" @pointerenter="hovered = r.country" @pointerleave="hovered = null">
              <span>{{ countryName(r.country) }}</span><i>{{ fmtDec(r.minutes) }}′ · {{ fmtPct(r.share) }}</i>
              <span class="un-il-track"><u :style="{ width: `${r.share * 100}%`, background: unRegionColor(r.region) }" /></span>
            </div>
          </div>
        </section>
        <section v-if="layer === 'attacks'" class="un-il-card">
          <h3 class="plegma-view-title">{{ t('unil.centrality.title') }}</h3>
          <div class="un-il-rows">
            <div v-for="r in focusList" :key="r.country" class="un-il-row" @pointerenter="hovered = r.country" @pointerleave="hovered = null">
              <span>{{ countryName(r.country) }}</span><i>{{ t('unil.centrality.value', { n: r.il, all: r.attacks }) }}</i>
              <span class="un-il-track"><u :style="{ width: `${r.il / Math.max(1, r.attacks) * 100}%`, background: 'var(--stance-critical)' }" /></span>
            </div>
          </div>
        </section>
        <section class="un-il-card">
          <h3 class="plegma-view-title">{{ t('unil.silence.title') }}</h3>
          <p class="un-il-note">{{ t('unil.silence.silent', { n: silent.length, m: withoutAttack, k: page.speeches }) }}</p>
          <p v-if="offTopic.length" class="un-il-note">{{ t('unil.silence.offtopic', { n: offTopic.length, list: offTopic.map(r => countryName(r.country)).join(', ') }) }}</p>
          <p v-if="hamasBy.length" class="un-il-note">{{ t('unil.silence.hamas', { list: hamasBy.join(', ') }) }}</p>
          <p v-if="israelSparedPalestine" class="un-il-note">{{ t('unil.silence.israel', { n: israelRow!.attacks }) }}</p>
        </section>
      </aside>
    </div>
  </div>
</template>
