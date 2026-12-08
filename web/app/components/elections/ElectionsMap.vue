<script setup lang="ts">
import { useElementSize, useWindowSize } from '@vueuse/core'
import PlegmaRing from '~/components/plegma/PlegmaRing.vue'
import type { RingMiddle, RingPart } from '~/components/plegma/PlegmaRing.vue'
import type { Tip } from '~/stores/tooltip'
// Εκλογές › Επισκόπηση: the official results on the map of Greece, laid out as the map of Αναλύσεις › ΟΗΕ › Ισραήλ–Παλαιστίνη: the country as a lattice of dots, each district its own land, tinted by the party that came first
// (stronger = it won by more), and a column of rings and a list beside it. A pointer on a district reads its vote, a click goes into it, the wheel zooms at the pointer and a drag moves the map.
// The button changes the layer: the first party, or the share of one party (the one picked in a ring). The three elections are the control at the top.
const props = defineProps<{ data: ElwData }>()
const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()
const tooltip = useTooltipStore()
const W = grMap
const WORLD = W.view

const elections = computed(() => props.data.elections)
const election = computed(() => elections.value.find(e => e.id === route.query.e) ?? elections.value.filter(e => e.type === 'parliament').at(-1)!)
const layer = computed(() => (route.query.layer === 'share' ? 'share' : 'winner'))
const party = ref(typeof route.query.party === 'string' && props.data.parties.some(p => p.key === route.query.party) ? route.query.party : 'nd')
const nav = (q: Record<string, string | undefined>) => router.replace({ query: { ...route.query, ...q } })
const shortDate = (e: ElwElection) => `${t(`elw.election.${e.type}.short`)} ${new Intl.DateTimeFormat(locale.value, { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(Date.parse(`${e.date}T00:00:00Z`))}`
const pct = (v: number) => `${fmtDec(v)}%`

// The districts of the chosen election: the parties by share, and the one that came first.
interface Row { id: string, name: string, valid: number, reg: number, turnout: number, sorted: [string, number][], win: [string, number] | null, seats: number | null }
const rows = computed(() => {
  const m = new Map<string, Row>()
  for (const [id, d] of Object.entries(props.data.districts)) {
    if (!W.grid[id]) continue
    const e = d.e[election.value.id]
    if (!e) continue
    const sorted = Object.entries(e.r).filter(([k]) => k !== 'other').sort((a, b) => b[1] - a[1])
    m.set(id, { id, name: d.name, valid: e.valid, reg: e.reg, turnout: (e.valid + e.blank + e.invalid) / e.reg * 100, sorted, win: sorted[0] ?? null, seats: d.seats })
  }
  return m
})
const maxShare = computed(() => Math.max(1, ...[...rows.value.values()].map(r => r.sorted.find(([k]) => k === party.value)?.[1] ?? 0)))
const strength = (r: Row) => 0.45 + 0.55 * Math.min(1, Math.max(0, ((r.win?.[1] ?? 0) - 18) / 32))

// The view moves between the whole country and a district, and with the wheel and a drag.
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
const MAX_HEIGHT = computed(() => Math.max(520, winH.value - 200))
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
const focus = ref<string | null>(null)
const ringOn = ref<string | null>(null)
const toCountry = () => { focus.value = null; go(WORLD) }
const enter = (id: string, e: PointerEvent) => { hovered.value = id; tooltip.show(districtTip(id), e) }
const leave = () => { hovered.value = null; tooltip.hide() }
const open = (id: string) => { focus.value = id; tooltip.hide(); const m = W.mains[id]; if (m) go(grViewOf(m, WORLD)) }
watch(() => election.value.id, () => tooltip.hide())

