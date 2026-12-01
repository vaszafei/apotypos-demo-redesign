import fs from 'node:fs'
globalThis.window = { FIXTURES: {} }
await import('/home/zafnitlab/Documents/apotypos-demo-redesign/docs/redesign/prototypes/data/speeches.js')
const rows = window.FIXTURES.speeches.rows
const page = process.argv[2] // overview | topic
const TOPIC = 'Israel–Palestine'
const ALIAS = { 'Russia': 'Russian Federation', 'United States': 'United States of America', 'Turkey': 'Türkiye' }
const by = {}
rows.forEach(r => { by[r.country] ??= { n: r.country, region: r.region, sec: 0, tm: 0, rows: [], atkI: 0, out: {}, gr: null }; const c = by[r.country]; c.sec += r.seconds; c.rows.push(r)
  c.tm += ((r.shares.find(x => x[0] === TOPIC) || [0, 0])[1]) * r.seconds / 60
  r.targets.forEach(([t, k]) => { if (/^Israel/.test(t)) c.atkI += k; const to = ALIAS[t] ?? t; if (to !== r.country) c.out[to] = (c.out[to] || 0) + k })
  if (r.greece.n > 0) { const tn = r.greece.tones; const dom = Object.entries(tn).sort((a, b) => b[1] - a[1])[0][0]; c.gr = { dom, G: r.greece.refers_to.includes('Greece'), C: r.greece.refers_to.includes('Cyprus') } }
})
const names = new Set(Object.keys(by))
const D = Object.values(by).map(c => {
  const top = {}; c.rows.forEach(r => { const k = r.shares[0][0]; top[k] = (top[k] || 0) + 1 })
  const out = Object.entries(c.out).filter(([t]) => names.has(t))
  return { n: c.n, region: c.region, sec: c.sec, tm: +c.tm.toFixed(2), dom: Object.entries(top).sort((a, b) => b[1] - a[1])[0][0], atkI: c.atkI, out, gr: c.gr, sp: c.rows[0].speaker }
})
console.error('attacks on Israel total', D.reduce((t, c) => t + c.atkI, 0), 'leaders', D.filter(c => c.atkI).length, 'edges', D.reduce((t, c) => t + c.out.length, 0))

