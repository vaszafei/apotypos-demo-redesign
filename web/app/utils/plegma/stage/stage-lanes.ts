import { regionBox } from '../plegma-camera'
import { athensMidnight } from '../plegma-branches'
import { smooth } from '../plegma-hero'
import { LANE_TITLE_GAP, layoutLanes } from '../plegma-lanes'
import type { LaneStory, ThemeLaneData } from '../plegma-lanes'
import { createWebZoom, isZoomed, resetWebZoom, stepZoom, zoomMoving } from '../plegma-zoom'
import type { WebZoom } from '../plegma-zoom'
import { TAU, clamp, withAlpha } from './stage-draw-util'
import type { StageState } from './stage-state'
import type { StageDeps } from './stage-core'

// The lanes of a theme in view (utils/plegma/plegma-lanes.ts), in the map region: a lane per large story over the days of the theme, drawn as a branch of Κλαδιά on a story: a loose
// line through its articles in the color of the group that broke it, a hollow node per article in the color of its group, the first filled and glowing, the title before it. The other
// stories are one faint grey strip under the lanes, and the days band is at the bottom, as on a story. The time zooms as the web of a story does (utils/plegma/plegma-zoom.ts, the input
// in stage-zoom.ts): only along the time; the lanes with no article in view leave and the others close up. A lane that starts before the view has its title held at the left of the
// view. A part of a ring pointed at (stores/plegma.ts highlight) lights its articles.
const ROW_MAX = 22
const ROW_MIN = 15
const ROW_SPREAD = 38
// Zoomed, the lanes left in view close up to rows this far apart at most, each as tall as its row.
const ROW_CLOSE = 72
// The room for the titles of the stories that start on the first day, and for the count after a lane.
const LEAD = 200
const TAIL = 36
const TITLE_MAX = 34
const BAND = 40
const AXIS = 16
const STRIP = 22
// The radius of a node, of the first node of a story, of a node of the strip; deeper in the zoom the nodes grow (to the power ZOOM_GROW, as on a story, up to ZOOM_CAP times).
const DOT = 2.9
const DOT_FIRST = 4.2
const DOT_REST = 1.7
const ZOOM_GROW = 0.45
const ZOOM_CAP = 1.8
// The space kept between two nodes of a lane, and the share of the room the wave of a branch takes (the nodes find room around it).
const NODE_GAP = 1.5
const WAVE_SHARE = 0.6
const LIT_GROW = 1.3
// The branch of a lane wanders off its row by a slow wave (WAVE px long at the whole time) and a little noise for each article, as a share of the room the row has.
const WAVE = 70
const WAVE_NOISE = 0.4
const noise = (n: number) => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v) }
// The lanes come in one after another, the largest story first (LANE_LAG s apart), each drawn from its first article to its last in LANE_GROW s; leaving, they draw back.
const LANE_LAG = 0.045
const LANE_GROW = 0.7
// A day as wide as this (px) has its own label; wider than HOURS_AT, the hours 06, 12 and 18 have a tick and a label.
const DAY_LABEL_AT = 64
const HOURS_AT = 320

type Base = {
  key: string
  t0: number
  t1: number
  left: number
  right: number
  X0: number
  X1: number
  mid: number
  axisY: number
  base: number
  step: number
  lanes: { story: number, y: number, title: string, titleW: number, rank: number }[]
  // The offset of each article of a lane from its row, from -1 to 1 of the room (the first on the row).
  wave: Float32Array[]
  top: number
  bottom: number
  rest: { count: number, y: number, list: number[] }
  days: number[]
}
// The y of each node of the strip for a zoom: they keep apart along it (Observable Plot's dodge), so they spread as the zoom opens the time.
type Dodged = { key: string, rest: Float32Array }

