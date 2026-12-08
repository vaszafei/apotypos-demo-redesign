import { useElementSize } from '@vueuse/core'

// The window in time of Εκλογές › Δημοσκοπήσεις: a span of days (at most four months) on the years since 2019, dragged with the pointer and zoomed with the wheel, and shared by the views that have a date axis
// (it stays where it is when the view changes). `M` are the margins of the chart; the strip of all the years stands in the bottom margin.
export const ELW_FULL = { from: elwDay('2019-03-01'), to: elwDay('2027-06-01') }
export const ELW_STRIP = { top: 46, h: 22 }
export const ELW_MAX_SPAN = 122
const MIN_SPAN = 14

export const useElectionsWindow = (M: { l: number, r: number, t: number, b: number }, onGrab: () => void, initial: { from: number, to: number }) => {
  const { t, locale } = useI18n()
  const tooltip = useTooltipStore()
  const box = ref<HTMLElement | null>(null)
  const svgEl = ref<SVGSVGElement>()
  const { width, height } = useElementSize(box)
  const view = useState('elw-window', () => ({ ...initial }))
  const W = computed(() => Math.max(320, width.value))
  const H = computed(() => Math.max(260, height.value))
  const PW = computed(() => W.value - M.l - M.r)
  const CW = PW
  const span = computed(() => view.value.to - view.value.from)
  const x = (day: number) => M.l + (day - view.value.from) / span.value * CW.value
  const mx = (day: number) => M.l + (day - ELW_FULL.from) / (ELW_FULL.to - ELW_FULL.from) * PW.value
  const inside = (px: number, pad = 0) => px >= M.l - pad && px <= M.l + CW.value + pad
  const clamp = (from: number, to: number) => {
    const s = Math.min(ELW_MAX_SPAN, Math.max(MIN_SPAN, to - from))
    const f = Math.min(ELW_FULL.to - s, Math.max(ELW_FULL.from, from))
    view.value = { from: f, to: f + s }
  }

  // Drag the window; `dragMove` tells whether the move was the window's (else it is a hover).
  const dragging = ref(false)
  let drag: { x: number, from: number, to: number, moved: boolean } | null = null
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return
    drag = { x: e.clientX, from: view.value.from, to: view.value.to, moved: false }
  }
  const dragMove = (e: PointerEvent) => {
    if (!drag) return false
    const dx = e.clientX - drag.x
    if (!drag.moved && Math.abs(dx) < 4) return true
    if (!drag.moved) { drag.moved = true; dragging.value = true; svgEl.value?.setPointerCapture(e.pointerId); onGrab(); tooltip.hide() }
    const days = dx / CW.value * (drag.to - drag.from)
    clamp(drag.from - days, drag.to - days)
    return true
  }
  const up = () => { drag = null; dragging.value = false }
  // The wheel zooms the window at the pointer, and a sideways wheel moves it in time.
  const onWheel = (e: WheelEvent) => {
    e.preventDefault()
    tooltip.hide()
    const r = svgEl.value!.getBoundingClientRect()
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      const days = e.deltaX / CW.value * span.value
      clamp(view.value.from + days, view.value.to + days)
      return
    }
    const rel = Math.min(CW.value, Math.max(0, e.clientX - r.left - M.l))
    const at = view.value.from + rel / CW.value * span.value
    const s = Math.min(ELW_MAX_SPAN, Math.max(MIN_SPAN, span.value * Math.exp(e.deltaY * (e.ctrlKey ? 0.012 : 0.0016))))
    const f = at - rel / CW.value * s
    clamp(f, f + s)
  }

  // The strip of all the years: a press moves the window there, and a drag goes on moving it.
  let strip: DOMRect | null = null
  const toStrip = (e: PointerEvent) => {
    const day = ELW_FULL.from + (e.clientX - strip!.left - M.l) / PW.value * (ELW_FULL.to - ELW_FULL.from)
    clamp(day - span.value / 2, day + span.value / 2)
  }
  const stripDown = (e: PointerEvent) => { const el = e.currentTarget as SVGGElement; strip = el.ownerSVGElement!.getBoundingClientRect(); el.setPointerCapture(e.pointerId); tooltip.hide(); toStrip(e) }
  const stripMove = (e: PointerEvent) => { if (strip) toStrip(e) }
  const stripUp = () => { strip = null }

  // The axis: a tick every six months of a wide window, every three of a middle one, every month of a narrow one and every week of the narrowest; the year at January.
  const monthName = (yr: number, m: number) => new Intl.DateTimeFormat(locale.value, { month: 'short', timeZone: 'UTC' }).format(Date.UTC(yr, m, 1))
  const dayName = (day: number) => new Intl.DateTimeFormat(locale.value, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(day * 86400000)
  const ticks = computed(() => {
    const out: { day: number, label: string, year: boolean }[] = []
    if (span.value <= 130) {
      const every = CW.value / (span.value / 7) < 62 ? 14 : 7
      for (let day = Math.ceil(view.value.from); day <= view.value.to; day++) if (day % every === 4) out.push({ day, label: dayName(day), year: false })
      return out
    }
    const step = span.value > 1500 ? 6 : span.value > 520 ? 3 : 1
    const y0 = new Date(view.value.from * 86400000).getUTCFullYear()
    const y1 = new Date(view.value.to * 86400000).getUTCFullYear()
    for (let yr = y0; yr <= y1; yr++) for (let m = 0; m < 12; m += step) { const day = Date.UTC(yr, m, 1) / 86400000; if (day >= view.value.from && day <= view.value.to) out.push({ day, label: m === 0 ? String(yr) : monthName(yr, m), year: m === 0 }) }
    return out
  })
  const electionLabel = (e: ElwElection) => `${t(`elw.election.${e.type}.short`)} ${new Intl.DateTimeFormat(locale.value, { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(Date.parse(`${e.date}T00:00:00Z`))}`

  return { box, svgEl, W, H, PW, CW, view, span, x, mx, inside, clamp, dragging, onDown, dragMove, up, onWheel, stripDown, stripMove, stripUp, ticks, electionLabel }
}