// The land: a path of dots for each district, from the lattice that fits the zoom (the finer ones only where the view is).
const lod = computed<'world' | GrLevelName>(() => (scale.value >= SHOW_AT.deep && loaded.has('deep') ? 'deep' : scale.value >= SHOW_AT.fine && loaded.has('fine') ? 'fine' : 'world'))
interface LandPath { id: string, d: string, p: number }
const worldLand = Object.entries(W.grid).map(([id, pts]): LandPath => ({ id, d: grDotPath(pts), p: W.pitch }))
const land = computed<LandPath[]>(() => {
  const l = lod.value
  if (l === 'world') return worldLand
  return Object.entries(loaded.get(l)!).map(([id, pts]) => ({ id, d: grDotPath(pts, view), p: W.levels[l].pitch })).filter(c => c.d)
})
const lit = (r: Row) => {
  if (ringOn.value) return layer.value === 'winner' ? r.win?.[0] === ringOn.value : (r.sorted.find(([k]) => k === ringOn.value)?.[1] ?? 0) > 0
  return true
}
// The district gone into keeps its colors; the others step back.
const landStyle = (id: string) => {
  const s = landColors(id)
  return focus.value && id !== focus.value ? { ...s, o: s.o * 0.22 } : s
}
const landColors = (id: string) => {
  const r = rows.value.get(id)
  if (!r || !r.win) return { c: 'var(--ink)', o: 0.2, w: 0.5 }
  if (layer.value === 'share') {
    const v = r.sorted.find(([k]) => k === party.value)?.[1] ?? 0
    return { c: elwColor(party.value), o: lit(r) ? 0.1 + 0.9 * Math.min(1, v / maxShare.value) : 0.06, w: 0.7 }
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
    const r = rows.value.get(id)
    if (!r) return []
    const x = b.x + b.w / 2, y = b.y + b.h / 2
    const half = r.name.length * 3.2 * px.value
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
  const r = rows.value.get(id)
  const d = props.data.districts[id]
  if (!r) return { title: d?.name ?? id, rows: [], note: t('elw.map.novote') }
  return {
    title: `${r.name} · ${shortDate(election.value)}`,
    rows: [
      ...r.sorted.slice(0, 4).map(([k, v]) => ({ label: t(`elw.party.${k}`), value: pct(v), color: elwColor(k) })),
      { label: t('elw.tip.valid'), value: fmtInt(r.valid) },
      { label: t('elw.tip.turnout'), value: pct(r.turnout) },
      ...(election.value.type === 'parliament' && r.seats ? [{ label: t('elw.map.seats'), value: fmtInt(r.seats) }] : [])
    ],
    note: null
  }
}

// The rings: the vote (of the country, or of the district picked) and the seats of the country. A part under the pointer lights the districts it won; a click picks the party of the layer of shares.
const FEW = 1.4
const short = (name: string) => (name.length > 12 ? `${name.slice(0, 11)}…` : name)
const partsOf = (shares: [string, number][], rest: string): RingPart[] => {
  const main = shares.filter(([, v]) => v >= FEW)
  const other = shares.filter(([, v]) => v < FEW).reduce((s, [, v]) => s + v, 0)
  return [...main.map(([k, v]) => ({ key: k, name: t(`elw.party.${k}`), label: `${short(t(`elw.party.${k}`))} · ${pct(v)}`, group: null, n: v, color: elwColor(k) })), ...(other > 0.05 ? [{ key: REST, name: rest, label: `${rest} · ${pct(other)}`, group: null, n: other, color: 'var(--bar-track)' }] : [])]
}
const REST = '\u0000rest'
const voteShares = computed<[string, number][]>(() => {
  const r = focus.value ? rows.value.get(focus.value)?.sorted : null
  return r ?? Object.entries(election.value.results).filter(([k]) => k !== 'other').sort((a, b) => b[1] - a[1])
})
const voteParts = computed(() => partsOf(voteShares.value, t('elw.map.others')))
const seatParts = computed<RingPart[]>(() => Object.entries(election.value.seats).sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ key: k, name: t(`elw.party.${k}`), label: `${short(t(`elw.party.${k}`))} · ${fmtInt(n)}`, group: null, n, color: elwColor(k) })))
const totalSeats = computed(() => seatParts.value.reduce((s, p) => s + p.n, 0))
const voteMiddle = computed<RingMiddle>(() => {
  const r = focus.value ? rows.value.get(focus.value) : null
  return { big: fmtInt(r ? r.valid : election.value.valid), bigCap: t('elw.tip.valid'), line: r ? r.name : '', cap: '' }
})
const seatMiddle = computed<RingMiddle>(() => ({ big: fmtInt(totalSeats.value), bigCap: t('elw.map.seats'), line: '', cap: '' }))
const votePointed = (p: RingPart): RingMiddle => ({ big: pct(p.n), bigCap: '', line: p.name, cap: '' })
const seatPointed = (p: RingPart): RingMiddle => ({ big: fmtInt(p.n), bigCap: t('elw.map.seats'), line: p.name, cap: fmtPct(p.n / Math.max(1, totalSeats.value)) })
const onRing = (p: RingPart | null) => { ringOn.value = p && p.key !== REST ? p.key : null }
const pick = (p: RingPart) => { if (p.key !== REST) party.value = p.key }

