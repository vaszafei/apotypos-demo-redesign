// The map of Αναλύσεις › ΟΗΕ › Ισραήλ–Παλαιστίνη in other shapes, for a choice between them (docs/redesign/prototypes/assets/un-map/<name>.json, read by the tab with ?map=<name>).
// node scripts/un-map/variants.mjs <ee|miller|lens|dome|cylinder> <out.json>, from web/.
// A flat map (Equal Earth, Miller, or Equal Earth under a lens) gets a lattice of evenly spaced dots; a dot takes the country it falls in, and a dot too near the sea is left out, so that narrow seas
// (the Red Sea, the Aegean, the Gulf) stay open. The dome and the cylinder then bend the flat Equal Earth: the rows of dots curve, and the dots far from the middle are smaller and paler.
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

// Miller: a cylinder; the scale grows with the latitude more slowly than Mercator's.
const millerY = lat => 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * lat * rad))
const miller = (lon, lat) => [(lon + 180) / 360 * 1000, (millerY(84) - millerY(lat)) * 1000 / (2 * Math.PI)]

// A lens on Equal Earth: around Europe and the Middle East the map is enlarged (LENS.m times at the middle), towards the rim it is pressed back, outside the rim it is the equal-area map.
const LENS = { x: 568, y: 92, rx: 250, ry: 175, m: 2.4 }
const lens = (p) => {
  const dx = (p[0] - LENS.x) / LENS.rx, dy = (p[1] - LENS.y) / LENS.ry
  const u = Math.hypot(dx, dy)
  if (u >= 1 || u === 0) return p
  const k = LENS.m / ((LENS.m - 1) * u + 1)
  return [LENS.x + dx * k * LENS.rx, LENS.y + dy * k * LENS.ry]
}

// The bends, on the flat Equal Earth: the middle (between Europe and the Middle East) stays nearest the eye.
// dome: the map on a sphere of radius R; cylinder: on an upright cylinder of radius R; both seen from D away, so the far parts are a little smaller.
const MID = ee(28, 40)
const BEND = { dome: { R: 640, D: 1700 }, cylinder: { R: 520, D: 1500 } }
const bend = (x, y) => {
  if (kind === 'dome') {
    const { R, D } = BEND.dome
    const vx = x - MID[0], vy = y - MID[1], d = Math.hypot(vx, vy) || 1e-9, a = d / R
    const f = D / (D + R * (1 - Math.cos(a)))
    const k = R * Math.sin(a) * f / d
    return [MID[0] + vx * k, MID[1] + vy * k, Math.cos(a), f]
  }
  if (kind === 'cylinder') {
    const { R, D } = BEND.cylinder
    const a = (x - MID[0]) / R
    const f = D / (D + R * (1 - Math.cos(a)))
    return [MID[0] + R * Math.sin(a) * f, MID[1] + (y - MID[1]) * f, Math.cos(a), f]
  }
  return [x, y, 1, 1]
}
const bent = kind === 'dome' || kind === 'cylinder'
// The size and the strength of a dot by how far round the bend it is (the cosine of the angle), in a few steps so that a country is a few paths.
const BANDS = bent ? [1, 0.88, 0.76, 0.64, 0.52, 0.4].map(c => ({ c, s: +(0.45 + 0.55 * c).toFixed(2), o: +(0.35 + 0.65 * c).toFixed(2) })) : null
const bandOf = c => !BANDS ? 0 : BANDS.reduce((best, b, i) => (Math.abs(b.c - c) < Math.abs(BANDS[best].c - c) ? i : best), 0)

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
const c50 = countries('countries-50m.json')

