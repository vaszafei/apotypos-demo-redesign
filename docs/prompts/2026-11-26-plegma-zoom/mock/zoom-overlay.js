// Mock for #222: the Κλαδιά web of a story (as mock3.mjs H) drawn over the real story page, with a zoom.
// Paste into the console of http://localhost:3100/story?id=529 and run  __zoomMock('A')  or  __zoomMock('B').
// A: continuous zoom at the pointer (wheel / pinch), eased ~200 ms.  B: three levels; one wheel gesture glides to the next level.
// M: a mouse notch goes one level (notches during a glide add up); a trackpad or pinch zooms smoothly and, when the fingers stop, settles on the next level the way it went.
// All: drag to pan (with a little inertia), double-click goes back to the whole web, the zoom never goes farther out than the whole web.
window.__zoomMock = async (opt = 'A') => {
  document.getElementById('zm-svg')?.remove(); window.__zm?.stop?.()
  const id = +new URLSearchParams(location.search).get('id')
  const [SD, ST] = await Promise.all(['/data/storyDetail.json', '/data/stories.json'].map(u => fetch(u).then(r => r.json())))
  const hh = n => { const x = Math.sin(n * 78.233) * 43758.5453; return x - Math.floor(x) }
  const row = SD.stories.find(r => r.id === id), arts0 = []
  for (let i = 0; i < row.t.length; i += 3) { const o = SD.outlets[row.t[i]]; for (let q = 0; q < row.t[i + 2]; q++) arts0.push({ id: id * 100000 + i * 100 + q, outlet: o.name, group: o.group, day: SD.dates[row.t[i + 1]] }) }
  const byDay = {}; arts0.forEach(a => (byDay[a.day] ||= []).push(a))
  Object.values(byDay).forEach(l => { l.sort((p, q) => hh(p.id) - hh(q.id)); l.forEach((a, k) => { const m = 4 * 60 + Math.round((k + 0.5) / l.length * 16 * 60); a.pub = `${a.day} ${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}:00` }) })
  const story = { id, arts: arts0, firstDayOutlets: new Set(byDay[Object.keys(byDay).sort()[0]].map(a => a.outlet)).size }

  document.querySelector('.plegma-nodes-note').textContent = 'Αριστερά η μέρα που ξεκίνησε η ιστορία. Κάθε κόμβος είναι ένα άρθρο, κάθε κλαδί ένας όμιλος· οι μέρες με πολλά άρθρα παίρνουν περισσότερο χώρο.'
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
  const A = story.arts.map(a => ({ ...a, t: +new Date(a.pub.replace(' ', 'T') + 'Z') })).sort((x, y) => x.t - y.t)
  const N = A.length, t0 = A[0].t
  const loc = t => new Date(t + (t < Date.UTC(2026, 9, 25, 1) ? 3 : 2) * 3600e3)
  const MON = ['Ιαν', 'Φεβ', 'Μαρ', 'Απρ', 'Μαΐ', 'Ιουν', 'Ιουλ', 'Αυγ', 'Σεπ', 'Οκτ', 'Νοε', 'Δεκ'], day = t => `${loc(t).getUTCDate()} ${MON[loc(t).getUTCMonth()]}`
  const dayN = t => Math.floor((+loc(t)) / 86400e3), lagTxt = t => { const d = dayN(t) - dayN(t0); return d ? `+${d} μ.` : 'ίδια μέρα' }
  A.forEach((a, i) => { a.i = i; a.lag = (a.t - t0) / 60000; a.gk = a.group || '-' })
  const groups = [...new Set(A.map(a => a.gk))].map(g => ({ g, name: g === '-' ? null : g, arts: A.filter(a => a.gk === g && a.i > 0) })).filter(g => g.arts.length)

  // The switch on the left of the map cell, as the user chose on 26 Nov (Κλαδιά pressed).
  const rt = document.querySelector('.orbit-ring-tabs')
  if (!document.getElementById('zm-switch')) {
    const sw = rt.cloneNode(true); sw.id = 'zm-switch'
    ;[...sw.querySelectorAll('button')].forEach((b, n) => { b.textContent = ['Κλαδιά', 'Σύννεφα', 'Κύκλος'][n]; b.setAttribute('aria-pressed', n === 0) })
    rt.parentNode.insertBefore(sw, rt.nextSibling)
    sw.style.cssText = `position:fixed;left:${X0 - 8}px;top:${tabs.top}px;transform:none;margin:0;z-index:6`
  }
  rt.style.display = 'none'
  document.querySelectorAll('.plegma-canvas-focus').forEach(c => c.style.visibility = 'hidden')

  // ---------- the layout of Κλαδιά (mock3.mjs H), in world units = screen px at zoom 1
  const relax = (list, min, steps, fix) => { for (let s = 0; s < steps; s++) { const cl = new Map(), key = (x, y) => `${Math.floor(x / min)},${Math.floor(y / min)}`
    list.forEach(a => { const q = key(a.x, a.y); (cl.get(q) || cl.set(q, []).get(q)).push(a) })
    list.forEach(a => { const cx = Math.floor(a.x / min), cy = Math.floor(a.y / min)
      for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) (cl.get(`${cx + ox},${cy + oy}`) || []).forEach(c => { if (c.i <= a.i) return
        const dx = a.x - c.x, dy = a.y - c.y, d = Math.hypot(dx, dy) || 0.1; if (d < min) { const f = (min - d) / d * 0.4; fix(a, dx * f, dy * f); fix(c, -dx * f, -dy * f) } }) }) } }
  const R = N > 400 ? 2.3 : N > 100 ? 3.4 : 4.4
  const edges = []
  const lastLag = A[N - 1].lag || 1, HUB = 64, endRoom = 172
  const ax0 = X0 + 70, ax1 = X1 - endRoom, mix = 0.55
  const pts = A.map((a, i) => [a.lag, mix * (i / (N - 1)) + (1 - mix) * (a.lag / lastLag)])
  const u = m => { let i = 1; while (i < N - 1 && pts[i][0] < m) i++; const [p0, q0] = pts[i - 1], [p1, q1] = pts[i]; return p1 === p0 ? q1 : q0 + (q1 - q0) * Math.min(1, Math.max(0, (m - p0) / (p1 - p0))) }
  const xOf = m => m <= 0 ? ax0 : ax0 + HUB + (ax1 - ax0 - HUB) * u(m)
  const mid = (Y0 + Y1) / 2
  const order = [...groups].sort((p, q) => q.arts.length - p.arts.length), slots = []
  order.forEach((g, q) => q % 2 ? slots.push(g) : slots.unshift(g))
  const wt = g => Math.sqrt(g.arts.length) + 1.1, tot = slots.reduce((s, g) => s + wt(g), 0)
  let at = 0
  slots.forEach((g, q) => { const h = wt(g) / tot; g.home = (at + h / 2 - 0.5) * (H - 24); g.band = Math.min(h * (H - 24) * 0.95, 190); at += h; g.ph = hash(q + 3) * 6.28 })
  slots.forEach(g => {
    g.yAt = x => { const s = (x - ax0) / (ax1 - ax0); const open = 1 - Math.exp(-s * 5.5); return mid + g.home * open + Math.sin(s * 5.2 + g.ph) * 21 * open }
    g.arts.forEach(a => { a.tx = xOf(a.lag); a.x = a.tx; a.y = g.yAt(a.x) + (hash(a.id) - 0.5) * g.band * (0.45 + 0.75 * Math.min(1, (a.x - ax0) / (ax1 - ax0) * 2.5)) })
  })
  A[0].x = ax0; A[0].y = mid
  relax(A.slice(1), R * 2 + (N > 400 ? 2.2 : 4), 70, (a, dx, dy) => { a.x += dx * 0.4; a.y += dy; a.x += (a.tx - a.x) * 0.05; a.y = Math.min(Y1 - 6, Math.max(Y0 + 4, a.y)) })
  slots.forEach(g => g.arts.forEach((a, q) => { let best = A[0], bd = 1e9; for (let j = Math.max(0, q - 30); j < q; j++) { const c = g.arts[j], d = Math.hypot(a.x - c.x, (a.y - c.y) * 1.15); if (d < bd && c.x <= a.x + 2) { bd = d; best = c } } edges.push([a, best]) }))
  slots.forEach(g => { g.end = g.arts[g.arts.length - 1] })
  // Day boundaries inside the story, for the axis.
  const off = +loc(t0) - t0, L0 = loc(t0), base = Date.UTC(L0.getUTCFullYear(), L0.getUTCMonth(), L0.getUTCDate())
  const dayTicks = []
  for (let d = 1; d < 70; d++) { const t = base + d * 86400e3 - off, m = (t - t0) / 60000; if (m > 0 && m < lastLag) dayTicks.push({ wx: xOf(m), txt: day(t), n: A.filter(a => day(a.t) === day(t)).length }) }
  dayTicks.sort((p, q) => q.n - p.n)

  // ---------- drawing
  const NS = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(NS, 'svg'); svg.id = 'zm-svg'
  svg.setAttribute('width', innerWidth); svg.setAttribute('height', innerHeight)
  const stR = document.querySelector('.plegma-stage').getBoundingClientRect()
  svg.style.cssText = `position:absolute;left:${-stR.left}px;top:${-stR.top}px;pointer-events:none;font-family:${getComputedStyle(document.body).fontFamily}`
  const mk = (n, a, parent = svg) => { const e = document.createElementNS(NS, n); for (const q in a) e.setAttribute(q, a[q]); parent.appendChild(e); return e }
  svg.innerHTML = `<defs><filter id="zm-feather" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter><mask id="zm-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${innerWidth}" height="${innerHeight}"><rect width="${innerWidth}" height="${innerHeight}" fill="#4a4a4a"/><rect x="${cell.left}" y="${Y0 - 24}" width="${cell.width}" height="${Y1 - Y0 + 52}" fill="#fff" filter="url(#zm-feather)"/></mask></defs>`
  const gW = mk('g', { mask: 'url(#zm-mask)' }), gE = mk('g', {}, gW), gN = mk('g', {}, gW), gL = mk('g', {})
  const bow = a => (hash(a.id + 5) - 0.5) * 0.5
  const ePaths = edges.map(([a]) => mk('path', { fill: 'none', style: `stroke:${col(a.group)}`, 'stroke-width': 1, opacity: 0.55 }, gE))
  const nodes = A.slice(1).map(a => [mk('circle', { fill: paper }, gN), mk('circle', { fill: 'none', style: `stroke:${col(a.group)}`, 'stroke-width': 1.5 }, gN)])
  const O = A[0], oc = [mk('circle', { fill: ink, opacity: 0.06 }, gN), mk('circle', { fill: 'none', stroke: mute, 'stroke-width': 1 }, gN), mk('circle', { fill: '#6f6f72' }, gN)]
  document.querySelector('.plegma-stage').appendChild(svg)

  // ---------- camera: screen = (world - cam) * z + C. At z = 1 the camera is `home` and the page looks as it does today.
  const C = { x: (X0 + X1) / 2, y: (Y0 + Y1) / 2 }, home = { ...C }
  const Z_MAX = 7, LEVELS = [1, 2.4, 5]
  let z = 1, zt = 1, cam = { ...home }
  let anchor = { ...C }, anchorW = { ...home }
  const toWorld = p => ({ x: (p.x - C.x) / z + cam.x, y: (p.y - C.y) / z + cam.y })
  const S = p => ({ x: (p.x - cam.x) * z + C.x, y: (p.y - cam.y) * z + C.y })
  // The viewport never leaves the whole web's framing: at z = 1 the camera is home, deeper it may move as far as the edge of that framing.
  const clampCam = () => {
    const mx = W / 2 * (1 - 1 / z) + 40 * (z - 1) / z, my = H / 2 * (1 - 1 / z) + 40 * (z - 1) / z
    const cx = Math.min(home.x + mx, Math.max(home.x - mx, cam.x)), cy = Math.min(home.y + my, Math.max(home.y - my, cam.y))
    anchorW.x += cx - cam.x; anchorW.y += cy - cam.y; cam.x = cx; cam.y = cy
  }

  // labels: placed each frame, only where they meet no other (as the stage's drawNames)
  let taken = [], lab = []
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  const name = (x, y, t, o = {}) => {
    const s = o.s || 11.5, tw = t.length * s * 0.54 + (o.dot ? 10 : 0), a = o.a || 'start'
    for (const d of o.fixed ? [0] : [0, 12, -12, 24, -24]) {
      const bx = { x0: (a === 'end' ? x - tw : a === 'middle' ? x - tw / 2 : x) - 2, y0: y + d - s * 0.8, y1: y + d + s * 0.45 }; bx.x1 = bx.x0 + tw + 4
      if (!o.fixed && (bx.x1 > X1 + 4 || bx.x0 < X0 - 6 || bx.y0 < Y0 - 10 || bx.y1 > Y1 + 8 || taken.some(q => bx.x0 < q.x1 && bx.x1 > q.x0 && bx.y0 < q.y1 && bx.y1 > q.y0))) continue
      taken.push(bx)
      if (o.dot) lab.push(`<circle cx="${a === 'end' ? x : x + 3}" cy="${y + d - 4}" r="3.2" style="fill:${o.dot}"/>`)
      lab.push(`<text x="${o.dot ? (a === 'end' ? x - 9 : x + 10) : x}" y="${y + d}" font-size="${s}" fill="${o.c || ink}" text-anchor="${a}" font-weight="${o.w || 400}" paint-order="stroke" stroke="${paper}" stroke-width="3.5" stroke-linejoin="round" opacity="${o.op ?? 1}">${esc(t)}</text>`)
      return true
    }
    return false
  }
  const inView = p => p.x > X0 - 20 && p.x < X1 + 20 && p.y > Y0 - 20 && p.y < Y1 + 20
  // How much the deeper labels show: they fade in over a band of zoom rather than pop.
  const band = (a, b) => Math.min(1, Math.max(0, (z - a) / (b - a)))

  const draw = () => {
    const r = R * Math.pow(z, 0.45), sw = 1.5 * Math.pow(z, 0.15)
    const P = A.map(a => S(a))
    edges.forEach(([a, c], k) => { const p = P[a.i], q = P[c.i], dx = q.x - p.x, dy = q.y - p.y, b = bow(a); ePaths[k].setAttribute('d', `M${p.x},${p.y} Q${(p.x + q.x) / 2 - dy * b},${(p.y + q.y) / 2 + dx * b} ${q.x},${q.y}`) })
    A.slice(1).forEach((a, k) => { const p = P[a.i]; nodes[k][0].setAttribute('cx', p.x); nodes[k][0].setAttribute('cy', p.y); nodes[k][0].setAttribute('r', r + 1.2); nodes[k][1].setAttribute('cx', p.x); nodes[k][1].setAttribute('cy', p.y); nodes[k][1].setAttribute('r', r); nodes[k][1].setAttribute('stroke-width', sw) })
    const po = P[0], oz = Math.pow(z, 0.3); [22, 15.5, 9.5].forEach((rr, k) => { oc[k].setAttribute('cx', po.x); oc[k].setAttribute('cy', po.y); oc[k].setAttribute('r', rr * oz) })
    taken = []; lab = []
    // the axis stays at the bottom of the cell; more days find room as the web opens
    const axisY = Y1 + 16, used = []
    const tick = (x, t, c) => { if (x < X0 + 10 || x > X1 - 10 || used.some(q => Math.abs(q - x) < 52)) return; used.push(x); lab.push(`<line x1="${x}" x2="${x}" y1="${axisY - 18}" y2="${axisY - 12}" stroke="${mute}" opacity="0.5"/>`); name(x, axisY, t, { a: 'middle', c, s: 11, fixed: 1 }) }
    tick(po.x, day(t0), ink)
    dayTicks.forEach(d => tick(S({ x: d.wx, y: 0 }).x, d.txt, ink))
    if (inView(po)) { name(po.x - 22 * oz, po.y - 13, 'Ξεκίνησε', { c: mute, a: 'end', fixed: 1 }); name(po.x - 22 * oz, po.y + 5, story.firstDayOutlets > 1 ? `${story.firstDayOutlets} μέσα` : O.outlet, { w: 600, s: 14, a: 'end', fixed: 1 }); name(po.x - 22 * oz, po.y + 21, day(t0), { c: mute, a: 'end', fixed: 1 }) }
    A.forEach(a => { const p = P[a.i]; if (inView(p)) taken.push({ x0: p.x - r - 2, x1: p.x + r + 2, y0: p.y - r - 1, y1: p.y + r + 1 }) })
    const o2 = band(1.6, 1.9), o3 = band(3.1, 3.4), done = new Set()
    ;[...slots].sort((p, q) => p.arts[0].lag - q.arts[0].lag).slice(0, N < 12 ? 9 : 4).forEach(g => { const a = g.arts[0], p = P[a.i]; if (inView(p) && name(p.x + 4 + r, p.y + (o3 > 0 ? 4 : -7), o3 > 0 ? `${a.outlet} · ${day(a.t)} · ${lagTxt(a.t)}` : `${a.outlet} ${lagTxt(a.t)}`)) done.add(a.i) })
    ;[...slots].sort((p, q) => q.arts.length - p.arts.length).forEach(g => { const p = P[g.end.i]; if (inView(p)) name(p.x + 8 + r, p.y + 4, `${short(g.name)} · ${((g.arts.length + (A[0].gk === g.g ? 1 : 0)) / N * 100).toFixed(1).replace('.', ',')}%`, { dot: col(g.name) }) })
    // deeper: the name of each outlet where it first appears in view, then every article with its outlet and its day
    if (o3 > 0) A.slice(1).forEach(a => { const p = P[a.i]; if (inView(p) && !done.has(a.i) && name(p.x + r + 4, p.y + 4, `${a.outlet} · ${day(a.t)}`, { s: 10.5, op: o3 })) done.add(a.i) })
    if (o2 > 0 && o3 === 0) { const seen = new Set(); A.slice(1).forEach(a => { const p = P[a.i]; if (!inView(p) || seen.has(a.outlet) || done.has(a.i)) return; seen.add(a.outlet); name(p.x + r + 4, p.y + 4, a.outlet, { s: 11, op: o2 }) }) }
    gL.innerHTML = lab.join('')
  }

  // ---------- input
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  let snapAt = 0, startZ = 1, tau = 65, glide = null, drag = null, vel = { x: 0, y: 0 }, lastT = performance.now(), running = true, quietUntil = 0, acc = 0
  const overCard = e => e.target instanceof Element && e.target.closest('.plegma-card, header, nav, aside, button, a, .orbit-ring-tabs, #zm-switch')
  const setAnchor = p => { anchorW = toWorld(p); anchor = { ...p } }
  const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
  // B, and the double-click: a glide to a zoom, the point under the pointer stays (or the camera goes home when the zoom is 1)
  const glideTo = (z1, p, ms = 460) => { setAnchor(p); vel = { x: 0, y: 0 }; glide = { z0: z, z1, t0: performance.now(), ms: reduced ? 0 : ms, a0: { ...anchorW }, toHome: z1 === 1 } ; zt = z1 }
  const onWheel = e => {
    if (overCard(e)) return
    e.preventDefault()
    const p = { x: e.clientX, y: e.clientY }
    const dy = e.deltaY * (e.deltaMode === 1 ? 32 : 1)
    if (opt === 'A' || opt === 'M') {
      // a mouse notch is a large delta (~100), a trackpad or pinch sends many small ones
      const k = e.ctrlKey ? 1 / 60 : Math.abs(dy) >= 50 ? 1 / 320 : 1 / 110
      setAnchor(p); glide = null
      if (opt === 'M' && !e.ctrlKey && Math.abs(dy) >= 50) {
        const from = snapAt ? z : zt
        const next = dy < 0 ? LEVELS.find(l => l > from * 1.05) : [...LEVELS].reverse().find(l => l < from / 1.05)
        snapAt = 0; if (next) { zt = next; tau = 110 }
        return
      }
      if (opt === 'M' && !snapAt) startZ = zt
      zt = opt === 'M' ? Math.min(LEVELS[2] * 1.15, Math.max(0.9, zt * Math.exp(-dy * k))) : Math.min(Z_MAX, Math.max(1, zt * Math.exp(-dy * k)))
      if (opt === 'M') { snapAt = performance.now() + 240; tau = 65 }
      if (reduced) z = zt
    } else {
      const now = performance.now()
      if (now < quietUntil) { quietUntil = now + 160; return }
      acc += dy
      if (Math.abs(acc) < 40) return
      // the next level deeper or farther than the zoom now
      const next = acc < 0 ? LEVELS.find(l => l > z + 0.05) : [...LEVELS].reverse().find(l => l < z - 0.05)
      acc = 0; quietUntil = now + 460 + 160
      if (next) glideTo(next, p)
    }
  }
  const onDown = e => { if (overCard(e) || e.button !== 0) return; e.stopPropagation(); setAnchor({ x: e.clientX, y: e.clientY }); drag = { last: { x: e.clientX, y: e.clientY }, t: performance.now() }; vel = { x: 0, y: 0 }; glide = null; zt = z; document.body.style.cursor = 'grabbing' }
  const onMove = e => {
    if (!overCard(e)) e.stopPropagation()
    if (!drag) { document.body.style.cursor = overCard(e) ? '' : z > 1.01 ? 'grab' : ''; return }
    const now = performance.now(), dt = Math.max(1, now - drag.t)
    vel = { x: 0.7 * vel.x + 0.3 * (e.clientX - drag.last.x) / dt, y: 0.7 * vel.y + 0.3 * (e.clientY - drag.last.y) / dt }
    anchor = { x: e.clientX, y: e.clientY }; drag = { last: { ...anchor }, t: now }
  }
  const onUp = () => { if (!drag) return; if (performance.now() - drag.t > 80) vel = { x: 0, y: 0 }; drag = null; document.body.style.cursor = '' }
  const onDbl = e => { if (overCard(e)) return; glideTo(1, { x: e.clientX, y: e.clientY }, 700) }
  document.addEventListener('wheel', onWheel, { passive: false }); document.addEventListener('pointerdown', onDown); document.addEventListener('pointermove', onMove); addEventListener('pointerup', onUp); document.addEventListener('dblclick', onDbl)

  const frame = now => {
    if (!running) return
    const dt = Math.min(64, now - lastT); lastT = now
    if (opt === 'M' && snapAt && now > snapAt && !drag) {
      snapAt = 0
      const moved = Math.log(zt / startZ)
      const near = l0 => LEVELS.reduce((a, l) => Math.abs(Math.log(l / l0)) < Math.abs(Math.log(a / l0)) ? l : a)
      zt = Math.abs(moved) < 0.1 ? near(startZ)
        : moved > 0 ? (LEVELS.find(l => l >= zt * 0.92 && l > startZ * 1.05) ?? LEVELS[LEVELS.length - 1])
        : ([...LEVELS].reverse().find(l => l <= zt / 0.92 && l < startZ / 1.05) ?? LEVELS[0])
      tau = 110
    }
    if (glide) {
      const t = glide.ms ? Math.min(1, (now - glide.t0) / glide.ms) : 1, e = ease(t)
      z = Math.exp(Math.log(glide.z0) + (Math.log(glide.z1) - Math.log(glide.z0)) * e)
      // going home: the anchor slides to the home framing so the whole web comes back to its place
      if (glide.toHome) { const hw = { x: home.x + (anchor.x - C.x), y: home.y + (anchor.y - C.y) }; anchorW = { x: glide.a0.x + (hw.x - glide.a0.x) * e, y: glide.a0.y + (hw.y - glide.a0.y) * e } }
      if (t >= 1) glide = null
    } else {
      z += (zt - z) * (1 - Math.exp(-dt / tau))
      if (Math.abs(zt - z) < 0.0005) z = zt
    }
    if (!drag && (Math.abs(vel.x) + Math.abs(vel.y) > 0.01)) { anchor.x += vel.x * dt; anchor.y += vel.y * dt; const f = Math.exp(-dt / 220); vel.x *= f; vel.y *= f }
    cam = { x: anchorW.x - (anchor.x - C.x) / z, y: anchorW.y - (anchor.y - C.y) / z }
    clampCam()
    draw()
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
  // for the recording: a point inside the largest branch, and the start of the web
  const big = order[0].arts[Math.floor(order[0].arts.length * 0.35)]
  window.__zm = {
    stop: () => { running = false; document.removeEventListener('wheel', onWheel); document.removeEventListener('pointerdown', onDown); document.removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); document.removeEventListener('dblclick', onDbl) },
    big: () => S(big), start: () => S(A[0]), center: () => ({ ...C }), z: () => z, N
  }
  return { N, W: Math.round(W), H: Math.round(H), groups: groups.length, days: dayTicks.length + 1 }
}
