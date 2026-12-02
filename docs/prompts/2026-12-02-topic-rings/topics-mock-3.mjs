import { createRequire } from 'node:module'
const require = createRequire('/home/zafnitlab/orca/workspaces/apotypos-demo-redesign/dungeness/web/package.json')
const { chromium } = require('playwright-core')
// node topics-mock-3.mjs <out dir> [L,Lh,F,Fh]   — round 3 for Μέσα › Θέματα: the two options kept, upgraded. Drawn over the real page (/media/topics) from the real data,
// in the layout of Ιδιοκτησία (the Plegma on the left after the tabs, the cards on the right), for the period of the date picker (21–27 Oct, its own scale).
//   L  = Λωρίδες: a lane per topic as a ribbon as thick as its articles each day (its own shape of attention), a hollow node per story at its first article in the colour of the group
//        that broke it (the largest glow), ordered by the busiest day so the week reads top to bottom; the name with its share and its change against the week before (as Τάσεις).
//   F  = Πεδία: every story a small web at its first article (the world), the 8 largest topics of the week as soft fields in the 8 colours of the topics (as the world colours them),
//        side by side when they share stories, each named inside at its busiest day with its share; the other topics faint.
//   Lh, Fh = the same with one topic under the pointer: the rest greys, its largest stories are named, its links to other topics show, and the tooltip card of the app.
const [,, out, opts = 'L,Lh,F,Fh'] = process.argv
const HOVER = 16 // Σκάνδαλο στο μπάσκετ
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
for (const opt of opts.split(',')) {
  const p = await b.newPage({ viewport: { width: 1912, height: 905 } })
  const errs = []; p.on('pageerror', e => errs.push(e.message))
  await p.goto('http://localhost:3000/media/topics', { waitUntil: 'networkidle' })
  await p.waitForTimeout(4000)
  await p.evaluate(async ({ opt, HOVER }) => {
    const hover = opt.endsWith('h') ? HOVER : null
    const kind = opt[0]
    const get = u => fetch(u).then(r => r.json())
    const [L, DD, H] = await Promise.all([get('/data/stories.json'), get('/data/storyDetail.json'), get('/data/home.json')])
    const shards = async dir => Object.assign({}, ...await Promise.all(Array.from({ length: 50 }, (_, k) => get(`/data/${dir}/${k}.json`).catch(() => ({})))))
    const [T, R] = await Promise.all([shards('story-times'), shards('story-related')])
    const SLOT = { 'Alter Ego Media': 1, 'DPG Digital Media': 2, 'Συμφέροντα Μπάκου-Καϋμενάκη': 3, 'Politis Group': 4, 'Συμφέροντα Μελισσανίδη': 5, 'Όμιλος ΣΚΑΪ': 6, 'Συμφέροντα Σαββίδη': 7, 'Όμιλος Βαρδινογιάννη': 8 }
    const col = s => `var(--cat-${s})`
    // The period of the date picker: 21–27 Oct (indexes 7..13 of the 14 days), and the week before it for the change.
    const D0 = 7, D1 = 13, ND = D1 - D0 + 1
    const T0 = Date.UTC(2026, 9, 20, 21) / 60000, T1 = Date.UTC(2026, 9, 27, 22) / 60000
    const stories = L.stories.filter(s => !s.generic && T[s.id]).map((s) => {
      const r = T[s.id]; let n = 0, first = Infinity
      for (let k = 2; k < r.length; k += 2) { const t = r[0] + r[k]; if (t >= T0 && t < T1) { n++; first = Math.min(first, t) } }
      // its place in the period: its first article in it (a story running since before starts at its first article of the period)
      return { id: s.id, issue: s.issue, el: s.el, t0: first, n, slot: SLOT[DD.outlets[r[1]]?.group] ?? 0 }
    }).filter(s => s.n > 0)
    const byId = new Map(stories.map(s => [s.id, s]))
    const topics = L.issues.map((is, k) => {
      const mine = stories.filter(s => s.issue === k).sort((a, c) => c.n - a.n)
      const daily = H.issueDaily[k].map(v => v ?? 0)
      const now = daily.slice(D0, D1 + 1).reduce((a, v) => a + v, 0), before = daily.slice(D0 - ND, D0).reduce((a, v) => a + v, 0)
      return { k, name: is.el, stories: mine, n: mine.reduce((a, s) => a + s.n, 0), days: daily.slice(D0, D1 + 1), change: before >= 30 ? (now - before) / before : null }
    }).filter(t => t.n > 0).sort((a, c) => c.n - a.n)
    const total = topics.reduce((a, t) => a + t.n, 0)
    const link = new Map()
    for (const s of stories) for (const [o] of R[s.id] ?? []) { const q = byId.get(o); if (!q || q.issue === s.issue) continue; const key = Math.min(s.issue, q.issue) + '|' + Math.max(s.issue, q.issue); link.set(key, (link.get(key) ?? 0) + 1) }
    const linkOf = (a, c) => link.get(Math.min(a, c) + '|' + Math.max(a, c)) ?? 0
    const mul = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296 }
    const pct = v => `${(v * 100).toFixed(1).replace('.', ',')}%`
    const fmt = v => v.toLocaleString('el-GR')
    const chg = v => (v === null ? '' : `${v > 0 ? '▲' : '▼'} ${Math.abs(Math.round(v * 100))}%`)
    const cut = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s)
    const DAY = ['21 Οκτ', '22 Οκτ', '23 Οκτ', '24 Οκτ', '25 Οκτ', '26 Οκτ', '27 Οκτ']

    // The layout of Ιδιοκτησία.
    for (const s of ['.media-map-web', '.topics-under']) document.querySelectorAll(s).forEach(e => (e.style.visibility = 'hidden'))
    document.querySelectorAll('.media-plegma .dcard').forEach((c) => { if (!c.classList.contains('topic-trends')) c.style.visibility = 'hidden' })
    document.querySelectorAll('canvas').forEach(c => (c.style.visibility = 'hidden'))
    const X0 = 262, X1 = 1568, Y0 = 132, Y1 = 872, RC = 1594
    const card = document.querySelector('.topic-trends')
    if (card) { const r = card.getBoundingClientRect(); card.style.transform = `translate(${RC - r.left}px, ${136 - r.top}px)`; card.style.width = `${1854 - RC}px` }
    const date = document.querySelector('.topics-date')
    if (date) Object.assign(date.style, { position: 'fixed', left: 'auto', right: '58px', top: '82px', transform: 'none', zIndex: 6 })
    const css = getComputedStyle(document.documentElement), V = n => css.getPropertyValue(n).trim()
    const ink = V('--text-primary') || '#2b2b29', mute = V('--text-secondary') || '#6f6f6b', paper = V('--surface-page') || '#f6f4ef'
    const NS = 'http://www.w3.org/2000/svg'
    const svg = document.createElementNS(NS, 'svg')
    svg.setAttribute('width', innerWidth); svg.setAttribute('height', innerHeight)
    svg.style.cssText = `position:fixed;left:0;top:0;pointer-events:none;z-index:5;font-family:${getComputedStyle(document.body).fontFamily}`
    document.body.appendChild(svg)
    const el = (n, a, txt, parent = svg) => { const e = document.createElementNS(NS, n); for (const q in a) e.setAttribute(q, a[q]); if (txt != null) e.textContent = txt; parent.appendChild(e); return e }
    const text = (x, y, s, o = {}) => el('text', { x, y, 'font-size': o.size ?? 11.5, 'font-weight': o.weight ?? 500, 'text-anchor': o.anchor ?? 'start', fill: o.fill ?? ink, opacity: o.opacity ?? 1, 'dominant-baseline': 'middle' }, s)
    const halo = (x, y, s, o = {}) => { const e = text(x, y, s, o); e.setAttribute('stroke', paper); e.setAttribute('stroke-width', 4); e.setAttribute('stroke-linejoin', 'round'); e.setAttribute('paint-order', 'stroke'); return e }
    const boxes = []
    const place = (x, y, s, o = {}) => {
      const w = s.length * (o.size ?? 11.5) * 0.56, h = (o.size ?? 11.5) + 4
      const x0 = o.anchor === 'middle' ? x - w / 2 : o.anchor === 'end' ? x - w : x
      if (boxes.some(q => x0 < q.x + q.w && x0 + w > q.x && y - h / 2 < q.y + q.h && y + h / 2 > q.y)) return false
      boxes.push({ x: x0, y: y - h / 2, w, h }); halo(x, y, s, o); return true
    }
    const smooth = (P) => {
      let d = `M${P[0][0]},${P[0][1]}`
      for (let i = 0; i < P.length - 1; i++) { const p0 = P[i - 1] ?? P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] ?? p2; d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}` }
      return d
    }
    const web = (cx, cy, s, r, color, alpha = 1, k = null, parent = svg) => {
      const count = k ?? Math.max(3, Math.min(12, Math.round(2 + Math.sqrt(s.n))))
      const rand = mul(s.id * 2654435761); const offs = []
      for (let j = 0; j < count; j++) { let best = null; for (let q = 0; q < 10; q++) { const a = rand() * 6.283, rr = r * Math.sqrt(rand()); const x = Math.cos(a) * rr, y = Math.sin(a) * rr * 0.85; const gap = offs.length ? Math.min(...offs.map(o => Math.hypot(o.x - x, o.y - y))) : 99; if (!best || gap > best.gap) best = { x, y, gap } } offs.push(best) }
      offs.sort((a, c) => Math.hypot(a.x, a.y) - Math.hypot(c.x, c.y))
      for (let i = 1; i < offs.length; i++) { const nb = offs.slice(0, i).reduce((m, o) => (Math.hypot(o.x - offs[i].x, o.y - offs[i].y) < Math.hypot(m.x - offs[i].x, m.y - offs[i].y) ? o : m)); el('line', { x1: cx + offs[i].x, y1: cy + offs[i].y, x2: cx + nb.x, y2: cy + nb.y, stroke: color, 'stroke-opacity': 0.35 * alpha, 'stroke-width': 0.6 }, null, parent) }
      offs.forEach((o, i) => el('circle', { cx: cx + o.x, cy: cy + o.y, r: i === 0 ? 1.9 : 1.2, fill: color, 'fill-opacity': (i === 0 ? 0.95 : 0.7) * alpha }, null, parent))
    }
    const caption = s => text(X0, Y1 + 18, s, { size: 11, weight: 400, fill: mute })
    // The tooltip card of the app (assets/app.css .tooltip.is-rich).
    const tip = (x, y, t) => {
      const d = document.createElement('div'); d.className = 'tooltip is-rich'
      const peak = t.days.indexOf(Math.max(...t.days))
      const row = (l, v) => `<div class="tooltip-row"><span class="tooltip-label">${l}</span><span class="tooltip-value">${v}</span></div>`
      d.innerHTML = `<div class="tooltip-title">${t.name}</div>${row('Άρθρα', fmt(t.n))}${row('Ιστορίες', fmt(t.stories.length))}${row('Μερίδιο', pct(t.n / total))}${t.change === null ? '' : row('Μεταβολή', chg(t.change))}${row('Πιο φορτωμένη μέρα', DAY[peak])}<div class="tooltip-note">Κλικ για το θέμα</div>`
      Object.assign(d.style, { left: `${x}px`, top: `${y}px`, minWidth: '220px', zIndex: 60 })
      document.body.appendChild(d)
    }
    const dim = k => (hover === null || k === hover ? 1 : 0.16)
    const xs = t => X0 + (kind === 'L' ? 270 : 20) + ((t - T0) / (T1 - T0)) * (X1 - X0 - (kind === 'L' ? 270 : 20) - 24)
    const dayW = xs(T0 + 1440) - xs(T0)
    for (let d = 0; d < ND; d++) { const x = xs(T0 + d * 1440); el('line', { x1: x, x2: x, y1: Y0, y2: Y1 - 24, stroke: mute, 'stroke-opacity': 0.08 }); text(x + dayW / 2, Y1 - 10, DAY[d], { size: 10.5, weight: 400, fill: mute, anchor: 'middle' }) }

    if (kind === 'L') {
      const ROW = 31, rows = Math.floor((Y1 - Y0 - 30) / ROW)
      const lanes = topics.slice(0, rows).map(t => ({ t, pk: t.days.indexOf(Math.max(...t.days)) })).sort((a, c) => a.pk - c.pk || c.t.n - a.t.n).map(x => x.t)
      const most = Math.max(...topics.flatMap(t => t.days))
      const top = Math.max(...stories.map(s => s.n))
      const named = new Set(stories.slice().sort((a, c) => c.n - a.n).slice(0, 6).map(s => s.id))
      const at = new Map()
      lanes.forEach((t, i) => {
        const y = Y0 + ROW * (i + 0.5), a = dim(t.k)
        at.set(t.k, y)
        // the ribbon: as thick as the articles of each day, a shape of the topic's attention
        const th = t.days.map(v => 1 + Math.sqrt(v / most) * ROW * 0.42)
        const up = t.days.map((v, d) => [xs(T0 + (d + 0.5) * 1440), y - th[d]]), dn = t.days.map((v, d) => [xs(T0 + (d + 0.5) * 1440), y + th[d]]).reverse()
        el('path', { d: `${smooth([[xs(T0), y], ...up, [xs(T1), y]])} L${smooth([[xs(T1), y], ...dn, [xs(T0), y]]).slice(1)} Z`, fill: ink, 'fill-opacity': 0.07 * a + (hover === t.k ? 0.05 : 0) })
        el('line', { x1: xs(T0), x2: xs(T1), y1: y, y2: y, stroke: ink, 'stroke-opacity': 0.22 * a, 'stroke-width': 0.8 })
        for (const s of t.stories.slice().sort((p, q) => p.n - q.n)) {
          const r = 1.4 + 6 * Math.sqrt(s.n / top), x = Math.max(xs(T0) + r, xs(s.t0)), yy = y + (mul(s.id)() - 0.5) * ROW * 0.4
          const big = s.n >= 50
          if (big) el('circle', { cx: x, cy: yy, r: r * 2.3, fill: col(s.slot), 'fill-opacity': 0.13 * a })
          el('circle', { cx: x, cy: yy, r, fill: big ? col(s.slot) : paper, 'fill-opacity': a, stroke: col(s.slot), 'stroke-opacity': a, 'stroke-width': 1.1 })
          if ((hover === null && named.has(s.id)) || (hover === t.k && s.n >= 25)) place(x + r + 5, yy - (hover === t.k ? 10 : 0), cut(s.el, 50), { size: 10, weight: 400, fill: mute })
        }
        const w = hover === null || hover === t.k ? 600 : 500
        text(X0 + 250, y - 6, cut(t.name, 32), { size: 12, weight: w, anchor: 'end', fill: ink, opacity: Math.max(0.35, a) })
        const sub = `${pct(t.n / total)}${t.change === null ? '' : ` · ${chg(t.change)}`}`
        text(X0 + 250, y + 8, sub, { size: 10.5, weight: 400, anchor: 'end', fill: t.change === null ? mute : t.change > 0 ? 'var(--emph-more)' : 'var(--emph-less)', opacity: Math.max(0.35, a) })
      })
      if (hover !== null && at.has(hover)) {
        // the topics with stories about the same thing: a quiet curve from lane to lane at the left
        const y0 = at.get(hover)
        for (const [k, y] of at) { const n = linkOf(hover, k); if (!n || k === hover) continue; const x = X0 + 258; el('path', { d: `M${x},${y0} C${x + 14 + n},${y0} ${x + 14 + n},${y} ${x},${y}`, fill: 'none', stroke: ink, 'stroke-opacity': 0.45, 'stroke-width': Math.min(2.4, 0.7 + n / 4) }); text(X0 + 250, y, '', {}) }
        const t = lanes.find(t => t.k === hover); tip(xs(T0 + 3.2 * 1440), at.get(hover) + 22, t)
      }
      const sh = (Y1 - Y0 - 30) * rows / topics.length
      el('rect', { x: X1 + 6, y: Y0, width: 3, height: Y1 - Y0 - 30, rx: 1.5, fill: mute, 'fill-opacity': 0.12 }); el('rect', { x: X1 + 6, y: Y0, width: 3, height: sh, rx: 1.5, fill: mute, 'fill-opacity': 0.45 })
      caption(`Κάθε λωρίδα ένα θέμα, τόσο παχιά όσο τα άρθρα της ημέρας, με σειρά τη μέρα που κορυφώθηκε (${rows} από ${topics.length}· σύρετε για τα υπόλοιπα)· κάθε κόμβος μια ιστορία στο πρώτο της άρθρο, στο χρώμα του ομίλου που την ξεκίνησε.`)
    }

    if (kind === 'F') {
      const FOCUS = 8
      const focus = topics.slice(0, FOCUS)
      const order = [focus[0]]; const left = new Set(focus.slice(1))
      while (left.size) { const last = order.at(-1); let best = null, bs = -1; for (const t of left) { const sc = linkOf(last.k, t.k) + t.n / total; if (sc > bs) { bs = sc; best = t } } order.push(best); left.delete(best) }
      const Hh = Y1 - Y0 - 34, band = Hh / FOCUS
      const inFocus = new Set(focus.map(t => t.k))
      for (const s of stories) if (!inFocus.has(s.issue)) { const r = mul(s.id + 11); web(xs(s.t0), Y0 + r() * Hh, s, Math.max(2, Math.min(8, Math.sqrt(s.n))), mute, (hover === null ? 0.3 : 0.12), 3) }
      const defs = el('defs', {}); const f = document.createElementNS(NS, 'filter'); f.setAttribute('id', 'soft'); f.setAttribute('x', '-20%'); f.setAttribute('y', '-40%'); f.setAttribute('width', '140%'); f.setAttribute('height', '180%')
      const bl = document.createElementNS(NS, 'feGaussianBlur'); bl.setAttribute('stdDeviation', '10'); f.appendChild(bl); defs.appendChild(f)
      const where = new Map()
      order.forEach((t, i) => {
        const c = `var(--cat-${i + 1})`, a = dim(t.k)
        const yc = Y0 + band * (i + 0.5), spread = band * (0.38 + 0.42 * Math.sqrt(t.n / topics[0].n))
        const pts = t.stories.map((s) => { const r = mul(s.id + 3); return { s, x: Math.max(xs(T0) + 4, xs(s.t0)), y: yc + (r() + r() + r() - 1.5) * spread * 0.72, rr: Math.max(2.5, Math.min(14, 1.6 + Math.sqrt(s.n) * 1.05)) } })
        const g = el('g', { filter: 'url(#soft)', opacity: 0.17 * a + (hover === t.k ? 0.06 : 0) })
        for (const q of pts) el('circle', { cx: q.x, cy: q.y, r: q.rr + 13, fill: c }, null, g)
        for (const q of pts) web(q.x, q.y, q.s, q.rr, c, 0.92 * a)
        where.set(t.k, { pts, yc, c })
        const peak = t.days.indexOf(Math.max(...t.days))
        const label = `${cut(t.name, 34)} · ${pct(t.n / total)}`
        const lx = Math.min(X1 - label.length * 3.4 - 6, Math.max(X0 + label.length * 3.4 + 20, xs(T0 + (peak + 0.5) * 1440)))
        const lab = (y) => { const ok = place(lx, y, label, { size: 12, weight: 600, anchor: 'middle', fill: ink, opacity: Math.max(0.3, a) }); if (ok) el('circle', { cx: lx - label.length * 3.36 - 9, cy: y, r: 4, fill: c, opacity: Math.max(0.3, a) }); return ok }
        lab(yc - spread * 0.78 - 4) || lab(yc + spread * 0.78 + 8) || lab(yc)
        if (hover === t.k) for (const q of pts.filter(q => q.s.n >= 25).slice(0, 5)) place(q.x + q.rr + 5, q.y, cut(q.s.el, 46), { size: 10, weight: 400, fill: mute })
      })
      if (hover !== null && where.has(hover)) {
        // its stories about the same thing as stories of other topics: a quiet curve to each
        for (const q of where.get(hover).pts) for (const [o] of R[q.s.id] ?? []) {
          const s2 = byId.get(o); if (!s2 || s2.issue === hover) continue
          const w2 = where.get(s2.issue); const x2 = xs(s2.t0), y2 = w2 ? (w2.pts.find(p => p.s.id === o)?.y ?? w2.yc) : Y0 + mul(o + 11)() * Hh
          el('path', { d: `M${q.x},${q.y} Q${(q.x + x2) / 2},${Math.min(q.y, y2) - 30} ${x2},${y2}`, fill: 'none', stroke: ink, 'stroke-opacity': 0.4, 'stroke-width': 0.8 })
        }
        const t = order.find(t => t.k === hover); const w = where.get(hover); tip(xs(T0 + 0.2 * 1440), w.yc + 40, t)
      }
      caption(`Κάθε ιστορία ένας μικρός ιστός στο πρώτο της άρθρο· τα ${FOCUS} μεγαλύτερα θέματα της περιόδου ως απαλά πεδία γύρω από τις ιστορίες τους, δίπλα δίπλα όσα έχουν κοινές ιστορίες, με το όνομα στην πιο φορτωμένη τους μέρα· τα άλλα ${topics.length - FOCUS} αχνά πίσω.`)
    }
  }, { opt, HOVER })
  await p.waitForTimeout(300)
  await p.screenshot({ path: `${out}/${opt}.png` })
  console.log(opt, errs.slice(0, 3))
  await p.close()
}
await b.close()
