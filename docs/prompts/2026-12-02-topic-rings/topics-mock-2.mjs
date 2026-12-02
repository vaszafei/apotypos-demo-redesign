import { createRequire } from 'node:module'
const require = createRequire('/home/zafnitlab/orca/workspaces/apotypos-demo-redesign/dungeness/web/package.json')
const { chromium } = require('playwright-core')
// node topics-mock-2.mjs <out dir> [1,2,3]   — round 2 of the options for Μέσα › Θέματα, drawn over the real page (/media/topics) from the real data.
// The layout of Ιδιοκτησία (MediaPlegma is-groups): the Plegma on the left, right after the tabs, the cards on the right.
//   1 = Νεφέλες: Ιστορίες one level up. The period is the dot in the middle; each topic is a cloud made of its stories (each story a small web of its articles, as in the world);
//       the topics that share stories are pulled together; the ring of the outlets around them (as on Ιστορίες), a spoke from the middle to each topic.
//   2 = Λωρίδες: the topic page's lanes one level up. A lane per topic drawn as a branch over the 14 days; a hollow node per story at its first article (size = articles, colour = the group
//       that broke it), the topic's own first story glowing; the title at the lane's start; the busiest day of each topic marked; drag for the rest.
//   3 = Ρεύματα: the world itself. Every story stays at its time (x = its first article) as a small web; each topic gathers its stories into a loose current (y), the topics that share
//       stories flow next to each other; the 8 largest in colour, as the world colours them; the names at the head of each current.
const [,, out, opts = '1,2,3'] = process.argv
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
for (const opt of opts.split(',')) {
  const p = await b.newPage({ viewport: { width: 1912, height: 905 } })
  const errs = []; p.on('pageerror', e => errs.push(e.message))
  await p.goto('http://localhost:3000/media/topics', { waitUntil: 'networkidle' })
  await p.waitForTimeout(4000)
  await p.evaluate(async (opt) => {
    const get = u => fetch(u).then(r => r.json())
    const [L, DD, H] = await Promise.all([get('/data/stories.json'), get('/data/storyDetail.json'), get('/data/home.json')])
    const shards = async dir => Object.assign({}, ...await Promise.all(Array.from({ length: 50 }, (_, k) => get(`/data/${dir}/${k}.json`).catch(() => ({})))))
    const [T, R] = await Promise.all([shards('story-times'), shards('story-related')])
    const SLOT = { 'Alter Ego Media': 1, 'DPG Digital Media': 2, 'Συμφέροντα Μπάκου-Καϋμενάκη': 3, 'Politis Group': 4, 'Συμφέροντα Μελισσανίδη': 5, 'Όμιλος ΣΚΑΪ': 6, 'Συμφέροντα Σαββίδη': 7, 'Όμιλος Βαρδινογιάννη': 8 }
    const col = s => `var(--cat-${s})`
    const soft = s => `color-mix(in srgb, var(--cat-${s}) 70%, var(--cat-0))`
    const stories = L.stories.filter(s => !s.generic && T[s.id]).map((s) => {
      const r = T[s.id]
      const arts = []
      for (let k = 1; k + 1 < r.length; k += 2) arts.push({ o: r[k], t: r[0] + r[k + 1] })
      return { id: s.id, issue: s.issue, el: s.el, t0: r[0] + r[2], n: arts.length, arts, slot: SLOT[DD.outlets[r[1]]?.group] ?? 0 }
    })
    const byId = new Map(stories.map(s => [s.id, s]))
    const topics = L.issues.map((is, k) => {
      const mine = stories.filter(s => s.issue === k).sort((a, b) => b.n - a.n)
      return { k, name: is.el, stories: mine, n: mine.reduce((a, s) => a + s.n, 0), daily: H.issueDaily[k].map(v => v ?? 0) }
    }).filter(t => t.n > 0).sort((a, b) => b.n - a.n)
    const total = topics.reduce((a, t) => a + t.n, 0)
    const tk = new Map(topics.map(t => [t.k, t]))
    // links between topics: story pairs about the same thing across two topics
    const link = new Map()
    for (const s of stories) for (const [o] of R[s.id] ?? []) {
      const q = byId.get(o); if (!q || q.issue === s.issue) continue
      const key = Math.min(s.issue, q.issue) + '|' + Math.max(s.issue, q.issue)
      link.set(key, (link.get(key) ?? 0) + 1)
    }
    const links = [...link].map(([k, n]) => { const [a, c] = k.split('|').map(Number); return { a, c, n } }).filter(l => tk.has(l.a) && tk.has(l.c))
    const linkOf = (a, c) => link.get(Math.min(a, c) + '|' + Math.max(a, c)) ?? 0
    const T0 = Date.UTC(2026, 9, 13, 21) / 60000, T1 = Date.UTC(2026, 9, 27, 22) / 60000
    const mul = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296 }
    const pct = v => `${(v * 100).toFixed(1).replace('.', ',')}%`
    const cut = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s)

    // The layout of Ιδιοκτησία: the web from the tabs to the cards, the cards in a column on the right.
    for (const s of ['.media-map-web', '.topics-under']) document.querySelectorAll(s).forEach(e => (e.style.visibility = 'hidden'))
    document.querySelectorAll('.media-plegma .dcard').forEach((c) => { if (!c.classList.contains('topic-trends')) c.style.visibility = 'hidden' })
    document.querySelectorAll('canvas').forEach(c => (c.style.visibility = 'hidden'))
    const tabs = document.querySelector('.subnav, .side-tabs, nav[aria-label]')
    const X0 = 262, X1 = 1568, Y0 = 132, Y1 = 872, RC = 1594
    const card = document.querySelector('.topic-trends')
    if (card) { const r = card.getBoundingClientRect(); card.style.transform = `translate(${RC - r.left}px, ${136 - r.top}px)`; card.style.width = `${1854 - RC}px` }
    const date = document.querySelector('.topics-date')
    if (date) { const r = date.getBoundingClientRect(); date.style.position = 'fixed'; date.style.left = 'auto'; date.style.right = '58px'; date.style.top = '82px'; date.style.transform = 'none'; date.style.zIndex = 6 }
    const css = getComputedStyle(document.documentElement), V = n => css.getPropertyValue(n).trim()
    const ink = V('--text-primary') || '#2b2b29', mute = V('--text-secondary') || '#6f6f6b', paper = V('--surface-page') || '#f6f4ef'
    const NS = 'http://www.w3.org/2000/svg'
    const svg = document.createElementNS(NS, 'svg')
    svg.setAttribute('width', innerWidth); svg.setAttribute('height', innerHeight)
    svg.style.cssText = `position:fixed;left:0;top:0;pointer-events:none;z-index:5;font-family:${getComputedStyle(document.body).fontFamily}`
    document.body.appendChild(svg)
    const el = (n, a, txt) => { const e = document.createElementNS(NS, n); for (const q in a) e.setAttribute(q, a[q]); if (txt != null) e.textContent = txt; svg.appendChild(e); return e }
    const text = (x, y, s, o = {}) => el('text', { x, y, 'font-size': o.size ?? 11.5, 'font-weight': o.weight ?? 500, 'text-anchor': o.anchor ?? 'start', fill: o.fill ?? ink, opacity: o.opacity ?? 1, 'dominant-baseline': 'middle' }, s)
    const halo = (x, y, s, o = {}) => { const e = text(x, y, s, o); e.setAttribute('stroke', paper); e.setAttribute('stroke-width', 4); e.setAttribute('stroke-linejoin', 'round'); e.setAttribute('paint-order', 'stroke'); return e }
    const smooth = (P) => {
      let d = `M${P[0][0]},${P[0][1]}`
      for (let i = 0; i < P.length - 1; i++) {
        const p0 = P[i - 1] ?? P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] ?? p2
        d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`
      }
      return d
    }
    // A story as a small web, as the world draws it (plegma-world.ts webShape): dots spread over a disc, each joined to its nearest.
    const web = (cx, cy, s, r, color, alpha = 1, k = null) => {
      const count = k ?? Math.max(3, Math.min(14, Math.round(2 + Math.sqrt(s.n) * 1.1)))
      const rand = mul(s.id * 2654435761)
      const offs = []
      for (let j = 0; j < count; j++) {
        let best = null
        for (let q = 0; q < 10; q++) { const a = rand() * 6.283, rr = r * Math.sqrt(rand()); const x = Math.cos(a) * rr, y = Math.sin(a) * rr * 0.85; const gap = offs.length ? Math.min(...offs.map(o => Math.hypot(o.x - x, o.y - y))) : 99; if (!best || gap > best.gap) best = { x, y, gap } }
        offs.push(best)
      }
      offs.sort((a, c) => Math.hypot(a.x, a.y) - Math.hypot(c.x, c.y))
      for (let i = 1; i < offs.length; i++) {
        const nb = offs.slice(0, i).reduce((m, o) => (Math.hypot(o.x - offs[i].x, o.y - offs[i].y) < Math.hypot(m.x - offs[i].x, m.y - offs[i].y) ? o : m))
        el('line', { x1: cx + offs[i].x, y1: cy + offs[i].y, x2: cx + nb.x, y2: cy + nb.y, stroke: color, 'stroke-opacity': 0.35 * alpha, 'stroke-width': 0.6 })
      }
      offs.forEach((o, i) => el('circle', { cx: cx + o.x, cy: cy + o.y, r: i === 0 ? 1.9 : 1.2, fill: color, 'fill-opacity': (i === 0 ? 0.95 : 0.7) * alpha }))
    }
    const boxes = []
    const place = (x, y, s, o = {}) => {
      const w = s.length * (o.size ?? 11.5) * 0.56, h = (o.size ?? 11.5) + 4
      const x0 = o.anchor === 'middle' ? x - w / 2 : o.anchor === 'end' ? x - w : x
      if (boxes.some(b => x0 < b.x + b.w && x0 + w > b.x && y - h / 2 < b.y + b.h && y + h / 2 > b.y)) return false
      boxes.push({ x: x0, y: y - h / 2, w, h }); halo(x, y, s, o); return true
    }
    const caption = s => text(X0, Y1 + 18, s, { size: 11, weight: 400, fill: mute })

    if (opt === '1') {
      const cx = (X0 + X1) / 2, cy = (Y0 + Y1) / 2 + 4, RX = (X1 - X0) / 2 - 150, RY = (Y1 - Y0) / 2 - 34
      const rad = t => 12 + 46 * Math.sqrt(t.n / topics[0].n)
      // place the clouds inside the ring: big ones nearer the middle, the linked ones pulled together
      const at = new Map(topics.map((t, i) => { const a = i * 2.39996 + 0.6; const d = 0.25 + 0.7 * Math.sqrt(i / topics.length); return [t.k, { x: cx + Math.cos(a) * RX * d, y: cy + Math.sin(a) * RY * d, r: rad(t) }] }))
      const keys = [...at.keys()]
      for (let it = 0; it < 700; it++) {
        for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) {
          const A = at.get(keys[i]), B = at.get(keys[j]); const dx = A.x - B.x, dy = A.y - B.y, d = Math.max(1, Math.hypot(dx, dy)), want = A.r + B.r + 16
          if (d < want) { const k = (want - d) / d * 0.25; A.x += dx * k; A.y += dy * k; B.x -= dx * k; B.y -= dy * k }
        }
        for (const l of links) { const A = at.get(l.a), B = at.get(l.c); const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy); const k = Math.min(0.004, 0.0004 * l.n) * (d - A.r - B.r - 20) / d; A.x += dx * k; A.y += dy * k; B.x -= dx * k; B.y -= dy * k }
        for (const v of at.values()) { v.x += (cx - v.x) * 0.002; v.y += (cy - v.y) * 0.002; const e = Math.hypot((v.x - cx) / (RX - v.r - 30), (v.y - cy) / (RY - v.r - 22)); if (e > 1) { v.x = cx + (v.x - cx) / e; v.y = cy + (v.y - cy) / e } }
      }
      // spokes, then the links between topics, then the clouds
      for (const t of topics) { const c = at.get(t.k); el('line', { x1: cx, y1: cy, x2: c.x, y2: c.y, stroke: mute, 'stroke-opacity': 0.12 + 0.25 * Math.sqrt(t.n / topics[0].n), 'stroke-width': 0.7 }) }
      for (const l of links.filter(l => l.n >= 3)) { const A = at.get(l.a), B = at.get(l.c); const mx = (A.x + B.x) / 2 + (A.y - B.y) * 0.2, my = (A.y + B.y) / 2 + (B.x - A.x) * 0.2; el('path', { d: `M${A.x},${A.y} Q${mx},${my} ${B.x},${B.y}`, fill: 'none', stroke: ink, 'stroke-opacity': Math.min(0.4, 0.08 + l.n / 120), 'stroke-width': Math.min(2.2, 0.5 + l.n / 30), 'stroke-dasharray': '2 3' }) }
      for (const t of topics) {
        const c = at.get(t.k)
        const list = t.stories.slice(0, 12)
        list.forEach((s, i) => {
          const a = i * 2.39996 + (t.k % 7), d = (c.r - 6) * Math.sqrt((i + 0.6) / list.length)
          web(c.x + Math.cos(a) * d, c.y + Math.sin(a) * d * 0.9, s, Math.max(3.5, Math.min(11, 2 + Math.sqrt(s.n) * 0.9)), col(s.slot), 0.85, Math.max(3, Math.min(9, Math.round(2 + Math.sqrt(s.n) * 0.7))))
        })
        el('circle', { cx: c.x, cy: c.y, r: 3.2, fill: ink })
      }
      // the ring of the outlets (as on Ιστορίες), outside the clouds
      const by = new Map(); for (const s of stories) for (const a of s.arts) by.set(a.o, (by.get(a.o) ?? 0) + 1)
      const parts = [...by].sort((a, c) => c[1] - a[1]); const sum = parts.reduce((a, [, n]) => a + n, 0)
      let a0 = -Math.PI / 2
      parts.forEach(([o, n], i) => {
        const span = (n / sum) * Math.PI * 2, g = 0.02, aa = a0 + g, ab = a0 + span - g
        const P = q => [cx + Math.cos(q) * (RX + 40), cy + Math.sin(q) * (RY + 14)]
        const pts = []; for (let q = aa; q <= ab; q += 0.01) pts.push(P(q)); pts.push(P(ab))
        const grp = DD.outlets[o]?.group
        el('path', { d: 'M' + pts.map(p => p.join(',')).join(' L'), fill: 'none', stroke: soft(SLOT[grp] ?? 0), 'stroke-width': 2.4, 'stroke-linecap': 'round' })
        if (i < 16) { const m = (aa + ab) / 2, [lx, ly] = [cx + Math.cos(m) * (RX + 56), cy + Math.sin(m) * (RY + 26)]; text(lx, ly, `${DD.outlets[o].name} ${pct(n / sum)}`, { size: 10.5, weight: 400, fill: mute, anchor: Math.cos(m) < 0 ? 'end' : 'start' }) }
        a0 += span
      })
      el('circle', { cx, cy, r: 8, fill: ink }); el('circle', { cx, cy, r: 13, fill: 'none', stroke: ink, 'stroke-opacity': 0.4 })
      let named = 0
      for (const t of topics) { if (named >= 11) break; const c = at.get(t.k); const s2 = `${cut(t.name, 28)} · ${pct(t.n / total)}`; if (place(c.x, c.y - c.r - 8, s2, { size: 11.5, weight: 600, anchor: 'middle' }) || place(c.x, c.y + c.r + 10, s2, { size: 11.5, weight: 600, anchor: 'middle' })) named++ }
      caption('Στη μέση η επικαιρότητα της περιόδου· κάθε νεφέλη ένα θέμα από τις ιστορίες του (κάθε ιστορία ένας μικρός ιστός, στο χρώμα του ομίλου που την ξεκίνησε)· οι διακεκομμένες ενώνουν θέματα με κοινές ιστορίες· ο δακτύλιος: τα μέσα.')
    }

    if (opt === '2') {
      const LABEL = 250, ROW = 42, rows = Math.floor((Y1 - Y0 - 40) / ROW)
      const xs = t => X0 + LABEL + ((t - T0) / (T1 - T0)) * (X1 - X0 - LABEL - 20)
      const dayW = xs(T0 + 1440) - xs(T0)
      for (let d = 0; d < 14; d++) { const x = xs(T0 + d * 1440); el('line', { x1: x, x2: x, y1: Y0, y2: Y1 - 22, stroke: mute, 'stroke-opacity': 0.08 }); text(x + dayW / 2, Y1 - 10, `${14 + d} Οκτ`, { size: 10.5, weight: 400, fill: mute, anchor: 'middle' }) }
      const top = stories.reduce((m, s) => Math.max(m, s.n), 0)
      const big6 = new Set(stories.slice().sort((a, c) => c.n - a.n).slice(0, 8).map(s => s.id))
      const byPeak = topics.slice(0, rows).map(t => ({ t, pk: t.daily.indexOf(Math.max(...t.daily)) })).sort((a, c) => a.pk - c.pk || c.t.n - a.t.n).map(x => x.t)
      byPeak.forEach((t, i) => {
        const y = Y0 + ROW * (i + 0.5)
        const peak = t.daily.indexOf(Math.max(...t.daily))
        // the lane: a soft branch through the days, as high as the topic's articles that day
        const most = Math.max(...topics[0].daily)
        const P = t.daily.map((v, d) => [xs(T0 + (d + 0.5) * 1440), y - (Math.sqrt(v / most) - 0.3) * 9])
        el('path', { d: smooth([[xs(T0), P[0][1]], ...P, [xs(T1), P.at(-1)[1]]]), fill: 'none', stroke: ink, 'stroke-opacity': 0.28, 'stroke-width': 1 })
        el('rect', { x: xs(T0 + peak * 1440) + 2, y: y - ROW / 2 + 3, width: dayW - 4, height: ROW - 6, rx: 5, fill: ink, 'fill-opacity': 0.035 })
        const list = t.stories.slice().sort((a, c) => a.n - c.n)
        for (const s of list) {
          const r = 1.6 + 6.5 * Math.sqrt(s.n / top), x = xs(s.t0), d = Math.floor((s.t0 - T0) / 1440), yy = P[Math.max(0, Math.min(13, d))][1] + (mul(s.id)() - 0.5) * 12
          if (s.n >= 80) { el('circle', { cx: x, cy: yy, r: r * 2.4, fill: col(s.slot), 'fill-opacity': 0.12 }) }
          el('circle', { cx: x, cy: yy, r, fill: s.n >= 80 ? col(s.slot) : paper, stroke: col(s.slot), 'stroke-width': 1.1 })
        }
        const big = t.stories[0]
        if (big && big6.has(big.id)) place(xs(big.t0) + 10, y - 15, cut(big.el, 44), { size: 10, weight: 400, fill: mute })
        text(X0 + LABEL - 16, y - 6, cut(t.name, 34), { size: 12, weight: 600, anchor: 'end' })
        text(X0 + LABEL - 16, y + 9, `${pct(t.n / total)} · ${t.stories.length} ιστορίες`, { size: 10.5, weight: 400, fill: mute, anchor: 'end' })
      })
      const sh = (Y1 - Y0 - 40) * rows / topics.length
      el('rect', { x: X1 + 4, y: Y0, width: 3, height: Y1 - Y0 - 40, rx: 1.5, fill: mute, 'fill-opacity': 0.12 }); el('rect', { x: X1 + 4, y: Y0, width: 3, height: sh, rx: 1.5, fill: mute, 'fill-opacity': 0.45 })
      caption(`Κάθε λωρίδα ένα θέμα, με σειρά την πιο φορτωμένη του μέρα (${rows} από ${topics.length}· σύρετε για τα υπόλοιπα)· η γραμμή ανεβαίνει με τα άρθρα της ημέρας, κάθε κόμβος μια ιστορία στο πρώτο της άρθρο, στο χρώμα του ομίλου που την ξεκίνησε· σκιά: η πιο φορτωμένη μέρα.`)
    }

    if (opt === '3') {
      // The 10 largest topics as soft fields in time (Bubble Sets over EventRiver): each story a small web at its first article, each topic a soft area around its stories;
      // the topics that share stories sit next to each other; the other stories stay as the faint world behind.
      const FOCUS = 10
      const focus = topics.slice(0, FOCUS)
      const order = [focus[0]]; const left = new Set(focus.slice(1))
      while (left.size) { const last = order.at(-1); let best = null, bs = -1; for (const t of left) { const sc = linkOf(last.k, t.k) + t.n / total; if (sc > bs) { bs = sc; best = t } } order.push(best); left.delete(best) }
      const xs = t => X0 + 20 + ((t - T0) / (T1 - T0)) * (X1 - X0 - 40)
      const H = Y1 - Y0 - 34, band = H / FOCUS
      for (let d = 0; d < 14; d++) { const x = xs(T0 + d * 1440); el('line', { x1: x, x2: x, y1: Y0, y2: Y1 - 24, stroke: mute, 'stroke-opacity': 0.07 }); text(x + (xs(T0 + 1440) - xs(T0)) / 2, Y1 - 10, `${14 + d} Οκτ`, { size: 10.5, weight: 400, fill: mute, anchor: 'middle' }) }
      const inFocus = new Set(focus.map(t => t.k))
      for (const s of stories) if (!inFocus.has(s.issue)) { const r = mul(s.id + 11); web(xs(s.t0), Y0 + r() * H, s, Math.max(2, Math.min(9, Math.sqrt(s.n))), mute, 0.28, 3) }
      const defs = el('defs', {}); const f = document.createElementNS(NS, 'filter'); f.setAttribute('id', 'soft'); f.setAttribute('x', '-20%'); f.setAttribute('y', '-40%'); f.setAttribute('width', '140%'); f.setAttribute('height', '180%')
      const bl = document.createElementNS(NS, 'feGaussianBlur'); bl.setAttribute('stdDeviation', '9'); f.appendChild(bl); defs.appendChild(f)
      order.forEach((t, i) => {
        const c = `var(--cat-${i + 1})`
        const yc = Y0 + band * (i + 0.5)
        const spread = band * (0.35 + 0.5 * Math.sqrt(t.n / topics[0].n))
        const pts = t.stories.map((s) => { const r = mul(s.id + 3); return { s, x: xs(s.t0), y: yc + (r() + r() + r() - 1.5) * spread * 0.7, rr: Math.max(2.5, Math.min(13, 1.5 + Math.sqrt(s.n) * 1.0)) } })
        const g = el('g', { filter: 'url(#soft)', opacity: 0.16 })
        for (const q of pts) { const e = document.createElementNS(NS, 'circle'); e.setAttribute('cx', q.x); e.setAttribute('cy', q.y); e.setAttribute('r', q.rr + 12); e.setAttribute('fill', c); g.appendChild(e) }
        for (const q of pts) web(q.x, q.y, q.s, q.rr, c, 0.9)
        const peak = t.daily.indexOf(Math.max(...t.daily))
        const lx = xs(T0 + (peak + 0.5) * 1440)
        place(lx, yc - spread * 0.75 - 6, `${cut(t.name, 34)} · ${pct(t.n / total)}`, { size: 12, weight: 600, anchor: 'middle' }) || place(lx, yc + spread * 0.75 + 8, `${cut(t.name, 34)} · ${pct(t.n / total)}`, { size: 12, weight: 600, anchor: 'middle' })
      })
      caption(`Κάθε ιστορία ένας μικρός ιστός στην ώρα του πρώτου της άρθρου· τα ${FOCUS} μεγαλύτερα θέματα ως απαλά πεδία γύρω από τις ιστορίες τους (δίπλα δίπλα όσα έχουν κοινές ιστορίες, το όνομα στην πιο φορτωμένη μέρα)· οι άλλες ${topics.length - FOCUS} θεματικές αχνές πίσω.`)
    }
  }, opt)
  await p.waitForTimeout(300)
  await p.screenshot({ path: `${out}/option-${opt}.png` })
  console.log(opt, errs.slice(0, 3))
  await p.close()
}
await b.close()
