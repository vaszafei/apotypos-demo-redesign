// The map of Αναλύσεις › ΟΗΕ › Ισραήλ–Παλαιστίνη in other proportions, for a choice between them (docs/redesign/prototypes/assets/un-map/<name>.json, read by the tab with ?map=<name>).
// node scripts/un-map/variants.mjs <miller|lens|carto> <out.json>, from web/. Each country is projected, then the lattice is laid on the screen (so its dots stay evenly spaced) and each dot takes the country it falls in.
import fs from 'node:fs'
import { feature } from 'topojson-client'

const kind = process.argv[2]
const outFile = process.argv[3]
const nm = new URL('../../node_modules/', import.meta.url)
const match = JSON.parse(fs.readFileSync(new URL('./match.json', import.meta.url), 'utf8'))
const wc = JSON.parse(fs.readFileSync(new URL('world-countries/countries.json', nm), 'utf8'))
const a3ByN3 = new Map(wc.map(c => [c.ccn3, c.cca3]))
const rad = Math.PI / 180

// Equal Earth (as in build.mjs), in its frame of 1000 units of width.
const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796
const eq = (lon, lat) => {
  const t = Math.asin(Math.sqrt(3) / 2 * Math.sin(lat * rad)), t2 = t * t, t6 = t2 ** 3
  return [2 * Math.sqrt(3) * lon * rad * Math.cos(t) / (3 * (9 * A4 * t6 * t2 + 7 * A3 * t6 + 3 * A2 * t2 + A1)), t * (A1 + A2 * t2 + t6 * (A3 + A4 * t2))]
}
const [xmax] = eq(180, 0)
const K = 1000 / (2 * xmax)
const yTop = eq(0, 84)[1]
const ee = (lon, lat) => { const [x, y] = eq(lon, lat); return [K * (x + xmax), K * (yTop - y)] }
const EE_H = K * (yTop - eq(0, -57)[1])

// Miller: a cylinder; the scale grows with the latitude more slowly than Mercator's, so Europe is larger than Africa's tropics without the poles running away.
const millerY = lat => 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * lat * rad))
const miller = (lon, lat) => [(lon + 180) / 360 * 1000, (millerY(84) - millerY(lat)) * 1000 / (2 * Math.PI)]

// A lens on Equal Earth: around Europe and the Middle East the map is enlarged (LENS.m times at the middle), towards the rim it is pressed back, and outside the rim it is the equal-area map.
const LENS = { x: 568, y: 92, rx: 250, ry: 175, m: 2.4 }
const lens = (p) => {
  const dx = (p[0] - LENS.x) / LENS.rx, dy = (p[1] - LENS.y) / LENS.ry
  const u = Math.hypot(dx, dy)
  if (u >= 1 || u === 0) return p
  const D = LENS.m - 1
  const k = (D + 1) / (D * u + 1)
  return [LENS.x + dx * k * LENS.rx, LENS.y + dy * k * LENS.ry]
}

// The countries, their rings with the antimeridian unwrapped, and a copy moved by 360° when a ring runs past it.
const countries = (file) => {
  const t = JSON.parse(fs.readFileSync(new URL(`world-atlas/${file}`, nm), 'utf8'))
  return feature(t, t.objects.countries).features.filter(f => f.id !== '010').map((f) => {
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
    const rings = []
    for (const r of polys.flat()) {
      let off = 0
      const u = r.map(([lo, la], i) => { if (i && Math.abs(lo + off - (r[i - 1][0] + off)) > 180) off += lo < 0 ? 360 : -360; return [lo + off, la] })
      rings.push(u)
      const lo = u.map(p => p[0])
      if (Math.max(...lo) > 180) rings.push(u.map(([a, b]) => [a - 360, b]))
      if (Math.min(...lo) < -180) rings.push(u.map(([a, b]) => [a + 360, b]))
    }
    return { a3: a3ByN3.get(f.id) ?? f.id, rings }
  })
}
const c110 = countries('countries-110m.json')
const c50 = countries('countries-50m.json')