// The flat map, 1000 units wide.
const raw = kind === 'miller' ? miller : kind === 'lens' ? (lo, la) => lens(ee(lo, la)) : ee
const flatFrame = () => {
  if (kind !== 'lens') { const h = raw(0, -57)[1]; return { x: 0, y: 0, s: 1, h } }
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
  for (const c of c50) for (const r of c.rings) for (const [lo, la] of r) { if (lo < -180 || lo > 180) continue; const [x, y] = raw(lo, la); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
  const s = 1000 / (x1 - x0)
  return { x: x0, y: y0 - 3 / s, s, h: (y1 - y0) * s + 6 }
}
const FF = flatFrame()
const flat = (lo, la) => { const [x, y] = raw(lo, la); return [(x - FF.x) * FF.s, (y - FF.y) * FF.s] }

// The lattice on the flat map: rows `pitch` apart; on each row the edges of every country are cut. A dot belongs to the country it falls in, and is kept only if the land also reaches
// `e` to its left, right, above and below (so a sea narrower than about two dots stays open).
const shaped = cs => cs.map(c => { const rs = c.rings.map(r => r.map(([lo, la]) => flat(lo, la))); const ys = rs.flat().map(p => p[1]), xs = rs.flat().map(p => p[0]); return { a3: c.a3, rs, box: [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)] } })
const spans = (cs, y, x0, x1) => {
  const out = []
  for (const c of cs) {
    if (y < c.box[2] || y > c.box[3] || c.box[1] < x0 || c.box[0] > x1) continue
    const cuts = []
    for (const r of c.rs) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [xi, yi] = r[i], [xj, yj] = r[j]
      if ((yi > y) !== (yj > y)) cuts.push((xj - xi) * (y - yi) / (yj - yi) + xi)
    }
    cuts.sort((a, b) => a - b)
    for (let k = 0; k + 1 < cuts.length; k += 2) out.push({ a3: c.a3, a: cuts[k], b: cuts[k + 1] })
  }
  return out
}
const onLand = (sp, x) => sp.some(s => x >= s.a && x < s.b)
const lattice = (cs, b, pitch) => {
  const pts = {}
  const e = pitch * 0.32
  for (let y = b.y0; y <= b.y1; y += pitch) {
    const here = spans(cs, y, b.x0, b.x1), up = spans(cs, y - e, b.x0, b.x1), down = spans(cs, y + e, b.x0, b.x1)
    const taken = new Set()
    for (const s of here) {
      for (let n = Math.ceil((Math.max(s.a, b.x0) - b.x0) / pitch); b.x0 + n * pitch < Math.min(s.b, b.x1); n++) {
        const x = b.x0 + n * pitch
        if (taken.has(n) || !onLand(here, x - e) || !onLand(here, x + e) || !onLand(up, x) || !onLand(down, x)) continue
        taken.add(n)
        ;(pts[s.a3] ??= []).push([x, y])
      }
    }
  }
  return pts
}
const s50 = shaped(c50)
const PITCH = bent ? 3.4 : 3.2
const worldFlat = lattice(s50, { x0: 0, x1: 1000, y0: 2, y1: FF.h }, PITCH)

// The bent map, 1000 units wide again.
const all = Object.values(worldFlat).flat().map(([x, y]) => bend(x, y))
const bx0 = Math.min(...all.map(p => p[0])), bx1 = Math.max(...all.map(p => p[0])), by0 = Math.min(...all.map(p => p[1])), by1 = Math.max(...all.map(p => p[1]))
const S = 1000 / (bx1 - bx0 + 8)
const out = (x, y) => { const q = bend(x, y); return [(q[0] - bx0 + 4) * S, (q[1] - by0 + 4) * S, q[2], q[3]] }
const H = (by1 - by0 + 8) * S
const pack = (byA3) => {
  const grid = {}, shade = {}
  for (const [a3, ps] of Object.entries(byA3)) {
    grid[a3] = []; shade[a3] = []
    for (const [x, y] of ps) { const q = out(x, y); grid[a3].push(+q[0].toFixed(1), +q[1].toFixed(1)); shade[a3].push(bandOf(q[2])) }
  }
  return { grid, shade }
}
const world = pack(worldFlat)

