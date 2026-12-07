<script setup lang="ts">
// MOCK G: the map of mock F in 75% of the body, a column of cards in the other 25%. MOCK F «Η γη είναι τα δεδομένα»: no dot per country; a country is its own land (a lattice of dots), tinted by how deep it went into the topic. Dots appear only where a country is too small to have land,
// and on a zoom into a region. Hover reads a country; a click on a region zooms in. MOCK ONLY.
import { useElementSize } from '@vueuse/core'
import PlegmaRing from '~/components/plegma/PlegmaRing.vue'
import type { RingMiddle, RingPart } from '~/components/plegma/PlegmaRing.vue'
definePageMeta({ backdrop: true })
const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()
const tooltip = useTooltipStore()
const { speechTip } = useUnTip()
const { data } = await useFixture<UnData>('speeches', { required: ['rows'], isEmpty: b => b.rows.length === 0 })
const rows = computed(() => mkRows(data.value?.rows ?? []))
const W = mkMap
const ZOOMS = ['Middle East', 'Europe', 'Africa', 'Asia-Pacific']
const layer = computed(() => (route.query.s === 'attacks' ? 'attacks' : 'topic'))
const zoom = computed(() => (ZOOMS.includes(route.query.z as string) ? (route.query.z as string) : null))
const nav = (q: Record<string, string | undefined>) => router.replace({ query: { ...route.query, ...q } })
const cn = (c: string) => UN_COUNTRY_EL[c] ?? c
const regionName = (g: string) => t(`un.region.${g}`).replace(/ (&|και) .*$/, '')
const IL = W.dots['Israel']!

