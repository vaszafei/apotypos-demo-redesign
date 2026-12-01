import { regionBox } from '../plegma-camera'
import { athensMidnight } from '../plegma-branches'
import { smooth } from '../plegma-hero'
import { LANE_TITLE_GAP, layoutLanes } from '../plegma-lanes'
import type { LaneStory } from '../plegma-lanes'
import { TAU, clamp, withAlpha } from './stage-draw-util'
import type { StageState } from './stage-state'
import type { StageDeps } from './stage-core'

// The lanes of a theme in view (utils/plegma/plegma-lanes.ts), in the map region: a lane per large story over the days of the theme, a node per article in the color of its
// group (the first filled), the title before the lane and the articles after it; the other stories as one faint strip under the lanes, and the days band at the bottom, as on a story.
const ROW_MAX = 22
const ROW_MIN = 15
const ROW_SPREAD = 26
// The room for the titles of the stories that start on the first day, and for the count after a lane.
const LEAD = 200
const TAIL = 36
const TITLE_MAX = 34
const BAND = 40
const AXIS = 16
const STRIP = 22
const DOT = 2.1
const DOT_FIRST = 3.2
const DOT_REST = 1.5
// The lanes come in one after another, the largest story first (LANE_LAG s apart), each drawn from its first article to its last in LANE_GROW s; leaving, they draw back.
const LANE_LAG = 0.045
const LANE_GROW = 0.7

type Laid = {
  key: string
  t0: number
  t1: number
  x: (t: number) => number
  lanes: { story: number, y: number, x0: number, x1: number, title: string, titleX0: number, dots: Float32Array, rank: number }[]
  rest: { count: number, y: number, dots: Float32Array, slots: Uint8Array }
  band: { x: number, y: number }[]
  base: number
  ticks: { x: number, minute: number, label: boolean }[]
  axisY: number
}

// Dots on a line that keep apart: each takes the nearest free offset from the line, up to `room` (Observable Plot's dodge), with the placed ones bucketed by x.
const dodger = (cell: number) => {
  const grid = new Map<number, number[]>()
  return (x: number, y: number, r: number, room: number) => {
    const k = Math.floor(x / cell)
    const near = [...(grid.get(k - 1) ?? []), ...(grid.get(k) ?? []), ...(grid.get(k + 1) ?? [])]
    let at = y
    for (let n = 0; n < 40; n++) {
      const off = (n % 2 ? -1 : 1) * Math.ceil(n / 2) * (r * 2 + 0.6)
      if (Math.abs(off) > room) break
      let free = true
      for (let q = 0; q < near.length; q += 3) if (Math.hypot(near[q]! - x, near[q + 1]! - (y + off)) < near[q + 2]! + r + 0.4) { free = false; break }
      if (free) { at = y + off; break }
    }
    const list = grid.get(k) ?? []
    list.push(x, at, r)
    grid.set(k, list)
    return at
  }
}