// The cartogram (Dougenik, Chrisman & Niemeyer 1985) on Equal Earth: the area of a country is CARTO.area of its true area and the rest one equal share for each country that spoke.
const CARTO = { area: 0.45, iterations: 14 }
const area = (rs) => { let s = 0, cx = 0, cy = 0; for (const r of rs) for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const c = r[j][0] * r[i][1] - r[i][0] * r[j][1]; s += c; cx += (r[j][0] + r[i][0]) * c; cy += (r[j][1] + r[i][1]) * c } return { a: Math.abs(s / 2), cx: cx / (3 * s), cy: cy / (3 * s) } }
const fields = []
const applyField = ({ fr, cs }, [x, y]) => {
  let mx = 0, my = 0
  for (const c of cs) {
    const dx = x - c.cx, dy = y - c.cy
    const d = Math.hypot(dx, dy) || 1e-9
    const f = d > c.r ? c.M * c.r / d : c.M * (d * d) / (c.r * c.r) * (4 - 3 * d / c.r)
    mx += f * dx / d; my += f * dy / d
  }
  return [x + fr * mx, y + fr * my]
}
const push = p => fields.reduce((q, f) => applyField(f, q), p)
if (kind === 'carto') {
  const spoke = new Set(Object.values(match).map(m => m.a3))
  // Only the rings inside the map (not the copies past the antimeridian) count for the area.
  let shapes = c110.map(c => ({ a3: c.a3, rings: c.rings.filter(r => r.every(([lo]) => lo >= -181 && lo <= 181) || r === c.rings[0]).map(r => r.map(([lo, la]) => ee(lo, la))) }))
  const trueA = shapes.map(s => area(s.rings).a)
  const total = trueA.reduce((a, b) => a + b, 0)
  const nSpoke = shapes.filter(s => spoke.has(s.a3)).length
  const want = shapes.map((s, i) => total * (CARTO.area * trueA[i] / total + (1 - CARTO.area) * (spoke.has(s.a3) ? 1 / nSpoke : 0)))
  for (let it = 0; it < CARTO.iterations; it++) {
    const cs = shapes.map((s, i) => { const g = area(s.rings); const r = Math.sqrt(g.a / Math.PI); return { cx: g.cx, cy: g.cy, r, M: Math.sqrt(want[i] / Math.PI) - r, a: g.a } })
    const err = cs.reduce((a, c, i) => a + Math.max(c.a, want[i]) / Math.max(1e-9, Math.min(c.a, want[i])) - 1, 0) / cs.length
    const field = { fr: 1 / (1 + err), cs: cs.filter(c => c.a > 0) }
    fields.push(field)
    shapes = shapes.map(s => ({ a3: s.a3, rings: s.rings.map(r => r.map(p => applyField(field, p))) }))
    console.log('iteration', it, 'mean error', err.toFixed(3))
  }
}

