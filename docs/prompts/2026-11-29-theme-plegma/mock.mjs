import { createRequire } from 'node:module'
const require = createRequire('/home/zafnitlab/Documents/apotypos-demo-redesign/web/package.json')
const { chromium } = require('playwright-core')
// node mock.mjs <topics,comma> <A|Ag|B|C|D|Dg> [width] [height]
//   A  = a branch per outlet, a node per story the outlet wrote (filled: the outlet broke it)
//   Ag = the same with a branch per group
//   B  = a branch per story (the largest), a node per article in the colour of its group
//   C  = lanes of stories (newsLens / GDELT Cloud): the largest stories packed in rows over the 14 days, a dot per article at its time, the title on the lane
//   E  = Σύννεφα (as the story clouds, #218): a cloud per day joined by a thread; inside, the articles of the day gather by story, a small web per story
//   F  = the stories as circles packed in one circle, the biggest bigger and in the middle, each filled with its articles
//   G  = the theme in the middle, a branch per outlet out to every side; out from the middle = the 14 days; a node per story (Gg: per group)
//   H  = the theme in the middle, a spoke per story: its angle the day it started (the 14 days round the circle), out = the time since its first article (log), a node per article
//   S  = as the story page's Κλαδιά: the topic is the first dot at the left, a branch per story (as the groups there), its articles along the 14 days, the story named at the end
//   K  = clouds of connected stories: each cloud a group of related stories (cosine ≥ 0.75) or one large story, at the time it started, dodged up and down, joined by a thread in time
//   D  = the story page one level up: a branch per outlet over the time since each story started (log), a node per story at the outlet's delay; filled = it broke it (Dg: per group)
const [,, topics, opt, w = '1912', h = '905'] = process.argv
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
for (const i of topics.split(',')) {
  const p = await b.newPage({ viewport: { width: +w, height: +h } })
  const errs = []; p.on('pageerror', e => errs.push(e.message))
  await p.goto(`http://localhost:3000/topic?i=${i}`, { waitUntil: 'networkidle' })
  await p.waitForTimeout(4500)
  const info = await p.evaluate(async ({ topic, opt }) => {
    const get = u => fetch(u).then(r => r.json())
    const [L, DD] = await Promise.all([get('/data/stories.json'), get('/data/storyDetail.json')])
    const mine = L.stories.filter(s => s.issue === topic)
    const shards = new Map()
    const shard = async (dir, id) => { const k = `${dir}/${id % 50}`; if (!shards.has(k)) shards.set(k, await get(`/data/${dir}/${id % 50}.json`)); return shards.get(k)[id] }
    const SLOT = { 'Alter Ego Media': 1, 'DPG Digital Media': 2, 'Συμφέροντα Μπάκου-Καϋμενάκη': 3, 'Politis Group': 4, 'Συμφέροντα Μελισσανίδη': 5, 'Όμιλος ΣΚΑΪ': 6, 'Συμφέροντα Σαββίδη': 7, 'Όμιλος Βαρδινογιάννη': 8, 'Antenna Group': 9 }
    const slotOf = g => SLOT[g] ?? 0
    const col = s => `var(--cat-${s})`
    const short = g => g ? g.replace(/^Συμφέροντα\s+/, '').replace(/^Όμιλος\s+/, '') : 'Χωρίς όμιλο'
    // Articles of the theme: [story, outlet, minute]
    const stories = []
    for (const s of mine) {
      const r = await shard('story-times', s.id)
      if (!r) continue
      const arts = []
      for (let k = 1; k + 1 < r.length; k += 2) arts.push({ o: r[k], t: r[0] + r[k + 1] })
      stories.push({ id: s.id, el: s.el, arts })
    }
    const all = stories.flatMap(s => s.arts)
    const N = all.length
    // Time: 14 Oct 00:00 to 28 Oct 00:00 Athens, in minutes since 1970 UTC.
    const T0 = Date.UTC(2026, 9, 13, 21) / 60000, T1 = Date.UTC(2026, 9, 27, 22) / 60000

    const rect = s => document.querySelector(s)?.getBoundingClientRect()
    const right = rect('.plegma-views')
    const X0 = 24 + 40, X1 = right.left - 24, Y0 = rect('.plegma-title').bottom + 18, Y1 = innerHeight - 30
    const BAND = 46, LABEL = opt === 'B' ? 200 : opt === 'C' ? 40 : opt === 'S' ? 250 : opt === 'K' ? 90 : 128
    const LEAD = opt === 'B' ? 26 : opt === 'C' ? 210 : opt === 'K' ? 60 : 96
    // S: time as on the story page, busy stretches wider: half the clock, half the share of the topic's articles before it.
    const sorted = all.map(a => a.t).sort((a, b) => a - b)
    const cum = t => { let lo = 0, hi = sorted.length; while (lo < hi) { const m = (lo + hi) >> 1; if (sorted[m] < t) lo = m + 1; else hi = m } return lo / sorted.length }
    const frac = t => (opt === 'S' ? 0.5 * (t - T0) / (T1 - T0) + 0.5 * cum(t) : (t - T0) / (T1 - T0))
    const xs = t => X0 + LEAD + frac(t) * (X1 - X0 - LEAD - LABEL)
    const css = getComputedStyle(document.documentElement), V = n => css.getPropertyValue(n).trim()
    const ink = V('--text-primary') || '#2b2b29', mute = V('--text-secondary') || '#6f6f6b', paper = '#f6f4ef'
    const hash = n => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x) }

    document.querySelectorAll('.plegma-canvas-focus').forEach(c => c.style.visibility = 'hidden')
    const note = document.querySelector('.plegma-nodes-note'); if (note) note.style.visibility = 'hidden'
    const tabs = document.querySelector('.orbit-ring-tabs')
    if ('BCEFHSK'.includes(opt)) tabs?.style.setProperty('visibility', 'hidden')
    else if (tabs) { const r = tabs.getBoundingClientRect(); tabs.style.transform = `translate(${X0 - r.left}px, ${Y0 - 6 - r.top}px)` }
    const NS = 'http://www.w3.org/2000/svg'
    const svg = document.createElementNS(NS, 'svg')
    svg.setAttribute('width', innerWidth); svg.setAttribute('height', innerHeight)
    svg.style.cssText = `position:fixed;left:0;top:0;pointer-events:none;z-index:5;font-family:${getComputedStyle(document.body).fontFamily}`
    document.body.appendChild(svg)
    const el = (n, a, txt) => { const e = document.createElementNS(NS, n); for (const q in a) e.setAttribute(q, a[q]); if (txt != null) e.textContent = txt; svg.appendChild(e); return e }
    // A smooth line through points (Catmull-Rom as cubic Béziers).
    const smooth = (P) => {
      if (P.length < 2) return ''
      let d = `M${P[0][0]},${P[0][1]}`
      for (let k = 0; k < P.length - 1; k++) {
        const a = P[k - 1] ?? P[k], p0 = P[k], p1 = P[k + 1], c = P[k + 2] ?? p1
        d += ` C${p0[0] + (p1[0] - a[0]) / 6},${p0[1] + (p1[1] - a[1]) / 6} ${p1[0] - (c[0] - p0[0]) / 6},${p1[1] - (c[1] - p0[1]) / 6} ${p1[0]},${p1[1]}`
      }
      return d
    }
    const labels = []
    const place = (x, y, txt, size = 11) => {
      const w = txt.length * size * 0.55
      let yy = y
      for (let pass = 0; pass < 40; pass++) {
        const hit = labels.find(l => x < l.x + l.w && l.x < x + w && Math.abs(l.y - yy) < size + 2)
        if (!hit) break
        yy = hit.y + (yy >= hit.y ? size + 2 : -(size + 2))
      }
      labels.push({ x, y: yy, w })
      return yy
    }
    const athens = new Intl.DateTimeFormat('el-GR', { timeZone: 'Europe/Athens', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })

    // The days band: the articles of the theme each 3 hours, under the web, as on the story page.
    const bandTop = Y1 - BAND, bins = new Array(Math.ceil((T1 - T0) / 180)).fill(0)
    for (const a of all) { const k = Math.floor((a.t - T0) / 180); if (k >= 0 && k < bins.length) bins[k]++ }
    const sm = bins.map((_, k) => (bins[k - 1] ?? 0) * 0.25 + bins[k] * 0.5 + (bins[k + 1] ?? 0) * 0.25)
    const top = Math.max(...sm)
    const pts = sm.map((v, k) => [xs(T0 + k * 180 + 90), Y1 - 14 - v / top * (BAND - 18)])
    if ('ABCSK'.includes(opt[0])) el('path', { d: `${smooth(pts)} L${pts.at(-1)[0]},${Y1 - 14} L${pts[0][0]},${Y1 - 14} Z`, style: 'fill:var(--cat-1);fill-opacity:.12;stroke:none' })
    if ('ABCSK'.includes(opt[0])) el('path', { d: smooth(pts), style: 'fill:none;stroke:var(--cat-1);stroke-opacity:.35;stroke-width:1' })
    if ('ABCSK'.includes(opt[0])) for (let d = 0; d < 14; d++) {
      const x = xs(T0 + d * 1440 + (d >= 12 ? 60 : 0))
      el('line', { x1: x, x2: x, y1: Y1 - 14, y2: Y1 - 10, stroke: mute, 'stroke-opacity': .5 })
      if (d % 2 === 0) el('text', { x, y: Y1 + 2, 'font-size': 11, fill: mute, 'text-anchor': 'middle' }, `${14 + d} Οκτ`)
    }

    const first = all.reduce((m, a) => (a.t < m.t ? a : m), all[0])
    const rootX = X0 + 72, rootY = (Y0 + bandTop) / 2
    const lanesTop = Y0 + (opt === 'B' ? 6 : 44), lanesBot = bandTop - 18


    // A dot placer that keeps dots apart (Observable Plot's dodge): each dot takes the nearest free offset from its line.
    const dodger = () => {
      const placed = []
      return (x, y, r, room) => {
        for (let k = 0; k < 40; k++) {
          const off = (k % 2 ? -1 : 1) * Math.ceil(k / 2) * (r * 2 + 0.6)
          if (Math.abs(off) > room) break
          if (!placed.some(p => Math.hypot(p[0] - x, p[1] - (y + off)) < p[2] + r + 0.4)) { placed.push([x, y + off, r]); return y + off }
        }
        placed.push([x, y, r]); return y
      }
    }


    // Circles packed one by one (largest first): each touches one already placed, at the place nearest the middle that overlaps none.
    const pack = (items, cx, cy, gap = 2) => {
      const out = []
      for (const it of items) {
        if (!out.length) { out.push({ ...it, x: cx, y: cy }); continue }
        let best = null, bestD = Infinity
        for (const o of out) {
          for (let k = 0; k < 28; k++) {
            const a = k / 28 * Math.PI * 2 + o.r, d = o.r + it.r + gap
            const x = o.x + Math.cos(a) * d, y = o.y + Math.sin(a) * d
            const dc = Math.hypot(x - cx, y - cy)
            if (dc >= bestD) continue
            if (out.some(p => Math.hypot(p.x - x, p.y - y) < p.r + it.r + gap - 0.01)) continue
            best = { ...it, x, y }; bestD = dc
          }
        }
        out.push(best)
      }
      return out
    }
    // Dots in a disc, in the sunflower pattern with some play (loose, not a grid).
    const sunflower = (n, cx, cy, R, seed) => Array.from({ length: n }, (_, j) => {
      const rr = R * Math.sqrt((j + 0.5) / n), a = j * 2.39996 + seed
      return [cx + Math.cos(a) * rr + (hash(seed + j) - 0.5) * 3, cy + Math.sin(a) * rr + (hash(seed * 7 + j) - 0.5) * 3]
    })
    const dayOf = t => Math.floor((t - T0) / 1440)

    if (opt === 'E') {
      // A cloud for each day; its size by its articles. The clouds run left to right on a thread that rises and falls.
      const days = Array.from({ length: 14 }, (_, d) => ({ d, groups: new Map() }))
      for (const s of stories) for (const a of s.arts) {
        const d = dayOf(a.t); if (d < 0 || d > 13) continue
        const g = days[d].groups; if (!g.has(s.id)) g.set(s.id, []); g.get(s.id).push(a)
      }
      const left = X0 + 50, right = X1 - 50, midY = (Y0 + Y1) / 2, amp = (Y1 - Y0) / 2 - 120
      // Each day's stories packed first (largest in the middle), so the clouds can sit one after the other as wide as they are, on a gentle wave.
      const clouds = days.map((day) => {
        const items = [...day.groups].map(([id, arts]) => ({ id, arts: arts.sort((p, q) => p.t - q.t), r: 2 + Math.sqrt(arts.length) * 2.9 })).sort((p, q) => q.r - p.r)
        const placed = items.length ? pack(items, 0, 0, 3.5) : []
        const R = placed.length ? Math.max(...placed.map(c => Math.hypot(c.x, c.y) + c.r)) : 0
        return { ...day, placed, R, n: items.reduce((s, c) => s + c.arts.length, 0) }
      })
      const GAP = 22
      // Two rows: a week in each, the thread wrapping from the end of the first to the start of the second.
      const rowSpan = r => clouds.slice(r * 7, r * 7 + 7).reduce((s, c) => s + 2 * c.R, 0) + GAP * 6
      const k = Math.min(1.6, (right - left) / Math.max(rowSpan(0), rowSpan(1)), (Y1 - Y0 - 120) / 2 / Math.max(...clouds.map(c => 2 * c.R)))
      const rowY = [Y0 + (Y1 - Y0) * 0.28, Y0 + (Y1 - Y0) * 0.74]
      let x = 0
      let prevLast = null
      clouds.forEach((c, d) => {
        const row = d < 7 ? 0 : 1
        if (d === 0 || d === 7) x = left + ((right - left) - rowSpan(row) * k) / 2
        const cx = x + c.R * k, cy = rowY[row] + Math.sin(d * 1.3 + 0.4) * 34 + (hash(d + 3) - 0.5) * 20
        x += 2 * c.R * k + GAP * k
        if (!c.n) return
        let first = null, last = null
        for (const p of c.placed) {
          const px = cx + p.x * k, py = cy + p.y * k
          const P = sunflower(p.arts.length, px, py, Math.max(0.5, (p.r - 2) * k), p.id % 97)
          for (let j = 1; j < P.length; j++) {
            let q = 0
            for (let i = 1; i < j; i++) if (Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) < Math.hypot(P[q][0] - P[j][0], P[q][1] - P[j][1])) q = i
            el('line', { x1: P[q][0], y1: P[q][1], x2: P[j][0], y2: P[j][1], style: `stroke:${mute};stroke-opacity:.35;stroke-width:.7` })
          }
          p.arts.forEach((a, j) => {
            const slot = slotOf(DD.outlets[a.o].group)
            el('circle', { cx: P[j][0], cy: P[j][1], r: j === 0 ? 2.4 : 1.9, style: `stroke:${col(slot)};stroke-width:.9;fill:${j === 0 ? col(slot) : paper}` })
            if (!first || P[j][0] < first[0]) first = P[j]
            if (!last || P[j][0] > last[0]) last = P[j]
          })
        }
        if (prevLast && d === 7) {
          // The wrap: down at the right of the first week, back along the gap between the rows, into the second week from its left.
          const [lx, ly] = prevLast, [fx, fy] = first, gy = (rowY[0] + rowY[1]) / 2 + 10
          el('path', { d: `M${lx},${ly} C${lx + 70},${ly} ${lx + 70},${gy} ${lx},${gy} L${fx},${gy} C${fx - 70},${gy} ${fx - 70},${fy} ${fx},${fy}`, style: `fill:none;stroke:${mute};stroke-opacity:.45;stroke-width:1;stroke-dasharray:3 4` })
        } else if (prevLast) {
          const mx = (prevLast[0] + first[0]) / 2
          el('path', { d: `M${prevLast[0]},${prevLast[1]} C${mx},${prevLast[1]} ${mx},${first[1]} ${first[0]},${first[1]}`, style: `fill:none;stroke:${mute};stroke-opacity:.6;stroke-width:1` })
        }
        prevLast = last
        el('text', { x: cx, y: cy + c.R * k + 16, 'font-size': 11, fill: mute, 'text-anchor': 'middle' }, `${14 + d} Οκτ · ${c.n}`)
        const top = c.placed[0], tt = stories.find(s => s.id === top.id).el
        if (top.arts.length >= 8) {
          const label = tt.length > 24 ? `${tt.slice(0, 23).trim()}…` : tt
          const ly = place(cx - label.length * 3, cy - c.R * k - 10, label)
          el('text', { x: cx, y: ly, 'font-size': 10.5, fill: ink, 'text-anchor': 'middle' }, label)
        }
      })
      return { days: 14, N }
    }

    if (opt === 'F') {
      // All the stories of the theme as circles (area by articles) packed in one circle, the largest in the middle; each filled with its articles in the colours of their groups.
      const cx = (X0 + X1) / 2, cy = (Y0 + Y1) / 2, room = Math.min(X1 - X0, Y1 - Y0) / 2 - 20
      const per = room * room * Math.PI * 0.7 / N
      const items = stories.map(s => ({ id: s.id, s, r: Math.sqrt(s.arts.length * per / Math.PI) + 2 })).sort((a, b) => b.r - a.r)
      const placed = pack(items, cx, cy)
      el('circle', { cx, cy, r: Math.max(...placed.map(c => Math.hypot(c.x - cx, c.y - cy) + c.r)) + 10, style: `fill:none;stroke:${mute};stroke-opacity:.35;stroke-width:1.2;stroke-dasharray:2 5` })
      placed.forEach((c, k) => {
        el('circle', { cx: c.x, cy: c.y, r: c.r, style: `fill:${paper};fill-opacity:.55;stroke:${mute};stroke-opacity:${k < 12 ? .55 : .3};stroke-width:1` })
        const arts = c.s.arts
        const P = sunflower(arts.length, c.x, c.y, Math.max(1, c.r - 4), c.id % 97)
        const rr = Math.max(1.3, Math.min(2.6, Math.sqrt(per / Math.PI) * 0.42))
        arts.forEach((a, j) => {
          const slot = slotOf(DD.outlets[a.o].group)
          el('circle', { cx: P[j][0], cy: P[j][1], r: j === 0 ? rr + 1 : rr, style: `stroke:${col(slot)};stroke-width:.9;fill:${j === 0 ? col(slot) : paper}` })
        })
      })
      // The largest stories named beside their circle (direct labels), the label kept off the others.
      placed.slice(0, 10).forEach((c) => {
        const tt = c.s.el.length > 30 ? `${c.s.el.slice(0, 29).trim()}…` : c.s.el
        const side = c.x >= cx ? 1 : -1
        const x = side > 0 ? Math.max(c.x + c.r + 6, cx + room * 0.05) : c.x - c.r - 6
        const y = place(side > 0 ? x : x - tt.length * 6, c.y - c.r * 0.6, `${tt} · ${c.s.arts.length}`)
        el('text', { x, y: y + 3.5, 'font-size': 11, fill: ink, 'text-anchor': side > 0 ? 'start' : 'end', style: `paint-order:stroke;stroke:${paper};stroke-width:3.5px` }, `${tt} · ${c.s.arts.length}`)
      })
      return { stories: placed.length, N }
    }


    if (opt === 'G' || opt === 'Gg' || opt === 'H') {
      const cx = (X0 + X1) / 2 + 20, cy = (Y0 + Y1) / 2 + 10, R = (Y1 - Y0) / 2 - 46, R0 = 26
      const ring = (r, txt, a = -Math.PI / 2) => {
        el('circle', { cx, cy, r, style: `fill:none;stroke:${mute};stroke-opacity:.18;stroke-width:1;stroke-dasharray:2 5` })
        if (txt) el('text', { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r - 4, 'font-size': 10.5, fill: mute, 'text-anchor': 'middle', style: `paint-order:stroke;stroke:${paper};stroke-width:3px` }, txt)
      }
      const label = (x, y, a, txt, slot) => {
        const right = Math.cos(a) >= 0, w = txt.length * 6
        const ly = place(right ? x : x - w, y, txt + '  ')
        if (slot !== undefined) el('circle', { cx: right ? x : x, cy: ly, r: 2.6, style: `fill:${col(slot)}` })
        el('text', { x: right ? x + 6 : x - 6, y: ly + 3.5, 'font-size': 11, fill: ink, 'text-anchor': right ? 'start' : 'end', style: `paint-order:stroke;stroke:${paper};stroke-width:3px` }, txt)
      }
      const centre = (top, bottom) => {
        el('circle', { cx, cy, r: 11, style: `fill:${paper};stroke:${mute};stroke-width:1.4` })
        el('circle', { cx, cy, r: 6, style: `fill:${mute}` })
      }
      if (opt !== 'H') {
        // Out from the middle: the date of the outlet's first article in each story. Faint rings every two days.
        const rs = t => R0 + Math.sqrt(Math.max(0, (t - T0) / (T1 - T0))) * (R - R0)
        for (let d = 2; d <= 14; d += 2) ring(rs(T0 + d * 1440), d < 14 ? `${14 + d} Οκτ` : '', -Math.PI / 2 - 0.0)
        const byKey = new Map()
        for (const s of stories) {
          const seen = new Map()
          s.arts.forEach((a, k) => {
            const o = DD.outlets[a.o], key = opt === 'Gg' ? (o.group ?? '-') : String(a.o)
            if (!seen.has(key)) seen.set(key, { t: a.t, n: 0, first: k === 0 })
            seen.get(key).n++
          })
          for (const [key, v] of seen) { if (!byKey.has(key)) byKey.set(key, []); byKey.get(key).push({ ...v, id: s.id }) }
        }
        const branches = [...byKey].map(([key, pts]) => {
          const o = opt === 'Gg' ? null : DD.outlets[+key]
          const group = opt === 'Gg' ? (key === '-' ? null : key) : o.group
          return { key, name: opt === 'Gg' ? short(group) : o.name, slot: slotOf(group), pts: pts.sort((a, b) => a.t - b.t), n: pts.reduce((s, p) => s + p.n, 0) }
        }).sort((a, b) => (a.slot || 99) - (b.slot || 99) || b.n - a.n)
        // Each branch gets an angle as wide as the root of its articles (a small outlet still gets a sliver), in the order of the groups.
        const wts = branches.map(b => Math.max(2, Math.sqrt(b.n))), wsum = wts.reduce((a, b) => a + b, 0)
        let acc = 0
        const starts = wts.map(w => { const a = acc; acc += w; return a })
        branches.forEach((br, k) => {
          const sector = wts[k] / wsum * Math.PI * 2
          const a0 = -Math.PI / 2 + (starts[k] + wts[k] / 2) / wsum * Math.PI * 2
          const P = br.pts.map((p, j) => {
            const r = rs(p.t), a = a0 + (hash(br.key.length * 31 + j * 7 + p.id) - 0.5) * sector * (opt === 'Gg' ? 0.75 : 0.9) * Math.min(1, r / 120)
            return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]
          })
          // The branch is the moving middle of its nodes (not a line through each), so it wanders gently through them instead of zigzagging.
          const W = opt === 'Gg' ? 9 : 4
          const spine = P.map((_, j) => { const w = P.slice(Math.max(0, j - W), j + W + 1); return [w.reduce((s, q) => s + q[0], 0) / w.length, w.reduce((s, q) => s + q[1], 0) / w.length] })
          const lead = [[cx, cy], [cx + Math.cos(a0) * (R0 + 6), cy + Math.sin(a0) * (R0 + 6)], ...spine.filter((_, j) => j % 3 === 0 || j === spine.length - 1)]
          el('path', { d: smooth(lead), style: `fill:none;stroke:${col(br.slot)};stroke-opacity:.45;stroke-width:${opt === 'Gg' ? 1.2 : 0.9}` })
          br.pts.forEach((p, j) => {
            const r = Math.min(7, 1.3 + 0.9 * Math.sqrt(p.n))
            el('circle', { cx: P[j][0], cy: P[j][1], r, style: `stroke:${col(br.slot)};stroke-width:1.1;fill:${p.first ? col(br.slot) : paper}` })
          })
          const rEnd = Math.max(...P.map(q => Math.hypot(q[0] - cx, q[1] - cy))) + 14
          label(cx + Math.cos(a0) * Math.max(rEnd, R + 8), cy + Math.sin(a0) * Math.max(rEnd, R + 8), a0, `${br.name} · ${(100 * br.n / N).toFixed(1).replace('.', ',')}%`, br.slot)
        })
        centre()
        return { branches: branches.length, N }
      }
      // H: a spoke per story, at the angle of the day it started; out = the delay of each article after the first (log, up to 4 days).
      const MAXLAG = 4 * 1440
      const rl = m => R0 + 10 + Math.log10(1 + Math.min(m, MAXLAG)) / Math.log10(1 + MAXLAG) * (R - R0 - 10)
      for (const [m, txt] of [[60, '+1 ώρα'], [1440, '+1 μέρα']]) ring(rl(m), txt)
      const ang = t => -Math.PI / 2 + (t - T0) / (T1 - T0) * Math.PI * 2
      for (let d = 0; d < 14; d++) {
        const a = ang(T0 + d * 1440), r1 = R + 4, r2 = R + 10
        el('line', { x1: cx + Math.cos(a) * r1, y1: cy + Math.sin(a) * r1, x2: cx + Math.cos(a) * r2, y2: cy + Math.sin(a) * r2, style: `stroke:${mute};stroke-opacity:.5` })
        const am = ang(T0 + d * 1440 + 720)
        if (d % 2 === 0) el('text', { x: cx + Math.cos(am) * (R + 22), y: cy + Math.sin(am) * (R + 22) + 3.5, 'font-size': 10.5, fill: mute, 'text-anchor': 'middle' }, `${14 + d} Οκτ`)
      }
      el('circle', { cx, cy, r: R + 4, style: `fill:none;stroke:${mute};stroke-opacity:.25;stroke-width:1` })
      const K = 40
      const big = [...stories].sort((a, b) => b.arts.length - a.arts.length)
      const shown = big.slice(0, K), rest = big.slice(K)
      for (const s of rest) {
        const a = ang(s.arts[0].t), r = R0 + 6 + hash(s.id) * 16
        el('circle', { cx: cx + Math.cos(a) * r, cy: cy + Math.sin(a) * r, r: 1.6, style: `fill:${col(slotOf(DD.outlets[s.arts[0].o].group))};fill-opacity:.5` })
      }
      shown.forEach((s, k) => {
        const a0 = ang(s.arts[0].t), t0 = s.arts[0].t
        const P = s.arts.map((a, j) => {
          const r = rl(a.t - t0), aa = a0 + (hash(s.id + j * 13) - 0.5) * 0.09 * Math.min(1, r / 100)
          return [cx + Math.cos(aa) * r, cy + Math.sin(aa) * r]
        })
        el('path', { d: smooth([[cx, cy], ...P.filter((_, j) => j === 0 || j === P.length - 1 || j % 4 === 0)]), style: `fill:none;stroke:${mute};stroke-opacity:.35;stroke-width:${0.6 + Math.sqrt(s.arts.length) / 7}` })
        s.arts.forEach((a, j) => {
          const slot = slotOf(DD.outlets[a.o].group)
          el('circle', { cx: P[j][0], cy: P[j][1], r: j === 0 ? 3 : 2, style: `stroke:${col(slot)};stroke-width:1;fill:${j === 0 ? col(slot) : paper}` })
        })
        if (k < 12) {
          const rEnd = Math.max(...P.map(q => Math.hypot(q[0] - cx, q[1] - cy))) + 10
          const tt = s.el.length > 28 ? `${s.el.slice(0, 27).trim()}…` : s.el
          label(cx + Math.cos(a0) * rEnd, cy + Math.sin(a0) * rEnd, a0, `${tt} · ${s.arts.length}`)
        }
      })
      centre()
      el('text', { x: cx, y: cy + 26, 'font-size': 10.5, fill: mute, 'text-anchor': 'middle' }, `${stories.length} ιστορίες`)
      return { shown: shown.length, rest: rest.length, N }
    }



    if (opt === 'S') {
      // The branches leave the topic at the left, each to its lane near the start, and wait there (faint) until the story's first article; then they run through its articles.
      const K = 20
      const big = [...stories].sort((a, b) => b.arts.length - a.arts.length).slice(0, K)
      // Related stories (data/story-related, cosine of the story vectors): among the branches, and to the smaller stories of the topic.
      const rel = new Map()
      for (const st of big) rel.set(st.id, (await shard('story-related', st.id)) ?? [])
      const inTopic = new Map(stories.map(st => [st.id, st]))
      const bigIds = new Set(big.map(st => st.id))
      const pairs = []
      for (const st of big) for (const [rid, c] of rel.get(st.id)) if (bigIds.has(rid) && st.id < rid) pairs.push([st.id, rid, c])
      for (const st of big) for (const [rid, c] of rel.get(st.id)) if (bigIds.has(rid) && st.id > rid && !pairs.some(p => p[0] === rid && p[1] === st.id)) pairs.push([rid, st.id, c])
      // Related branches sit together: groups in the order of their first story, each group in the order its stories started.
      const parent = new Map(big.map(st => [st.id, st.id]))
      const find = x => (parent.get(x) === x ? x : find(parent.get(x)))
      for (const [a, b] of pairs) parent.set(find(a), find(b))
      const groupsR = new Map()
      for (const st of big) { const r = find(st.id); if (!groupsR.has(r)) groupsR.set(r, []); groupsR.get(r).push(st) }
      const shown = [...groupsR.values()].map(g => g.sort((a, b) => a.arts[0].t - b.arts[0].t)).sort((a, b) => a[0].arts[0].t - b[0].arts[0].t).flat()
      const laneOf = new Map()
      const top = Y0 + 20, bot = bandTop - 16, gap = (bot - top) / (K - 1)
      const rx = rootX, ry = (top + bot) / 2
      shown.forEach((s, k) => {
        const lane = top + k * gap
        laneOf.set(s.id, { lane, sx: xs(s.arts[0].t) })
        // Smaller related stories of the topic: a twig with a small grey dot at the time each started.
        for (const [rid, c] of rel.get(s.id)) {
          const o = inTopic.get(rid)
          if (!o || bigIds.has(rid)) continue
          const tx = xs(o.arts[0].t), side = hash(rid) > 0.5 ? 1 : -1, ty = lane + side * gap * 0.42
          el('path', { d: `M${tx - 10},${lane} Q${tx - 4},${lane} ${tx},${ty}`, style: `fill:none;stroke:${mute};stroke-opacity:.45;stroke-width:.8` })
          el('circle', { cx: tx, cy: ty, r: 1.6 + Math.sqrt(o.arts.length) * 0.55, style: `fill:${paper};stroke:${mute};stroke-opacity:.8;stroke-width:1` })
        }
        const P = s.arts.map((a, j) => [xs(a.t), lane + (hash(s.id + j * 13) - 0.5) * gap * 0.75])
        const W = 2
        const spine = P.map((_, j) => { const w = P.slice(Math.max(0, j - W), j + W + 1); return [w.reduce((q, p) => q + p[0], 0) / w.length, w.reduce((q, p) => q + p[1], 0) / w.length] })
        const fan = rx + 46
        el('path', { d: `M${rx},${ry} C${rx + 22},${ry} ${fan - 22},${lane} ${fan},${lane} L${P[0][0]},${lane}`, style: `fill:none;stroke:${mute};stroke-opacity:.28;stroke-width:.8;stroke-dasharray:${P[0][0] - fan > 30 ? '2 4' : 'none'}` })
        el('path', { d: smooth([[P[0][0], lane], ...spine.filter((_, j) => j % 2 === 0 || j === spine.length - 1)]), style: `fill:none;stroke:${mute};stroke-opacity:.5;stroke-width:${0.8 + Math.sqrt(s.arts.length) / 8}` })
        s.arts.forEach((a, j) => {
          const slot = slotOf(DD.outlets[a.o].group)
          el('circle', { cx: P[j][0], cy: P[j][1], r: j === 0 ? 3.2 : 2.3, style: `stroke:${col(slot)};stroke-width:1;fill:${j === 0 ? col(slot) : paper}` })
        })
        const end = Math.max(...P.map(p => p[0]))
        const tt = s.el.length > 34 ? `${s.el.slice(0, 33).trim()}…` : s.el
        const txt = `${tt} · ${(100 * s.arts.length / N).toFixed(1).replace('.', ',')}%`
        const ly = place(end + 12, lane, txt + '  ')
        el('circle', { cx: end + 12, cy: ly, r: 2.6, style: `fill:${mute}` })
        el('text', { x: end + 18, y: ly + 3.5, 'font-size': 11, fill: ink, style: `paint-order:stroke;stroke:${paper};stroke-width:3px` }, txt)
      })
      // Related branches: an arc at the left of their starts, thicker the more alike.
      for (const [a, b, c] of pairs) {
        // A short bracket at the earlier start: it meets the other branch on its faint lead, not across the branches in between.
        const A = laneOf.get(a), B = laneOf.get(b), x = Math.min(A.sx, B.sx) - 6, bend = 10 + Math.abs(B.lane - A.lane) * 0.2
        el('path', { d: `M${x},${A.lane} C${x - bend},${A.lane} ${x - bend},${B.lane} ${x},${B.lane}`, style: `fill:none;stroke:${ink};stroke-opacity:.55;stroke-width:${0.8 + (c - 700) / 120}` })
        for (const L of [A, B]) el('circle', { cx: x, cy: L.lane, r: 1.8, style: `fill:${ink};fill-opacity:.6` })
      }
      el('text', { x: rx - 14, y: ry - 3, 'font-size': 13, 'font-weight': 600, fill: ink, 'text-anchor': 'end' }, `${stories.length} ιστορίες`)
      el('text', { x: rx - 14, y: ry + 12, 'font-size': 11, fill: mute, 'text-anchor': 'end' }, `οι ${K} μεγαλύτερες`)
      el('circle', { cx: rx, cy: ry, r: 9, style: `fill:${paper};stroke:${mute};stroke-width:1.4` })
      el('circle', { cx: rx, cy: ry, r: 5, style: `fill:${mute}` })
      return { shown: K, N }
    }


    if (opt === 'K') {
      // Groups of related stories (data/story-related, cosine ≥ 0.75, within the topic).
      const ids = new Set(stories.map(st => st.id)), byId = new Map(stories.map(st => [st.id, st]))
      const parent = new Map(stories.map(st => [st.id, st.id]))
      const find = x => { while (parent.get(x) !== x) x = parent.get(x); return x }
      const links = []
      for (const st of stories) for (const [rid, c] of ((await shard('story-related', st.id)) ?? [])) {
        if (!ids.has(rid) || c < 750) continue
        if (st.id < rid || !links.some(l => l[0] === rid && l[1] === st.id)) links.push([st.id, rid, c])
        parent.set(find(st.id), find(rid))
      }
      const gm = new Map()
      for (const st of stories) { const r = find(st.id); if (!gm.has(r)) gm.set(r, []); gm.get(r).push(st) }
      const groups = [...gm.values()].map(g => ({ g: g.sort((a, b) => b.arts.length - a.arts.length), n: g.reduce((q, st) => q + st.arts.length, 0), t0: Math.min(...g.map(st => st.arts[0].t)) }))
      const multi = groups.filter(g => g.g.length > 1)
      const single = groups.filter(g => g.g.length === 1).sort((a, b) => b.n - a.n).slice(0, Math.max(0, 22 - multi.length))
      const clouds = [...multi, ...single]
      const rest = stories.length - clouds.reduce((q, c) => q + c.g.length, 0)
      const top = Y0 + 30, bot = bandTop - 24, mid = (top + bot) / 2
      const sumN = clouds.reduce((q, c) => q + c.n, 0)
      const k = Math.sqrt(0.13 * (X1 - X0) * (bot - top) / (Math.PI * sumN))
      // Each cloud: its stories packed (largest in the middle), each story a small disc of its articles.
      for (const c of clouds) {
        c.items = pack(c.g.map(st => ({ id: st.id, st, r: 2 + Math.sqrt(st.arts.length) * k })), 0, 0, 5)
        c.R = Math.max(...c.items.map(p => Math.hypot(p.x, p.y) + p.r)) + 4
      }
      // At the time it started, dodged up and down from the middle (largest nearest the middle); labels need room above.
      // In the order they started: at the x of their start (or to the right of it when there is no room), the y nearest the middle that is free.
      const placedC = []
      for (const c of [...clouds].sort((p, q) => p.t0 - q.t0)) {
        let done = false
        for (let x = Math.max(X0 + LEAD + c.R, xs(c.t0)); x < X1 - c.R && !done; x += 6) {
          for (let j = 0; j < 60; j++) {
            const y = mid + (j % 2 ? -1 : 1) * Math.ceil(j / 2) * 8
            if (y - c.R < top || y + c.R > bot) continue
            if (!placedC.some(o => Math.hypot(o.x - x, o.y - y) < o.R + c.R + 26)) { c.x = x; c.y = y; done = true; break }
          }
        }
        if (!done) { c.x = X1 - c.R; c.y = mid }
        placedC.push(c)
      }
      // The thread: from the last article of a cloud to the first of the next, in time.
      const ordered = [...clouds].sort((a, b) => a.t0 - b.t0)
      for (const c of ordered) {
        c.dots = []
        for (const p of c.items) {
          const px = c.x + p.x, py = c.y + p.y
          const P = sunflower(p.st.arts.length, px, py, Math.max(0.5, p.r - 2), p.id % 97)
          p.P = P; p.cx = px; p.cy = py
          c.dots.push(...P)
        }
        c.first = c.dots.reduce((m, q) => (q[0] < m[0] ? q : m)); c.last = c.dots.reduce((m, q) => (q[0] > m[0] ? q : m))
      }
      ordered.forEach((c, i) => {
        const n = ordered[i + 1]
        if (!n) return
        const a = c.last, b = n.first, mx = (a[0] + b[0]) / 2
        el('path', { d: `M${a[0]},${a[1]} C${mx},${a[1]} ${mx},${b[1]} ${b[0]},${b[1]}`, style: `fill:none;stroke:${mute};stroke-opacity:.4;stroke-width:1` })
      })
      for (const c of clouds) {
        // The links between related stories of the cloud: centre to centre, thicker the more alike.
        for (const [a, b, cs] of links) {
          const A = c.items.find(p => p.id === a), B = c.items.find(p => p.id === b)
          if (A && B) el('line', { x1: A.cx, y1: A.cy, x2: B.cx, y2: B.cy, style: `stroke:${ink};stroke-opacity:.4;stroke-width:${0.8 + (cs - 750) / 80}` })
        }
        for (const p of c.items) {
          const P = p.P
          for (let j = 1; j < P.length; j++) {
            let q = 0
            for (let i = 1; i < j; i++) if (Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) < Math.hypot(P[q][0] - P[j][0], P[q][1] - P[j][1])) q = i
            el('line', { x1: P[q][0], y1: P[q][1], x2: P[j][0], y2: P[j][1], style: `stroke:${mute};stroke-opacity:.3;stroke-width:.7` })
          }
          p.st.arts.forEach((a, j) => {
            const slot = slotOf(DD.outlets[a.o].group)
            el('circle', { cx: P[j][0], cy: P[j][1], r: j === 0 ? 2.4 : 1.9, style: `stroke:${col(slot)};stroke-width:.9;fill:${j === 0 ? col(slot) : paper}` })
          })
        }
        const lead = c.g[0].el, tt = lead.length > 30 ? `${lead.slice(0, 29).trim()}…` : lead
        const txt = c.g.length > 1 ? `${tt} +${c.g.length - 1}` : tt
        const ly = place(c.x - txt.length * 2.9, c.y - c.R - 8, txt)
        el('text', { x: c.x, y: ly, 'font-size': 11, fill: ink, 'font-weight': c.g.length > 1 ? 600 : 400, 'text-anchor': 'middle', style: `paint-order:stroke;stroke:${paper};stroke-width:3.5px` }, txt)
      }
      el('text', { x: X0, y: bot + 4, 'font-size': 11, fill: mute }, `+${rest} μικρότερες ιστορίες`)
      return { clouds: clouds.length, groups: multi.length, rest, N }
    }

    if (opt === 'C') {
      // Lanes: the largest stories in the order they started, each on the first row that is free from its title to its end (rows are reused: few gaps).
      const K = 34, ROW = 21
      const rows = Math.floor((lanesBot - lanesTop - ROW) / ROW)
      const big = [...stories].sort((a, b) => b.arts.length - a.arts.length)
      const shown = big.slice(0, K).sort((a, b) => a.arts[0].t - b.arts[0].t)
      const rest = big.slice(K)
      const ends = new Array(rows).fill(-Infinity)
      const dodge = dodger()
      let placed = 0
      for (const s of shown) {
        const sx = xs(s.arts[0].t), ex = xs(s.arts.at(-1).t)
        const title = s.el.length > 34 ? `${s.el.slice(0, 33).trim()}…` : s.el
        const from = sx - 8 - title.length * 5.9
        const r = ends.findIndex(e => e < from - 10)
        if (r < 0) continue
        ends[r] = ex + 34
        placed++
        const y = lanesTop + r * ROW + ROW / 2
        el('line', { x1: sx, x2: Math.max(ex, sx + 2), y1: y, y2: y, style: `stroke:${mute};stroke-opacity:.35;stroke-width:${0.8 + Math.sqrt(s.arts.length) / 7}` })
        s.arts.forEach((a, j) => {
          const slot = slotOf(DD.outlets[a.o].group), x = xs(a.t), rr = j === 0 ? 3.2 : 2.1
          const yy = j === 0 ? y : dodge(x, y, rr, ROW / 2 - 2)
          el('circle', { cx: x, cy: yy, r: rr, style: `stroke:${col(slot)};stroke-width:1;fill:${j === 0 ? col(slot) : paper}` })
        })
        el('text', { x: sx - 8, y: y + 3.5, 'font-size': 11, fill: ink, 'text-anchor': 'end' }, title)
        el('text', { x: Math.max(ex, sx) + 8, y: y + 3.5, 'font-size': 10.5, fill: mute }, String(s.arts.length))
      }
      // The rest of the stories: one strip at the bottom, a dot per article, faint.
      const ry = lanesBot - 4, dodgeR = dodger()
      for (const s of rest) for (const a of s.arts) {
        const x = xs(a.t)
        el('circle', { cx: x, cy: dodgeR(x, ry, 1.5, 10), r: 1.5, style: `fill:${col(slotOf(DD.outlets[a.o].group))};fill-opacity:.4` })
      }
      el('text', { x: xs(T0) - 8, y: ry + 3.5, 'font-size': 11, fill: mute, 'text-anchor': 'end' }, `άλλες ${rest.length} ιστορίες`)
      return { lanes: placed, rows, rest: rest.length, N }
    }

    if (opt === 'D' || opt === 'Dg') {
      // The story page's branches one level up: for each story, the time from its first article to each outlet's first article in it (log), a branch per outlet.
      const MAXLAG = 4 * 1440
      const W = X1 - X0 - 96 - 150
      const lx = m => rootX + 36 + Math.log10(1 + Math.min(m, MAXLAG)) / Math.log10(1 + MAXLAG) * W
      const byKey = new Map(), lags = []
      for (const s of stories) {
        const t0 = s.arts[0].t, seen = new Map()
        s.arts.forEach((a, k) => {
          const o = DD.outlets[a.o], key = opt === 'Dg' ? (o.group ?? '-') : String(a.o)
          if (!seen.has(key)) seen.set(key, { lag: a.t - t0, n: 0, first: k === 0 })
          seen.get(key).n++
        })
        for (const [key, v] of seen) { if (!byKey.has(key)) byKey.set(key, []); byKey.get(key).push({ ...v, id: s.id }); if (!v.first) lags.push(v.lag) }
      }
      const branches = [...byKey].map(([key, pts]) => {
        const o = opt === 'Dg' ? null : DD.outlets[+key]
        const group = opt === 'Dg' ? (key === '-' ? null : key) : o.group
        return { key, name: opt === 'Dg' ? short(group) : o.name, slot: slotOf(group), pts: pts.sort((a, b) => a.lag - b.lag), broke: pts.filter(p => p.first).length }
      }).sort((a, b) => (a.slot || 99) - (b.slot || 99) || b.pts.length - a.pts.length)
      const gap = (lanesBot - lanesTop) / Math.max(1, branches.length - 1)
      const dodge = dodger()
      branches.forEach((br, k) => {
        const lane = lanesTop + k * gap
        const P = br.pts.map((p, j) => {
          const x = lx(p.lag) + (p.first ? -18 + hash(p.id) * 14 : 0)
          const y = p.first ? dodge(x, lane, 2.6, gap * 0.6) : lane + (hash(br.key.length * 31 + j * 7 + p.id) - 0.5) * gap * (opt === 'Dg' ? 1.2 : 0.9)
          return [x, y]
        })
        const order = P.map((q, j) => j).sort((a, b) => P[a][0] - P[b][0])
        const path = [[rootX, rootY], [rootX + 24, (rootY + lane) / 2], ...order.filter((_, i) => i % 2 === 0 || i === order.length - 1).map(j => P[j])]
        el('path', { d: smooth(path), style: `fill:none;stroke:${col(br.slot)};stroke-opacity:.45;stroke-width:${opt === 'Dg' ? 1.2 : 0.9}` })
        br.pts.forEach((p, j) => {
          const r = p.first ? 2.6 : Math.min(6, 1.3 + 0.8 * Math.sqrt(p.n))
          el('circle', { cx: P[j][0], cy: P[j][1], r, style: `stroke:${col(br.slot)};stroke-width:1.1;fill:${p.first ? col(br.slot) : paper}` })
        })
        const endX = Math.max(...P.map(q => q[0]))
        const txt = br.broke ? `${br.name} · 1ο σε ${br.broke}` : br.name
        const ly = place(endX + 12, lane, txt + '   ')
        el('circle', { cx: endX + 12, cy: ly, r: 2.6, style: `fill:${col(br.slot)}` })
        el('text', { x: endX + 18, y: ly + 3.5, 'font-size': 11, fill: ink }, txt)
      })
      // Under the branches: how many outlets follow after each delay (the band of the story page), and the delays as ticks.
      const B = new Array(60).fill(0)
      for (const m of lags) if (m <= MAXLAG) B[Math.min(59, Math.floor((lx(m) - lx(0)) / (lx(MAXLAG) - lx(0)) * 60))]++
      const tb = Math.max(...B)
      const bp = B.map((v, k) => [lx(0) + (k + 0.5) / 60 * (lx(MAXLAG) - lx(0)), Y1 - 14 - v / tb * (BAND - 18)])
      el('path', { d: `${smooth(bp)} L${bp.at(-1)[0]},${Y1 - 14} L${bp[0][0]},${Y1 - 14} Z`, style: 'fill:var(--cat-1);fill-opacity:.12;stroke:none' })
      el('path', { d: smooth(bp), style: 'fill:none;stroke:var(--cat-1);stroke-opacity:.35;stroke-width:1' })
      for (const [m, txt] of [[0, 'αμέσως'], [10, '+10′'], [60, '+1 ώρα'], [360, '+6 ώρες'], [1440, '+1 μέρα'], [4320, '+3 μέρες']]) {
        const x = lx(m)
        el('line', { x1: x, x2: x, y1: Y1 - 14, y2: Y1 - 10, stroke: mute, 'stroke-opacity': .5 })
        el('text', { x, y: Y1 + 2, 'font-size': 11, fill: mute, 'text-anchor': 'middle' }, txt)
      }
      el('text', { x: rootX - 14, y: rootY - 10, 'font-size': 11, fill: mute, 'text-anchor': 'end' }, `${stories.length} ιστορίες,`)
      el('text', { x: rootX - 14, y: rootY + 5, 'font-size': 11, fill: mute, 'text-anchor': 'end' }, 'η καθεμιά από')
      el('text', { x: rootX - 14, y: rootY + 20, 'font-size': 11, fill: mute, 'text-anchor': 'end' }, 'το πρώτο της άρθρο')
      el('circle', { cx: rootX, cy: rootY, r: 9, style: `fill:${paper};stroke:${mute};stroke-width:1.4` })
      el('circle', { cx: rootX, cy: rootY, r: 5, style: `fill:${mute}` })
      return { branches: branches.length, lags: lags.length, N }
    }

    if (opt === 'A' || opt === 'Ag') {
      // A branch per outlet (or group): its stories in the order it first wrote each one.
      const byKey = new Map()
      for (const s of stories) {
        const seen = new Map()
        s.arts.forEach((a, k) => {
          const o = DD.outlets[a.o], key = opt === 'Ag' ? (o.group ?? '-') : String(a.o)
          if (!seen.has(key)) seen.set(key, { t: a.t, n: 0, first: k === 0 })
          seen.get(key).n++
        })
        for (const [key, v] of seen) { if (!byKey.has(key)) byKey.set(key, []); byKey.get(key).push({ ...v, id: s.id }) }
      }
      const branches = [...byKey].map(([key, pts]) => {
        const o = opt === 'Ag' ? null : DD.outlets[+key]
        const group = opt === 'Ag' ? (key === '-' ? null : key) : o.group
        return { key, name: opt === 'Ag' ? short(group) : o.name, slot: slotOf(group), pts: pts.sort((a, b) => a.t - b.t), n: pts.reduce((s, p) => s + p.n, 0), broke: pts.filter(p => p.first).length }
      }).sort((a, b) => (a.slot || 99) - (b.slot || 99) || b.n - a.n)
      const gap = (lanesBot - lanesTop) / Math.max(1, branches.length - 1)
      branches.forEach((br, k) => {
        const lane = lanesTop + k * gap
        const P = br.pts.map((p, j) => [xs(p.t), lane + (hash(br.key.length * 31 + j * 7 + p.id) - 0.5) * gap * (opt === 'Ag' ? 1.2 : 0.9)])
        const head = [rootX, rootY]
        const lead = [[head[0], head[1]], [Math.min(P[0][0], head[0] + 40), (head[1] + P[0][1]) / 2], ...P]
        el('path', { d: smooth(lead), style: `fill:none;stroke:${col(br.slot)};stroke-opacity:.5;stroke-width:${opt === 'Ag' ? 1.2 : 0.9}` })
        br.pts.forEach((p, j) => {
          const r = Math.min(7, 1.3 + 0.9 * Math.sqrt(p.n))
          el('circle', { cx: P[j][0], cy: P[j][1], r, style: `stroke:${col(br.slot)};stroke-width:1.1;fill:${p.first ? col(br.slot) : paper}` })
        })
        const end = P.at(-1)
        const txt = `${br.name} · ${(100 * br.n / N).toFixed(1).replace('.', ',')}%`
        const ly = place(end[0] + 12, end[1], txt + '   ')
        if (Math.abs(ly - end[1]) > 2) el('line', { x1: end[0] + 3, y1: end[1], x2: end[0] + 10, y2: ly, style: `stroke:${col(br.slot)};stroke-opacity:.5` })
        el('circle', { cx: end[0] + 12, cy: ly, r: 2.6, style: `fill:${col(br.slot)}` })
        el('text', { x: end[0] + 18, y: ly + 3.5, 'font-size': 11, fill: ink }, txt)
      })
      el('text', { x: rootX - 14, y: rootY - 18, 'font-size': 11, fill: mute, 'text-anchor': 'end' }, 'Πρώτο άρθρο')
      el('text', { x: rootX - 14, y: rootY - 3, 'font-size': 13, 'font-weight': 600, fill: ink, 'text-anchor': 'end' }, DD.outlets[first.o].name)
      el('text', { x: rootX - 14, y: rootY + 12, 'font-size': 11, fill: mute, 'text-anchor': 'end' }, athens.format(new Date(first.t * 60000)))
      el('circle', { cx: rootX, cy: rootY, r: 9, style: `fill:${paper};stroke:${mute};stroke-width:1.4` })
      el('circle', { cx: rootX, cy: rootY, r: 5, style: `fill:${mute}` })
      return { branches: branches.length, nodes: branches.reduce((s, b) => s + b.pts.length, 0), N }
    }

    // B: the theme is a spine through the 14 days; each large story buds off it at the hour of its first article and runs as long as it is written,
    // a node per article in the colour of its group (filled: the first). The small stories are short buds on the spine.
    const K = 16
    const big = [...stories].sort((a, b) => b.arts.length - a.arts.length)
    const shown = big.slice(0, K).sort((a, b) => a.arts[0].t - b.arts[0].t)
    const rest = big.slice(K)
    const spineY = (lanesTop + lanesBot) / 2
    const x0 = xs(T0), x1 = xs(T1)
    el('path', { d: `M${x0},${spineY} L${x1},${spineY}`, style: `stroke:${mute};stroke-opacity:.5;stroke-width:2.2` })
    for (const s of rest) {
      const a = s.arts[0], x = xs(a.t), up = hash(s.id) > 0.5 ? -1 : 1
      const len = 6 + Math.sqrt(s.arts.length) * 7
      const y = spineY + up * len
      el('path', { d: `M${x},${spineY} Q${x + 4},${spineY + up * len * 0.6} ${x + 6 + s.arts.length},${y}`, style: `fill:none;stroke:${mute};stroke-opacity:.3;stroke-width:.7` })
      el('circle', { cx: x + 6 + s.arts.length, cy: y, r: 1.3 + Math.sqrt(s.arts.length) * 0.5, style: `fill:${col(slotOf(DD.outlets[a.o].group))};fill-opacity:.55` })
    }
    // Lanes above and below the spine: a story takes the nearest lane on its side that is free from its start to the end of its label.
    const nLanes = 10, gap = (spineY - lanesTop - 30) / (nLanes - 1)
    const used = { '-1': [], '1': [] }
    shown.forEach((s, k) => {
      const sx = xs(s.arts[0].t), ex = xs(s.arts.at(-1).t)
      const t = s.el.length > 30 ? `${s.el.slice(0, 29).trim()}…` : s.el
      const label = `${t} · ${s.arts.length}`
      const reach = ex + 60 + label.length * 6
      let side = k % 2 ? -1 : 1, lane = -1
      for (const sd of [side, -side]) {
        for (let L = 0; L < nLanes; L++) {
          if (!(used[sd][L] ?? []).some(([a, b]) => sx < b + 8 && a < reach + 8)) { lane = L; side = sd; break }
        }
        if (lane >= 0) break
      }
      if (lane < 0) lane = nLanes - 1
      ;(used[side][lane] ??= []).push([sx, reach])
      const y = spineY + side * (30 + lane * gap)
      const dx = 14 + Math.abs(y - spineY) * 0.55
      const w = 0.7 + Math.sqrt(s.arts.length) / 5
      el('path', { d: `M${sx},${spineY} C${sx + dx * 0.5},${spineY} ${sx + dx * 0.4},${y} ${sx + dx},${y} L${Math.max(ex, sx + dx)},${y}`, style: `fill:none;stroke:${mute};stroke-opacity:.42;stroke-width:${w}` })
      s.arts.forEach((a, j) => {
        const slot = slotOf(DD.outlets[a.o].group)
        const x = Math.max(sx + dx, xs(a.t))
        const yy = j === 0 ? spineY + side * 4 : y + (hash(s.id + j * 13) - 0.5) * gap * 0.8
        el('circle', { cx: j === 0 ? sx : x, cy: yy, r: j === 0 ? 3.4 : 2.1, style: `stroke:${col(slot)};stroke-width:1;fill:${j === 0 ? col(slot) : paper}` })
      })
      el('text', { x: Math.max(ex, sx + dx) + 10, y: y + 3.5, 'font-size': 11, fill: ink }, label)
    })
    el('text', { x: x0, y: spineY - 8, 'font-size': 11, fill: mute }, `${stories.length} ιστορίες`)
    return { shown: shown.length, rest: rest.length, N }
  }, { topic: +i, opt })
  await p.screenshot({ path: `shots/${opt}-t${i}-${w}.png` })
  console.log(i, opt, JSON.stringify(info), errs.slice(0, 2))
  await p.close()
}
await b.close()
