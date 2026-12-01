import { regionBox } from '../plegma-camera'
import { ringEmptiedTo } from '../plegma-leave'
import { RING_START } from '../plegma-ring'
import { smooth } from '../plegma-hero'
import { buildThemeWeb } from '../plegma-theme'
import type { PlegmaThemeWeb } from '../plegma-theme'
import { TAU, clamp, shareArcs } from './stage-draw-util'
import type { StageState } from './stage-state'
import type { StageCore, StageDeps } from './stage-core'
import { createStageNames } from './stage-names'

// The web of a group in view (GroupDetail.vue): the group in the middle of the map region, its outlets around it, and what the pointer finds on it.
// The names of the outlets come in while the web opens: the length of the intro of the web (stage-draw.ts INTRO_MS), how long after its dot a name starts, how long one takes to come, and the longest line of a name in px and the height of a line.
const INTRO_S = 1.1
const INTRO_NAMES_LAG = 0.05
const INTRO_NAMES_IN = 0.3
const INTRO_NAME_W = 190
const INTRO_NAME_LINE = 15
export const createStageTheme = (st: StageState, deps: StageDeps, core: StageCore) => {
  const { plegma, reduced } = deps
  const { webFocus, gatherTo, gatherR, ease } = core
  const { drawNames, stanceNames } = createStageNames(st, deps)
  // The arc of the ring under the pointer: a group, or a stance once the ring has turned to it.
  const themeRingAt = (x: number, y: number) => {
    const disc = themeDisc()
    const groups = plegma.themeGroups
    if (!disc || !groups?.length || ringTurn.from || Math.abs(Math.hypot(x - disc.x, y - disc.y) - disc.r) > 7) return null
    const at = (Math.atan2(y - disc.y, x - disc.x) + Math.PI / 2 + TAU) % TAU
    const inside = (start: number, span: number) => span > 0 && (((at - start) % TAU) + TAU) % TAU <= span
    const arcs = st.ringMix > 0.5 ? shareArcs(plegma.stance) : shareArcs(groups.map(g => g.n))
    if (!arcs) return null
    for (let k = 0; k < arcs.length / 2; k++) if (inside(arcs[k * 2]!, arcs[k * 2 + 1]!)) return { kind: st.ringMix > 0.5 ? 's' as const : 'g' as const, k }
    return null
  }
  // The web (utils/plegma/plegma-theme.ts), in the middle of the map region: the group at the center, its outlets on the first circle.
  const themed = { key: '', web: null as PlegmaThemeWeb | null, index: new Map<number, number>() }
  let hx = new Float32Array(0)
  let hy = new Float32Array(0)
  // The node pointed at (in a card or on the web). It eases in and out.
  let themeMix = 0
  let themeLit = -1
  // The node is lit by the pointer on it: the tooltip names it then, so the web does not write the name again.
  let themeLitOnNode = false
  // How long (s) the names have been in view since the dots came in.
  let introNames = 0
  // Turning the ring from one set of arcs to another, the old arcs go a quarter turn on and fade while the new ones come in from a quarter turn back, as on the web of a story.
  const RING_MORPH_MS = 900
  type ThemeGroups = NonNullable<typeof plegma.themeGroups>
  const ringTurn = { key: '', tab: '', list: null as ThemeGroups | null, from: null as ThemeGroups | null, at: 0 }
  const ringBlend = () => {
    const list = plegma.themeGroups
    const key = list?.map(x => x.name).join('|') ?? ''
    if (key !== ringTurn.key) {
      // Not from the stance: the arcs of the groups were not on the screen then, the arcs of the stance were.
      ringTurn.from = ringTurn.list?.length && list?.length && !reduced.value && ringTurn.tab !== 'stance' ? ringTurn.list : null
      ringTurn.at = performance.now()
      ringTurn.key = key
    }
    ringTurn.list = list
    ringTurn.tab = plegma.ring
    if (!ringTurn.from) return { from: null, blend: 1 }
    const k = (performance.now() - ringTurn.at) / RING_MORPH_MS
    if (k >= 1) { ringTurn.from = null; return { from: null, blend: 1 } }
    return { from: ringTurn.from, blend: 1 - Math.pow(1 - k, 3) }
  }
  const themeDisc = () => {
    if (!plegma.region) return null
    const box = regionBox(st.width, st.height, plegma.region)
    // The ring is as large as the ring of a story's web: the region is the same square on both pages.
    const ring = Math.min(box.w, box.h) * 0.45
    return { x: box.cx, y: box.cy, r: ring, R: ring - 16 }
  }
  const themeWebOf = () => {
    const focus = webFocus()
    const list = plegma.themeStories
    if (!focus || !list || !list.length) return null
    const key = `${focus.seed}|${list.length}|${list[0]!.id}`
    if (themed.key !== key) Object.assign(themed, { key, web: buildThemeWeb(list, focus.seed), index: new Map(list.map((s, i) => [s.id, i])) })
    return themed.web
  }
  const themeNodeRadius = (web: PlegmaThemeWeb, i: number) => gatherR(i, i === 0 ? 8 : 4.2 + 3.2 * web.size[i]!)
  // When each node comes in (0 to 1, as gatherTo takes it): the center first, then the nodes by their size, the largest first.
  const arrival = new WeakMap<PlegmaThemeWeb, number[]>()
  const storyArrival = (web: PlegmaThemeWeb) => {
    let list = arrival.get(web)
    if (!list) {
      const k = web.stories.length
      const bySize = Array.from({ length: k }, (_, i) => i).sort((a, b) => web.size[1 + b]! - web.size[1 + a]! || a - b)
      list = new Array<number>(k)
      bySize.forEach((story, rank) => { list![story] = k > 1 ? (rank / (k - 1)) * 0.8 : 0 })
      arrival.set(web, list)
    }
    return list
  }
  const arrivalOf = (web: PlegmaThemeWeb, i: number) => (i === 0 ? 0 : storyArrival(web)[web.story[i]!] ?? 0)
  const layoutTheme = (web: PlegmaThemeWeb, sec: number) => {
    const disc = themeDisc()!
    if (hx.length < web.n) { hx = new Float32Array(web.n); hy = new Float32Array(web.n) }
    const unit = web.gap * disc.R
    const amp = clamp(unit * 0.3, 1.5, 6)
    for (let i = 0; i < web.n; i++) {
      const a = sec * web.speed[i]! + web.phase[i]!
      const k = i === 0 ? 0 : 0.7
      hx[i] = disc.x + web.x[i]! * disc.R + Math.cos(a) * amp * k
      hy[i] = disc.y + web.y[i]! * disc.R + Math.sin(a) * amp * k
      if (st.introP < 1) { const at = gatherTo(i, web.n, hx[i]!, hy[i]!, arrivalOf(web, i)); hx[i] = at.x; hy[i] = at.y }
    }
    return { disc, unit }
  }
  const themeNodeAt = (x: number, y: number) => {
    const web = themeWebOf()
    if (!web || !plegma.region) return -1
    layoutTheme(web, reduced.value ? 0 : performance.now() / 1000)
    let best = -1
    let bestD = Infinity
    for (let i = 1; i < web.n; i++) {
      const d = Math.hypot(hx[i]! - x, hy[i]! - y) - themeNodeRadius(web, i)
      if (d < 5 && d < bestD) { bestD = d; best = i }
    }
    return best
  }
  const drawTheme = (g: CanvasRenderingContext2D, sec: number, dt: number) => {
    // The center is the color of the group; each node the color of its slot.
    const slotColour = (sl: number) => (sl > 0 ? st.cats[sl - 1] ?? st.mute : st.mute)
    const slot = plegma.outletSlot
    const colour = slot > 0 ? slotColour(slot) : st.ink
    const web = themeWebOf()
    const storyColour = (i: number) => slotColour(web!.stories[i]!.slot ?? 0)
    g.font = `11px ${st.fontText}`
    g.textBaseline = 'alphabetic'
    // The node pointed at, in a card or on the web.
    const node = web && st.hoverNode > 0 && st.hoverNode < web.n ? st.hoverNode : -1
    const cardStory = plegma.hoverStory !== null ? themed.index.get(plegma.hoverStory) ?? -1 : -1
    const lit = node > 0 ? web!.story[node]! : cardStory
    if (lit >= 0) { themeLit = lit; themeLitOnNode = node > 0 }
    themeMix = ease(themeMix, lit >= 0 ? 1 : 0, dt)
    if (web && plegma.region) {
      const { disc, unit } = layoutTheme(web, sec)
      const k = web.stories.length
      const mix = themeMix
      st.wasTheme = true
      st.diveSpot.clear()
      for (let i = 0; i < k; i++) st.diveSpot.set(web.stories[i]!.id, { x: hx[1 + i]!, y: hy[1 + i]!, r: themeNodeRadius(web, 1 + i) })
      const back = 1 - 0.7 * mix
      const curve = (path: Path2D, i: number, j: number, bow: number) => {
        const dx = hx[j]! - hx[i]!
        const dy = hy[j]! - hy[i]!
        path.moveTo(hx[i]!, hy[i]!)
        path.quadraticCurveTo((hx[i]! + hx[j]!) / 2 - dy * bow, (hy[i]! + hy[j]!) / 2 + dx * bow, hx[j]!, hy[j]!)
      }
      // The lines from the center to each node, in the color of the node.
      g.lineCap = 'round'
      const spokes = new Map<number, Path2D>()
      for (let e = 0; e < web.bow.length; e++) {
        const i = web.edges[e * 2]!
        const j = web.edges[e * 2 + 1]!
        const key = web.stories[web.story[i]!]!.slot ?? 0
        let path = spokes.get(key)
        if (!path) { path = new Path2D(); spokes.set(key, path) }
        curve(path, j, i, web.bow[e]!)
      }
      g.lineWidth = 1
      g.globalAlpha = 0.4 * back * st.lineIn
      for (const [key, path] of spokes) { g.strokeStyle = slotColour(key); g.stroke(path) }
      // The nodes: a rim of the page's color under each, then its color.
      const rims = new Path2D()
      const rim = clamp(unit * 0.07, 0.7, 1.4)
      for (let i = 0; i <= k; i++) { const r = themeNodeRadius(web, i) + 1.6; rims.moveTo(hx[i]! + r, hy[i]!); rims.arc(hx[i]!, hy[i]!, r, 0, TAU) }
      g.globalAlpha = st.nodeIn
      g.fillStyle = st.paper
      g.fill(rims)
      // A node that is pointed at keeps its strength.
      for (let i = 1; i <= k; i++) {
        const strong = mix < 0.01 || themeLit === i - 1
        g.fillStyle = storyColour(i - 1)
        g.globalAlpha = (strong ? 1 : back) * st.nodeIn
        g.beginPath()
        g.arc(hx[i]!, hy[i]!, themeNodeRadius(web, i), 0, TAU)
        g.fill()
      }
      g.globalAlpha = st.nodeIn
      g.fillStyle = colour
      g.beginPath()
      g.arc(hx[0]!, hy[0]!, themeNodeRadius(web, 0), 0, TAU)
      g.fill()
      g.strokeStyle = st.ink
      g.globalAlpha = 0.5 * st.ringIn * (1 - st.ringOut)
      g.lineWidth = 1
      g.beginPath()
      g.arc(hx[0]!, hy[0]!, themeNodeRadius(web, 0) + 4, 0, TAU)
      g.stroke()
      // The ring: a thin line, or, once the arcs are known (plegma.themeGroups), an arc for each (as wide as its share); it turns to the arcs of the stance the way the ring of a story does.
      const groupAt = plegma.themeGroups?.length ? shareArcs(plegma.themeGroups.map(x => x.n)) : null
      if (groupAt) {
        const stanceAt = st.ringMix > 0.01 ? shareArcs(plegma.stance) : null
        const groupsOut = stanceAt ? st.ringMix : 0
        const turn = groupsOut * (Math.PI / 2)
        // Leaving the view: the arcs are emptied from the start of the ring on, the way they filled.
        const emptied = st.ringOut > 0 ? ringEmptiedTo(st.ringOut) : -Infinity
        g.lineCap = 'round'
        const { from: oldGroups, blend } = ringBlend()
        const oldAt = oldGroups ? shareArcs(oldGroups.map(x => x.n)) : null
        const arcSet = (list: ThemeGroups, arcs: Float32Array, extra: number, fade: number, hotOn: boolean) => {
          for (let k = 0; k < arcs.length / 2; k++) {
            const span = arcs[k * 2 + 1]!
            if (span <= 0) continue
            const slot = list[k]!.slot
            const hot = hotOn ? st.ringHot.get(`g${k}`) ?? 0 : 0
            g.strokeStyle = hot > 0.01 ? (slot > 0 ? st.groupInk[slot] ?? st.ink : st.mute) : st.softInk[slot] ?? st.mute
            g.lineWidth = 2 + 2.5 * hot
            g.globalAlpha = (0.85 + 0.15 * hot) * fade * st.ringIn
            const pad = Math.min(span / 2, 3 / disc.r)
            const from = Math.max(arcs[k * 2]! + pad, emptied)
            const to = arcs[k * 2]! + span - pad
            if (to <= from) continue
            g.beginPath()
            g.arc(disc.x, disc.y, disc.r, from - Math.PI / 2 + extra, to - Math.PI / 2 + extra)
            g.stroke()
          }
        }
        if (groupsOut < 0.99) {
          if (oldAt) arcSet(oldGroups!, oldAt, blend * (Math.PI / 2) + turn, (1 - blend) * (1 - groupsOut), false)
          arcSet(plegma.themeGroups!, groupAt, turn - (oldAt ? (1 - blend) * (Math.PI / 2) : 0), (1 - groupsOut) * blend, true)
        }
        if (stanceAt) {
          const back = (1 - st.ringMix) * (Math.PI / 2)
          for (let k = 0; k < 3; k++) {
            const span = stanceAt[k * 2 + 1]!
            if (span <= 0) continue
            const hot = st.ringHot.get(`s${k}`) ?? 0
            g.strokeStyle = st.stanceInk[k] ?? st.mute
            g.lineWidth = 2 + 2.5 * hot
            g.globalAlpha = (0.9 + 0.1 * hot) * st.ringMix * st.ringIn
            const pad = Math.min(span / 2, 3 / disc.r)
            const from = Math.max(stanceAt[k * 2]! + pad, emptied)
            const to = stanceAt[k * 2]! + span - pad
            if (to <= from) continue
            g.beginPath()
            g.arc(disc.x, disc.y, disc.r, from - Math.PI / 2 - back, to - Math.PI / 2 - back)
            g.stroke()
          }
        }
        // The names of the stance arcs go in the first half of the leave, while the arcs empty.
        const namesLeft = 1 - clamp(st.ringOut * 2, 0, 1)
        if (stanceAt && st.ringMix > 0.5) drawNames(g, { cx: disc.x, cy: disc.y, ring: disc.r, kx: 1 }, stanceNames(stanceAt), 0.9 * (st.ringMix * 2 - 1) * st.ringIn * namesLeft, true)
      } else {
        // The thin ring: it fills from the start of the ring clockwise as the web comes in, and empties from the start on while the view is left.
        const filled = RING_START + TAU * st.ringIn
        const emptied = st.ringOut > 0 ? ringEmptiedTo(st.ringOut) : RING_START
        if (filled > emptied + 0.001) {
          g.strokeStyle = colour
          g.globalAlpha = 0.45
          g.lineWidth = 1.2
          g.beginPath()
          g.arc(disc.x, disc.y, disc.r, emptied - Math.PI / 2, filled - Math.PI / 2)
          g.stroke()
        }
      }
      g.lineCap = 'butt'
      if (node > 0) {
        g.strokeStyle = st.ink
        g.globalAlpha = 0.85
        g.lineWidth = 1.2
        g.beginPath()
        g.arc(hx[node]!, hy[node]!, themeNodeRadius(web, node) + rim + 2.5, 0, TAU)
        g.stroke()
      }
      // Each node that is a link (an outlet of the group) is named beside its dot: the names come in one after another with their dots (the largest first), each rising a little, and go with the ring
      // when the view is left. Each is on the side of its dot where there is room (not on another name), in lines of at most INTRO_NAME_W px; a node with no room has none.
      introNames = st.introP <= 0 ? 0 : introNames + dt
      const named = k > 0 && web.stories.every(s => s.href)
      if (named && st.introP > 0 && st.ringOut < 1) {
        g.font = `12px ${st.fontText}`
        g.textBaseline = 'middle'
        g.lineJoin = 'round'
        const from = storyArrival(web)
        const boxes: { x0: number, x1: number, y0: number, y1: number }[] = []
        for (let i = 0; i < k; i++) {
          const lines: string[] = []
          let line = ''
          for (const word of web.stories[i]!.name.split(/\s+/)) {
            const next = line ? `${line} ${word}` : word
            if (line && g.measureText(next).width > INTRO_NAME_W) { lines.push(line); line = word } else line = next
          }
          if (line) lines.push(line)
          const w = Math.max(...lines.map(l => g.measureText(l).width))
          const h = lines.length * INTRO_NAME_LINE
          const nx = hx[1 + i]!
          const ny = hy[1 + i]!
          const gap = themeNodeRadius(web, 1 + i) + 6
          const inward = nx <= disc.x
          const spot = [[inward, 0], [!inward, 0], [inward, -0.6], [inward, 0.6], [!inward, -0.6], [!inward, 0.6], [inward, -1.1], [inward, 1.1], [!inward, -1.1], [!inward, 1.1]].map(([right, k2]) => {
            const x0 = right ? nx + gap : nx - gap - w
            const cy = ny + (k2 as number) * h
            return { right: right as boolean, x0, x1: x0 + w, y0: cy - h / 2, y1: cy + h / 2 }
          }).find(b => !boxes.some(o => b.x0 < o.x1 + 4 && b.x1 > o.x0 - 4 && b.y0 < o.y1 + 2 && b.y1 > o.y0 - 2))
          if (!spot) continue
          boxes.push(spot)
          if (themeLit === i && mix > 0.5) continue
          const t0 = INTRO_NAMES_LAG + (0.1 + from[i]! * 0.44) * INTRO_S
          const rise = reduced.value ? 1 : smooth(t0, t0 + INTRO_NAMES_IN, introNames)
          const alpha = rise * (1 - clamp(st.ringOut * 2, 0, 1))
          if (alpha < 0.01) continue
          g.textAlign = spot.right ? 'left' : 'right'
          const x = spot.right ? spot.x0 : spot.x1
          lines.forEach((text, n) => {
            const y = spot.y0 + (n + 0.5) * INTRO_NAME_LINE + (1 - rise) * 7
            g.globalAlpha = 0.95 * alpha
            g.strokeStyle = st.paper
            g.lineWidth = 4
            g.strokeText(text, x, y)
            g.globalAlpha = alpha
            g.fillStyle = st.ink
            g.fillText(text, x, y)
          })
        }
        g.font = `11px ${st.fontText}`
        g.textBaseline = 'alphabetic'
        g.globalAlpha = 1
      }
      // The name of the node pointed at in a card, outside the ring, the way it lies from the center (pointed at on the web, the tooltip names it).
      if (themeLit >= 0 && mix > 0.5 && !themeLitOnNode) {
        const i = themeLit
        g.lineJoin = 'round'
        const a = Math.atan2(web.y[1 + i]!, web.x[1 + i]!)
        const sx = Math.cos(a)
        const lx = disc.x + sx * (disc.r + 10)
        const ly = disc.y + Math.sin(a) * (disc.r + 10) + 4
        const full = web.stories[i]!.name
        const align = sx > 0.25 ? 'left' : sx < -0.25 ? 'right' : 'center'
        // A name has the room from the ring to the side of the map cell: a longer one is cut to fit it.
        const sides = regionBox(st.width, st.height, plegma.region)
        const room = align === 'left' ? sides.cx + sides.w / 2 + 22 - lx : align === 'right' ? lx - (sides.cx - sides.w / 2 - 22) : sides.w
        let text = full.length > 34 ? `${full.slice(0, 33).trimEnd()}…` : full
        while (text.length > 8 && g.measureText(text).width > room) text = `${text.slice(0, -2).trimEnd()}…`
        if (g.measureText(text).width <= room) {
          g.textAlign = align
          g.globalAlpha = 0.9
          g.strokeStyle = st.paper
          g.lineWidth = 3.5
          g.strokeText(text, lx, ly)
          g.globalAlpha = 1
          g.fillStyle = st.ink
          g.fillText(text, lx, ly)
        }
      }
    }
    g.textAlign = 'start'
    g.globalAlpha = 1
  }
  return { themeDisc, themeWebOf, themeNodeAt, themeRingAt, drawTheme }
}

export type StageTheme = ReturnType<typeof createStageTheme>