// The regions the tab zooms into: the box of each from its edges in degrees, a finer lattice inside it.
const BOXES = { 'Middle East': [26, 40.5, 62, 18.5], 'Europe': [-12, 70, 46, 35], 'Africa': [-20, 38, 52, -36], 'Asia-Pacific': [60, 40, 180, -48] }
const zgrids = {}, zshade = {}, boxes = {}
for (const [name, [lo0, la0, lo1, la1]] of Object.entries(BOXES)) {
  const edge = []
  for (let i = 0; i <= 40; i++) { const lo = lo0 + (lo1 - lo0) * i / 40, la = la1 + (la0 - la1) * i / 40; edge.push(flat(lo, la0), flat(lo, la1), flat(lo0, la), flat(lo1, la)) }
  const fx0 = Math.min(...edge.map(p => p[0])), fx1 = Math.max(...edge.map(p => p[0])), fy0 = Math.min(...edge.map(p => p[1])), fy1 = Math.max(...edge.map(p => p[1]))
  const g = pack(lattice(s50, { x0: fx0, x1: fx1, y0: fy0, y1: fy1 }, (fx1 - fx0) / 150))
  const oe = edge.map(([x, y]) => out(x, y))
  const x0 = Math.min(...oe.map(p => p[0])), x1 = Math.max(...oe.map(p => p[0])), y0 = Math.min(...oe.map(p => p[1])), y1 = Math.max(...oe.map(p => p[1]))
  zgrids[name] = g.grid; zshade[name] = g.shade
  boxes[name] = { x: +x0.toFixed(1), y: +y0.toFixed(1), w: +(x1 - x0).toFixed(1), h: +(y1 - y0).toFixed(1), pitch: +((x1 - x0) / 150).toFixed(2) }
  console.log(name, Object.values(g.grid).reduce((a, p) => a + p.length / 2, 0), boxes[name])
}

const dots = Object.fromEntries(Object.entries({ ...match, 'European Union': { a3: 'EUU', latlng: [50.85, 4.35] } }).map(([n, m]) => { const [x, y] = out(...flat(m.latlng[1], m.latlng[0])); return [n, { a3: m.a3, x: +x.toFixed(1), y: +y.toFixed(1) }] }))
// The edge of the bent world (the meridians of ±180° and the parallels of 84° and −57°), as a faint line that shows the curve.
let frame
if (bent) {
  const ring = []
  for (let la = 84; la >= -57; la -= 1) ring.push([-180, la])
  for (let lo = -180; lo <= 180; lo += 2) ring.push([lo, -57])
  for (let la = -57; la <= 84; la += 1) ring.push([180, la])
  for (let lo = 180; lo >= -180; lo -= 2) ring.push([lo, 84])
  frame = ring.map(([lo, la], i) => { const [x, y] = out(...flat(lo, la)); return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}` }).join('') + 'Z'
}
// The view of the world: from the Bering Strait to the east end of the land.
let east = 0
for (const pts of Object.values(world.grid)) for (let i = 0; i < pts.length; i += 2) if (pts[i] < 995) east = Math.max(east, pts[i])
const west = Math.max(0, out(...flat(-169, 66))[0] - 8)
// A bent map shows the whole of its edge, so that the curve is seen.
const fp = frame ? [...frame.matchAll(/[ML]([\d.-]+) ([\d.-]+)/g)].map(m => [+m[1], +m[2]]) : null
const view = fp
  ? { x: +(Math.min(...fp.map(p => p[0])) - 4).toFixed(1), y: +(Math.min(...fp.map(p => p[1])) - 4).toFixed(1), w: +(Math.max(...fp.map(p => p[0])) - Math.min(...fp.map(p => p[0])) + 8).toFixed(1), h: +(Math.max(...fp.map(p => p[1])) - Math.min(...fp.map(p => p[1])) + 8).toFixed(1) }
  : { x: +west.toFixed(1), y: 0, w: +(Math.min(1000, east + 8) - west).toFixed(1), h: +H.toFixed(1) }
const data = { w: 1000, h: +H.toFixed(1), view, pitch: +(PITCH * S).toFixed(2), grid: world.grid, zgrids, boxes, dots }
if (bent) Object.assign(data, { bands: BANDS.map(({ s, o }) => ({ s, o })), shade: world.shade, zshade, frame })
fs.writeFileSync(outFile, JSON.stringify(data))
console.log(kind, 'world dots', all.length, 'view', view, 'bytes', fs.statSync(outFile).size)
