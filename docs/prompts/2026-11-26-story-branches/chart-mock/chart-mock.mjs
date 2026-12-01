// Mock for #219/#220 on the real story page: the time chart redrawn by step, the switch line/groups/outlets, a pick that lights the dots. Scratch only.
// node chart-mock.mjs <outdir> <width> <id> <modes comma: line,line-pick,groups-pick,outlets-pick>
import { createRequire } from 'node:module'
const require = createRequire('/home/zafnitlab/Documents/apotypos-demo-redesign/web/package.json')
const { chromium } = require('playwright-core')
const [out, w, id, modes = 'line,line-pick,groups-pick,outlets-pick'] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1237/chrome-linux64/chrome' })
const ctx = await b.newContext({ viewport: { width: +w, height: +w > 1500 ? 1080 : 900 } })
// The stage lights nodes by a time range when window.__pick is set (only in this browser; the file on disk is not touched).
await ctx.route(/stage-articles\.ts/, async route => {
  const res = await route.fetch(); let body = await res.text()
  const a = body.replace(/matchesHighlight\(list\[k\],\s*h\)/, '(window.__pick ? (list[k].time >= window.__pick[0] && list[k].time <= window.__pick[1]) : matchesHighlight(list[k], h))')
    .replace(/const key = `\$\{s\.id\}\|/, 'const key = `${window.__pick}|${s.id}|')
  if (a === body) console.log('PATCH FAILED')
  await route.fulfill({ response: res, body: a })
})
for (const mode of modes.split(',')) {
  const p = await ctx.newPage(); const errs = []
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()))
  await p.goto(`http://localhost:3100/story?id=${id}`, { waitUntil: 'networkidle', timeout: 60000 })
  await p.waitForTimeout(4500)
  const info = await p.evaluate(({ mode }) => {
    const plegma = document.querySelector('#__nuxt').__vue_app__.config.globalProperties.$pinia._s.get('plegma')
    const arts = plegma.articles.map(a => ({ ...a }))
    const athens = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Athens', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    const local = m => { const q = Object.fromEntries(athens.formatToParts(new Date(m * 60000)).map(x => [x.type, x.value])); return Date.UTC(+q.year, +q.month - 1, +q.day, +q.hour, +q.minute) / 60000 }
    arts.forEach(a => { a.L = local(a.time) })
    const L0 = arts[0].L, L1 = arts[arts.length - 1].L
    // The step: the smallest of 10 min, 30 min, 1 h, 1 day that gives 96 steps or fewer from the first article to the last.
    const step = [10, 30, 60, 1440].find(s => Math.floor(L1 / s) - Math.floor(L0 / s) + 1 <= 96) ?? 1440
    const b0 = Math.floor(L0 / step), nb = Math.floor(L1 / step) - b0 + 1
    const bins = Array.from({ length: nb }, (_, k) => ({ k, from: (b0 + k) * step, arts: [] }))
    arts.forEach(a => bins[Math.floor(a.L / step) - b0].arts.push(a))
    const MON = ['Ιαν', 'Φεβ', 'Μαρ', 'Απρ', 'Μαΐ', 'Ιουν', 'Ιουλ', 'Αυγ', 'Σεπ', 'Οκτ', 'Νοε', 'Δεκ']
    const two = n => String(n).padStart(2, '0')
    const dd = m => { const d = new Date(m * 60000); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]}` }
    const hm = m => { const d = new Date(m * 60000); return `${two(d.getUTCHours())}:${two(d.getUTCMinutes())}` }
    const pick = mode.endsWith('-pick') ? bins.reduce((a, q) => (q.arts.length > a.arts.length ? q : a)) : null
    // the chart, in the place and size of the one the card draws
    const card = document.querySelector('.card-days'), old = card.querySelector('svg.chart'), W = +old.getAttribute('width'), H = +old.getAttribute('height')
    const pad = { top: 10, right: 12, bottom: 24, left: 44 }, pw = W - pad.left - pad.right, ph = H - pad.top - pad.bottom
    const peak = Math.max(...bins.map(q => q.arts.length), 1)
    const nice = r => { const p = 10 ** Math.floor(Math.log10(r || 1)); return [1, 2, 2.5, 5, 10].map(m => m * p).find(s => s >= r) ?? p * 10 }
    const ts = nice(peak / 4), yMax = Math.ceil(peak / ts) * ts
    const bars = mode.startsWith('groups') || mode.startsWith('outlets')
    const slotW = pw / nb, X = k => pad.left + (bars ? (k + 0.5) * slotW : (k / Math.max(nb - 1, 1)) * pw), Y = v => pad.top + ph - (v / yMax) * ph
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg')
    svg.setAttribute('class', 'chart'); svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', `0 0 ${W} ${H}`)
    const el = (n, a, txt) => { const e = document.createElementNS(NS, n); for (const q in a) e.setAttribute(q, a[q]); if (txt != null) e.textContent = txt; svg.appendChild(e); return e }
    for (let v = 0; v <= yMax; v += ts) { el('line', { class: 'grid-line', x1: pad.left, x2: W - pad.right, y1: Y(v), y2: Y(v) }); el('text', { x: pad.left - 6, y: Y(v) + 4, 'text-anchor': 'end' }, String(v)) }
    // x labels: at least 72 px apart; a new day writes its date, else the clock
    const every = Math.max(1, Math.ceil(72 / (pw / Math.max(nb - 1, 1))))
    let lastDay = ''
    for (let k = 0; k < nb; k += every) { const m = bins[k].from, d = dd(m), txt = step >= 1440 ? d : d !== lastDay ? `${d}, ${hm(m)}` : hm(m); lastDay = d; el('text', { x: X(k), y: H - 6, 'text-anchor': 'middle' }, txt) }
    if (pick) el('rect', { class: 'line-band', x: X(pick.k) - (bars ? slotW / 2 : Math.max(3, pw / Math.max(nb - 1, 1)) / 2), y: pad.top, width: bars ? slotW : Math.max(3, pw / Math.max(nb - 1, 1)), height: ph })
    if (!bars) {
      // monotone curve through the counts (Fritsch–Carlson), as the app's smoothPath
      const P = bins.map(q => [X(q.k), Y(q.arts.length)]), n = P.length, d = [], m = []
      for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0] || 1))
      for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] ?? 0 : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2)
      let path = `M${P[0][0]},${P[0][1]}`
      for (let i = 0; i < n - 1; i++) { const h = (P[i + 1][0] - P[i][0]) / 3; path += ` C${P[i][0] + h},${P[i][1] + m[i] * h} ${P[i + 1][0] - h},${P[i + 1][1] - m[i + 1] * h} ${P[i + 1][0]},${P[i + 1][1]}` }
      el('path', { class: 'line-series', d: path, stroke: 'var(--cat-1)', 'stroke-width': 1.5, fill: 'none' })
      if (pick) el('circle', { cx: X(pick.k), cy: Y(pick.arts.length), r: 4, fill: 'var(--cat-1)', stroke: 'var(--surface-page)', 'stroke-width': 1.5 })
    } else {
      // stacked columns: by group (largest group at the bottom) or by outlet (in the color of its group, the outlets of a group together)
      const byGroup = new Map(); arts.forEach(a => byGroup.set(a.group ?? '-', (byGroup.get(a.group ?? '-') ?? 0) + 1))
      const gOrder = [...byGroup.entries()].sort((p, q) => q[1] - p[1]).map(x => x[0])
      const colw = Math.min(18, Math.max(2, slotW * 0.72))
      bins.forEach(q => {
        const key = mode.startsWith('groups') ? a => a.group ?? '-' : a => `${gOrder.indexOf(a.group ?? '-')}|${a.outlet}`
        const parts = new Map(); q.arts.forEach(a => { const k = key(a); const r = parts.get(k) ?? { n: 0, slot: a.slot }; r.n++; parts.set(k, r) })
        const list = [...parts.entries()].sort((p, r) => mode.startsWith('groups') ? gOrder.indexOf(p[0]) - gOrder.indexOf(r[0]) : p[0].localeCompare(r[0], 'en', { numeric: true }))
        let acc = 0
        list.forEach(([, r]) => { const y1 = Y(acc), y0 = Y(acc + r.n); acc += r.n
          el('rect', { x: X(q.k) - colw / 2, y: y0, width: colw, height: Math.max(0.5, y1 - y0 - (list.length > 1 ? 1 : 0)), fill: r.slot > 0 ? `var(--cat-${r.slot})` : 'var(--text-tertiary, #9a9a9f)', opacity: pick && pick !== q ? 0.35 : 0.85 }) })
      })
    }
    old.replaceWith(svg)
    // the switch in the head of the card, the app's rectangular buttons (as Κλαδιά | Σύννεφα), smaller
    const tools = card.querySelector('.dcard-tools'), sw = document.querySelector('.orbit-ring-tabs.is-spread').cloneNode(true)
    sw.classList.remove('is-spread'); sw.style.cssText = 'position:static;margin-right:8px'
    ;[...sw.querySelectorAll('button')].slice(2).forEach(x => x.remove())
    const btns = [...sw.querySelectorAll('button')]; btns.push(btns[1].cloneNode(true)); sw.appendChild(btns[2])
    const want = mode.startsWith('groups') ? 1 : mode.startsWith('outlets') ? 2 : 0
    btns.forEach((x, i) => { x.textContent = ['Γραμμή', 'Όμιλοι', 'Μέσα'][i]; x.setAttribute('aria-pressed', String(i === want)); x.style.minHeight = '24px'; x.style.fontSize = '12px'; x.style.padding = '0 10px' })
    tools.prepend(sw); tools.style.display = 'flex'; tools.style.alignItems = 'center'
    // the pick lights the dots of its articles on the web
    if (pick) { window.__pick = [Math.min(...pick.arts.map(a => a.time)), Math.max(...pick.arts.map(a => a.time))]; plegma.setHighlight({ group: '__pick' }) }
    return { step, steps: nb, pick: pick ? { at: pick.from, n: pick.arts.length, label: step >= 1440 ? dd(pick.from) : `${dd(pick.from)} ${hm(pick.from)}` } : null }
  }, { mode })
  await p.waitForTimeout(1200)
  await p.screenshot({ path: `${out}/${id}-${w}-${mode}.png` })
  console.log(id, w, mode, JSON.stringify(info), errs.length ? 'ERR ' + errs.slice(0, 2).join(' | ').slice(0, 300) : 'ok')
  await p.close()
}
await b.close()
