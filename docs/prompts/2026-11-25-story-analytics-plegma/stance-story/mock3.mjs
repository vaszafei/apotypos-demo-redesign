import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
const require = createRequire('/home/zafnitlab/Documents/apotypos-demo-redesign/web/package.json')
const { chromium } = require('playwright-core')
// node mock2.mjs <ids,comma> <H|I> <width> [k]   k = 0 the disc .. 1 the date view (frames of the opening)
const [,, ids, opt, w = '1440', k = '1'] = process.argv
const D = '/home/zafnitlab/Documents/apotypos-demo-redesign/web/public/data/'
const SD = JSON.parse(readFileSync(D + 'storyDetail.json', 'utf8')), ST = JSON.parse(readFileSync(D + 'stories.json', 'utf8')).stories
const hh = n => { const x = Math.sin(n * 78.233) * 43758.5453; return x - Math.floor(x) }
const S = {}
for (const id of ids.split(',')) {
  const row = SD.stories.find(r => r.id === +id), arts = []
  for (let i = 0; i < row.t.length; i += 3) { const o = SD.outlets[row.t[i]]; for (let q = 0; q < row.t[i + 2]; q++) arts.push({ id: +id * 100000 + i * 100 + q, outlet: o.name, group: o.group, day: SD.dates[row.t[i + 1]] }) }
  const byDay = {}; arts.forEach(a => (byDay[a.day] ||= []).push(a))
  Object.values(byDay).forEach(l => { l.sort((p, q) => hh(p.id) - hh(q.id)); l.forEach((a, k) => { const m = 4 * 60 + Math.round((k + 0.5) / l.length * 16 * 60); a.pub = `${a.day} ${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}:00` }) })
  S[id] = { id: +id, name: ST.find(s => s.id === +id).el, n: arts.length, arts, firstDayOutlets: new Set(byDay[Object.keys(byDay).sort()[0]].map(a => a.outlet)).size }
}
const b = await chromium.launch({ executablePath: '/home/zafnitlab/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell' })
for (const id of ids.split(',')) {
  const p = await b.newPage({ viewport: { width: +w, height: +w > 1500 ? 1080 : 900 } })
  await p.goto(`http://localhost:3100/story?id=${id}`, { waitUntil: 'networkidle' })
  await p.waitForTimeout(5500)
  const info = await p.evaluate(({ story, opt, k }) => {
    const rect = s => document.querySelector(s).getBoundingClientRect()
    const noteR = rect('.plegma-nodes-note'), tabs = rect('.orbit-ring-tabs'), cell = rect('.orbit-map')
    const X0 = cell.left + 8, X1 = cell.right - 4, Y0 = tabs.bottom + 16, Y1 = noteR.top - 34
    const W = X1 - X0, H = Y1 - Y0
    const css = getComputedStyle(document.documentElement), V = n => css.getPropertyValue(n).trim()
    const SLOT = { 'Alter Ego Media': 1, 'DPG Digital Media': 2, 'Συμφέροντα Μπάκου-Καϋμενάκη': 3, 'Politis Group': 4, 'Συμφέροντα Μελισσανίδη': 5, 'Όμιλος ΣΚΑΪ': 6, 'Συμφέροντα Σαββίδη': 7, 'Όμιλος Βαρδινογιάννη': 8 }
    const col = g => `var(--cat-${SLOT[g] ?? 0})`
    const short = g => g ? g.replace(/^Συμφέροντα\s+/, '').replace(/^Όμιλος\s+/, '') : 'Χωρίς όμιλο'
    const ink = V('--text-primary') || '#2b2b29', mute = V('--text-secondary') || '#6f6f6b', paper = '#f6f4ef'
    const hash = n => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x) }
    const A = story.arts.map(a => ({ ...a, t: +new Date((a.pub || a.seen).replace(' ', 'T') + 'Z') })).sort((x, y) => x.t - y.t)
    const N = A.length, t0 = A[0].t
    const loc = t => new Date(t + (t < Date.UTC(2026, 9, 25, 1) ? 3 : 2) * 3600e3)
    const two = n => String(n).padStart(2, '0')
    const clock = t => `${two(loc(t).getUTCHours())}:${two(loc(t).getUTCMinutes())}`
    const MON = ['Ιαν','Φεβ','Μαρ','Απρ','Μαΐ','Ιουν','Ιουλ','Αυγ','Σεπ','Οκτ','Νοε','Δεκ'], day = t => `${loc(t).getUTCDate()} ${MON[loc(t).getUTCMonth()]}`
    const dayN = t => Math.floor((+loc(t)) / 86400e3), lagTxt = (m, t) => { const d = dayN(t) - dayN(t0); return d ? `+${d} μ.` : 'ίδια μέρα' }
    A.forEach((a, i) => { a.i = i; a.lag = (a.t - t0) / 60000; a.gk = a.group || '-' })
    const groups = [...new Set(A.map(a => a.gk))].map(g => ({ g, name: g === '-' ? null : g, arts: A.filter(a => a.gk === g && a.i > 0) })).filter(g => g.arts.length)
    const NS = 'http://www.w3.org/2000/svg'
    const rt = document.querySelector('.orbit-ring-tabs'), sw = rt.cloneNode(true)
    const want = { H: 0, I: 1, C: 2 }[opt]
    ;[...sw.querySelectorAll('button')].forEach((b, n) => { b.textContent = ['Κλαδιά', 'Σύννεφα', 'Κύκλος'][n]; b.setAttribute('aria-pressed', n === want) })
    rt.parentNode.insertBefore(sw, rt.nextSibling)
    const sr = sw.getBoundingClientRect()
    sw.style.cssText = `position:fixed;left:${X0 - 8}px;top:${tabs.top}px;transform:none;margin:0;z-index:6`
    rt.style.cssText = `position:fixed;left:${X0 - 8}px;top:${tabs.top + sr.height + 8}px;transform:none;margin:0;z-index:6`
    if (opt !== 'C') rt.style.display = 'none'
    if (opt === 'C') return { C: 1 }
    document.querySelectorAll('.plegma-canvas-focus').forEach(c => c.style.visibility = 'hidden')
    const svg = document.createElementNS(NS, 'svg')
    svg.setAttribute('width', innerWidth); svg.setAttribute('height', innerHeight)
    svg.style.cssText = `position:fixed;left:0;top:0;pointer-events:none;z-index:5;font-family:${getComputedStyle(document.body).fontFamily}`
    const el = (n, a, txt) => { const e = document.createElementNS(NS, n); for (const q in a) e.setAttribute(q, a[q]); if (txt != null) e.textContent = txt; svg.appendChild(e); return e }
    const taken = []
    const width = (t, s) => t.length * s * 0.54
    // A name, only where it meets no other name (as the stage's drawNames).
    const name = (x, y, t, o = {}) => {
      const s = o.s || 11.5, tw = width(t, s) + (o.dot ? 10 : 0), a = o.a || 'start'
      for (const d of o.fixed ? [0] : [0, 14, -14, 28, -28, 42, -42]) {
        const bx = { x0: (a === 'end' ? x - tw : a === 'middle' ? x - tw / 2 : x) - 2, y0: y + d - s * 0.8, y1: y + d + s * 0.45 }; bx.x1 = bx.x0 + tw + 4
        if (!o.fixed && (bx.x1 > innerWidth - 8 || bx.x0 < X0 - 6 || bx.y0 < Y0 - 10 || bx.y1 > Y1 + 8 || taken.some(q => bx.x0 < q.x1 && bx.x1 > q.x0 && bx.y0 < q.y1 && bx.y1 > q.y0))) continue
        taken.push(bx)
        if (o.dot) el('circle', { cx: a === 'end' ? x : x + 3, cy: y + d - 4, r: 3.2, style: `fill:${o.dot}` })
        el('text', { x: o.dot ? (a === 'end' ? x - 9 : x + 10) : x, y: y + d, 'font-size': s, fill: o.c || ink, 'text-anchor': a, 'font-weight': o.w || 400, 'paint-order': 'stroke', stroke: paper, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, t)
        return true
      }
      return false
    }
    const relax = (list, min, steps, fix) => { for (let s = 0; s < steps; s++) { const cell = new Map(), key = (x, y) => `${Math.floor(x / min)},${Math.floor(y / min)}`
      list.forEach(a => { const q = key(a.x, a.y); (cell.get(q) || cell.set(q, []).get(q)).push(a) })
      list.forEach(a => { const cx = Math.floor(a.x / min), cy = Math.floor(a.y / min)
        for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) (cell.get(`${cx + ox},${cy + oy}`) || []).forEach(c => { if (c.i <= a.i) return
          const dx = a.x - c.x, dy = a.y - c.y, d = Math.hypot(dx, dy) || 0.1; if (d < min) { const f = (min - d) / d * 0.4; fix(a, dx * f, dy * f); fix(c, -dx * f, -dy * f) } }) }) } }
    const R = N > 400 ? 2.3 : N > 100 ? 3.4 : 4.4
    const edges = []
    let note = '', stat = {}
    // ---------- today's disc, for the opening frames: sectors by group, the place in time from the center
    const dcx = X0 + W * 0.6, dcy = (Y0 + Y1) / 2, DR = Math.min(H * 0.46, 205)
    let ang0 = 0
    groups.forEach(g => { const span = Math.PI * 2 * g.arts.length / Math.max(1, N - 1); g.arts.forEach((a, q) => { const th = ang0 + span * (0.08 + 0.84 * ((q + 0.5) * 0.618 % 1)), r = DR * Math.sqrt(0.03 + 0.97 * a.i / N); a.dx = dcx + Math.sin(th) * r; a.dy = dcy - Math.cos(th) * r }); ang0 += span })
    A[0].dx = dcx; A[0].dy = dcy
    const axisY = Y1 + 16
    if (opt === 'H') {
      // The web uncurled: time goes to the right. A place in x is half the clock and half the order, so busy hours get more room and a quiet stretch keeps its length in small.
      const lastLag = A[N - 1].lag || 1, HUB = 64, endRoom = 172
      const ax0 = X0 + 70, ax1 = X1 - endRoom
      const mix = 0.55
      const pts = A.map((a, i) => [a.lag, mix * (i / (N - 1)) + (1 - mix) * (a.lag / lastLag)])
      const u = m => { let i = 1; while (i < N - 1 && pts[i][0] < m) i++; const [p0, q0] = pts[i - 1], [p1, q1] = pts[i]; return p1 === p0 ? q1 : q0 + (q1 - q0) * Math.min(1, Math.max(0, (m - p0) / (p1 - p0))) }
      const xOf = m => m <= 0 ? ax0 : ax0 + HUB + (ax1 - ax0 - HUB) * u(m)
      const mid = (Y0 + Y1) / 2
      // The branches open like a fan, the largest near the middle; each one wanders, and they may cross a little.
      const order = [...groups].sort((p, q) => q.arts.length - p.arts.length), slots = []
      order.forEach((g, q) => q % 2 ? slots.push(g) : slots.unshift(g))
      const wt = g => Math.sqrt(g.arts.length) + 1.1, tot = slots.reduce((s, g) => s + wt(g), 0)
      let at = 0
      slots.forEach((g, q) => { const h = wt(g) / tot; g.home = (at + h / 2 - 0.5) * (H - 24); g.band = Math.min(h * (H - 24) * 0.95, 190); at += h; g.ph = hash(q + 3) * 6.28 })
      slots.forEach(g => {
        const s0 = (xOf(g.arts[0].lag) - ax0) / (ax1 - ax0)
        g.yAt = x => { const s = (x - ax0) / (ax1 - ax0); const open = 1 - Math.exp(-s * 5.5); return mid + g.home * open + Math.sin(s * 5.2 + g.ph) * 21 * open }
        g.arts.forEach(a => { a.tx = xOf(a.lag); a.x = a.tx; a.y = g.yAt(a.x) + (hash(a.id) - 0.5) * g.band * (0.45 + 0.75 * Math.min(1, (a.x - ax0) / (ax1 - ax0) * 2.5)) })
      })
      A[0].x = ax0; A[0].y = mid
      const rest = A.slice(1)
      relax(rest, R * 2 + (N > 400 ? 2.2 : 4), 70, (a, dx, dy) => { a.x += dx * 0.4; a.y += dy; a.x += (a.tx - a.x) * 0.05; a.y = Math.min(Y1 - 6, Math.max(Y0 + 4, a.y)) })
      // Lines: the rule of today's web, the nearest earlier article of the same group; the first of a group leaves the article that started.
      slots.forEach(g => g.arts.forEach((a, q) => { let best = A[0], bd = 1e9; for (let j = Math.max(0, q - 30); j < q; j++) { const c = g.arts[j], d = Math.hypot(a.x - c.x, (a.y - c.y) * 1.15); if (d < bd && c.x <= a.x + 2) { bd = d; best = c } } edges.push([a, best]) }))
      stat.ticks = 0
      if (k === 1) {
        // Time: hours while the story is inside a day, dates after it; a tick only where there is room.
        const cand = [], L0 = loc(t0), base = Date.UTC(L0.getUTCFullYear(), L0.getUTCMonth(), L0.getUTCDate())
        const off = +loc(t0) - t0
        for (let d = 1; d < 70; d++) { const t = base + d * 86400e3 - off - (loc(base + d * 86400e3 - off) - 0 !== base + d * 86400e3 ? -3600e3 : 0); const m = (t - t0) / 60000; if (m > 0 && m < lastLag) cand.push([m, day(t), 0, A.filter(a => day(a.t) === day(t)).length]) }
        cand.sort((p, q) => q[3] - p[3]); while (cand.length && !cand[cand.length - 1][3]) cand.pop()
        for (const st of [360, 180, 60, 30, 10, 5]) { const f = Math.ceil((+loc(t0) - base) / 60000 / st) * st; for (let z = f; z < f + st * 200; z += st) { const m = z - (+loc(t0) - base) / 60000; if (m <= 0 || m > lastLag) break; if (z % 1440 === 0) continue; if (A[Math.floor(N * 0.85)].lag > 1440) break; if (m > 1440) break; cand.push([m, `${two(Math.floor(z / 60) % 24)}:${two(z % 60)}`, 1]) } }
        const used = []
        cand.forEach(([m, t, kind]) => { const x = xOf(m); if (x < ax0 + HUB || used.some(q => Math.abs(q - x) < (kind ? 62 : 46))) return; used.push(x)
          el('line', { x1: x, x2: x, y1: axisY - 18, y2: axisY - 12, stroke: mute, 'stroke-width': 1, opacity: 0.5 }); name(x, axisY, t, { a: 'middle', c: kind ? mute : ink, s: 11, fixed: 1 }) })
        name(ax0, axisY, day(t0), { a: 'middle', c: ink, s: 11, fixed: 1 })
        slots.forEach(g => { const l = g.arts[g.arts.length - 1]; g.end = l })
      }
      var after = () => {
        name(ax0 - 22, A[0].y - 13, 'Ξεκίνησε', { c: mute, a: 'end', fixed: 1 }); name(ax0 - 22, A[0].y + 5, story.firstDayOutlets > 1 ? `${story.firstDayOutlets} μέσα` : A[0].outlet, { w: 600, s: 14, a: 'end', fixed: 1 }); name(ax0 - 22, A[0].y + 21, day(t0), { c: mute, a: 'end', fixed: 1 })
        A.forEach(a => taken.push({ x0: a.x - R - 2, x1: a.x + R + 2, y0: a.y - R - 1, y1: a.y + R + 1 }))
        ;[...slots].sort((p, q) => p.arts[0].lag - q.arts[0].lag).slice(0, N < 12 ? 9 : 4).forEach(g => { const a = g.arts[0]; name(a.x + 8, a.y - 7, `${a.outlet} ${lagTxt(a.lag, a.t)}`, { s: 11.5 }) })
        ;[...slots].sort((p, q) => q.arts.length - p.arts.length).forEach(g => { const x = g.end.x + 12; name(x, g.end.y + 4, `${short(g.name)} · ${((g.arts.length + (A[0].gk === g.g ? 1 : 0)) / N * 100).toFixed(1).replace('.', ',')}%`, { dot: col(g.name) }) })
      }
      note = 'Αριστερά η μέρα που ξεκίνησε η ιστορία. Κάθε κόμβος είναι ένα άρθρο, κάθε κλαδί ένας όμιλος· οι μέρες με πολλά άρθρα παίρνουν περισσότερο χώρο.'
    }
    if (opt === 'I') {
      // Clouds by date: each wave is a loose web, in the order of time, joined by a thread. The unit is the day, or hours when the story is short.
      const L0 = loc(t0), base = Date.UTC(L0.getUTCFullYear(), L0.getUTCMonth(), L0.getUTCDate())
      const binsOf = st => { const m = new Map(); A.slice(1).forEach(a => { const q = Math.floor((+loc(a.t) - base) / 60000 / st); (m.get(q) || m.set(q, []).get(q)).push(a) }); return [...m].sort((p, q) => p[0] - q[0]) }
      let st = 1440; for (const s of [5, 10, 30, 60, 180, 360, 1440]) if (binsOf(s).length <= 9) { st = s; break }
      if ([...new Set(A.map(a => day(a.t)))].length >= 5) st = binsOf(1440).length <= 8 ? 1440 : 10080
      const bins = binsOf(st)
      stat.unit = st; stat.clouds = bins.map(q => q[1].length)
      const ax0 = X0 + 70, mid = (Y0 + Y1) / 2, HUB = 190
      const sum = bins.reduce((s, q) => s + Math.sqrt(q[1].length), 0)
      const gapX = bins.length > 9 ? 4 : 22
      let sp = Math.min(R * 2 + 8, (W - 70 - 40 - 20 - (gapX + 8) * bins.length) / (2 * 0.62 * 1.16 * sum) , H * 0.42 / (0.62 * Math.sqrt(Math.max(...bins.map(q => q[1].length)))))
      const cl = bins.map(([q, arts], n) => ({ q, arts, r: 0.62 * sp * Math.sqrt(arts.length) + 4, n }))
      cl.forEach(c => { c.hw = c.r * 1.16 }); const used = cl.reduce((s, c) => s + 2 * c.hw + gapX, 0), free = Math.max(0, W - 70 - 40 - 20 - used)
      // The free room is shared by how long the quiet before a wave was.
      const quiet = cl.map((c, n) => n ? Math.min(Math.log1p(c.q - cl[n - 1].q - 0.6), 2) + 0.35 : 0.35), qs = quiet.reduce((s, q) => s + q, 0)
      let x = ax0 + 40
      cl.forEach((c, n) => { x += Math.min(free * quiet[n] / qs, 170); c.cx = x + c.hw; x += 2 * c.hw + gapX; c.cy = mid + (hash(n * 7 + story.id) - 0.5) * Math.max(0, H - 2 * c.r - 40) * 0.42 })
      const slack = X1 - 24 - (cl[cl.length - 1].cx + cl[cl.length - 1].hw); if (slack > 60) cl.forEach(c => { c.cx += slack * 0.35 })
      const gi = Object.fromEntries(groups.map((g, i) => [g.g, i]))
      cl.forEach((c, n) => {
        // inside a cloud the groups lie side by side and the early ones are near the thread; the outline is uneven, so it is not a disc
        const l = [...c.arts].sort((p, q) => gi[p.gk] - gi[q.gk] || p.i - q.i)
        l.forEach((a, q) => { const th = (q + 0.5) / l.length * 6.283 + hash(n + 1) * 6.28, rank = c.arts.indexOf(a); const lump = 1 + 0.24 * Math.sin(th * 2 + n * 1.7) + 0.13 * Math.sin(th * 3 + n)
          const r = c.r * Math.sqrt((((q + 1) * 0.618) % 1) * 0.94 + 0.04) * lump; a.x = c.cx + Math.cos(th) * r * 1.08; a.y = c.cy + Math.sin(th) * r * 0.98 })
        relax(c.arts, sp * 0.82, 60, (a, dx, dy) => { a.x += dx; a.y += dy })
        c.arts.forEach(a => { a.y = Math.min(Y1 - 8, Math.max(Y0 + 4, a.y)) })
        const f = c.arts[0]; c.f = f
        c.arts.forEach((a, q) => { if (!q) return; let best = f, bd = 1e9; c.arts.slice(0, q).forEach(p => { const d = Math.hypot(a.x - p.x, a.y - p.y) + (p.gk === a.gk ? 0 : sp * 1.6); if (d < bd) { bd = d; best = p } }); edges.push([a, best]) })
      })
      A[0].x = ax0; A[0].y = mid + (cl[0].cy - mid) * 0.5
      cl.forEach((c, n) => edges.push([c.f, n ? cl[n - 1].f : A[0], 1]))
      const uLabel = (c, n) => { const t = base + c.q * st * 60000, d = new Date(t); if (st === 10080) { const e = new Date(t + 6 * 86400e3); return `${d.getUTCDate()}${d.getUTCMonth() === e.getUTCMonth() ? '' : ' ' + MON[d.getUTCMonth()]}–${e.getUTCDate()} ${MON[e.getUTCMonth()]}` } const dd = `${d.getUTCDate()} ${MON[d.getUTCMonth()]}`, hh = (e => `${two(d.getUTCHours())}:${two(d.getUTCMinutes())}–${two(e.getUTCHours()) === '00' && st >= 60 ? '24' : two(e.getUTCHours())}:${two(e.getUTCMinutes())}`)(new Date(t + st * 60000)); return st === 1440 ? dd : st < 60 ? (n && new Date(base + cl[n - 1].q * st * 60000).getUTCDate() === d.getUTCDate() ? hh.slice(0, 5) : `${dd}, ${hh.slice(0, 5)}`) : n && new Date(base + cl[n - 1].q * st * 60000).getUTCDate() === d.getUTCDate() ? hh : `${dd}, ${hh}` }
      var after = () => {
        name(ax0 - 22, A[0].y - 13, 'Ξεκίνησε', { c: mute, a: 'end', fixed: 1 }); name(ax0 - 22, A[0].y + 5, story.firstDayOutlets > 1 ? `${story.firstDayOutlets} μέσα` : A[0].outlet, { w: 600, s: 14, a: 'end', fixed: 1 }); name(ax0 - 22, A[0].y + 21, day(t0), { c: mute, a: 'end', fixed: 1 })
        A.forEach(a => taken.push({ x0: a.x - R - 2, x1: a.x + R + 2, y0: a.y - R - 1, y1: a.y + R + 1 }))
        cl.forEach((c, n) => name(c.cx, Math.min(Y1 + 4, Math.max(...c.arts.map(a => a.y)) + 22), uLabel(c, n), { a: 'middle', c: mute, s: 11, fixed: 1 }))
        const seen = new Set([A[0].outlet]); A.slice(1).filter(a => !seen.has(a.outlet) && seen.add(a.outlet)).slice(0, N < 12 ? 7 : 4).forEach(a => name(a.x + 8, a.y - 7, `${a.outlet} ${lagTxt(a.lag, a.t)}`))
      }
      note = `Αριστερά η μέρα που ξεκίνησε η ιστορία. Κάθε κόμβος είναι ένα άρθρο, κάθε σύννεφο ${st === 10080 ? 'μία εβδομάδα' : 'μία ημέρα'}· τα χρώματα είναι οι όμιλοι.`
    }
    if (k < 1) A.forEach(a => { const e = k * k * (3 - 2 * k), lag = Math.min(1, Math.max(0, e * 1.6 - 0.6 * a.i / N)); a.x = a.dx + (a.x - a.dx) * lag; a.y = a.dy + (a.y - a.dy) * lag })
    const bow = a => (hash(a.id + 5) - 0.5) * 0.5
    edges.forEach(([a, c, thread]) => { const dx = c.x - a.x, dy = c.y - a.y, q = thread ? 0.14 : bow(a); el('path', { d: `M${a.x},${a.y} Q${(a.x + c.x) / 2 - dy * q},${(a.y + c.y) / 2 + dx * q} ${c.x},${c.y}`, fill: 'none', style: `stroke:${thread ? mute : col(a.group)}`, 'stroke-width': thread ? 1.1 : N > 400 ? 0.7 : 1, opacity: thread ? 0.6 : N > 400 ? 0.4 : 0.55 }) })
    A.forEach(a => { if (!a.i) return; el('circle', { cx: a.x, cy: a.y, r: R + 1.2, fill: paper }); el('circle', { cx: a.x, cy: a.y, r: R, fill: 'none', style: `stroke:${col(a.group)}`, 'stroke-width': N > 400 ? 1.1 : 1.5 }) })
    const O = A[0]
    el('circle', { cx: O.x, cy: O.y, r: 22, fill: ink, opacity: 0.06 }); el('circle', { cx: O.x, cy: O.y, r: 15.5, fill: 'none', stroke: mute, 'stroke-width': 1 }); el('circle', { cx: O.x, cy: O.y, r: 9.5, fill: '#6f6f72' })
    if (k === 1) after()
    document.body.appendChild(svg)
    const nn = document.querySelector('.plegma-nodes-note'); nn.textContent = note
    // measured: nodes outside the area, and nodes closer than their own size
    let out = 0, touch = 0; A.forEach((a, i) => { if (a.x < X0 - 4 || a.x > X1 + 4 || a.y < Y0 - 4 || a.y > Y1 + 8) out++; for (let j = i + 1; j < N; j++) if (Math.hypot(a.x - A[j].x, a.y - A[j].y) < R * 2) { touch++; break } })
    return { ...stat, N, out, touch, W: Math.round(W), H: Math.round(H) }
  }, { story: S[id], opt, k: +k })
  await p.waitForTimeout(300)
  const out = `${opt}-${id}-${w}${+k < 1 ? `-k${k}` : ''}.png`
  await p.screenshot({ path: out }); console.log(out, JSON.stringify(info)); await p.close()
}
await b.close()
