import { regionBox } from '../plegma-camera'
import { athensMidnight, placeBranchNames } from '../plegma-branches'
import type { BranchName, BranchNameAsk } from '../plegma-branches'
import { smooth } from '../plegma-hero'
import { LANE_TITLE_GAP, layoutLanes } from '../plegma-lanes'
import type { LaneStory, ThemeLaneData } from '../plegma-lanes'
import { createWebZoom, isZoomed, resetWebZoom, stepZoom, zoomMoving } from '../plegma-zoom'
import type { WebZoom } from '../plegma-zoom'
import { TAU, clamp, withAlpha } from './stage-draw-util'
import type { StageState } from './stage-state'
import type { StageDeps } from './stage-core'

// The lanes of a theme in view (utils/plegma/plegma-lanes.ts), in the map region: a lane per story over the days of the theme, drawn as a branch of Κλαδιά on a story: a loose line
// through its articles in the color of the group that broke it, a hollow node per article in the color of its group, the first filled and glowing, the title before it. The days band
// is at the bottom, as on a story. The time zooms as the web of a story does (utils/plegma/plegma-zoom.ts, the input in stage-zoom.ts): only along the time; the lanes with no article in
// view leave and the others close up. The rows that do not fit scroll with a drag up and down (a bar at the right says where). A lane that starts before the view has its title held
// at the left of the view. A part of a ring pointed at (stores/plegma.ts highlight) lights its articles.
// The height of a row: the rows share the height of the region, never less than ROW_MIN (then they scroll) nor more than ROW_SPREAD.
const ROW_MIN = 44
const ROW_SPREAD = 52
// Zoomed, the lanes left in view close up to rows this far apart at most, each as tall as its row; deeper, a row grows toward ROW_DEEP so its nodes and names have room (the rows
// that do not fit scroll).
const ROW_CLOSE = 72
const ROW_DEEP = 96
// The levels of the zoom of the time: the whole 14 days, about 6, about 2, about one day.
const LANE_LEVELS = [1, 2.5, 6, 14]
// The names on the lanes as the zoom opens (as on a story, plegma-branches.ts placeBranchNames): from NAMES_AT the first article of a story and each outlet where it first
// writes it; from EVERY_AT every article in view with its outlet and time. Each band is the zoom over which they fade in.
const NAMES_AT = [1.8, 2.5]
const EVERY_AT = [4.5, 6]
// The room for the titles of the stories that start on the first day, and for the count after a lane.
const LEAD = 236
const TAIL = 36
// A title takes up to two lines this wide (px), the second cut with … when the title is longer; LINE apart.
const TITLE_W = 220
const LINE = 13
const BAND = 40
// The overview (ThemeLaneData.overview): its plot, the room above it for the label of the days in view, its bins (minutes) and the radius of the frame.
const OV_PLOT = 46
const OV_LABEL = 22
const OV_STEP = 180
const OV_RADIUS = 5
// The room at the left of a wide overview for the values of its scale.
const OV_SCALE = 40
const AXIS = 16
// The room between the last row and the days band.
const FOOT = 8
// The titles of the stories with fewer articles than this are grey.
const TITLE_QUIET = 10
// The radius of a node and of the first node of a story; deeper in the zoom the nodes grow (to the power ZOOM_GROW, as on a story, up to ZOOM_CAP times).
const DOT = 2.9
const DOT_FIRST = 4.2
const ZOOM_GROW = 0.45
const ZOOM_CAP = 2.6
// The space kept between two nodes of a lane (it grows with the nodes), and the share of the room the wave of a branch takes (the nodes find room around it).
const NODE_GAP = 1.5
// A node that stands for several articles is this much larger.
const GROUP_GROW = 1.4
const sizeOf = (s: LaneStory, j: number) => ((s.w?.[j] ?? 1) > 1 ? GROUP_GROW : 1)
const WAVE_SHARE = 0.6
const LIT_GROW = 1.3
// The branch of a lane wanders off its row by a slow wave (WAVE px long at the whole time) and a little noise for each article, as a share of the room the row has.
const WAVE = 70
const WAVE_NOISE = 0.4
const noise = (n: number) => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v) }
// The lanes come in one after another, the largest story first (LANE_LAG s apart, the last no later than LANE_LAST s), each drawn from its first article to its last in LANE_GROW s;
// leaving, they draw back.
const LANE_LAG = 0.045
const LANE_LAST = 1
// How long (ms) after a turn of the wheel the row under the pointer is held there, while the rows move.
const HOLD_MS = 1200
const LANE_GROW = 0.7
// The lanes of one day draw back in this long (s) before the day they show changes.
const DAY_OUT = 0.16
// A day as wide as this (px) has its own label; wider than HOURS_AT, the hours 06, 12 and 18 have a tick and a label.
const DAY_LABEL_AT = 64
const HOURS_AT = 320
// One day opens with the look of this zoom: the one the week of Ιστορίες opens on (14 days / 7).
const DAY_LOOK = 2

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
  // The height of a row at the whole time, the number of rows, and the top and bottom of the room of the rows.
  step: number
  rows: number
  top: number
  bottom: number
  lanes: { story: number, row: number, title: string[], titleW: number, rank: number }[]
  // The offset of each article of a lane from its row, from -1 to 1 of the room (the first on the row).
  wave: Float32Array[]
  days: number[]
}
export const createStageLanes = (st: StageState, deps: StageDeps & { kick: () => void }) => {
  const { plegma, reduced } = deps
  // The pages whose lanes the zoom and the rings follow: a theme, a page of Μέσα, Home's «Η επικαιρότητα» while it is in view.
  const lanesHere = () => plegma.focus?.kind === 'theme' || plegma.focus?.kind === 'outlet' || plegma.backdrop || plegma.homeDay !== null
  // The day in view (ThemeLaneData.oneDay), as last framed: the minute of its Athens midnight.
  let shownDay = Number.NaN
  // A new day from the calendar: the lanes draw back for DAY_OUT s (`dayOut`, 0 to 1), the day changes, and they grow in again. A drag on the overview moves the day at once (`seeking`): it would blink all the way.
  let dayOut = 0
  let seeking = false
  let base: Base | null = null
  const bands = new Map<number, Float32Array>()
  let lit = -1
  // The y of each row as drawn (before the scroll), eased toward its place (closer up while zoomed), and the height of a row, eased the same way.
  const laneY = new Map<number, number>()
  let laneH = 0
  // The offset of each node of each lane from its row, for a zoom and a room.
  let placed: { key: string, lanes: Float32Array[] } | null = null
  // The names on the lanes as last placed, and for what view.
  const names = { key: '', list: [] as BranchName[] }
  let litMix = 0
  // The place of each story of the theme in the list, by its id.
  const byId = { list: null as LaneStory[] | null, map: new Map<number, number>() }
  let since = 0
  // The zoom of the time, its own (a story's web has st.zoom); it starts over for each theme.
  const zs: WebZoom = createWebZoom(LANE_LEVELS)
  let zoomOf: ThemeLaneData | null = null
  // The days the new lanes open on (the last ones), applied once their layout is known; 0: the whole time.
  let opening = 0
  let zoomAt = 0
  // The scroll of the rows (px), the most it can be, and its speed after a drag (px per ms), as the zoom keeps the speed of a pan.
  const pan = { y: 0, max: 0, vel: 0, from: Number.NaN, at: 0 }
  // The row under the pointer when the wheel turned, and the y it was at: while the rows close up or open with the zoom it stays there (until `until`).
  const hold = { row: -1, y: 0, until: 0 }
  // What the last frame drew, for the pointer: each lane's row, the reach of its title and line, and the x and y of its nodes.
  let drawn: { story: number, y: number, half: number, x0: number, x1: number, xs: Float32Array, ys: Float32Array, r: number }[] = []
  // A text measured twice (the lines of a title are measured as it is cut and again for the width of its row) is measured once while the font stays.
  const widthOf = { font: '', by: new Map<string, number>() }
  const measure = (g: CanvasRenderingContext2D, text: string) => {
    if (widthOf.font !== g.font || widthOf.by.size > 30000) { widthOf.font = g.font; widthOf.by.clear() }
    let w = widthOf.by.get(text)
    if (w === undefined) { w = g.measureText(text).width; widthOf.by.set(text, w) }
    return w
  }
  // A title in lines of up to TITLE_W, word by word; what does not fit in two ends the second with ….
  // The cut is found by halving: dropping one letter at a time measured a long title a hundred times, and the 2,453 titles took half a second when the lanes first drew.
  const cutTitle = (g: CanvasRenderingContext2D, name: string) => {
    const lines: string[] = []
    let line = ''
    const words = name.split(/\s+/)
    for (let k = 0; k < words.length; k++) {
      const next = line ? `${line} ${words[k]}` : words[k]!
      if (!line || measure(g, next) <= TITLE_W) { line = next; continue }
      lines.push(line)
      line = words[k]!
    }
    lines.push(line)
    if (lines.length <= 2 && lines.every(l => measure(g, l) <= TITLE_W)) return lines
    const keep = lines.slice(0, 2)
    const last = lines.length > 2 ? `${keep[1]} ${lines.slice(2).join(' ')}` : keep[1] ?? keep[0]!
    let lo = 1
    let hi = last.length
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1
      if (measure(g, `${last.slice(0, mid)}…`) <= TITLE_W) lo = mid
      else hi = mid - 1
    }
    keep[keep.length > 1 ? 1 : 0] = `${last.slice(0, lo).trim()}…`
    return keep
  }

  const titled = { font: '', by: new Map<string, string[]>() }
  const titleOf = (g: CanvasRenderingContext2D, name: string) => {
    if (titled.font !== g.font) { titled.font = g.font; titled.by.clear() }
    let lines = titled.by.get(name)
    if (!lines) { lines = cutTitle(g, name); titled.by.set(name, lines) }
    return lines
  }
  // Rows shared by stories (a theme) need the widths of all the titles before the lanes are laid out: they are cut TITLE_MS at a time between frames, from the frame the
  // stories come in, and the lanes are laid out once all are (221 titles had stopped the first frame of the lanes for 50 ms).
  const TITLE_MS = 12
  let titlesOf: LaneStory[] | null = null
  let titling: LaneStory[] | null = null
  const titlesReady = (list: LaneStory[]) => {
    if (titlesOf === list || plegma.themeLanes?.bySize) return true
    if (titling === list) return false
    titling = list
    const step = () => {
      const g = st.ctxFocus
      if (titling !== list) return
      if (!g) { titling = null; return }
      const end = performance.now() + TITLE_MS
      g.save()
      g.font = `11px ${st.fontText}`
      let all = true
      for (const s of list) {
        if (titled.font === g.font && titled.by.has(s.name)) continue
        if (performance.now() > end) { all = false; break }
        titleOf(g, s.name)
      }
      g.restore()
      if (!all) { window.setTimeout(step, 0); return }
      titlesOf = list
      titling = null
      deps.kick()
    }
    window.setTimeout(step, 0)
    return false
  }
  const layout = (g: CanvasRenderingContext2D, list: LaneStory[]): Base | null => {
    if (!plegma.region) return null
    const box = regionBox(st.width, st.height, plegma.region)
    // Whole pixels: the region is measured again as the page scrolls, and a difference of 1e-13 px laid every title out again.
    const key = `${st.width}|${Math.round(box.cx)}|${Math.round(box.w)}|${Math.round(box.h)}|${list.length}|${list[0]?.id}`
    // The page scrolled under the stage (Home): the same layout, moved up or down with the region.
    if (base?.key === key) {
      const dy = box.cy - box.h / 2 - base.top
      if (dy) {
        for (const k of ['top', 'bottom', 'axisY', 'base'] as const) base[k] += dy
        for (const [li, y] of laneY) laneY.set(li, y + dy)
      }
      return base
    }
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
    const bottom = base0 - (plegma.themeLanes?.overview ? OV_PLOT + OV_LABEL : BAND) - FOOT
    const X0 = left + LEAD
    const X1 = right - TAIL
    const x = (m: number) => X0 + ((m - t0) / (t1 - t0)) * (X1 - X0)
    const font = `11px ${st.fontText}`
    g.font = font
    // A title is cut and measured the first time its lane is drawn: with a row for each story (bySize) the rows do not need the widths, and the 2,453 titles of Ιστορίες
    // took 0.4 s of the first frame. Rows shared by stories need them all.
    const titles: string[][] = []
    const widths: number[] = []
    const cut = (i: number) => {
      if (titles[i]) return
      const was = g.font
      g.font = font
      titles[i] = titleOf(g, list[i]!.name)
      widths[i] = Math.max(...titles[i]!.map(l => measure(g, l)))
      g.font = was
    }
    const bySize = !!plegma.themeLanes?.bySize
    if (!bySize) list.forEach((_, i) => cut(i))
    const counts = list.map(s => measure(g, fmtInt(s.n)) + 8 + 18)
    const res = layoutLanes(list, x, i => widths[i]!, i => counts[i]!, bySize)
    const ranks = new Map([...res.lanes].sort((a, b) => list[b.story]!.n - list[a.story]!.n).map((lane, k) => [lane, k]))
    const step = clamp((bottom - top) / Math.max(1, res.rows), ROW_MIN, ROW_SPREAD)
    const lanes = res.lanes.map(lane => ({
      story: lane.story,
      row: lane.row,
      rank: ranks.get(lane)!,
      get title () { cut(lane.story); return titles[lane.story]! },
      get titleW () { cut(lane.story); return widths[lane.story]! },
    }))
    const wave = lanes.map(lane => Float32Array.from(list[lane.story]!.t, (m, j) => j === 0 ? 0 : (1 - WAVE_NOISE) * Math.sin(x(m) / WAVE + list[lane.story]!.id * 1.7) + WAVE_NOISE * (noise(list[lane.story]!.id * 997 + j) * 2 - 1)))
    const days: number[] = []
    for (let d = t0; d < t1; d = athensMidnight(d + 1440 + 720)) days.push(d)
    base = { key, t0, t1, left, right, X0, X1, mid: (X0 + X1) / 2, axisY, base: base0, step, rows: res.rows, top, bottom, lanes, wave, days }
    bands.clear()
    laneY.clear()
    placed = null
    return base
  }
  // The lanes open zoomed on the last `days` days, the right end of the view at the end of the time. That is the farthest the zoom goes; deeper it halves the days, then about 2, then 1.
  const openOn = (B: Base, days: number) => {
    opening = 0
    const z = (B.t1 - B.t0) / (days * 1440)
    if (z <= 1.001) return
    zs.levels = [z, z * 2, z * 3.5, z * days].filter((l, i, a) => i === 0 || l > a[i - 1]! * 1.2)
    const x = ((B.X1 - B.X0) / 2) * (1 - 1 / z)
    Object.assign(zs, { z, zt: z, anchor: { x: 0, y: 0 }, anchorW: { x, y: 0 }, cam: { x, y: 0 } })
  }
  // The lanes show one day (ThemeLaneData.oneDay): the farthest the zoom goes is the whole day, deeper it halves it, then about 6 hours.
  const showDay = (B: Base, day: number) => {
    shownDay = day
    const z = (B.t1 - B.t0) / 1440
    zs.levels = [z, z * 2, z * 4]
    const u = B.X0 + ((day - B.t0) / (B.t1 - B.t0)) * (B.X1 - B.X0)
    const x = u - B.mid - (B.X0 - B.mid) / z
    Object.assign(zs, { z, zt: z, glide: null, snapAt: 0, vel: { x: 0, y: 0 }, anchor: { x: 0, y: 0 }, anchorW: { x, y: 0 }, cam: { x, y: 0 } })
    Object.assign(pan, { y: 0, vel: 0 })
  }
  // The view stays inside its day: a zoom or a drag that would show a part of another day is held at the edge of it.
  const keepInDay = (B: Base) => {
    if (Number.isNaN(shownDay)) return
    const perPx = (B.t1 - B.t0) / (B.X1 - B.X0)
    const { from, to } = { from: minuteAt(B, B.X0), to: minuteAt(B, B.X1) }
    const end = shownDay + 1440
    const shift = to - from >= 1440 ? (shownDay + end - from - to) / 2 : from < shownDay ? shownDay - from : to > end ? end - to : 0
    if (!shift) return
    zs.cam.x += shift / perPx
    zs.anchorW.x += shift / perPx
    if (Math.abs(shift) > 0.5) zs.vel.x = 0
  }
  // The tokens of the overview, read again when the theme changes (st.ink and st.paper change with it).
  const tok = { key: '', accent: '', rule: '', text: '' }
  const tokens = () => {
    const key = `${st.ink}|${st.paper}`
    if (tok.key !== key) {
      const style = getComputedStyle(document.documentElement)
      Object.assign(tok, { key, accent: style.getPropertyValue('--accent').trim() || st.ink, rule: style.getPropertyValue('--rule').trim() || st.mute, text: style.getPropertyValue('--text-primary').trim() || st.ink })
    }
    return tok
  }
  // The articles of the whole time in OV_STEP bins (weighted by the articles of a node), lightly smoothed; for a list of lanes.
  const ovBins = { list: null as LaneStory[] | null, t0: 0, bins: new Float32Array(0) }
  const overviewBins = (B: Base, list: LaneStory[]) => {
    if (ovBins.list === list && ovBins.t0 === B.t0) return ovBins.bins
    const raw = new Float32Array(Math.ceil((B.t1 - B.t0) / OV_STEP))
    for (const s of list) for (let j = 0; j < s.t.length; j++) { const b = Math.floor((s.t[j]! - B.t0) / OV_STEP); if (b >= 0 && b < raw.length) raw[b]! += s.w?.[j] ?? 1 }
    const bins = Float32Array.from(raw, (v, b) => ((raw[b - 1] ?? v) + 2 * v + (raw[b + 1] ?? v)) / 4)
    Object.assign(ovBins, { list, t0: B.t0, bins })
    return bins
  }
  // The left of the overview's plot: one day (Home) has it as wide as the lanes with their titles, past the room of the values of its scale; elsewhere it starts with the lanes' time.
  const ovLeft = (B: Base) => (plegma.themeLanes?.oneDay ? B.left + OV_SCALE : B.X0)
  // A round number at or above a value, for the top of the overview's scale.
  const niceTop = (v: number) => { const e = Math.pow(10, Math.floor(Math.log10(Math.max(1, v)))); return [1, 2, 2.5, 5, 10].map(k => k * e).find(k => k >= v)! }
  // The overview: the articles of all the days as the line charts draw them (a smooth line, dotted rules with their values, the days under it), drawn in from the left. The days in view
  // are the part of the line in the accent, with a soft area under it and the days it holds above it; it follows the drag of the lanes, and a drag on it moves them.
  const drawOverview = (g: CanvasRenderingContext2D, B: Base, list: LaneStory[], fadeIn: number) => {
    const k = tokens()
    const bins = overviewBins(B, list)
    const top = niceTop(Math.max(...bins))
    const y1 = B.base
    const y0 = y1 - OV_PLOT
    const L = ovLeft(B)
    const Xo = (m: number) => L + ((m - B.t0) / (B.t1 - B.t0)) * (B.X1 - L)
    const Y = (v: number) => y1 - (v / top) * (y1 - y0)
    const drawIn = reduced.value ? 1 : smooth(0, 0.9, since)
    g.save()
    g.font = `11px ${st.fontText}`
    // The rules: the base and the half and the top of the scale, dotted, with their values before them.
    g.lineWidth = 1
    g.strokeStyle = k.rule
    g.fillStyle = st.mute
    g.textAlign = 'right'
    g.textBaseline = 'middle'
    for (const [v, dash] of [[0, false], [top / 2, true], [top, true]] as const) {
      g.globalAlpha = fadeIn * (dash ? 0.6 : 1)
      g.setLineDash(dash ? [2, 3] : [])
      g.beginPath()
      g.moveTo(L, Math.round(Y(v)) + 0.5)
      g.lineTo(B.X1, Math.round(Y(v)) + 0.5)
      g.stroke()
      if (v > 0) { g.globalAlpha = fadeIn; g.fillText(fmtInt(v), L - 8, Y(v)) }
    }
    g.setLineDash([])
    const pts: number[] = []
    for (let b = 0; b < bins.length; b++) pts.push(Xo(B.t0 + b * OV_STEP + OV_STEP / 2), Y(bins[b]!))
    const curve = (path: Path2D) => {
      path.moveTo(pts[0]!, pts[1]!)
      for (let q = 2; q < pts.length - 2; q += 2) path.quadraticCurveTo(pts[q]!, pts[q + 1]!, (pts[q]! + pts[q + 2]!) / 2, (pts[q + 1]! + pts[q + 3]!) / 2)
      path.lineTo(pts.at(-2)!, pts.at(-1)!)
    }
    const line = new Path2D()
    curve(line)
    const area = new Path2D()
    curve(area)
    area.lineTo(pts.at(-2)!, y1)
    area.lineTo(pts[0]!, y1)
    area.closePath()
    const span = windowOf(B)
    const fx0 = Xo(span.from)
    const fx1 = Math.max(fx0 + 4, Xo(span.to))
    const inRange = reduced.value ? 1 : smooth(0.5, 1, since)
    g.lineJoin = 'round'
    g.lineWidth = 1.5
    // The line outside the days in view, quiet; drawn in from the left.
    g.save()
    g.beginPath()
    g.rect(L - 2, y0 - 6, (B.X1 - L + 4) * drawIn, OV_PLOT + 8)
    g.clip()
    g.globalAlpha = fadeIn
    g.strokeStyle = k.rule
    g.stroke(line)
    g.restore()
    // The days in view: the line in the accent, a soft area under it.
    g.save()
    g.beginPath()
    g.rect(fx0, y0 - 6, fx1 - fx0, OV_PLOT + 8)
    g.clip()
    g.globalAlpha = fadeIn * inRange
    const fade = g.createLinearGradient(0, y0, 0, y1)
    fade.addColorStop(0, withAlpha(k.accent, 0.18))
    fade.addColorStop(1, withAlpha(k.accent, 0.02))
    g.fillStyle = fade
    g.fill(area)
    g.strokeStyle = k.accent
    g.stroke(line)
    g.restore()
    // The days: a tick at each midnight, the date in the middle of its day (every other day when the days are narrow); those in view in the accent.
    g.textAlign = 'center'
    g.textBaseline = 'alphabetic'
    const dayW = Xo(B.t0 + 1440) - Xo(B.t0)
    B.days.forEach((d, n) => {
      const x = Xo(d)
      g.globalAlpha = 0.6 * fadeIn
      g.strokeStyle = k.rule
      g.beginPath()
      g.moveTo(Math.round(x) + 0.5, y1)
      g.lineTo(Math.round(x) + 0.5, y1 + 4)
      g.stroke()
      if (dayW < 56 && n % 2) return
      const mid = x + dayW / 2
      g.globalAlpha = fadeIn
      g.fillStyle = mid >= fx0 && mid <= fx1 ? k.text : st.mute
      g.fillText(fmtDay(athensDate(d + 720)), mid, B.axisY)
    })
    // The days in view, over the middle of their part of the line, kept inside the plot.
    const head = athensDate(span.from) === athensDate(span.to - 1) ? fmtDay(athensDate(span.from)) : `${fmtDay(athensDate(span.from))} – ${fmtDay(athensDate(span.to - 1))}`
    g.font = `600 11px ${st.fontText}`
    const hw = g.measureText(head).width
    g.globalAlpha = fadeIn * inRange
    g.fillStyle = k.accent
    g.fillText(head, clamp((fx0 + fx1) / 2, L + hw / 2, B.X1 - hw / 2), y0 - 10)
    g.restore()
  }
  // The days in view (minutes), inside the whole time.
  const windowOf = (B: Base) => ({ from: clamp(minuteAt(B, B.X0), B.t0, B.t1), to: clamp(minuteAt(B, B.X1), B.t0, B.t1) })
  // Whether a point of the canvas is on the overview, the minute of the overview at an x, and the days in view now.
  const overviewAt = (x: number, y: number) => {
    const B = base
    return !!B && !!plegma.themeLanes?.overview && x >= ovLeft(B) - 4 && x <= B.X1 + 4 && y >= B.base - OV_PLOT - OV_LABEL && y <= B.axisY + 6
  }
  const overviewMinute = (x: number) => (base ? base.t0 + ((x - ovLeft(base)) / (base.X1 - ovLeft(base))) * (base.t1 - base.t0) : 0)
  const viewNow = () => (base ? windowOf(base) : null)
  // The days in view start at a minute: the time of the lanes moves there (the zoom keeps it inside the whole time).
  const seekTo = (from: number) => {
    const B = base
    if (!B) return
    if (plegma.themeLanes?.oneDay) {
      const now = windowOf(B)
      const day = athensMidnight(Math.round(clamp(from + (now.to - now.from) / 2, B.t0, B.t1 - 1)))
      if (day !== plegma.laneDay) { seeking = true; plegma.setLaneDay(day) }
      return
    }
    const u = B.X0 + ((from - B.t0) / (B.t1 - B.t0)) * (B.X1 - B.X0)
    const x = u - B.mid - (B.X0 - B.mid) / zs.z
    Object.assign(zs, { anchor: { x: 0, y: 0 }, anchorW: { x, y: 0 }, vel: { x: 0, y: 0 } })
  }
  // The x of a minute at the zoom, and the minute of an x.
  const xAt = (B: Base, m: number) => B.mid + (B.X0 + ((m - B.t0) / (B.t1 - B.t0)) * (B.X1 - B.X0) - B.mid - zs.cam.x) * zs.z
  const minuteAt = (B: Base, x: number) => B.t0 + ((B.mid + (x - B.mid) / zs.z + zs.cam.x - B.X0) / (B.X1 - B.X0)) * (B.t1 - B.t0)
  // The zoom the nodes, the rows and the names follow: one day (ThemeLaneData.oneDay) opens looking as the week of Ιστορίες does, and grows from there as the zoom goes deeper.
  const look = () => (plegma.themeLanes?.oneDay && !Number.isNaN(shownDay) ? DAY_LOOK * zs.z / zs.levels[0]! : zs.z)
  const grow = () => Math.min(ZOOM_CAP, Math.pow(Math.max(1, look()), ZOOM_GROW))

  // Each node of a lane near its place on the wave of the branch, at the nearest spot (up or down) where it keeps apart from the nodes placed before it, inside the room of the lane.
  // A lane is placed the first time it is drawn at a zoom: placing all 2,453 lanes of Ιστορίες took 50 ms of the first frame and of each step of a zoom.
  const place = (B: Base, list: LaneStory[], r: number, rFirst: number, room: number) => {
    const key = `${B.key}|${zs.z.toFixed(3)}|${room.toFixed(1)}`
    if (placed?.key !== key) placed = { key, lanes: [] }
    const done = placed.lanes
    const k = (B.X1 - B.X0) / (B.t1 - B.t0) * zs.z
    const gap = NODE_GAP * r / DOT
    const apart = r * 2 + gap
    const one = (li: number) => {
      const s = list[B.lanes[li]!.story]!
      const wave = B.wave[li]!
      const out = new Float32Array(s.t.length)
      const grid = new Map<number, number[]>()
      for (let j = 0; j < s.t.length; j++) {
        const x = (s.t[j]! - B.t0) * k
        const rj = (j === 0 ? rFirst : r) * sizeOf(s, j)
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
          for (let q = 0; q < near.length; q += 3) clear = Math.min(clear, Math.hypot(near[q]! - x, near[q + 1]! - y) - near[q + 2]! - rj - gap)
          if (clear > best) { best = clear; at = y }
          if (clear >= 0) break
        }
        out[j] = at
        const list2 = grid.get(cell) ?? []
        list2.push(x, at, rj)
        grid.set(cell, list2)
      }
      return out
    }
    return (li: number) => (done[li] ??= one(li))
  }
  // The articles of each row on the day in view (one day: a row is one story), for their order.
  const ofDayCache = { day: Number.NaN, list: null as LaneStory[] | null, counts: [] as number[] }
  const dayCounts = (B: Base, list: LaneStory[]) => {
    if (ofDayCache.day === shownDay && ofDayCache.list === list) return ofDayCache.counts
    const counts = Array.from({ length: B.rows }, () => 0)
    for (const lane of B.lanes) {
      const s = list[lane.story]!
      for (let j = 0; j < s.t.length; j++) if (s.t[j]! >= shownDay && s.t[j]! < shownDay + 1440) counts[lane.row]! += s.w?.[j] ?? 1
    }
    Object.assign(ofDayCache, { day: shownDay, list, counts })
    return counts
  }
  // The days band in steps that shorten as the zoom opens the time.
  const bandOf = (B: Base, list: LaneStory[]) => {
    const step = zs.z >= 4 ? 30 : zs.z >= 2 ? 60 : 180
    let bins = bands.get(step)
    if (!bins) {
      const raw = new Float32Array(Math.ceil((B.t1 - B.t0) / step))
      for (const s of list) for (let j = 0; j < s.t.length; j++) { const b = Math.floor((s.t[j]! - B.t0) / step); if (b >= 0 && b < raw.length) raw[b]! += s.w?.[j] ?? 1 }
      bins = Float32Array.from(raw, (_, b) => (raw[b - 1] ?? 0) * 0.25 + raw[b]! * 0.5 + (raw[b + 1] ?? 0) * 0.25)
      bands.set(step, bins)
    }
    return { step, bins }
  }

  // The zoom of the lanes, for stage-zoom.ts: its state and the framing it takes points in (px from the middle of the time), while a theme's lanes are in view; `inside` says
  // whether a point of the canvas is over the lanes.
  const zoomTarget = () => {
    const B = base
    if (!B || !plegma.themeLanes || !lanesHere()) return null
    // `aim`: the zoom turns at a point of the canvas, so the row there stays under it.
    const aim = (y: number) => {
      let near: (typeof drawn)[number] | null = null
      for (const d of drawn) if (!near || Math.abs(d.y - y) < Math.abs(near.y - y)) near = d
      const lane = near && B.lanes.find(l => l.story === near!.story)
      if (lane) Object.assign(hold, { row: lane.row, y: near!.y, until: performance.now() + HOLD_MS })
    }
    return { zs, frame: { cx: B.mid, cy: 0, k: 1 }, pans: pan.max > 0, aim, inside: (x: number, y: number) => x >= B.left && x <= B.right && y <= B.axisY + 8 && y >= B.top }
  }
  // One step of the zoom for a frame (PlegmaStage.vue); whether it still moves.
  const stepLanesZoom = (now: number) => {
    const dt = Math.min(64, Math.max(0, now - zoomAt))
    zoomAt = now
    if (plegma.themeLanes !== zoomOf) { zoomOf = plegma.themeLanes; zs.levels = LANE_LEVELS; resetWebZoom(zs); Object.assign(pan, { y: 0, vel: 0, from: Number.NaN }); opening = zoomOf?.open ?? 0; shownDay = Number.NaN }
    // A drag moves the rows up and down (the zoom moves the time); let go, they keep a little of its speed.
    const d = zs.drag
    if (d) {
      if (Number.isNaN(pan.from)) pan.at = now
      else if (d.y !== pan.from) {
        pan.y -= d.y - pan.from
        pan.vel = 0.7 * pan.vel - (0.3 * (d.y - pan.from)) / Math.max(1, now - pan.at)
        pan.at = now
      }
      pan.from = d.y
    }
    else {
      if (!Number.isNaN(pan.from) && now - pan.at > 80) pan.vel = 0
      pan.from = Number.NaN
      if (Math.abs(pan.vel) > 0.01 && !reduced.value) {
        pan.y += pan.vel * dt
        pan.vel *= Math.exp(-dt / 220)
      }
      else pan.vel = 0
    }
    pan.y = clamp(pan.y, 0, pan.max)
    if (pan.y === 0 || pan.y === pan.max) pan.vel = d ? pan.vel : 0
    const panning = !!d || pan.vel !== 0
    if (!base || !isZoomed(zs)) return panning
    stepZoom(zs, now, dt, { w: base.X1 - base.X0, h: 0 }, reduced.value)
    if (plegma.themeLanes?.oneDay) keepInDay(base)
    zs.cam.y = 0
    return zoomMoving(zs) || panning
  }
  // The time in view while the lanes are zoomed, for the rings (stores/plegma.ts viewSpan): set when the zoom comes to rest.
  const publishLanesWindow = () => {
    if (!lanesHere()) return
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
      if (Math.abs(y - lane.y) < LINE + 2 && x >= lane.x0 - 4 && x <= lane.x1 + 30) return { story: lane.story, article: -1 }
    }
    return null
  }
  const laneStory = (i: number) => plegma.themeLanes?.stories[i] ?? null
  // The point and radius of an article as drawn, for the tooltip held beside it.
  const articlePoint = (story: number, j: number) => {
    const lane = drawn.find(l => l.story === story)
    return lane && j < lane.xs.length ? { x: lane.xs[j]!, y: lane.ys[j]!, r: lane.r } : null
  }

  const paintLanes = (g: CanvasRenderingContext2D, dt: number) => {
    const data = plegma.themeLanes
    const list = data?.stories
    if (!list?.length) return
    if (!titlesReady(list)) { moved = true; drawn = []; return }
    const B = layout(g, list)
    if (!B) return
    if (opening) { openOn(B, opening); moved = true }
    since = st.introP <= 0 ? 0 : since + dt
    if (since < LANE_LAST + LANE_GROW || dayOut > 0 || (data!.oneDay && plegma.laneDay !== null && plegma.laneDay !== shownDay)) moved = true
    if (data!.oneDay && plegma.laneDay !== null && plegma.laneDay !== shownDay) {
      if (Number.isNaN(shownDay) || seeking || reduced.value) { showDay(B, plegma.laneDay); dayOut = 0 }
      else {
        dayOut = Math.min(1, dayOut + dt / DAY_OUT)
        if (dayOut >= 1) { showDay(B, plegma.laneDay); since = 0; dayOut = 0 }
      }
      seeking = false
    }
    else dayOut = Math.max(0, dayOut - dt / DAY_OUT)
    const leave = 1 - st.ringOut
    const ease = (v: number) => 1 - Math.pow(1 - clamp(v, 0, 1), 3)
    // The story pointed at, on its lane or in the card of the stories.
    const card = plegma.hoverStory !== null ? list.findIndex(s => s.id === plegma.hoverStory) : -1
    const now = st.hoverLane >= 0 ? st.hoverLane : card
    if (now >= 0) lit = now
    const litWas = litMix
    litMix += ((now >= 0 ? 1 : 0) - litMix) * Math.min(1, dt * 10)
    if (Math.abs((now >= 0 ? 1 : 0) - litMix) < 1e-3) litMix = now >= 0 ? 1 : 0
    if (litMix !== litWas) moved = true
    const mix = reduced.value ? (now >= 0 ? 1 : 0) : litMix
    const back = 1 - 0.65 * mix
    // The stories related to it (their places in the list) stay lit with it; `starts` gets the first article of each lane drawn, for the links between them.
    if (byId.list !== list) Object.assign(byId, { list, map: new Map(list.map((x, i) => [x.id, i])) })
    const near = new Set(mix > 0.01 && lit >= 0 ? (list[lit]?.related ?? []).map(id => byId.map.get(id) ?? -1).filter(i => i >= 0) : [])
    const starts = new Map<number, { x: number, y: number }>()
    // The part of a ring pointed at: its articles stay, the others fade.
    const h = st.hlLast && !('from' in st.hlLast) && !('picks' in st.hlLast) ? st.hlLast : null
    const hl = h ? st.hlMix : 0
    const match = (s: LaneStory, j: number) => {
      if ('lanes' in h!) return h.lanes.has(s.id)
      const o = data!.outlets[s.o[j]!]!
      return o.group === h!.group && (h!.outlet === undefined || o.name === h!.outlet) && (!h!.copy || s.copy[j] === 1)
    }
    // The outlets picked to compare (PlegmaStoryPick.vue): their articles stay, the others and the lanes with none of theirs fade.
    const pick = st.pickLast?.size ? st.pickLast : null
    const pk = pick ? st.pickMix : 0
    const picked = (s: LaneStory, j: number) => pick!.has(data!.outlets[s.o[j]!]!.name)
    const X = (m: number) => xAt(B, m)
    const inView = (x: number) => x >= B.X0 - 6 && x <= B.X1 + 6
    st.wasTheme = true
    st.diveSpot.clear()
    drawn = []

    g.save()
    if (data!.overview) drawOverview(g, B, list, (reduced.value ? 1 : smooth(0.1, 0.6, since)) * leave)
    else {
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
    }

    // The lanes: their branches and nodes inside the time in view, their titles before them.
    g.lineCap = 'round'
    g.textBaseline = 'middle'
    const r0 = DOT * grow()
    const rFirst = DOT_FIRST * grow()
    const zoomed = isZoomed(zs)
    const seen = B.lanes.map((lane) => { const s = list[lane.story]!; for (let j = 0; j < s.t.length; j++) if (inView(X(s.t[j]!))) return true; return false })
    // The rows shown: all of them at the whole time; zoomed, those with an article in view, closer up and taller.
    const shown = zoomed ? [...new Set(B.lanes.filter((_, li) => seen[li]).map(l => l.row))].sort((a, b) => a - b) : Array.from({ length: B.rows }, (_, r) => r)
    // One day: its rows in the order of their articles that day, the largest on top (a row is one story there).
    if (data!.oneDay && !Number.isNaN(shownDay)) {
      const ofDay = dayCounts(B, list)
      shown.sort((a, b) => ofDay[b]! - ofDay[a]! || a - b)
    }
    const at = new Map(shown.map((r, k) => [r, k]))
    const height = B.bottom - B.top
    const deep = clamp((look() - 1) / 5, 0, 1)
    const tall = zoomed ? Math.max(clamp(height / Math.max(1, shown.length), B.step, ROW_CLOSE), B.step + (ROW_DEEP - B.step) * deep) : B.step
    const hWas = laneH
    laneH = reduced.value || !laneH || Math.abs(tall - laneH) < 1e-3 ? tall : laneH + (tall - laneH) * Math.min(1, dt * 7)
    if (laneH !== hWas) moved = true
    pan.max = Math.max(0, shown.length * laneH - height)
    pan.y = clamp(pan.y, 0, pan.max)
    // A node stays whole inside its lane's clip, at its largest (pointed at, or lit by a ring).
    const room = Math.max(0, laneH / 2 - r0 * LIT_GROW - 1)
    const offs = place(B, list, r0, rFirst, room)
    // The names as the zoom opens: asked lane by lane as they are drawn, placed when all are in.
    const band = (z: number, [a, b]: number[]) => clamp((z - a!) / (b! - a!), 0, 1)
    const named = band(look(), NAMES_AT)
    const allNamed = band(look(), EVERY_AT)
    const titles: BranchNameAsk[] = []
    const firsts: BranchNameAsk[] = []
    const rest: BranchNameAsk[] = []
    const nodesX: number[] = []
    const nodesY: number[] = []
    const strongOf = new Map<number, number>()
    const mx = (B.X0 + B.X1) / 2
    const my = (B.top + B.bottom) / 2
    g.save()
    g.beginPath()
    g.rect(B.left - 4, B.top - 2, B.right - B.left + 8, height + 4)
    g.clip()
    const y0s = B.lanes.map((lane, li) => {
      const want = B.top + (at.get(lane.row) ?? lane.row) * laneH + laneH / 2
      const was = laneY.get(li) ?? want
      const y0 = reduced.value || Math.abs(want - was) < 1e-3 ? want : was + (want - was) * Math.min(1, dt * 7)
      if (y0 !== was) moved = true
      laneY.set(li, y0)
      return y0
    })
    // The row the zoom turned at stays under the pointer (or the nearest row still shown, when it has no article in view).
    if (hold.row >= 0 && performance.now() < hold.until && !zs.drag && shown.length) {
      moved = true
      const row = at.has(hold.row) ? hold.row : shown.reduce((a, r) => (Math.abs(r - hold.row) < Math.abs(a - hold.row) ? r : a), shown[0]!)
      const li = B.lanes.findIndex(l => l.row === row)
      if (li >= 0) pan.y = clamp(y0s[li]! - hold.y, 0, pan.max)
    }
    B.lanes.forEach((lane, li) => {
      const ly = y0s[li]! - pan.y
      const s = list[lane.story]!
      const on = mix > 0.01 && lit === lane.story
      const sx = X(s.t[0]!)
      const ex = Math.max(X(s.t.at(-1)!), sx + 2)
      st.diveSpot.set(s.id, { x: sx, y: ly, r: rFirst })
      if (!seen[li] && (zoomed || ex < B.X0 - 6 || sx > B.X1 + 6)) return
      if (ly + laneH / 2 < B.top || ly - laneH / 2 > B.bottom) return
      const span = Math.min(reduced.value ? 1 : ease((since - Math.min(LANE_LAST, lane.rank * LANE_LAG)) / LANE_GROW), leave * (1 - dayOut))
      if (span <= 0.001) return
      const reach = sx + (ex - sx) * span
      let hits = 0
      if (h) for (let j = 0; j < s.t.length; j++) if (match(s, j)) hits++
      let mine = 0
      if (pick) for (let j = 0; j < s.t.length; j++) if (picked(s, j)) mine++
      const strong = (on || near.has(lane.story) ? 1 : back) * (h && !hits ? 1 - 0.75 * hl : 1) * (pick && !mine ? 1 - 0.8 * pk : 1)
      const fade = Math.min(1, span * 3)
      const xs = Float32Array.from(s.t, m => X(m))
      const ys = Float32Array.from(offs(li), o => ly + o)
      g.save()
      g.beginPath()
      g.rect(B.X0 - 6, ly - laneH / 2, B.X1 - B.X0 + 12, laneH)
      g.clip()
      // The branch: a smooth line along the wave of the articles drawn so far (the nodes keep apart around it), in the color of the group that broke the story.
      // A lane that starts before the view comes in from its left edge, so it reaches the title held there.
      const pts: number[] = []
      let before = -1
      // The line goes on to the first article past the right of the view too, so it runs out of the view rather than stopping at the last article in it.
      for (let j = 0; j < s.t.length; j++) {
        if (xs[j]! > reach + 0.5) break
        if (xs[j]! < B.X0 - 60) { before = j; continue }
        if (before >= 0 && !pts.length) pts.push(xs[before]!, ly + B.wave[li]![before]! * room * WAVE_SHARE)
        pts.push(xs[j]!, ly + B.wave[li]![j]! * room * WAVE_SHARE)
        if (xs[j]! > B.X1 + 60) break
      }
      if (sx < B.X0 && pts.length === 2) pts.unshift(Math.max(sx, B.X0 - 60), ly)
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
        const kept = pick ? picked(s, j) : true
        const ink = st.groupInk[s.slot[j]!] ?? st.mute
        const r = (j === 0 ? rFirst : r0) * sizeOf(s, j) * (on ? 1.15 : 1) * (lit2 ? 1 + (LIT_GROW - 1) * hl : 1)
        g.globalAlpha = strong * (h && !lit2 ? 1 - 0.8 * hl : 1) * (kept ? 1 : 1 - 0.85 * pk)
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
        g.fillStyle = j === 0 || (lit2 && hl > 0.5) || (pick && kept && pk > 0.5) ? ink : st.paper
        g.fill()
        g.strokeStyle = ink
        g.stroke()
      }
      g.restore()
      if (named > 0) {
        strongOf.set(li, strong * fade)
        const outlets = new Set<number>()
        for (let j = 0; j < s.t.length; j++) {
          const o = s.o[j]!
          const first = !outlets.has(o)
          outlets.add(o)
          if (!inView(xs[j]!) || xs[j]! > reach + 0.5 || ys[j]! < B.top || ys[j]! > B.bottom) continue
          nodesX.push(xs[j]! - mx)
          nodesY.push(ys[j]! - my)
          if (!first && allNamed <= 0) continue
          const name = data!.outlets[o]!.name
          const r = (j === 0 ? rFirst : r0) * sizeOf(s, j)
          // A name stays on its lane: it moves up or down only inside the lane's height.
          const ask = { x: xs[j]! + r + 4 - mx, y: ys[j]! + 4 - my, tag: li, reach: Math.max(0, Math.min(ly + laneH / 2 - 2 - (ys[j]! + 4), ys[j]! + 4 - 11 - (ly - laneH / 2 + 2))) }
          if (j === 0) firsts.unshift({ ...ask, text: `${name} · ${athensClock(s.t[j]!)}`, size: 11.5, weight: 600, alpha: named })
          else if (first) firsts.push({ ...ask, text: allNamed > 0 ? `${name} · ${athensClock(s.t[j]!)}` : name, size: 11, alpha: named })
          else rest.push({ ...ask, text: `${name} · ${athensClock(s.t[j]!)}`, size: 10.5, mute: true, alpha: allNamed })
        }
        const tw = lane.titleW
        const txx = Math.max(sx, B.X0) - LANE_TITLE_GAP - (sx >= B.X0 ? rFirst : 0)
        lane.title.forEach((l, k) => titles.push({ x: txx - tw / 2 - mx, y: ly - ((lane.title.length - 1) * LINE) / 2 + k * LINE + 4 - my, text: l, size: 11, anchor: 'middle', fixed: true, tag: -1 }))
      }
      drawn.push({ story: lane.story, y: ly, half: laneH / 2, x0: Math.max(sx, B.X0) - LANE_TITLE_GAP - lane.titleW, x1: Math.min(ex, B.X1), xs, ys, r: r0 })
      const tx = Math.max(sx, B.X0) - LANE_TITLE_GAP - (sx >= B.X0 ? rFirst : 0)
      g.font = `${on ? '600 ' : ''}11px ${st.fontText}`
      g.textAlign = 'right'
      g.lineJoin = 'round'
      g.globalAlpha = 0.9 * fade * strong
      g.strokeStyle = st.paper
      g.lineWidth = 3
      const top = ly - ((lane.title.length - 1) * LINE) / 2
      lane.title.forEach((l, k) => g.strokeText(l, tx, top + k * LINE))
      g.globalAlpha = fade * strong
      g.fillStyle = on || s.n >= TITLE_QUIET ? st.ink : st.mute
      lane.title.forEach((l, k) => g.fillText(l, tx, top + k * LINE))
      // The count of the story, while it is pointed at.
      if (on && span >= 1 && ex <= B.X1 + 6) {
        g.font = `10.5px ${st.fontText}`
        g.textAlign = 'left'
        g.fillStyle = st.mute
        g.fillText(fmtInt(s.n), ex + 8 + r0, ly)
      }
      starts.set(lane.story, { x: Math.max(sx, B.X0), y: ly })
    })
    // The stories related to the one pointed at (data/story-related): a dashed bow from its first article to theirs, as the links of a story.
    const from = near.size ? starts.get(lit) : undefined
    if (from) {
      g.setLineDash([3, 4])
      g.lineWidth = 1.2
      g.strokeStyle = st.ink
      g.globalAlpha = 0.55 * mix * leave
      for (const i of near) {
        const to = starts.get(i)
        if (!to) continue
        const bow = 40 + Math.abs(to.y - from.y) * 0.25
        g.beginPath()
        g.moveTo(from.x, from.y)
        g.bezierCurveTo(from.x + bow, from.y, to.x + bow, to.y, to.x, to.y)
        g.stroke()
      }
      g.setLineDash([])
    }
    // The names: the titles hold their places (they are not drawn again), then the first articles and the first of each outlet, then every other article in view.
    if (named > 0) {
      const key = `${zs.z.toFixed(2)}|${zs.cam.x.toFixed(0)}|${pan.y.toFixed(0)}|${laneH.toFixed(0)}|${allNamed > 0}|${firsts.length}|${rest.length}`
      if (key !== names.key) {
        g.font = `11px ${st.fontText}`
        const width = (text: string, size: number, weight: number) => { g.font = `${weight > 400 ? `${weight} ` : ''}${size}px ${st.fontText}`; return g.measureText(text).width }
        names.list = placeBranchNames({ n: nodesX.length, x: Float32Array.from(nodesX), y: Float32Array.from(nodesY), r: r0 }, [...titles, ...firsts, ...rest], { w: B.X1 - B.X0, h: height }, width)
        names.key = key
      }
      g.textAlign = 'left'
      g.textBaseline = 'alphabetic'
      g.lineJoin = 'round'
      for (const nm of names.list) {
        if (nm.tag === undefined || nm.tag < 0) continue
        const a = nm.alpha * (strongOf.get(nm.tag) ?? 0)
        if (a <= 0.01) continue
        g.font = `${nm.weight > 400 ? `${nm.weight} ` : ''}${nm.size}px ${st.fontText}`
        g.globalAlpha = 0.9 * a
        g.strokeStyle = st.paper
        g.lineWidth = 3
        g.strokeText(nm.text, nm.x + mx, nm.y + my)
        g.globalAlpha = a
        g.fillStyle = nm.mute ? st.mute : st.ink
        g.fillText(nm.text, nm.x + mx, nm.y + my)
      }
    }
    g.restore()
    // Where the rows in view are among all of them, while they scroll.
    if (pan.max > 0) {
      const x = B.right - 4
      const thumb = Math.max(24, height * height / (height + pan.max))
      const y = B.top + (pan.y / pan.max) * (height - thumb)
      g.lineCap = 'round'
      g.strokeStyle = st.mute
      g.lineWidth = 2
      g.globalAlpha = 0.15 * leave
      g.beginPath()
      g.moveTo(x, B.top)
      g.lineTo(x, B.bottom)
      g.stroke()
      g.globalAlpha = 0.5 * leave
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x, y + thumb)
      g.stroke()
    }
    g.restore()
  }
  // Lanes that stay still are a picture: a frame that changed nothing in them (`moved` false, the same `stillKey`) is followed by one drawn into `still.layer`, and the frames
  // after it only put that picture back while the key stays. The world behind keeps moving; drawing the 2,453 lanes of Ιστορίες again took 6 ms of each frame.
  let moved = true
  const still = { key: '', ready: false, layer: null as HTMLCanvasElement | null }
  const ids = new WeakMap<object, number>()
  let nextId = 1
  const idOf = (o: object | null | undefined) => {
    if (!o) return 0
    let n = ids.get(o)
    if (n === undefined) { n = nextId++; ids.set(o, n) }
    return n
  }
  const stillKey = (data: ThemeLaneData) => {
    if (moved || !plegma.region) return ''
    const box = regionBox(st.width, st.height, plegma.region)
    return [idOf(data), st.width, st.height, st.dpr, box.cx, box.cy, box.w, box.h, plegma.laneDay, plegma.hoverStory, st.hoverLane, st.introP > 0, st.ringOut.toFixed(3),
      idOf(st.hlLast), st.hlMix.toFixed(3), idOf(st.pickLast), st.pickMix.toFixed(3), st.ink, st.paper, st.mute, st.fontText, st.groupInk.join(), zs.z, zs.cam.x, zs.levels[0], pan.y, shownDay, reduced.value].join('|')
  }
  const CARRY = ['globalAlpha', 'globalCompositeOperation', 'fillStyle', 'strokeStyle', 'lineWidth', 'lineCap', 'lineJoin', 'miterLimit', 'lineDashOffset', 'font', 'textAlign', 'textBaseline', 'direction', 'filter', 'shadowBlur', 'shadowColor', 'shadowOffsetX', 'shadowOffsetY'] as const
  const layerFor = (g: CanvasRenderingContext2D) => {
    const c = (still.layer ??= document.createElement('canvas'))
    if (c.width !== g.canvas.width || c.height !== g.canvas.height) { c.width = g.canvas.width; c.height = g.canvas.height }
    const lg = c.getContext('2d')!
    lg.setTransform(1, 0, 0, 1, 0, 0)
    lg.clearRect(0, 0, c.width, c.height)
    lg.setTransform(g.getTransform())
    for (const k of CARRY) (lg as unknown as Record<string, unknown>)[k] = g[k]
    lg.setLineDash(g.getLineDash())
    return lg
  }
  const putBack = (g: CanvasRenderingContext2D) => {
    g.save()
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.globalAlpha = 1
    g.globalCompositeOperation = 'source-over'
    g.filter = 'none'
    g.shadowBlur = 0
    g.drawImage(still.layer!, 0, 0)
    g.restore()
  }
  const drawLanes = (g: CanvasRenderingContext2D, dt: number) => {
    const data = plegma.themeLanes
    if (!data?.stories.length) return
    const key = stillKey(data)
    if (key && key === still.key && still.ready) { st.wasTheme = true; putBack(g); return }
    const into = key && key === still.key ? layerFor(g) : g
    still.key = key
    still.ready = false
    moved = false
    paintLanes(into, dt)
    if (into === g) return
    putBack(g)
    if (moved) still.key = ''
    else still.ready = true
  }
  // Home lays its lanes out before they are in view (a long task: the titles of all the stories are measured), so the scroll into «Η επικαιρότητα» does not stop on it.
  const warm = (g: CanvasRenderingContext2D) => {
    const list = plegma.themeLanes?.stories
    if (list?.length) layout(g, list)
  }
  return { warm, drawLanes, laneAt, laneStory, articlePoint, zoomTarget, stepLanesZoom, publishLanesWindow, overviewAt, overviewMinute, viewNow, seekTo }
}

export type StageLanes = ReturnType<typeof createStageLanes>