// The list: the districts each party came first in.
const wins = computed(() => {
  const m = new Map<string, number>()
  for (const r of rows.value.values()) if (r.win) m.set(r.win[0], (m.get(r.win[0]) ?? 0) + 1)
  return [...m].sort((a, b) => b[1] - a[1])
})
const racing = computed(() => rows.value.size)
const closest = computed(() => [...rows.value.values()].filter(r => r.sorted.length > 1).map(r => ({ r, gap: r.sorted[0]![1] - r.sorted[1]![1] })).sort((a, b) => a.gap - b.gap).slice(0, 6))
</script>

<template>
  <div class="elw-map">
    <div class="elw-map-top">
      <h3 class="plegma-view-title">{{ t('elw.map.title') }}</h3>
      <div class="elw-map-controls">
        <button v-if="scale > 1.001 || focus" type="button" class="elw-chip" @click="toCountry">{{ t('elw.map.back') }}</button>
        <SegmentedControl :model-value="election.id" class="elw-map-tab" :label="t('elw.map.election')" :options="elections.map(e => ({ value: e.id, label: shortDate(e) }))" @update:model-value="v => nav({ e: v })" />
        <SegmentedControl :model-value="layer === 'share' ? 'share' : ''" class="elw-map-tab" :label="t('elw.map.layer')" :options="[{ value: 'share', label: t('elw.map.layer.share', { party: t(`elw.party.${party}`) }) }]" @update:model-value="v => nav({ layer: v })" @again="nav({ layer: undefined })" />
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
            <path v-for="c in land" :key="`h${c.id}`" :d="c.d" class="elw-map-hit" stroke="transparent" :stroke-width="c.p * 2.4" @pointermove="e => enter(c.id, e)" @pointerleave="leave" @click="open(c.id)" />
            <path v-for="c in hoverLand" :key="`o${c.id}`" :d="c.d" stroke="var(--ink)" :stroke-width="c.p * 0.85" stroke-opacity="0.8" pointer-events="none" />
          </g>
          <g pointer-events="none">
            <text v-for="n in names" :key="n.id" class="un-label" text-anchor="middle" :style="{ fontSize: `${11.5 * px}px`, strokeWidth: `${3 * px}px`, opacity: hovered && hovered !== n.id ? 0.3 : 1 }" :x="n.x" :y="n.y">{{ n.text }}</text>
          </g>
        </svg>
        <p class="elw-note">{{ t('elw.map.note') }}</p>
      </div>
      <aside class="elw-map-side">
        <div class="elw-map-rings">
          <section class="elw-map-ring">
            <h3 class="plegma-view-title">{{ t('elw.map.ring.vote') }}</h3>
            <div class="elw-map-ringbox"><PlegmaRing labels :min-r="40" :parts="voteParts" :middle="voteMiddle" :pointed="votePointed" @hover="onRing" @pick="pick" /></div>
          </section>
          <section class="elw-map-ring">
            <h3 class="plegma-view-title">{{ t('elw.map.ring.seats') }}</h3>
            <div class="elw-map-ringbox"><PlegmaRing labels :min-r="40" :parts="seatParts" :middle="seatMiddle" :pointed="seatPointed" @hover="onRing" @pick="pick" /></div>
          </section>
        </div>
        <section class="elw-card">
          <h3 class="plegma-view-title">{{ t('elw.map.wins.title', { n: racing }) }}</h3>
          <ul class="elw-map-rows">
            <li v-for="[k, n] in wins" :key="k" :class="{ 'is-on': ringOn === k }" @pointerenter="ringOn = k" @pointerleave="ringOn = null" @click="party = k">
              <span>{{ t(`elw.party.${k}`) }}</span><i>{{ n }}</i>
              <span class="elw-map-track"><u :style="{ width: `${n / racing * 100}%`, background: elwColor(k) }" /></span>
            </li>
          </ul>
        </section>
        <section class="elw-card">
          <h3 class="plegma-view-title">{{ t('elw.map.close.title') }}</h3>
          <ul class="elw-map-rows">
            <li v-for="c in closest" :key="c.r.id" @pointerenter="hovered = c.r.id" @pointerleave="hovered = null" @click="open(c.r.id)">
              <span>{{ c.r.name }}</span><i>{{ t(`elw.party.${c.r.sorted[0]![0]}`) }} +{{ fmtDec(c.gap) }} {{ t('elw.pp') }}</i>
            </li>
          </ul>
        </section>
      </aside>
    </div>
  </div>
</template>