const raw = kind === 'miller' ? miller : kind === 'lens' ? (lo, la) => lens(ee(lo, la)) : kind === 'carto' ? (lo, la) => push(ee(lo, la)) : ee
// The frame: the land of the world, with a margin, to 1000 units of width.
const frameOf = () => {
  if (kind === 'miller') return { x: 0, y: 0, s: 1, h: miller(0, -57)[1] }
  if (kind === 'ee') return { x: 0, y: 0, s: 1, h: EE_H }
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
  for (const c of c110) for (const r of c.rings) for (const [lo, la] of r) { if (lo < -180 || lo > 180) continue; const [x, y] = raw(lo, la); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
  const s = 1000 / (x1 - x0)
  return { x: x0, y: y0 - 3 / s, s, h: (y1 - y0) * s + 6 }
}
const F = frameOf()
const proj = (lo, la) => { const [x, y] = raw(lo, la); return [(x - F.x) * F.s, (y - F.y) * F.s] }

// The lattice: rows PITCH apart; on each row the edges of every country are cut, and a dot between two cuts belongs to that country.
const shaped = cs => cs.map(c => { const rs = c.rings.map(r => r.map(([lo, la]) => proj(lo, la))); const ys = rs.flat().map(p => p[1]), xs = rs.flat().map(p => p[0]); return { a3: c.a3, rs, box: [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)] } })
const lattice = (cs, b, pitch) => {
  const out = {}
  let total = 0
  for (let y = b.y0; y <= b.y1; y += pitch) {
    const taken = new Set()
    for (const c of cs) {
      if (y < c.box[2] || y > c.box[3] || c.box[1] < b.x0 || c.box[0] > b.x1) continue
      const cuts = []
      for (const r of c.rs) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
        const [xi, yi] = r[i], [xj, yj] = r[j]
        if ((yi > y) !== (yj > y)) cuts.push((xj - xi) * (y - yi) / (yj - yi) + xi)
      }
      cuts.sort((a, b) => a - b)
      for (let k = 0; k + 1 < cuts.length; k += 2) {
        for (let n = Math.ceil((Math.max(cuts[k], b.x0) - b.x0) / pitch); b.x0 + n * pitch < Math.min(cuts[k + 1], b.x1); n++) {
          if (taken.has(n)) continue
          taken.add(n)
          ;(out[c.a3] ??= []).push(+(b.x0 + n * pitch).toFixed(1), +y.toFixed(1)); total++
        }
      }
    }
  }
  return { out, total }
}
const PITCH = 4.3
const world = lattice(shaped(c110), { x0: 0, x1: 1000, y0: 3, y1: F.h }, PITCH)
console.log('world dots', world.total)

// The regions the tab zooms into: the box of each, from its edges in degrees, on the finer lattice of the 50 m shapes.
const BOXES = { 'Middle East': [26, 40.5, 62, 18.5], 'Europe': [-12, 70, 46, 35], 'Africa': [-20, 38, 52, -36], 'Asia-Pacific': [60, 40, 180, -48] }
const s50 = shaped(c50)
const zgrids = {}, boxes = {}
for (const [name, [lo0, la0, lo1, la1]] of Object.entries(BOXES)) {
  const edge = []
  for (let i = 0; i <= 40; i++) { const lo = lo0 + (lo1 - lo0) * i / 40, la = la1 + (la0 - la1) * i / 40; edge.push(proj(lo, la0), proj(lo, la1), proj(lo0, la), proj(lo1, la)) }
  const x0 = Math.min(...edge.map(p => p[0])), x1 = Math.max(...edge.map(p => p[0])), y0 = Math.min(...edge.map(p => p[1])), y1 = Math.max(...edge.map(p => p[1]))
  const pitch = (x1 - x0) / 150
  const g = lattice(s50, { x0, x1, y0, y1 }, pitch)
  zgrids[name] = g.out
  boxes[name] = { x: +x0.toFixed(1), y: +y0.toFixed(1), w: +(x1 - x0).toFixed(1), h: +(y1 - y0).toFixed(1), pitch: +pitch.toFixed(2) }
  console.log(name, g.total, boxes[name])
}

const dots = Object.fromEntries(Object.entries({ ...match, 'European Union': { a3: 'EUU', latlng: [50.85, 4.35] } }).map(([n, m]) => { const [x, y] = proj(m.latlng[1], m.latlng[0]); return [n, { a3: m.a3, x: +x.toFixed(1), y: +y.toFixed(1) }] }))
// The view of the world: from the Bering Strait to the east end of the land (the empty Pacific at both sides is left out).
let east = 0
for (const pts of Object.values(world.out)) for (let i = 0; i < pts.length; i += 2) if (pts[i] < 995) east = Math.max(east, pts[i])
const west = Math.max(0, proj(-169, 66)[0] - 8)
const view = { x: +west.toFixed(1), y: 0, w: +(Math.min(1000, east + 8) - west).toFixed(1), h: +F.h.toFixed(1) }
fs.writeFileSync(outFile, JSON.stringify({ w: 1000, h: +F.h.toFixed(1), view, pitch: PITCH, grid: world.out, zgrids, boxes, dots }))
console.log(kind, 'h', view.h, 'view', view, 'bytes', fs.statSync(outFile).size)