// Dots on a line that keep apart: each takes the nearest free offset from the line, up to `room`, with the placed ones bucketed by x.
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
  let base: Base | null = null
  let dodged: Dodged | null = null
  const bands = new Map<number, Float32Array>()
  let lit = -1
  // The y of each lane as drawn, eased toward its row (closer up while zoomed), and the height of a lane, eased the same way.
  const laneY = new Map<number, number>()
  let laneH = 0
  // The offset of each node of each lane from its row, for a zoom and a room.
  let placed: { key: string, lanes: Float32Array[] } | null = null
  let litMix = 0
  let since = 0
  // The zoom of the time, its own (a story's web has st.zoom); it starts over for each theme.
  const zs: WebZoom = createWebZoom()
  let zoomOf: ThemeLaneData | null = null
  let zoomAt = 0
  // What the last frame drew, for the pointer: each lane's row, the reach of its title and line, and the x and y of its nodes.
  let drawn: { story: number, y: number, half: number, x0: number, x1: number, xs: Float32Array, ys: Float32Array, r: number }[] = []
  const measure = (g: CanvasRenderingContext2D, text: string) => g.measureText(text).width
  const titleOf = (s: LaneStory) => (s.name.length > TITLE_MAX ? `${s.name.slice(0, TITLE_MAX - 1).trim()}…` : s.name)

  const layout = (g: CanvasRenderingContext2D, list: LaneStory[]): Base | null => {
    if (!plegma.region) return null
    const box = regionBox(st.width, st.height, plegma.region)
    const key = `${st.width}|${st.height}|${box.cx}|${box.cy}|${box.w}|${box.h}|${list.length}|${list[0]?.id}`
    if (base?.key === key) return base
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
    const base0 = axisY - AXIS
    const stripY = base0 - BAND - STRIP / 2
    const X0 = left + LEAD
    const X1 = right - TAIL
    const x = (m: number) => X0 + ((m - t0) / (t1 - t0)) * (X1 - X0)
    g.font = `11px ${st.fontText}`
    const room = stripY - STRIP / 2 - 6 - top
    const row = clamp(room / 28, ROW_MIN, ROW_MAX)
    const titles = list.map(titleOf)
    const widths = titles.map(title => measure(g, title))
    const counts = list.map(s => measure(g, fmtInt(s.n)) + 8 + 18)
    const res = layoutLanes(list, Math.floor(room / row), x, i => widths[i]!, i => counts[i]!)
    const ranks = [...res.lanes].sort((a, b) => list[b.story]!.n - list[a.story]!.n)
    // The rows that are used share the height down to the strip (a little more room each, never more than ROW_SPREAD).
    const step = Math.min(ROW_SPREAD, room / Math.max(1, res.rows))
    const lanes = res.lanes.map(lane => ({ story: lane.story, y: top + lane.row * step + step / 2, title: titles[lane.story]!, titleW: widths[lane.story]!, rank: ranks.indexOf(lane) }))
    const wave = lanes.map(lane => Float32Array.from(list[lane.story]!.t, (m, j) => j === 0 ? 0 : (1 - WAVE_NOISE) * Math.sin(x(m) / WAVE + list[lane.story]!.id * 1.7) + WAVE_NOISE * (noise(list[lane.story]!.id * 997 + j) * 2 - 1)))
    const ys = lanes.map(lane => lane.y)
    const days: number[] = []
    for (let d = t0; d < t1; d = athensMidnight(d + 1440 + 720)) days.push(d)
    base = { key, t0, t1, left, right, X0, X1, mid: (X0 + X1) / 2, axisY, base: base0, step, lanes, wave, top: Math.min(...ys), bottom: Math.max(...ys), rest: { count: res.rest.length, y: stripY, list: res.rest }, days }
    dodged = null
    bands.clear()
    laneY.clear()
    placed = null
    return base
  }
  // The x of a minute at the zoom, and the minute of an x.
  const xAt = (B: Base, m: number) => B.mid + (B.X0 + ((m - B.t0) / (B.t1 - B.t0)) * (B.X1 - B.X0) - B.mid - zs.cam.x) * zs.z
  const minuteAt = (B: Base, x: number) => B.t0 + ((B.mid + (x - B.mid) / zs.z + zs.cam.x - B.X0) / (B.X1 - B.X0)) * (B.t1 - B.t0)
  const grow = () => Math.min(ZOOM_CAP, Math.pow(Math.max(1, zs.z), ZOOM_GROW))

  const dodge = (B: Base, list: LaneStory[]) => {
    const key = `${B.key}|${zs.z.toFixed(3)}`
    if (dodged?.key === key) return dodged
    const k = (B.X1 - B.X0) / (B.t1 - B.t0) * zs.z
    const place = dodger(6)
    const rest: number[] = []
    for (const i of B.rest.list) { const s = list[i]!; for (let j = 0; j < s.t.length; j++) rest.push(place((s.t[j]! - B.t0) * k, B.rest.y, DOT_REST, STRIP / 2 - 1)) }
    dodged = { key, rest: Float32Array.from(rest) }
    return dodged
  }
  // Each node of a lane near its place on the wave of the branch, at the nearest spot (up or down) where it keeps apart from the nodes placed before it, inside the room of the lane.
  const place = (B: Base, list: LaneStory[], r: number, rFirst: number, room: number) => {
    const key = `${B.key}|${zs.z.toFixed(3)}|${room.toFixed(1)}`
    if (placed?.key === key) return placed.lanes
    const k = (B.X1 - B.X0) / (B.t1 - B.t0) * zs.z
    const apart = r * 2 + NODE_GAP
    const lanes = B.lanes.map((lane, li) => {
      const s = list[lane.story]!
      const wave = B.wave[li]!
      const out = new Float32Array(s.t.length)
      const grid = new Map<number, number[]>()
      for (let j = 0; j < s.t.length; j++) {
        const x = (s.t[j]! - B.t0) * k
        const rj = j === 0 ? rFirst : r
        const want = wave[j]! * room * WAVE_SHARE
        const cell = Math.floor(x / apart)
        const near: number[] = []
        for (let c = cell - 2; c <= cell + 2; c++) near.push(...(grid.get(c) ?? []))
        // The first free spot from the wave out; with none free, the spot that overlaps least.
        let at = want
        let best = -Infinity
        for (let n = 0; n < 60; n++) {
          const off = Math.ceil(n / 2) * apart * 0.25
          if (off > room * 2) break
          const y = want + (n % 2 ? -off : off)
          if (Math.abs(y) > room) continue
          let clear = Infinity
          for (let q = 0; q < near.length; q += 3) clear = Math.min(clear, Math.hypot(near[q]! - x, near[q + 1]! - y) - near[q + 2]! - rj - NODE_GAP)
          if (clear > best) { best = clear; at = y }
          if (clear >= 0) break
        }
        out[j] = at
        const list2 = grid.get(cell) ?? []
        list2.push(x, at, rj)
        grid.set(cell, list2)
      }
      return out
    })
    placed = { key, lanes }
    return lanes
  }
  // The days band in steps that shorten as the zoom opens the time.
  const bandOf = (B: Base, list: LaneStory[]) => {
    const step = zs.z >= 4 ? 30 : zs.z >= 2 ? 60 : 180
    let bins = bands.get(step)
    if (!bins) {
      const raw = new Float32Array(Math.ceil((B.t1 - B.t0) / step))
      for (const s of list) for (let j = 0; j < s.t.length; j++) { const b = Math.floor((s.t[j]! - B.t0) / step); if (b >= 0 && b < raw.length) raw[b]!++ }
      bins = Float32Array.from(raw, (_, b) => (raw[b - 1] ?? 0) * 0.25 + raw[b]! * 0.5 + (raw[b + 1] ?? 0) * 0.25)
      bands.set(step, bins)
    }
    return { step, bins }
  }

  // The zoom of the lanes, for stage-zoom.ts: its state and the framing it takes points in (px from the middle of the time), while a theme's lanes are in view; `inside` says
  // whether a point of the canvas is over the lanes.
  const zoomTarget = () => {
    const B = base
    if (!B || !plegma.themeLanes || plegma.focus?.kind !== 'theme') return null
    return { zs, frame: { cx: B.mid, cy: 0, k: 1 }, inside: (x: number, y: number) => x >= B.left && x <= B.right && y <= B.axisY + 8 && y >= (B.lanes[0]?.y ?? B.axisY) - B.step }
  }
  // One step of the zoom for a frame (PlegmaStage.vue); whether it still moves.
  const stepLanesZoom = (now: number) => {
    const dt = Math.min(64, Math.max(0, now - zoomAt))
    zoomAt = now
    if (plegma.themeLanes !== zoomOf) { zoomOf = plegma.themeLanes; resetWebZoom(zs) }
    if (!base || !isZoomed(zs)) return false
    stepZoom(zs, now, dt, { w: base.X1 - base.X0, h: 0 }, reduced.value)
    zs.cam.y = 0
    return zoomMoving(zs)
  }
  // The time in view while the lanes are zoomed, for the rings (stores/plegma.ts viewSpan): set when the zoom comes to rest.
  const publishLanesWindow = () => {
    if (plegma.focus?.kind !== 'theme') return
    const B = base
    const next = B && isZoomed(zs) ? { from: Math.round(minuteAt(B, B.X0)), to: Math.round(minuteAt(B, B.X1)) } : null
    const now = plegma.viewSpan
    if ((next?.from ?? -1) !== (now?.from ?? -1) || (next?.to ?? -1) !== (now?.to ?? -1)) plegma.setViewSpan(next)
  }

  // What is under a point: an article (its story and its place) or a lane (its title, its line or its count).
  const laneAt = (x: number, y: number) => {
    for (const lane of drawn) {
      if (Math.abs(y - lane.y) > lane.half) continue
      let best = -1
      let bestD = lane.r + 3
      for (let j = 0; j < lane.xs.length; j++) { const d = Math.hypot(lane.xs[j]! - x, lane.ys[j]! - y); if (d < bestD) { bestD = d; best = j } }
      if (best >= 0) return { story: lane.story, article: best }
      if (Math.abs(y - lane.y) < 9 && x >= lane.x0 - 4 && x <= lane.x1 + 30) return { story: lane.story, article: -1 }
    }
    return null
  }
  const laneStory = (i: number) => plegma.themeLanes?.stories[i] ?? null
  // The point and radius of an article as drawn, for the tooltip held beside it.
  const articlePoint = (story: number, j: number) => {
    const lane = drawn.find(l => l.story === story)
    return lane && j < lane.xs.length ? { x: lane.xs[j]!, y: lane.ys[j]!, r: lane.r } : null
  }

  const drawLanes = (g: CanvasRenderingContext2D, dt: number) => {
    const data = plegma.themeLanes
    const list = data?.stories
    if (!list?.length) return
    const B = layout(g, list)
    if (!B) return
    const D = dodge(B, list)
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
    // The part of a ring pointed at: its articles stay, the others fade.
    const h = st.hlLast && !('from' in st.hlLast) && !('picks' in st.hlLast) ? st.hlLast : null
    const hl = h ? st.hlMix : 0
    const match = (s: LaneStory, j: number) => {
      const o = data!.outlets[s.o[j]!]!
      return o.group === h!.group && (h!.outlet === undefined || o.name === h!.outlet) && (!h!.copy || s.copy[j] === 1)
    }
    const X = (m: number) => xAt(B, m)
    const inView = (x: number) => x >= B.X0 - 6 && x <= B.X1 + 6
    st.wasTheme = true
    st.diveSpot.clear()
    drawn = []

    g.save()
    // The days band and the days.
    const bandIn = (reduced.value ? 1 : smooth(0.1, 0.6, since)) * leave
    const colour = st.groupInk[1] ?? st.ink
    const { step, bins } = bandOf(B, list)
    const most = Math.max(1, ...bins)
    const pts: { x: number, y: number }[] = []
    for (let b = 0; b < bins.length; b++) {
      const x = X(B.t0 + b * step + step / 2)
      if (x < B.X0 - 40 || x > B.X1 + 40) continue
      pts.push({ x, y: B.base - (bins[b]! / most) * BAND })
    }
    g.save()
    g.beginPath()
    g.rect(B.X0 - 2, 0, B.X1 - B.X0 + 4, st.height)
    g.clip()
    if (pts.length > 2) {
      const area = new Path2D()
      const line = new Path2D()
      const curve = (path: Path2D) => {
        path.moveTo(pts[0]!.x, pts[0]!.y)
        for (let i = 1; i < pts.length - 1; i++) path.quadraticCurveTo(pts[i]!.x, pts[i]!.y, (pts[i]!.x + pts[i + 1]!.x) / 2, (pts[i]!.y + pts[i + 1]!.y) / 2)
        path.lineTo(pts.at(-1)!.x, pts.at(-1)!.y)
      }
      curve(area)
      area.lineTo(pts.at(-1)!.x, B.base)
      area.lineTo(pts[0]!.x, B.base)
      area.closePath()
      curve(line)
      const fade = g.createLinearGradient(0, B.base - BAND, 0, B.base)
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
    }
    // The other stories: one strip, a faint grey dot per article (in the color of its group when a ring lights it).
    if (B.rest.count) {
      const restIn = (reduced.value ? 1 : smooth(0.3, 0.9, since)) * leave
      const fills = new Path2D()
      const lit = new Map<number, Path2D>()
      let q = 0
      for (const i of B.rest.list) {
        const s = list[i]!
        for (let j = 0; j < s.t.length; j++, q++) {
          const x = X(s.t[j]!)
          if (!inView(x)) continue
          const slot = s.slot[j]!
          let path = fills
          if (h && match(s, j)) { path = lit.get(slot) ?? new Path2D(); lit.set(slot, path) }
          path.moveTo(x + DOT_REST, D.rest[q]!)
          path.arc(x, D.rest[q]!, DOT_REST, 0, TAU)
        }
      }
      g.globalAlpha = 0.28 * restIn * back * (1 - 0.7 * hl)
      g.fillStyle = st.mute
      g.fill(fills)
      // The articles of the part of a ring pointed at stay strong.
      g.globalAlpha = (0.4 + 0.6 * hl) * restIn
      for (const [slot, path] of lit) { g.fillStyle = st.groupInk[slot] ?? st.mute; g.fill(path) }
    }
    g.restore()
    g.font = `11px ${st.fontText}`
    g.textAlign = 'center'
    g.textBaseline = 'alphabetic'
    g.strokeStyle = st.mute
    g.fillStyle = st.mute
    g.lineWidth = 1
    const dayW = (X(B.t0 + 1440) - X(B.t0))
    const every = dayW >= DAY_LABEL_AT ? 1 : 2
    B.days.forEach((d, n) => {
      const x = X(d)
      if (x >= B.X0 - 1 && x <= B.X1 + 1) {
        g.globalAlpha = 0.5 * bandIn
        g.beginPath()
        g.moveTo(x, B.base + 2)
        g.lineTo(x, B.base + 7)
        g.stroke()
        if (n % every === 0) { g.globalAlpha = bandIn; g.fillText(fmtDay(athensDate(d)), x, B.axisY) }
      }
      if (dayW < HOURS_AT) return
      for (const hour of [6, 12, 18]) {
        const hx = X(d + hour * 60)
        if (hx < B.X0 || hx > B.X1) continue
        g.globalAlpha = 0.35 * bandIn
        g.beginPath()
        g.moveTo(hx, B.base + 2)
        g.lineTo(hx, B.base + 5)
        g.stroke()
        g.globalAlpha = 0.7 * bandIn
        g.fillText(athensClock(d + hour * 60), hx, B.axisY)
      }
    })

    if (B.rest.count) {
      g.globalAlpha = (reduced.value ? 1 : smooth(0.3, 0.9, since)) * leave
      g.fillStyle = st.mute
      g.textAlign = 'right'
      g.textBaseline = 'middle'
      g.font = `11px ${st.fontText}`
      g.fillText(t('topic.lanes.rest', { n: fmtInt(B.rest.count) }), B.X0 - LANE_TITLE_GAP, B.rest.y)
    }

    // The lanes: their branches and nodes inside the time in view, their titles before them.
    g.lineCap = 'round'
    g.textBaseline = 'middle'
    const r0 = DOT * grow()
    const rFirst = DOT_FIRST * grow()
    const zoomed = isZoomed(zs)
    const seen = B.lanes.map((lane) => { const s = list[lane.story]!; for (let j = 0; j < s.t.length; j++) if (inView(X(s.t[j]!))) return true; return false })
    const rows = [...new Set(B.lanes.filter((_, li) => seen[li]).map(l => l.y))].sort((a, b) => a - b)
    const gap = rows.length > 1 ? Math.min(ROW_CLOSE, (B.bottom - B.top) / (rows.length - 1)) : ROW_CLOSE
    const tall = zoomed ? Math.max(B.step, gap) : B.step
    laneH = reduced.value || !laneH ? tall : laneH + (tall - laneH) * Math.min(1, dt * 7)
    // A node stays whole inside its lane's clip, at its largest (pointed at, or lit by a ring).
    const room = Math.max(0, laneH / 2 - r0 * LIT_GROW - 1)
    const offs = place(B, list, r0, rFirst, room)
    // The first row keeps its top edge as the lanes grow taller.
    const first = B.top - B.step / 2 + tall / 2
    B.lanes.forEach((lane, li) => {
      const want = zoomed && seen[li] ? first + rows.indexOf(lane.y) * gap : lane.y
      const was = laneY.get(li) ?? want
      const ly = reduced.value ? want : was + (want - was) * Math.min(1, dt * 7)
      laneY.set(li, ly)
      const s = list[lane.story]!
      const on = mix > 0.01 && lit === lane.story
      const sx = X(s.t[0]!)
      const ex = Math.max(X(s.t.at(-1)!), sx + 2)
      st.diveSpot.set(s.id, { x: sx, y: ly, r: rFirst })
      if (!seen[li] && (zoomed || ex < B.X0 - 6 || sx > B.X1 + 6)) return
      const span = Math.min(reduced.value ? 1 : ease((since - lane.rank * LANE_LAG) / LANE_GROW), leave)
      if (span <= 0.001) return
      const reach = sx + (ex - sx) * span
      let hits = 0
      if (h) for (let j = 0; j < s.t.length; j++) if (match(s, j)) hits++
      const strong = (on ? 1 : back) * (h && !hits ? 1 - 0.75 * hl : 1)
      const fade = Math.min(1, span * 3)
      const xs = Float32Array.from(s.t, m => X(m))
      const ys = Float32Array.from(offs[li]!, o => ly + o)
      g.save()
      g.beginPath()
      g.rect(B.X0 - 6, ly - laneH / 2, B.X1 - B.X0 + 12, laneH)
      g.clip()
      // The branch: a smooth line along the wave of the articles drawn so far (the nodes keep apart around it), in the color of the group that broke the story.
      const pts: number[] = []
      for (let j = 0; j < s.t.length; j++) {
        if (xs[j]! > reach + 0.5) break
        if (xs[j]! >= B.X0 - 60 && xs[j]! <= B.X1 + 60) pts.push(xs[j]!, ly + B.wave[li]![j]! * room * WAVE_SHARE)
      }
      if (pts.length >= 4) {
        g.globalAlpha = (on ? 0.85 : 0.5) * strong * fade
        g.strokeStyle = st.groupInk[s.slot[0]!] ?? st.mute
        g.lineWidth = on ? 1.4 : 1
        g.beginPath()
        g.moveTo(pts[0]!, pts[1]!)
        for (let q = 2; q < pts.length - 2; q += 2) g.quadraticCurveTo(pts[q]!, pts[q + 1]!, (pts[q]! + pts[q + 2]!) / 2, (pts[q + 1]! + pts[q + 3]!) / 2)
        g.lineTo(pts.at(-2)!, pts.at(-1)!)
        g.stroke()
      }
      g.lineWidth = 1
      for (let j = s.t.length - 1; j >= 0; j--) {
        const px = xs[j]!
        if (px > reach + 0.5 || !inView(px)) continue
        const lit2 = h ? match(s, j) : false
        const ink = st.groupInk[s.slot[j]!] ?? st.mute
        const r = (j === 0 ? rFirst : r0) * (on ? 1.15 : 1) * (lit2 ? 1 + (LIT_GROW - 1) * hl : 1)
        g.globalAlpha = strong * (h && !lit2 ? 1 - 0.8 * hl : 1)
        if (j === 0) {
          const glow = g.createRadialGradient(px, ly, 0, px, ly, r * 2.6)
          glow.addColorStop(0, withAlpha(ink, 0.35))
          glow.addColorStop(1, withAlpha(ink, 0))
          g.fillStyle = glow
          g.beginPath()
          g.arc(px, ly, r * 2.6, 0, TAU)
          g.fill()
        }
        g.beginPath()
        g.arc(px, ys[j]!, r, 0, TAU)
        g.fillStyle = j === 0 || (lit2 && hl > 0.5) ? ink : st.paper
        g.fill()
        g.strokeStyle = ink
        g.stroke()
      }
      g.restore()
      drawn.push({ story: lane.story, y: ly, half: laneH / 2, x0: Math.max(sx, B.X0) - LANE_TITLE_GAP - lane.titleW, x1: Math.min(ex, B.X1), xs, ys, r: r0 })
      const tx = Math.max(sx, B.X0) - LANE_TITLE_GAP - (sx >= B.X0 ? rFirst : 0)
      g.font = `${on ? '600 ' : ''}11px ${st.fontText}`
      g.textAlign = 'right'
      g.lineJoin = 'round'
      g.globalAlpha = 0.9 * fade * strong
      g.strokeStyle = st.paper
      g.lineWidth = 3
      g.strokeText(lane.title, tx, ly)
      g.globalAlpha = fade * strong
      g.fillStyle = st.ink
      g.fillText(lane.title, tx, ly)
      // The count of the story, while it is pointed at.
      if (on && span >= 1 && ex <= B.X1 + 6) {
        g.font = `10.5px ${st.fontText}`
        g.textAlign = 'left'
        g.fillStyle = st.mute
        g.fillText(fmtInt(s.n), ex + 8 + r0, ly)
      }
    })
    g.restore()
  }
  return { drawLanes, laneAt, laneStory, articlePoint, zoomTarget, stepLanesZoom, publishLanesWindow }
}

export type StageLanes = ReturnType<typeof createStageLanes>