export const createStageLanes = (st: StageState, deps: StageDeps) => {
  const { plegma, reduced, t } = deps
  let laid: Laid | null = null
  let lit = -1
  let litMix = 0
  let since = 0
  const measure = (g: CanvasRenderingContext2D, text: string) => g.measureText(text).width
  const titleOf = (s: LaneStory) => (s.name.length > TITLE_MAX ? `${s.name.slice(0, TITLE_MAX - 1).trim()}…` : s.name)

  const layout = (g: CanvasRenderingContext2D, list: LaneStory[]): Laid | null => {
    if (!plegma.region) return null
    const box = regionBox(st.width, st.height, plegma.region)
    const key = `${st.width}|${st.height}|${box.cx}|${box.cy}|${box.w}|${box.h}|${list.length}|${list[0]?.id}`
    if (laid?.key === key) return laid
    let lo = Infinity
    let hi = -Infinity
    for (const s of list) if (s.t.length) { lo = Math.min(lo, s.t[0]!); hi = Math.max(hi, s.t.at(-1)!) }
    if (!Number.isFinite(lo)) return null
    const t0 = athensMidnight(lo)
    const t1 = athensMidnight(athensMidnight(hi) + 1440 + 720)
    const left = box.cx - box.w / 2
    const right = box.cx + box.w / 2
    const top = box.cy - box.h / 2
    const axisY = box.cy + box.h / 2 - 4
    const base = axisY - AXIS
    const stripY = base - BAND - STRIP / 2
    const X0 = left + LEAD
    const X1 = right - TAIL
    const x = (m: number) => X0 + ((m - t0) / (t1 - t0)) * (X1 - X0)
    g.font = `11px ${st.fontText}`
    const room = stripY - STRIP / 2 - 6 - top
    const row = clamp(room / 28, ROW_MIN, ROW_MAX)
    const rows = Math.floor(room / row)
    const titles = list.map(titleOf)
    const counts = list.map(s => measure(g, fmtInt(s.n)) + 8 + 18)
    const res = layoutLanes(list, rows, x, i => measure(g, titles[i]!), i => counts[i]!)
    const ranks = [...res.lanes].sort((a, b) => list[b.story]!.n - list[a.story]!.n)
    // The rows that are used share the height down to the strip (a little more room each, never more than ROW_SPREAD).
    const step = Math.min(ROW_SPREAD, room / Math.max(1, res.rows))
    const lanes = res.lanes.map((lane) => {
      const s = list[lane.story]!
      const y = top + lane.row * step + step / 2
      const dodge = dodger(8)
      const dots = new Float32Array(s.t.length * 2)
      for (let j = 0; j < s.t.length; j++) {
        const px = x(s.t[j]!)
        dots[j * 2] = px
        dots[j * 2 + 1] = j === 0 ? y : dodge(px, y, DOT, step / 2 - 2)
      }
      const x0 = x(s.t[0]!)
      const titleX0 = x0 - LANE_TITLE_GAP - measure(g, titles[lane.story]!)
      return { story: lane.story, y, x0, x1: Math.max(x(s.t.at(-1)!), x0 + 2), title: titles[lane.story]!, titleX0, dots, rank: ranks.indexOf(lane) }
    })
    const dodge = dodger(6)
    const restDots: number[] = []
    const restSlots: number[] = []
    for (const i of res.rest) {
      const s = list[i]!
      for (let j = 0; j < s.t.length; j++) {
        const px = x(s.t[j]!)
        restDots.push(px, dodge(px, stripY, DOT_REST, STRIP / 2 - 1))
        restSlots.push(s.slot[j]!)
      }
    }
    // The days band: the articles of the theme in steps of 3 hours, a little smoothed.
    const STEP = 180
    const bins = new Float32Array(Math.ceil((t1 - t0) / STEP))
    for (const s of list) for (let j = 0; j < s.t.length; j++) { const b = Math.floor((s.t[j]! - t0) / STEP); if (b >= 0 && b < bins.length) bins[b]!++ }
    const soft = Array.from(bins, (_, b) => (bins[b - 1] ?? 0) * 0.25 + bins[b]! * 0.5 + (bins[b + 1] ?? 0) * 0.25)
    const most = Math.max(1, ...soft)
    const band = soft.map((v, b) => ({ x: x(t0 + b * STEP + STEP / 2), y: base - (v / most) * BAND }))
    const ticks: Laid['ticks'] = []
    for (let d = t0, n = 0; d < t1; d = athensMidnight(d + 1440 + 720), n++) ticks.push({ x: x(d), minute: d, label: n % 2 === 0 })
    laid = { key, t0, t1, x, lanes, rest: { count: res.rest.length, y: stripY, dots: Float32Array.from(restDots), slots: Uint8Array.from(restSlots) }, band, base, ticks, axisY }
    return laid
  }

  // The lane under a point (its title, its line or its count): the place of its story in the list, or -1.
  const laneAt = (x: number, y: number) => {
    if (!laid || !plegma.themeLanes) return -1
    for (const lane of laid.lanes) if (Math.abs(y - lane.y) < 9 && x >= lane.titleX0 - 4 && x <= lane.x1 + 30) return lane.story
    return -1
  }
  const laneStory = (i: number) => plegma.themeLanes?.[i] ?? null

  const drawLanes = (g: CanvasRenderingContext2D, dt: number) => {
    const list = plegma.themeLanes
    if (!list?.length) return
    const L = layout(g, list)
    if (!L) return
    since = st.introP <= 0 ? 0 : since + dt
    const leave = 1 - st.ringOut
    const ease = (v: number) => 1 - Math.pow(1 - clamp(v, 0, 1), 3)
    // The story pointed at, on its lane or in the card of the stories.
    const card = plegma.hoverStory !== null ? list.findIndex(s => s.id === plegma.hoverStory) : -1
    const now = st.hoverLane >= 0 ? st.hoverLane : card
    if (now >= 0) lit = now
    litMix += ((now >= 0 ? 1 : 0) - litMix) * Math.min(1, dt * 10)
    const mix = reduced.value ? (now >= 0 ? 1 : 0) : litMix
    const back = 1 - 0.65 * mix
    st.wasTheme = true
    st.diveSpot.clear()

    g.save()
    // The days band and the days.
    const bandIn = (reduced.value ? 1 : smooth(0.1, 0.6, since)) * leave
    const colour = st.groupInk[1] ?? st.ink
    const area = new Path2D()
    const line = new Path2D()
    const curve = (path: Path2D) => {
      path.moveTo(L.band[0]!.x, L.band[0]!.y)
      for (let i = 1; i < L.band.length - 1; i++) path.quadraticCurveTo(L.band[i]!.x, L.band[i]!.y, (L.band[i]!.x + L.band[i + 1]!.x) / 2, (L.band[i]!.y + L.band[i + 1]!.y) / 2)
      path.lineTo(L.band.at(-1)!.x, L.band.at(-1)!.y)
    }
    curve(area)
    area.lineTo(L.band.at(-1)!.x, L.base)
    area.lineTo(L.band[0]!.x, L.base)
    area.closePath()
    curve(line)
    const fade = g.createLinearGradient(0, L.base - BAND, 0, L.base)
    fade.addColorStop(0, withAlpha(colour, 0.2))
    fade.addColorStop(1, withAlpha(colour, 0))
    g.globalAlpha = bandIn
    g.filter = 'blur(4px)'
    g.fillStyle = fade
    g.fill(area)
    g.filter = 'blur(1.4px)'
    g.strokeStyle = colour
    g.globalAlpha = 0.45 * bandIn
    g.lineWidth = 2
    g.stroke(line)
    g.filter = 'none'
    g.font = `11px ${st.fontText}`
    g.textAlign = 'center'
    g.textBaseline = 'alphabetic'
    g.strokeStyle = st.mute
    g.fillStyle = st.mute
    g.lineWidth = 1
    for (const tick of L.ticks) {
      g.globalAlpha = 0.5 * bandIn
      g.beginPath()
      g.moveTo(tick.x, L.base + 2)
      g.lineTo(tick.x, L.base + 6)
      g.stroke()
      if (!tick.label) continue
      g.globalAlpha = bandIn
      g.fillText(fmtDay(athensDate(tick.minute)), tick.x, L.axisY)
    }

    // The other stories: one strip, a faint dot per article.
    if (L.rest.count) {
      const restIn = (reduced.value ? 1 : smooth(0.3, 0.9, since)) * leave
      const fills = new Map<number, Path2D>()
      for (let j = 0; j < L.rest.slots.length; j++) {
        const slot = L.rest.slots[j]!
        let path = fills.get(slot)
        if (!path) { path = new Path2D(); fills.set(slot, path) }
        path.moveTo(L.rest.dots[j * 2]! + DOT_REST, L.rest.dots[j * 2 + 1]!)
        path.arc(L.rest.dots[j * 2]!, L.rest.dots[j * 2 + 1]!, DOT_REST, 0, TAU)
      }
      g.globalAlpha = 0.4 * restIn * back
      for (const [slot, path] of fills) { g.fillStyle = st.groupInk[slot] ?? st.mute; g.fill(path) }
      g.globalAlpha = restIn
      g.fillStyle = st.mute
      g.textAlign = 'right'
      g.textBaseline = 'middle'
      g.fillText(t('topic.lanes.rest', { n: fmtInt(L.rest.count) }), L.x(L.t0) - LANE_TITLE_GAP, L.rest.y)
    }

    // The lanes.
    g.lineCap = 'round'
    g.textBaseline = 'middle'
    for (const lane of L.lanes) {
      const s = list[lane.story]!
      const on = mix > 0.01 && lit === lane.story
      const strong = on ? 1 : back
      const grow = reduced.value ? 1 : ease((since - lane.rank * LANE_LAG) / LANE_GROW)
      const span = Math.min(grow, leave)
      if (span <= 0.001) continue
      const reach = lane.x0 + (lane.x1 - lane.x0) * span
      g.globalAlpha = (on ? 0.7 : 0.35) * strong * Math.min(1, span * 3)
      g.strokeStyle = on ? st.ink : st.mute
      g.lineWidth = 0.8 + Math.sqrt(s.n) / 7
      g.beginPath()
      g.moveTo(lane.x0, lane.y)
      g.lineTo(reach, lane.y)
      g.stroke()
      g.lineWidth = 1
      for (let j = s.t.length - 1; j >= 0; j--) {
        const px = lane.dots[j * 2]!
        if (px > reach + 0.5) continue
        const py = lane.dots[j * 2 + 1]!
        const r = (j === 0 ? DOT_FIRST : DOT) * (on ? 1.15 : 1)
        const ink = st.groupInk[s.slot[j]!] ?? st.mute
        g.globalAlpha = strong
        g.beginPath()
        g.arc(px, py, r, 0, TAU)
        g.fillStyle = j === 0 || on ? ink : st.paper
        g.fill()
        g.strokeStyle = ink
        g.stroke()
      }
      const words = Math.min(1, span * 3) * strong
      g.font = `${on ? '600 ' : ''}11px ${st.fontText}`
      g.textAlign = 'right'
      g.lineJoin = 'round'
      g.globalAlpha = 0.9 * words
      g.strokeStyle = st.paper
      g.lineWidth = 3
      g.strokeText(lane.title, lane.x0 - LANE_TITLE_GAP, lane.y)
      g.globalAlpha = words
      g.fillStyle = st.ink
      g.fillText(lane.title, lane.x0 - LANE_TITLE_GAP, lane.y)
      if (span >= 1) {
        g.font = `10.5px ${st.fontText}`
        g.textAlign = 'left'
        g.fillStyle = st.mute
        g.fillText(fmtInt(s.n), lane.x1 + 8, lane.y)
      }
      st.diveSpot.set(s.id, { x: lane.dots[0]!, y: lane.dots[1]!, r: DOT_FIRST })
    }
    g.restore()
  }
  return { drawLanes, laneAt, laneStory }
}

export type StageLanes = ReturnType<typeof createStageLanes>