const img = (f, tab, h) => `<div class="cardimg" data-tab="${tab}" ${h ? `style="max-height:${h}px"` : ''}><img src="card-${f}.png"></div>`
let colA, colB, tabs
if (page === 'overview') {
  tabs = [['themes', 'Θέματα'], ['attacks', 'Επιθέσεις'], ['greece', 'Ελλάδα–Κύπρος']]
  colA = img('sp-0', 'themes') + img('sp-4-n', 'hall', 420)
  colB = img('sp-2', 'attacks') + img('sp-3', 'greece')
} else {
  tabs = [['attacks', 'Επιθέσεις στο Ισραήλ']]
  colA = img('il-0', 'hall', 440) + img('il-7-n', 'hall', 420)
  colB = `<div class="stats">${[1, 2, 3, 4].map(i => `<img src="card-il-${i}.png">`).join('')}</div>` + img('il-6', 'attacks')
}
const regMin = {}; D.forEach(c => regMin[c.region] = (regMin[c.region] || 0) + (page === 'topic' ? c.tm : 0))
const html = `<!doctype html><meta charset=utf-8><style>
@font-face{font-family:Inter;src:url(file:///home/zafnitlab/Documents/apotypos-demo-redesign/docs/redesign/prototypes/assets/fonts/Inter-greek-latin.woff2);font-weight:100 900}
:root{--surface-page:#f6f4ef;--ink:#111;--text-primary:#2f2f2f;--text-secondary:#6b6962;--border:#d9d6cc;--rule:#9a978f}
*{box-sizing:border-box}body{margin:0;width:1918px;height:960px;background:var(--surface-page);font:14px Inter,sans-serif;color:var(--text-primary);position:relative;overflow:hidden}
.hdr{height:64px;border-bottom:1px solid var(--border);display:flex;align-items:center;padding:0 24px;gap:28px;font-size:12px;letter-spacing:.1em;font-weight:600;position:relative;z-index:3;background:var(--surface-page)}
.hdr .logo{font-size:22px;letter-spacing:0;font-weight:400;width:110px}.hdr span.on{color:var(--ink)}.hdr span{color:var(--text-secondary)}
svg{position:absolute;left:0;top:0}
.side{position:absolute;left:0;top:70px;width:200px}
.tabs{position:absolute;left:214px;top:76px;display:flex;gap:6px;z-index:2}.tabs button{height:30px;padding:0 12px;border:1px solid var(--border);border-radius:6px;background:#fff;font:13px Inter;color:var(--text-primary);cursor:pointer}.tabs button.on{background:#34414d;color:#fff;border-color:#34414d;font-weight:600}
.col{position:absolute;top:76px;display:flex;flex-direction:column;gap:12px;height:872px;overflow:hidden}
.a{left:880px;width:566px}.b{left:1466px;width:400px}
.cardimg{overflow:hidden;border-radius:10px;position:relative;flex:none;cursor:pointer;outline:2px solid transparent;transition:outline-color .35s}.cardimg.on{outline-color:var(--ink)}.cardimg img{display:block;width:100%}
.cardimg[style*=max-height]::after{content:"";position:absolute;left:0;right:0;bottom:0;height:34px;background:linear-gradient(transparent,var(--surface-page))}
.stats{display:grid;grid-template-columns:1fr 1fr;gap:12px;flex:none}.stats img{width:100%;display:block}
.chips{position:absolute;left:214px;top:846px;width:660px;display:flex;flex-wrap:wrap;gap:3px;z-index:2}.chip{height:24px;padding:0 6px;white-space:nowrap;border:1px solid var(--border);border-radius:6px;background:transparent;font:11px Inter;display:flex;align-items:center;gap:5px;cursor:pointer;color:var(--text-primary)}.chip i{width:9px;height:9px;border-radius:50%}.chip.on{border-color:var(--ink);font-weight:600}.hint{position:absolute;left:214px;top:908px;width:640px;font-size:12px;color:var(--text-secondary);line-height:1.4;z-index:2}
.lab{font:600 12px Inter;fill:var(--ink);paint-order:stroke;stroke:var(--surface-page);stroke-width:3px;transition:opacity .5s}.lab.sm{font-weight:500;font-size:11px;fill:var(--text-secondary)}
.edge{fill:none;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset .9s cubic-bezier(.4,0,.2,1),opacity .4s}
.edge.in{stroke-dashoffset:0}
#hallg{transition:opacity .6s}
</style>
<div class="hdr"><div class="logo">ΑΠΟΤΥΠΟΣ</div><span>ΑΡΧΙΚΗ</span><span>ΜΕΣΑ</span><span>ΠΡΟΣΩΠΑ</span><span class="on">/ ΑΝΑΛΥΣΕΙΣ</span></div>
<svg id="svg" width="1918" height="960" viewBox="0 0 1918 960"><g id="dust"></g><g id="hallg"></g><g id="edges"></g><g id="dots"></g><g id="labs"></g></svg>
<img class="side" src="side-${page === 'overview' ? 'sp' : 'il'}.png">
<div class="tabs" id="tabs">${tabs.map(([k, t], i) => `<button data-tab="${k}" class="">${t}</button>`).join('')}</div>
<div class="chips" id="chips"></div><div class="hint" id="hint"></div>
<div class="col a">${colA}</div><div class="col b">${colB}</div>
<script>
const PAGE = ${JSON.stringify(page)}, D = ${JSON.stringify(D)}, REGMIN = ${JSON.stringify(regMin)}
const GR = { 'Israel':'Ισραήλ','United States of America':'Η.Π.Α.','Greece':'Ελλάδα','Cyprus':'Κύπρος','State of Palestine':'Παλαιστίνη','Türkiye':'Τουρκία','France':'Γαλλία','Iran':'Ιράν','Russian Federation':'Ρωσία','Jordan':'Ιορδανία','Qatar':'Κατάρ','Morocco':'Μαρόκο','Ukraine':'Ουκρανία','Cuba':'Κούβα','Oman':'Ομάν','Tunisia':'Τυνησία','Maldives':'Μαλδίβες','Belarus':'Λευκορωσία','Serbia':'Σερβία','Argentina':'Αργεντινή' }
const g = n => GR[n] || n
const RG = [['North America','Β. Αμερική','#2a78d6'],['Europe','Ευρώπη','#1baf7a'],['Middle East','Μ. Ανατολή','#eb6834'],['Africa','Αφρική','#eda100'],['Asia-Pacific','Ασία–Ειρηνικός','#6250d6'],['Latin America & Caribbean','Λατ. Αμερική','#e87ba4']]
const col = r => RG.find(x => x[0] === r)[2]
const TOPG = [['Domestic affairs','Εσωτερικά'],['Russia-Ukraine War','Ρωσία–Ουκρανία'],['UN & its reform','ΟΗΕ και μεταρρύθμιση'],['Climate Change','Κλιματική αλλαγή'],['*','Άλλα'],['Artificial Intelligence','Τεχνητή νοημοσύνη'],['Israel–Palestine','Παλαιστίνη–Ισραήλ']]
const LOOSE = location.hash === '#loose'
let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647
const NS = 'http://www.w3.org/2000/svg', el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (p || document.getElementById('svg')).appendChild(e); return e }
const byN = Object.fromEntries(D.map(c => [c.n, c]))
// dust
for (let i = 0; i < 380; i++) el('circle', { cx: (200 + rnd() * 1718).toFixed(0), cy: (66 + rnd() * 890).toFixed(0), r: (0.8 + rnd() * 1.1).toFixed(1), fill: ['#9a978f','#2a78d6','#eb6834','#1baf7a','#eda100','#e87ba4'][Math.floor(rnd() * 6)], opacity: (0.1 + rnd() * 0.16).toFixed(2) }, document.getElementById('dust'))
// hall seats (alphabetical from Morocco)
const KEY = { 'Tanzania':'United Republic of Tanzania','Moldova':'Republic of Moldova','Syria':'Syrian Arab Republic' }, OBS = ['State of Palestine','Holy See']
const mem = D.filter(c => !OBS.includes(c.n)).sort((a, b) => (KEY[a.n] || a.n).localeCompare(KEY[b.n] || b.n, 'en')), mi = mem.findIndex(c => c.n === 'Morocco')
const seq = [...mem.slice(mi), ...mem.slice(0, mi), ...D.filter(c => OBS.includes(c.n))]
const HC = { x: 542, y: 700, A: 58, ROWS: 7 }, rr = i => 70 + i * 35, sumr = [0,1,2,3,4,5,6].map(rr).reduce((a, b) => a + b, 0)
const pol = (a, r, cx = HC.x, cy = HC.y) => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)]
const hall = {}; { let left = seq.length, idx = 0; const GAP = 6, usable = 2 * HC.A - 2 * GAP
  for (let i = 0; i < HC.ROWS; i++) { const n = i === HC.ROWS - 1 ? left : Math.round(seq.length * rr(i) / sumr); left -= n
    for (let k = 0; k < n; k++) { const u = n === 1 ? .5 : k / (n - 1); const ang = HC.A - (u * usable + (u > 1/3 ? GAP : 0) + (u > 2/3 ? GAP : 0)); const c = seq[idx++]; const [x, y] = pol(ang, rr(i)); hall[c.n] = { x: x + (rnd() - .5) * 5, y: y + (rnd() - .5) * 5, ix: x, iy: y, ang, row: i, blk: u > 2/3 ? 2 : u > 1/3 ? 1 : 0 } } } }
const hg = document.getElementById('hallg')
{ const R = rr(6) + 30, [x0, y0] = pol(-HC.A - 5, R), [x1, y1] = pol(HC.A + 5, R); el('path', { d: 'M' + x0 + ' ' + y0 + ' A' + R + ' ' + R + ' 0 0 1 ' + x1 + ' ' + y1, fill: 'none', stroke: '#9a978f', 'stroke-width': 1.3 }, hg)
  for (let i = 0; i < 7; i++) for (let b = 0; b < 3; b++) { const p = seq.filter(c => hall[c.n].row === i && hall[c.n].blk === b).sort((a, c) => hall[a.n].ang - hall[c.n].ang); if (p.length > 1) { const a = hall[p[0].n], z = hall[p[p.length - 1].n]; el('path', { d: 'M' + a.ix + ' ' + a.iy + ' A' + rr(i) + ' ' + rr(i) + ' 0 0 1 ' + z.ix + ' ' + z.iy, fill: 'none', stroke: '#9a978f', 'stroke-width': .8, opacity: .55 }, hg) } }
  el('circle', { cx: HC.x, cy: HC.y, r: 9, fill: '#111' }, hg); el('circle', { cx: HC.x, cy: HC.y, r: 14, fill: 'none', stroke: '#111' }, hg)
  const t = el('text', { x: HC.x, y: HC.y + 32, 'text-anchor': 'middle', class: 'lab' }, hg); t.textContent = 'Βήμα' }
// metrics
const mxT = Math.max(...D.map(c => c.tm))
const rad = c => PAGE === 'topic' ? (c.tm > 0 ? 2.6 + Math.sqrt(c.tm / mxT) * 8 : 1.8) : 2.6 + Math.sqrt(c.sec / 60) * .6
const opc = c => PAGE === 'topic' ? (c.tm > 0 ? .9 : .22) : .85
// clusters
const CC = { x: 542, y: 530 }
function cluster(groups, keyOf) { const pos = {}, labs = [], K = groups.length
  groups.forEach((gp, k) => { const a = -90 + 360 * k / K + (K === 7 ? 6 : 0), cx = CC.x + 190 * Math.cos(a * Math.PI / 180), cy = CC.y + 225 * Math.sin(a * Math.PI / 180)
    const mem = D.filter(c => keyOf(c) === gp[0]).sort((a, b) => (PAGE === 'topic' ? b.tm - a.tm : b.sec - a.sec))
    mem.forEach((c, j) => { const aa = j * 2.39996, rr_ = 7.4 * Math.sqrt(j + .5); pos[c.n] = { x: cx + rr_ * Math.cos(aa), y: cy + rr_ * Math.sin(aa) } })
    const ext = 7.4 * Math.sqrt(mem.length) + 14; labs.push({ x: cx, y: cy - ext - 6, t: gp[1] + ' · ' + mem.length, cls: 'lab' }) })
  return { pos, labs } }
const LAY = {}
LAY.hall = () => { const pos = {}, labs = []; D.forEach(c => pos[c.n] = hall[c.n])
  const lb = PAGE === 'topic' ? D.slice().sort((a, b) => b.tm - a.tm).slice(0, 3) : ['Morocco','Greece','Israel','United States of America'].map(n => byN[n])
  lb.forEach(c => labs.push({ x: hall[c.n].x + 8, y: hall[c.n].y + 4, t: g(c.n) + (c.n === 'Morocco' ? ' · 1η θέση (κλήρωση)' : ''), cls: 'lab', anchor: 'start' }))
  return { pos, labs, edges: [], hall: 1, hint: 'Κάτοψη της Γενικής Συνέλευσης, 81η σύνοδος: αγγλική αλφαβητική σειρά με πρώτο το Μαρόκο (κλήρωση). Οι σειρές και οι διάδρομοι είναι σχηματικά.' } }
LAY.themes = () => { const gk = c => (TOPG.find(t => t[0] === c.dom) ? c.dom : '*'); return { ...cluster(TOPG, gk), edges: [], hall: 0, hint: 'Κάθε χώρα στο κύριο θέμα της ομιλίας της. Το χρώμα είναι η ήπειρος, οπότε βλέπεις τι απασχολεί κάθε ήπειρο.' } }
const curve = (a, b, bend, pull) => { const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; let cx = mx, cy = my; if (pull) { cx = mx + (pull.x - mx) * .55; cy = my + (pull.y - my) * .55 } else { const dx = b.x - a.x, dy = b.y - a.y; cx = mx - dy * bend; cy = my + dx * bend } return 'M' + a.x.toFixed(1) + ' ' + a.y.toFixed(1) + ' Q' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + b.x.toFixed(1) + ' ' + b.y.toFixed(1) }
LAY.attacks = () => {
  if (PAGE === 'overview') { const pos = {}, edges = [], labs = [], tot = {}; D.forEach(c => { pos[c.n] = { ...hall[c.n] }; c.out.forEach(([t, k]) => tot[t] = (tot[t] || 0) + k) })
    const tops = Object.entries(tot).sort((a, b) => b[1] - a[1]).slice(0, 6).map(x => x[0])
    D.forEach(c => c.out.forEach(([t, k]) => { if (tops.includes(t)) edges.push({ d: curve(hall[c.n], hall[t], 0, { x: HC.x, y: HC.y - 190 }), w: .7 + k * .35, c: '#c0392b', o: .55 }) }))
    tops.forEach(t => { pos[t].r = 4 + Math.sqrt(tot[t]) * 1.2; labs.push({ x: hall[t].x + 9, y: hall[t].y + 4, t: g(t) + ' · ' + tot[t], cls: 'lab', anchor: 'start' }) })
    return { pos, edges, labs, hall: 1, hint: 'Οι επιθέσεις: κάθε γραμμή πάει από τη χώρα που μιλά σε αυτόν που στοχεύει. Δείχνει μόνο όσους κάθονται στην αίθουσα.' } }
  const att = D.filter(c => c.atkI > 0 && c.n !== 'Israel').sort((a, b) => b.atkI - a.atkI), pos = {}, edges = [], labs = [], I = hall['Israel']
  if (!LOOSE) { D.forEach(c => pos[c.n] = { ...hall[c.n], o: .14 })
    pos['Israel'] = { ...I, r: 9, o: 1 }; labs.push({ x: I.x + 11, y: I.y + 4, t: 'Ισραήλ', cls: 'lab', anchor: 'start' })
    att.forEach((c, i) => { const h = hall[c.n]; pos[c.n] = { ...h, r: 3.6 + Math.sqrt(c.atkI) * 2.4, o: .95 }; edges.push({ d: curve(h, I, 0, { x: HC.x, y: HC.y - 200 }), w: .8 + c.atkI * .35, c: '#c0392b', o: .6 }); if (i < 4) labs.push({ x: h.x + 9, y: h.y - 8, t: g(c.n) + ' ' + c.atkI, cls: 'lab', anchor: 'start' }) })
    return { pos, edges, labs, hall: 1, hint: 'Επιθέσεις στο Ισραήλ: κάθε γραμμή πάει από την έδρα εκείνου που επιτέθηκε. Οι υπόλοιπες έδρες σβήνουν· το μέγεθος και το πάχος είναι οι επιθέσεις.' } }
  // loose: the attackers drift near Israel in a loose, uneven web, the others scatter as dust
  pos['Israel'] = { x: CC.x, y: CC.y - 20, r: 11, o: 1 }; labs.push({ x: CC.x + 14, y: CC.y - 12, t: 'Ισραήλ', cls: 'lab', anchor: 'start' })
  att.forEach((c, i) => { const a = i * 2.39996 + rnd() * .6, R = 210 - Math.sqrt(c.atkI) * 24 + (rnd() - .5) * 70, p = { x: CC.x + R * Math.cos(a) * 1.08, y: CC.y - 20 + R * Math.sin(a) * .95 }; pos[c.n] = { ...p, r: 3.4 + Math.sqrt(c.atkI) * 2.4, o: .95 }
    edges.push({ d: curve(p, pos['Israel'], (rnd() < .5 ? -1 : 1) * (.18 + rnd() * .3)), w: .7 + c.atkI * .35, c: '#c0392b', o: .5 }); if (i < 5) labs.push({ x: p.x + 9, y: p.y - 7, t: g(c.n) + ' ' + c.atkI, cls: 'lab', anchor: 'start' }) })
  D.filter(c => !pos[c.n]).forEach(c => { pos[c.n] = { x: 230 + rnd() * 620, y: 130 + rnd() * 700, r: 1.8, o: .18 } })
  return { pos, edges, labs, hall: 0, hint: 'Όσοι επιτέθηκαν στο Ισραήλ μαζεύονται χαλαρά γύρω του· το μέγεθος και το πάχος είναι οι επιθέσεις.' } }
LAY.greece = () => { const pos = {}, edges = [], labs = []; D.forEach(c => pos[c.n] = { ...hall[c.n], o: .3 })
  const T = { hostile: '#c0392b', critical: '#e34948', neutral: '#9a978f', conciliatory: '#7c3aed', supportive: '#7c3aed' }
  ;['Greece', 'Cyprus'].forEach(t => { pos[t].r = 7; pos[t].o = 1; labs.push({ x: hall[t].x + 9, y: hall[t].y + 4, t: g(t), cls: 'lab', anchor: 'start' }) })
  D.filter(c => c.gr).forEach(c => { pos[c.n].o = 1; pos[c.n].r = 5; if (c.n !== 'Greece' && c.n !== 'Cyprus') labs.push({ x: hall[c.n].x + 8, y: hall[c.n].y + 4, t: g(c.n), cls: 'lab sm', anchor: 'start' })
    ;[c.gr.G && 'Greece', c.gr.C && 'Cyprus'].filter(Boolean).forEach(t => { if (t !== c.n) edges.push({ d: curve(hall[c.n], hall[t], 0, { x: HC.x, y: HC.y - 150 }), w: 1.6, c: T[c.gr.dom], o: .8 }) }) })
  return { pos, edges, labs, hall: 1, hint: 'Ελλάδα και Κύπρος: οι γραμμές πάνε από όποιον τις ανέφερε· μωβ = φιλικός ή συμφιλιωτικός τόνος, κόκκινο = επικριτικός, γκρι = ουδέτερος.' } }
// nodes
const nodes = D.map(c => { const e = el('circle', { r: 0, fill: col(c.region) }, document.getElementById('dots')); const p = hall[c.n]; return { c, e, x: p.x, y: p.y, r: rad(c), o: opc(c), f: null, t: null } })
const labsG = document.getElementById('labs'), edgesG = document.getElementById('edges')
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
let cur = null, T0 = 0, running = false
function frame(now) { let more = false
  nodes.forEach(n => { if (!n.f) return; const t = Math.min(1, Math.max(0, (now - T0 - n.delay) / 1000)); const k = ease(t); n.x = n.f.x + (n.t.x - n.f.x) * k; n.y = n.f.y + (n.t.y - n.f.y) * k; n.r = n.f.r + (n.t.r - n.f.r) * k; n.o = n.f.o + (n.t.o - n.f.o) * k; if (t < 1) more = true; n.e.setAttribute('cx', n.x.toFixed(1)); n.e.setAttribute('cy', n.y.toFixed(1)); n.e.setAttribute('r', n.r.toFixed(2)); n.e.setAttribute('opacity', n.o.toFixed(2)) })
  if (more) requestAnimationFrame(frame); else running = false }
function go(state) { if (state === cur) return; cur = state
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === state)); document.querySelectorAll('.cardimg').forEach(b => b.classList.toggle('on', state !== 'hall' && b.dataset.tab === state))
  const L = LAY[state](); document.getElementById('hallg').style.opacity = L.hall ? 1 : 0; document.getElementById('hint').textContent = L.hint
  edgesG.querySelectorAll('.edge').forEach(e => { e.style.opacity = 0; setTimeout(() => e.remove(), 450) }); labsG.querySelectorAll('text').forEach(e => { e.style.opacity = 0; setTimeout(() => e.remove(), 450) })
  const order = nodes.map((n, i) => i).sort((a, b) => (hall[nodes[a].c.n].ang) - (hall[nodes[b].c.n].ang))
  nodes.forEach((n, i) => { const p = L.pos[n.c.n]; n.f = { x: n.x, y: n.y, r: n.r, o: n.o }; n.t = { x: p.x, y: p.y, r: p.r != null ? p.r : rad(n.c), o: p.o != null ? p.o : opc(n.c) }; n.delay = order.indexOf(i) / nodes.length * 380 + rnd() * 60 })
  T0 = performance.now(); if (!running) { running = true; requestAnimationFrame(frame) }
  setTimeout(() => { if (cur !== state) return; L.edges.forEach(e => { const p = el('path', { d: e.d, pathLength: 1, class: 'edge', stroke: e.c, 'stroke-width': e.w, opacity: e.o }, edgesG); void p.getBoundingClientRect(); p.classList.add('in') })
    L.labs.forEach(l => { const t = el('text', { x: l.x, y: l.y, 'text-anchor': l.anchor || 'middle', class: l.cls, opacity: 0 }, labsG); t.textContent = l.t; void t.getBoundingClientRect(); t.style.opacity = 1 }) }, 900) }
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => go(cur === b.dataset.tab ? 'hall' : b.dataset.tab)); document.querySelectorAll('.cardimg').forEach(b => b.onclick = () => go(cur === b.dataset.tab ? 'hall' : b.dataset.tab))
let SEL = null
const chips = document.getElementById('chips')
RG.forEach(([k, gr, c]) => { const b = document.createElement('button'); b.className = 'chip'; b.innerHTML = '<i style="background:' + c + '"></i>' + gr + ' ' + (PAGE === 'topic' ? Math.round(REGMIN[k]) + ' λ.' : D.filter(x => x.region === k).length)
  b.onclick = () => { SEL = SEL === k ? null : k; chips.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === b && SEL === k)); nodes.forEach(n => { n.e.style.transition = 'fill-opacity .45s'; n.e.setAttribute('fill-opacity', !SEL || n.c.region === SEL ? 1 : .15) }) }; chips.appendChild(b) })
window.__go = go; window.__sel = k => chips.querySelectorAll('.chip')[k].click(); window.__cur = () => cur
nodes.forEach(n => { n.e.setAttribute('cx', n.x); n.e.setAttribute('cy', n.y); n.e.setAttribute('r', n.r); n.e.setAttribute('opacity', n.o) }); { const L = LAY.hall(); cur = 'hall'; document.getElementById('hint').textContent = L.hint; 0
  L.labs.forEach(l => { const t = el('text', { x: l.x, y: l.y, 'text-anchor': l.anchor || 'middle', class: l.cls }, labsG); t.textContent = l.t }) }
</script>`
fs.writeFileSync(`v8-${page}.html`, html)
