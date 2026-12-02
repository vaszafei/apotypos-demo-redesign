import { createRequire } from 'node:module'
const require = createRequire('/home/zafnitlab/orca/workspaces/apotypos-demo-redesign/dungeness/web/package.json')
const { chromium } = require('playwright-core')
// node topics-mock.mjs <out dir> [A,B,C]   — draws an option for Μέσα › Θέματα over the real page (/media/topics), from the real data, the Plegma on the right with all the topics.
//   A = Λωρίδες θεμάτων: a lane per topic over the 14 days, its daily volume as a soft wave, a node per story at its first article (size = articles, colour = group that broke it)
//   B = Ιστός θεμάτων: a hub per topic (size = articles), placed by the links of their stories (story-related, cosine ≥ 0.70); its stories as dots around it
//   C = Φυσαλίδες: a circle per topic packed together (size = articles), filled with its stories as dots (size = articles, colour = group that broke it)
const [,, out, opts = 'A,B,C'] = process.argv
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
    const [T, R] = await Promise.all([shards('story-times'), opt === 'B' ? shards('story-related') : {}])
    const SLOT = { 'Alter Ego Media': 1, 'DPG Digital Media': 2, 'Συμφέροντα Μπάκου-Καϋμενάκη': 3, 'Politis Group': 4, 'Συμφέροντα Μελισσανίδη': 5, 'Όμιλος ΣΚΑΪ': 6, 'Συμφέροντα Σαββίδη': 7, 'Όμιλος Βαρδινογιάννη': 8, 'Antenna Group': 9 }
    const col = s => `var(--cat-${s})`
    const issues = L.issues.map(i => i.el)
    const stories = L.stories.filter(s => !s.generic && T[s.id]).map((s) => {
      const r = T[s.id]
      const first = r[1]
      let t1 = r[0]
      for (let k = 2; k < r.length; k += 2) t1 = Math.max(t1, r[0] + r[k])
      return { id: s.id, issue: s.issue, el: s.el, t0: r[0] + r[2], t1, n: (r.length - 1) / 2, slot: SLOT[DD.outlets[first]?.group] ?? 0 }
    })
    const topics = issues.map((name, k) => {
      const mine = stories.filter(s => s.issue === k)
      return { k, name, stories: mine, n: mine.reduce((a, s) => a + s.n, 0), daily: H.issueDaily[k].map(v => v ?? 0) }
    }).filter(t => t.n > 0).sort((a, b) => b.n - a.n)
    const total = topics.reduce((a, t) => a + t.n, 0)
    const T0 = Date.UTC(2026, 9, 13, 21) / 60000, T1 = Date.UTC(2026, 9, 27, 22) / 60000
    const hash = n => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x) }
    const pct = v => `${(v * 100).toFixed(1).replace('.', ',')}%`

    // The page: the old web, the Sankey and the lines go; the trends card stays on the left. The Plegma takes the right.
    for (const s of ['.media-map-web', '.topics-under']) document.querySelectorAll(s).forEach(e => (e.style.visibility = 'hidden'))
    document.querySelectorAll('.dcard').forEach((c) => { if (!c.classList.contains('topic-trends') && !c.closest('.topic-trends')) c.style.visibility = 'hidden' })
    document.querySelectorAll('canvas').forEach(c => (c.style.visibility = 'hidden'))
    const trend = document.querySelector('.topic-trends')?.getBoundingClientRect()
    const date = document.querySelector('.topics-date')
    const X0 = (trend?.right ?? 540) + 48, X1 = innerWidth - 40, Y0 = 150, Y1 = innerHeight - 28
    if (date) { const r = date.getBoundingClientRect(); date.style.transform = `translate(${X1 - r.right}px, 0)` }
    const css = getComputedStyle(document.documentElement), V = n => css.getPropertyValue(n).trim()
    const ink = V('--text-primary') || '#2b2b29', mute = V('--text-secondary') || '#6f6f6b', paper = V('--surface-page') || '#f6f4ef'
    const NS = 'http://www.w3.org/2000/svg'
    const svg = document.createElementNS(NS, 'svg')
    svg.setAttribute('width', innerWidth); svg.setAttribute('height', innerHeight)
    svg.style.cssText = `position:fixed;left:0;top:0;pointer-events:none;z-index:5;font-family:${getComputedStyle(document.body).fontFamily}`
    document.body.appendChild(svg)
    const el = (n, a, txt) => { const e = document.createElementNS(NS, n); for (const q in a) e.setAttribute(q, a[q]); if (txt != null) e.textContent = txt; svg.appendChild(e); return e }
    const smooth = (P) => {
      let d = `M${P[0][0]},${P[0][1]}`
      for (let i = 0; i < P.length - 1; i++) {
        const p0 = P[i - 1] ?? P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] ?? p2
        d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`
      }
      return d
    }
    const node = (x, y, r, slot, filled) => el('circle', { cx: x, cy: y, r, fill: filled ? col(slot) : paper, stroke: col(slot), 'stroke-width': 1.1, 'fill-opacity': filled ? 0.9 : 1 })
    const title = (x, y, text, size = 11.5, weight = 500, anchor = 'start', fill = ink, opacity = 1) => el('text', { x, y, 'font-size': size, 'font-weight': weight, 'text-anchor': anchor, fill, opacity, 'dominant-baseline': 'middle' }, text)
    const cap = (txt) => title(X0, Y1 + 14, txt, 11, 400, 'start', mute)

    if (opt === 'A') {
      const LABEL = 230, COUNT = 56
      const xs = t => X0 + LABEL + ((t - T0) / (T1 - T0)) * (X1 - X0 - LABEL - COUNT)
      const rowH = (Y1 - Y0 - 22) / topics.length
      const peak = Math.max(...topics.flatMap(t => t.daily))
      // days
      for (let d = 0; d <= 14; d++) {
        const x = xs(T0 + d * 1440)
        el('line', { x1: x, x2: x, y1: Y0, y2: Y1 - 18, stroke: mute, 'stroke-opacity': 0.12 })
        if (d < 14) title(x + (xs(T0 + 1440) - xs(T0)) / 2, Y1 - 8, `${14 + d} Οκτ`, 10.5, 400, 'middle', mute)
      }
      const top = Math.max(...stories.map(s => s.n))
      topics.forEach((tp, i) => {
        const y = Y0 + rowH * (i + 0.5)
        // the daily wave (articles per day), a soft band above the lane
        const P = tp.daily.map((v, d) => [xs(T0 + (d + 0.5) * 1440), y - Math.sqrt(v / peak) * rowH * 0.95])
        const d = `${smooth([[xs(T0), y], ...P, [xs(T1), y]])} L${xs(T1)},${y} L${xs(T0)},${y} Z`
        el('path', { d, fill: mute, 'fill-opacity': 0.1 })
        el('line', { x1: xs(T0), x2: xs(T1), y1: y, y2: y, stroke: mute, 'stroke-opacity': 0.35, 'stroke-width': 0.8 })
        for (const s of tp.stories.sort((a, b) => b.n - a.n)) node(xs(s.t0), y + (hash(s.id) - 0.5) * rowH * 0.35, 1.2 + 4.2 * Math.sqrt(s.n / top), s.slot, s.n >= 40)
        title(X0 + LABEL - 12, y, tp.name.length > 34 ? `${tp.name.slice(0, 33)}…` : tp.name, 11, i < 10 ? 600 : 400, 'end', i < 10 ? ink : mute)
        title(X1 - COUNT + 10, y, pct(tp.n / total), 10.5, 400, 'start', mute)
      })
      cap('Κάθε λωρίδα ένα θέμα· το κύμα τα άρθρα της ημέρας, κάθε κόμβος μια ιστορία στην ώρα του πρώτου της άρθρου, στο χρώμα του ομίλου που την ξεκίνησε (γεμάτος: 40+ άρθρα).')
    }

    if (opt === 'B') {
      const byIssue = new Map(stories.map(s => [s.id, s.issue]))
      const pair = new Map()
      for (const s of stories) for (const [o] of R[s.id] ?? []) {
        const k2 = byIssue.get(o)
        if (k2 === undefined || k2 === s.issue) continue
        const key = s.issue < k2 ? `${s.issue}|${k2}` : `${k2}|${s.issue}`
        pair.set(key, (pair.get(key) ?? 0) + 1)
      }
      const W = X1 - X0, Hh = Y1 - Y0 - 20, cx = X0 + W / 2, cy = Y0 + Hh / 2
      const rad = t => 4 + 14 * Math.sqrt(t.n / topics[0].n)
      const at = new Map(topics.map((t, i) => { const a = i * 2.39996; const r = 40 + 14 * Math.sqrt(i) * 6; return [t.k, { x: cx + Math.cos(a) * r * 1.6, y: cy + Math.sin(a) * r * 0.8, r: rad(t) + 34 }] }))
      const links = [...pair].map(([k, n]) => { const [a, c] = k.split('|').map(Number); return { a, c, n } }).filter(l => at.has(l.a) && at.has(l.c))
      for (let it = 0; it < 600; it++) {
        const f = new Map([...at.keys()].map(k => [k, { x: 0, y: 0 }]))
        const keys = [...at.keys()]
        for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) {
          const A = at.get(keys[i]), B = at.get(keys[j])
          let dx = A.x - B.x, dy = A.y - B.y; const d = Math.max(1, Math.hypot(dx, dy)); const want = A.r + B.r + 8
          if (d < want * 1.6) { const k = (want * 1.6 - d) / d * 0.08; f.get(keys[i]).x += dx * k; f.get(keys[i]).y += dy * k; f.get(keys[j]).x -= dx * k; f.get(keys[j]).y -= dy * k }
        }
        for (const l of links) {
          const A = at.get(l.a), B = at.get(l.c); const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy); const want = A.r + B.r + 10
          const k = (d - want) / d * 0.004 * Math.min(8, Math.log2(1 + l.n))
          f.get(l.a).x += dx * k; f.get(l.a).y += dy * k; f.get(l.c).x -= dx * k; f.get(l.c).y -= dy * k
        }
        for (const [k, v] of at) { const g = f.get(k); v.x += g.x + (cx - v.x) * 0.006; v.y += g.y + (cy - v.y) * 0.012; v.x = Math.min(X1 - v.r, Math.max(X0 + v.r, v.x)); v.y = Math.min(Y1 - 30 - v.r, Math.max(Y0 + v.r, v.y)) }
      }
      for (const l of links) {
        if (l.n < 2) continue
        const A = at.get(l.a), B = at.get(l.c), mx = (A.x + B.x) / 2 + (A.y - B.y) * 0.15, my = (A.y + B.y) / 2 + (B.x - A.x) * 0.15
        el('path', { d: `M${A.x},${A.y} Q${mx},${my} ${B.x},${B.y}`, fill: 'none', stroke: mute, 'stroke-opacity': Math.min(0.55, 0.1 + l.n / 60), 'stroke-width': Math.min(3, 0.6 + l.n / 20) })
      }
      const top = Math.max(...stories.map(s => s.n))
      topics.forEach((tp, i) => {
        const c = at.get(tp.k), r0 = rad(tp)
        for (const s of tp.stories) {
          const a = hash(s.id) * Math.PI * 2, d = r0 + 5 + Math.sqrt(hash(s.id + 7)) * 30
          node(c.x + Math.cos(a) * d, c.y + Math.sin(a) * d, 1 + 3 * Math.sqrt(s.n / top), s.slot, false)
        }
        el('circle', { cx: c.x, cy: c.y, r: r0 * 2.4, fill: ink, 'fill-opacity': 0.06 })
        el('circle', { cx: c.x, cy: c.y, r: r0, fill: ink, 'fill-opacity': 0.8 })
        tp.label = { x: c.x, y: c.y - r0 - 10, i }
      })
      for (const tp of topics.slice(0, 16)) {
        const { x, y, i } = tp.label
        const txt = tp.name.length > 28 ? `${tp.name.slice(0, 27)}…` : tp.name
        el('rect', { x: x - txt.length * 3 - 4, y: y - 8, width: txt.length * 6 + 8, height: 16, rx: 3, fill: paper, 'fill-opacity': 0.82 })
        title(x, y, txt, i < 8 ? 11.5 : 10.5, i < 8 ? 600 : 400, 'middle', i < 8 ? ink : mute)
      }
      cap('Κάθε κύκλος ένα θέμα (μέγεθος: άρθρα), γύρω του οι ιστορίες του· οι γραμμές ενώνουν θέματα με ιστορίες για το ίδιο πράγμα (2+ συνδέσεις).')
    }

    if (opt === 'C') {
      const W = X1 - X0, Hh = Y1 - Y0 - 24, cx = X0 + W / 2, cy = Y0 + Hh / 2
      const scale = Math.sqrt((W * Hh * 0.5) / topics.reduce((a, t) => a + Math.PI * t.n, 0))
      const placed = []
      for (const tp of topics) {
        const r = Math.max(9, Math.sqrt(tp.n) * scale)
        let best = null
        for (let s = 0; s < 6000 && !best; s++) {
          const a = s * 0.21, d = 1.6 * s ** 0.62
          const x = cx + Math.cos(a) * d * 1.55, y = cy + Math.sin(a) * d * 0.85
          if (x - r < X0 || x + r > X1 || y - r < Y0 || y + r > Y1 - 24) continue
          if (placed.every(q => Math.hypot(q.x - x, q.y - y) >= q.r + r + 6)) best = { x, y, r, tp }
        }
        if (best) placed.push(best)
      }
      for (const { x, y, r, tp } of placed) {
        el('circle', { cx: x, cy: y, r, fill: mute, 'fill-opacity': 0.05, stroke: mute, 'stroke-opacity': 0.35 })
        const list = tp.stories.slice().sort((a, b) => b.n - a.n)
        const big = Math.max(...list.map(s => s.n))
        list.forEach((s, i) => {
          const a = i * 2.39996, d = (r - 5) * Math.sqrt((i + 0.5) / list.length)
          node(x + Math.cos(a) * d, y + Math.sin(a) * d, Math.max(1, Math.min(r / 5, 1 + (r / 7) * Math.sqrt(s.n / big))), s.slot, s.n >= 40)
        })
        if (r > 34) {
          const words = tp.name.length > 26 ? `${tp.name.slice(0, 25)}…` : tp.name
          el('rect', { x: x - words.length * 3.1 - 5, y: y - 9, width: words.length * 6.2 + 10, height: 30, rx: 4, fill: paper, 'fill-opacity': 0.85 })
          title(x, y, words, 11, 600, 'middle', ink)
          title(x, y + 13, pct(tp.n / total), 10, 400, 'middle', mute)
        }
      }
      cap('Κάθε φυσαλίδα ένα θέμα (μέγεθος: άρθρα), γεμάτη με τις ιστορίες του, οι μεγαλύτερες στη μέση, στο χρώμα του ομίλου που τις ξεκίνησε (γεμάτες: 40+ άρθρα).')
    }
  }, opt)
  await p.waitForTimeout(300)
  await p.screenshot({ path: `${out}/option-${opt}.png` })
  console.log(opt, errs.slice(0, 3))
  await p.close()
}
await b.close()