// The view moves between the world and a region.
const WORLD = { x: 132, y: 0, w: 862, h: 434 }
const boxOf = (z: string | null) => { if (!z) return WORLD; const b = W.boxes[z]!; return { x: b.x - b.w * 0.04, y: b.y - b.h * 0.04, w: b.w * 1.08, h: b.h * 1.08 } }
const view = reactive({ ...boxOf(zoom.value) })
const shownZoom = ref<string | null>(zoom.value)
let raf = 0
const go = (to: typeof WORLD, done?: () => void) => {
  if (!import.meta.client) { Object.assign(view, to); done?.(); return }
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
watch(zoom, (z) => { shownZoom.value = null; go(boxOf(z), () => { shownZoom.value = z }) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
const MAXH = 640
const mapEl = ref<HTMLElement>()
const { width: mapWidth } = useElementSize(mapEl)
const MAPW = computed(() => mapWidth.value || 830)
const dispW = computed(() => Math.min(MAPW.value, MAXH * view.w / view.h))
const px = computed(() => view.w / dispW.value)

const hovered = ref<string | null>(null)
const dayOn = ref<number | null>(null)
const regionOn = ref<string | null>(null)
const lit = (r: MkRow) => (dayOn.value !== null ? r.day === dayOn.value : regionOn.value ? r.region === regionOn.value : true)
const dotR = (m: number) => 2.6 + Math.sqrt(m) * 1.7
interface D { r: MkRow, a3: string, x: number, y: number, ox: number, oy: number, rr: number }
const base = computed<D[]>(() => rows.value.flatMap((r) => { const p = W.dots[r.country]; return p ? [{ r, a3: p.a3, x: p.x, y: p.y, ox: p.x, oy: p.y, rr: r.share ? dotR(r.minutes) : 1.8 }] : [] }))
const byA3 = computed(() => new Map(base.value.map(d => [d.a3, d])))
const inBox = (d: D, b: { x: number, y: number, w: number, h: number }) => d.x > b.x && d.x < b.x + b.w && d.y > b.y && d.y < b.y + b.h
const micro = (d: D) => (W.grid[d.a3]?.length ?? 0) < 2
// In a zoom the dots that overlap are pushed apart (a thin line keeps each one tied to its capital).
const relaxed = computed<D[]>(() => {
  const list = base.value.map(d => ({ ...d }))
  const z = zoom.value
  if (!z) return list
  const b = boxOf(z)
  const u = b.w / Math.min(MAPW.value, MAXH * b.w / b.h)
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
// The dots that are drawn: on a zoom, every country of the region that spoke; on the world only the countries too small to have land.
const dots = computed(() => relaxed.value.filter(d => d.r.share && (zoom.value ? inBox(d, boxOf(zoom.value)) : micro(d))))
const attackers = computed(() => relaxed.value.filter(d => d.r.il))
const arcFrom = (d: D) => { const mx = (d.x + IL.x) / 2, my = (d.y + IL.y) / 2; const dist = Math.hypot(IL.x - d.x, IL.y - d.y); return `M${d.x.toFixed(1)} ${d.y.toFixed(1)} Q${mx.toFixed(1)} ${(my - dist * 0.22).toFixed(1)} ${IL.x} ${IL.y}` }
const arcShown = (d: D) => layer.value === 'attacks' || hovered.value === d.r.country
const arcOpacity = (d: D) => (hovered.value ? (hovered.value === d.r.country ? 0.95 : 0.08) : dayOn.value !== null || regionOn.value ? (lit(d.r) ? 0.7 : 0.06) : 0.5)

// The land: a path of dots for each country; the finer lattice of the region once the view has arrived.
const grid = computed(() => (shownZoom.value ? W.zgrids[shownZoom.value]! : W.grid))
const land = computed(() => Object.entries(grid.value).map(([a3, pts]) => ({ a3, d: mkDotPath(pts), d0: byA3.value.get(a3) })))
const depth = (d: D | undefined) => (d?.r.share ? 0.4 + Math.min(0.56, d.r.share * 1.6) : 0)
const landStyle = (a3: string, d: D | undefined) => {
  const spoke = !!d?.r.share
  const attack = layer.value === 'attacks'
  if (!spoke) return { c: 'var(--ink)', o: attack ? 0.12 : 0.24, w: 2.3 }
  const on = lit(d!.r)
  if (attack) return d!.r.il ? { c: 'var(--stance-critical)', o: on ? 0.85 : 0.15, w: 3 } : { c: unRegionColor(d!.r.region), o: (on ? 0.5 : 0.1) * depth(d) / 0.9, w: 2.7 }
  return { c: unRegionColor(d!.r.region), o: on ? depth(d) : 0.1, w: 2.7 + Math.min(1.6, d!.r.share * 3.5) }
}
const hoverLand = computed(() => { const a3 = hovered.value ? base.value.find(d => d.r.country === hovered.value)?.a3 : null; const pts = a3 ? grid.value[a3] : null; return pts ? mkDotPath(pts) : null })
const hoverDot = computed(() => (hovered.value ? relaxed.value.find(d => d.r.country === hovered.value) ?? null : null))

// Names beside the dots of a zoom, each where it covers no other.
const label = (list: { d: D, text: string, r?: number }[], u: number) => {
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
  if (zoom.value) return label(dots.value.filter(d => lit(d.r)).map(d => ({ d, text: layer.value === 'attacks' && d.r.il ? `${cn(d.r.r.country)} · ${d.r.il}` : cn(d.r.country) })), u)
  if (layer.value === 'attacks') return label(attackers.value.filter(d => lit(d.r) && Math.hypot(d.x - IL.x, d.y - IL.y) > 170).map(d => ({ d, text: `${cn(d.r.country)} · ${d.r.il}`, r: 3 })), u)
  return []
})

// Hover.
const dayLabel = (d: string) => new Intl.DateTimeFormat(locale.value, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8)))
const rowTip = (d: D) => speechTip(d.r.r, [{ label: 'Στο θέμα', value: d.r.share ? `${fmtPct(d.r.share)} της ομιλίας · ${fmtDec(d.r.minutes)}′` : 'δεν το ανέφερε' }, ...(d.r.il ? [{ label: 'Επιθέσεις στο Ισραήλ', value: `${d.r.il} από ${d.r.attacks}` }] : [])])
const enter = (d: D, e: PointerEvent) => { hovered.value = d.r.country; tooltip.show(rowTip(d), e) }
const leave = () => { hovered.value = null; tooltip.hide() }
const pin = (d: D, e: MouseEvent) => { tooltip.pin(rowTip(d), e, { x: e.clientX, y: e.clientY, r: 6 }) }
const stats = computed(() => mkRegionStats(rows.value))
const dayStats = computed(() => mkDayStats(rows.value))
const silent = computed(() => rows.value.filter(r => r.share === 0))
const offTopic = computed(() => rows.value.filter(r => r.share === 0 && r.il))
const ilByRegion = computed(() => { const m = new Map<string, number>(); for (const r of rows.value) if (r.il) m.set(r.region, (m.get(r.region) ?? 0) + r.il); return [...m].sort((a, b) => b[1] - a[1]) })
const show = (tip: Tip, e: PointerEvent) => tooltip.show(tip, e)
const regionTip = (g: string): Tip => { const s = stats.value.find(x => x.key === g)!; return { title: regionName(g), rows: [{ label: 'Ομιλίες στο θέμα', value: `${s.on} από ${s.speeches}` }, { label: 'Λεπτά', value: `${fmtInt(Math.round(s.minutes))}′` }, { label: 'Μερίδιο του χρόνου της περιοχής', value: fmtPct(s.rate) }, { label: 'Επιθέσεις στο Ισραήλ', value: String(ilByRegion.value.find(x => x[0] === g)?.[1] ?? 0) }], note: ZOOMS.includes(g) ? 'Πατήστε για μεγέθυνση.' : null } }
const dayTip = (i: number): Tip => { const s = dayStats.value[i]!; const l = rows.value.filter(r => r.day === i && r.share).sort((a, b) => b.minutes - a.minutes); return { title: dayLabel(MK_DAYS[i]!), rows: [{ label: 'Ομιλίες στο θέμα', value: `${s.on} από ${s.speeches}` }, { label: 'Λεπτά', value: `${fmtInt(Math.round(s.minutes))}′ · ${fmtPct(s.rate)} της μέρας` }, { label: 'Επιθέσεις στο Ισραήλ', value: String(rows.value.filter(r => r.day === i).reduce((a, r) => a + r.il, 0)) }], note: `Περισσότερο: ${l.slice(0, 3).map(r => `${cn(r.country)} ${fmtDec(r.minutes)}′`).join(', ')}` } }
const ilTip = computed<Tip>(() => ({ title: 'Ισραήλ', rows: [{ label: 'Επιθέσεις', value: '50 από 21 ηγέτες' }, ...ilByRegion.value.map(([g, n]) => ({ label: regionName(g), value: String(n), color: unRegionColor(g) }))], note: 'Κάθε τόξο είναι μια ομιλία που επιτέθηκε στο Ισραήλ.' }))
const regionRows = computed(() => [...stats.value].sort((a, b) => b.rate - a.rate))
const zoomList = computed(() => rows.value.filter(r => r.share && r.region === zoom.value).sort((a, b) => b.minutes - a.minutes))
const focusList = computed(() => rows.value.filter(r => r.il && (!zoom.value || r.region === zoom.value)).sort((a, b) => b.il - a.il || b.il / b.attacks - a.il / a.attacks).slice(0, 9))
// The rings: minutes on the topic and attacks on Israel, by region; on a zoom, by country of the region. A part under the pointer lights its region (or country) on the map.
const REST = '\u0000rest'
const ringParts = (value: (r: MkRow) => number): RingPart[] => {
  if (!zoom.value) return UN_REGIONS.map(g => ({ key: g, name: regionName(g), group: null, n: rows.value.filter(r => r.region === g).reduce((a, r) => a + value(r), 0), color: unRegionColor(g) }))
  const l = rows.value.filter(r => r.region === zoom.value && value(r) > 0).sort((a, b) => value(b) - value(a))
  const rest = l.slice(6).reduce((a, r) => a + value(r), 0)
  return [...l.slice(0, 6).map(r => ({ key: r.country, name: cn(r.country), group: null, n: value(r), color: unRegionColor(r.region) })), ...(rest ? [{ key: REST, name: 'Άλλες χώρες', group: null, n: rest, color: 'var(--bar-track)' }] : [])]
}
const minuteParts = computed(() => ringParts(r => r.minutes))
const attackParts = computed(() => ringParts(r => r.il))
const sum = (parts: RingPart[]) => parts.reduce((a, p) => a + p.n, 0)
const minuteMiddle = computed<RingMiddle>(() => ({ big: fmtInt(Math.round(sum(minuteParts.value))), bigCap: 'λεπτά', line: '', cap: zoom.value ? '' : '62 ομιλίες' }))
const attackMiddle = computed<RingMiddle>(() => ({ big: fmtInt(sum(attackParts.value)), bigCap: 'επιθέσεις', line: '', cap: zoom.value ? '' : '21 ηγέτες' }))
const minutePointed = (p: RingPart): RingMiddle => ({ big: fmtInt(Math.round(p.n)), bigCap: 'λεπτά', line: p.name, cap: fmtPct(p.n / Math.max(1, sum(minuteParts.value))) })
const attackPointed = (p: RingPart): RingMiddle => ({ big: fmtInt(p.n), bigCap: 'επιθέσεις', line: p.name, cap: fmtPct(p.n / Math.max(1, sum(attackParts.value))) })
const onRing = (p: RingPart | null) => { if (zoom.value) hovered.value = p && p.key !== REST ? p.key : null; else regionOn.value = p?.key ?? null }
const REGION_AT: Record<string, { x: number, y: number }> = { 'North America': { x: 140, y: 190 }, 'Latin America & Caribbean': { x: 150, y: 330 }, 'Europe': { x: 395, y: 38 }, 'Africa': { x: 380, y: 330 }, 'Asia-Pacific': { x: 790, y: 418 }, 'Middle East': { x: 640, y: 250 } }
</script>

<template>
  <div class="mkE">
    <div class="mkE-top">
      <div class="mkE-head">
        <h3 class="plegma-view-title">Ισραήλ–Παλαιστίνη</h3>
      </div>
      <div class="mkF-controls">
        <button v-if="zoom" type="button" class="mkE-chip" @click="nav({ z: undefined })">← Όλος ο κόσμος</button>
        <SegmentedControl :model-value="layer" label="Προβολή" :options="[{ value: 'topic', label: 'Θέμα' }, { value: 'attacks', label: 'Επιθέσεις' }]" @update:model-value="v => nav({ s: v === 'topic' ? undefined : v })" />
      </div>
    </div>
    <div class="mkG-body">
    <div ref="mapEl" class="mkG-map">
    <svg :viewBox="`${view.x} ${view.y} ${view.w} ${view.h}`" :style="{ aspectRatio: `${view.w} / ${view.h}`, maxHeight: `${MAXH}px` }" role="img" aria-label="Χάρτης">
      <g fill="none" stroke-linecap="round" class="mkE-land">
        <path v-for="c in land" :key="c.a3" :d="c.d" :stroke="landStyle(c.a3, c.d0).c" :stroke-width="landStyle(c.a3, c.d0).w * px * (shownZoom ? 1.35 : 1)" :stroke-opacity="landStyle(c.a3, c.d0).o" />
      </g>
      <g fill="none" stroke-linecap="round">
        <path v-for="c in land.filter(c => c.d0)" :key="`h${c.a3}`" :d="c.d" class="mkE-hit" stroke="transparent" :stroke-width="9 * px * (shownZoom ? 1.35 : 1)" @pointermove="e => enter(c.d0!, e)" @pointerleave="leave" @click="e => pin(c.d0!, e)" />
        <path v-if="hoverLand" :d="hoverLand" stroke="var(--ink)" :stroke-width="2.8 * px * (shownZoom ? 1.35 : 1)" stroke-opacity="0.8" pointer-events="none" />
      </g>
      <g fill="none">
        <template v-for="d in attackers" :key="`a${d.r.country}`">
          <path v-if="arcShown(d)" :d="arcFrom(d)" stroke="var(--stance-critical)" :stroke-width="(0.9 + d.r.il * 0.55) * px" :opacity="arcOpacity(d)" class="mkE-arc" pointer-events="none" />
          <circle v-if="arcShown(d)" :cx="d.x" :cy="d.y" :r="2.6 * px" fill="var(--stance-critical)" :opacity="arcOpacity(d)" pointer-events="none" />
        </template>
      </g>
      <g>
        <template v-for="d in dots" :key="d.r.country">
          <line v-if="d.x !== d.ox || d.y !== d.oy" :x1="d.ox" :y1="d.oy" :x2="d.x" :y2="d.y" stroke="var(--ink)" :stroke-width="px" opacity="0.4" />
          <circle :cx="d.x" :cy="d.y" :r="d.rr * px"
            :fill="d.r.main ? unRegionColor(d.r.region) : 'var(--surface-page)'"
            :stroke="layer === 'attacks' && d.r.il ? 'var(--stance-critical)' : unRegionColor(d.r.region)" :stroke-width="1.5 * px"
            :opacity="!lit(d.r) ? 0.12 : layer === 'attacks' ? (d.r.il ? 1 : 0.4) : 1" />
          <circle v-if="d.r.greece && layer === 'topic' && lit(d.r)" :cx="d.x" :cy="d.y" :r="(d.rr + 3.5) * px" fill="none" stroke="var(--ink)" :stroke-width="px" :stroke-dasharray="`${2 * px} ${2 * px}`" />
          <circle class="mkE-hit" :cx="d.x" :cy="d.y" :r="Math.max(d.rr, 6) * px" @pointermove="e => enter(d, e)" @pointerleave="leave" @click="e => pin(d, e)" />
        </template>
        <circle :cx="IL.x" :cy="IL.y" :r="(zoom === 'Middle East' ? 9 : 5.5) * px" fill="var(--ink)" />
        <circle class="mkE-hit" :cx="IL.x" :cy="IL.y" :r="9 * px" @pointermove="e => show(ilTip, e)" @pointerleave="tooltip.hide()" />
      </g>
      <g pointer-events="none">
        <text v-for="n in names" :key="n.key" class="un-label" :style="{ fontSize: `${11.5 * px}px`, strokeWidth: `${3 * px}px`, opacity: hovered && hovered !== n.key ? 0.25 : 1 }" :x="n.x" :y="n.y" :text-anchor="n.end ? 'end' : 'start'">{{ n.text }}</text>
        <text v-if="hoverDot && !names.some(n => n.key === hoverDot!.r.country)" class="un-label" :style="{ fontSize: `${11.5 * px}px`, strokeWidth: `${3 * px}px` }" :x="hoverDot.x + (hoverDot.rr + 5) * px" :y="hoverDot.y + 4 * px">{{ cn(hoverDot.r.country) }}</text>
      </g>
      <g v-if="!zoom">
        <g v-for="(at, g) in REGION_AT" :key="g" :class="['mkE-region', { 'is-link': ZOOMS.includes(g as string) }]" @pointermove="e => { regionOn = g as string; show(regionTip(g as string), e) }" @pointerleave="regionOn = null; tooltip.hide()" @click="ZOOMS.includes(g as string) && nav({ z: g as string })">
          <rect :x="at.x - 6" :y="at.y - 14" width="130" height="34" fill="transparent" />
          <text class="un-label" :x="at.x" :y="at.y" :style="{ fill: 'var(--ink)', fontSize: `${14 * px}px`, strokeWidth: `${3 * px}px` }">{{ regionName(g as string) }}{{ ZOOMS.includes(g as string) ? ' ⌕' : '' }}</text>
          <text class="un-label is-small" :x="at.x" :y="at.y + 15 * px" :style="{ fontSize: `${12 * px}px`, strokeWidth: `${3 * px}px` }">{{ fmtPct(stats.find(s => s.key === g)!.rate) }} · {{ fmtInt(Math.round(stats.find(s => s.key === g)!.minutes)) }}′</text>
        </g>
      </g>
    </svg>
    <div class="mkE-days" role="group" aria-label="Μέρα">
      <span class="mkE-days-label">Μέρα</span>
      <button v-for="(d, i) in MK_DAYS" :key="d" type="button" class="mkE-chip" :aria-pressed="dayOn === i" @pointerenter="e => { dayOn = i; show(dayTip(i), e) }" @pointermove="e => show(dayTip(i), e)" @pointerleave="dayOn = null; tooltip.hide()">
        {{ dayLabel(d) }} <i>{{ dayStats[i]!.on }}</i>
      </button>
    </div>
    <p class="mkE-note">Κάθε χώρα είναι η γη της · πιο έντονη = μεγαλύτερο μερίδιο της ομιλίας στο θέμα · περάστε το ποντίκι πάνω της · πατήστε μια περιοχή (⌕) για μεγέθυνση</p>
    </div>
    <aside class="mkG-side">
      <section class="mkG-ring">
        <h3 class="plegma-view-title">Λεπτά στο θέμα{{ zoom ? ` · ${regionName(zoom)}` : '' }}</h3>
        <div class="mkG-ringbox"><ClientOnly><PlegmaRing :min-r="40" :parts="minuteParts" :middle="minuteMiddle" :pointed="minutePointed" @hover="onRing" /></ClientOnly></div>
        <p v-if="!zoom" class="mk-legend"><span v-for="g in UN_REGIONS" :key="g"><i class="mk-dot" :style="{ background: unRegionColor(g) }" />{{ regionName(g) }}</span></p>
      </section>
      <section class="mkG-ring">
        <h3 class="plegma-view-title">Επιθέσεις στο Ισραήλ{{ zoom ? ` · ${regionName(zoom)}` : '' }}</h3>
        <div class="mkG-ringbox"><ClientOnly><PlegmaRing :min-r="40" :parts="attackParts" :middle="attackMiddle" :pointed="attackPointed" @hover="onRing" /></ClientOnly></div>
      </section>
      <section v-if="zoom" class="mk-card">
        <h3 class="plegma-view-title">{{ regionName(zoom) }} · ομιλητές</h3>
        <div class="mk-rows mk-scroll">
          <div v-for="r in zoomList" :key="r.country" class="mk-row is-hover" @pointerenter="hovered = r.country" @pointerleave="hovered = null">
            <span>{{ cn(r.country) }}</span><i>{{ fmtDec(r.minutes) }}′ · {{ fmtPct(r.share) }}</i>
            <span class="mk-bar2"><u :style="{ width: `${r.share * 100}%`, background: unRegionColor(r.region) }" /></span>
          </div>
        </div>
      </section>
      <section v-if="layer === 'attacks'" class="mk-card">
        <h3 class="plegma-view-title">Πόσο κεντρικό είναι το Ισραήλ σε αυτούς</h3>
        <div class="mk-rows">
          <div v-for="r in focusList" :key="r.country" class="mk-row is-hover" @pointerenter="hovered = r.country" @pointerleave="hovered = null">
            <span>{{ cn(r.country) }}</span><i>{{ r.il }} από {{ r.attacks }}</i>
            <span class="mk-bar2"><u :style="{ width: `${r.il / Math.max(1, r.attacks) * 100}%`, background: 'var(--stance-critical)' }" /></span>
          </div>
        </div>
      </section>
      <section class="mk-card">
        <h3 class="plegma-view-title">Σιωπές και αντιστροφές</h3>
        <p class="mk-note"><b>{{ silent.length }}</b> δεν το ανέφεραν. <b>{{ rows.filter(r => r.share && !r.attacks).length }}</b> από τους 62 που το ανέφεραν δεν επιτέθηκαν σε κανέναν.</p>
        <p class="mk-note"><b>{{ offTopic.length }}</b> επιτέθηκαν στο Ισραήλ χωρίς θέμα: {{ offTopic.map(r => cn(r.country)).join(', ') }}.</p>
        <p class="mk-note">Νετανιάχου: 22 επιθέσεις, καμία στην Παλαιστίνη ή στη Χαμάς. Τη Χαμάς κατηγόρησαν Βραζιλία, Γκάνα, Βουλγαρία.</p>
      </section>
    </aside>
    </div>
  </div>
</template>

<style>
.mkG-ring { display: flex; flex-direction: column; gap: 4px; }
.mkG-ringbox { height: 190px; display: flex; }
.mk-legend { margin: 0; display: flex; flex-wrap: wrap; gap: 2px 12px; font-size: var(--text-caption); color: var(--text-secondary); }
.mk-legend span { display: inline-flex; align-items: center; }
.mkG-body { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 1fr); gap: var(--space-4); align-items: start; }
.mkG-map { display: flex; flex-direction: column; gap: var(--space-3); min-width: 0; }
.mkG-side { display: flex; flex-direction: column; gap: var(--space-3); min-width: 0; }
.mk-card { --card-glass: color-mix(in srgb, var(--surface-page) 82%, transparent); padding: var(--space-3); background: var(--card-glass); backdrop-filter: blur(10px); border: 1px solid var(--border); border-radius: var(--radius); display: flex; flex-direction: column; gap: 8px; }
.mk-card h3 { margin: 0; }
.mk-note { margin: 0; font-size: var(--text-caption); color: var(--text-secondary); line-height: 1.45; }
.mk-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 12px; }
.mk-stat b { display: block; font-size: 22px; line-height: 1.1; font-weight: 600; color: var(--ink); }
.mk-stat span { font-size: var(--text-caption); color: var(--text-secondary); }
.mk-rows { display: flex; flex-direction: column; gap: 7px; }
.mk-scroll { max-height: 300px; overflow-y: auto; padding-right: 4px; }
.mk-row { display: grid; grid-template-columns: 1fr auto; gap: 2px 8px; font-size: var(--text-caption); color: var(--ink); }
.mk-row i { font-style: normal; color: var(--text-secondary); }
.mk-row.is-hover:hover { background: color-mix(in srgb, var(--ink) 5%, transparent); }
.mk-row.is-link { cursor: pointer; }
.mk-row .mk-bar2 { grid-column: 1 / -1; height: 4px; border-radius: 2px; background: var(--bar-track); overflow: hidden; }
.mk-row .mk-bar2 u { display: block; height: 100%; border-radius: 2px; text-decoration: none; }
.mk-dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 6px; }
.mkF-controls { display: flex; align-items: center; gap: 8px; }
.mkE-region.is-link { cursor: pointer; }
.mkE-region.is-link:hover text:first-of-type { text-decoration: underline; }
</style>
