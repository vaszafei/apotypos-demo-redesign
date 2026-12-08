// The map of Εκλογές › Επισκόπηση: node scripts/elections/build-map.mjs (from web/). The district map of the Ministry of the Interior (the `map` of raw/*.json, a TopoJSON in its own flat units) as a lattice of dots
// on the land of each district, as the world of Αναλύσεις › ΟΗΕ (scripts/un-map/build.mjs): rows `pitch` apart, a dot kept only if the land also reaches a third of the pitch to its left, right, above and below, so that narrow
// channels stay open; a part of land smaller than a pitch (an islet) gets one dot at its middle, so that no island is lost. Writes app/utils/gr-map.json (the lattice of the whole country, the box of each district) and two finer
// lattices, 2.5 and 6 times as dense, to docs/redesign/prototypes/assets/gr-map/<fine|deep>.json, fetched when the map is zoomed in.
// Env RAW_DIR: the folder of the archived results when it is not next to this script.
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const require = createRequire(new URL('../../package.json', import.meta.url))
const { feature } = require('topojson-client')
const raw = process.env.RAW_DIR ?? fileURLToPath(new URL('raw/', import.meta.url))
const d = JSON.parse(fs.readFileSync(`${raw}/gr-national-2023-06.json`, 'utf8'))
const SCALE = 1000 / 8192
const polys = feature(d.map, d.map.objects.tracts).features.map(f => ({
  id: String(f.id),
  parts: (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).map(p => p.map(r => r.map(([x, y]) => [x * SCALE, y * SCALE])))
}))
const H = 7010.29 * SCALE

const boxOf = rings => { const xs = rings.flat().map(p => p[0]), ys = rings.flat().map(p => p[1]); return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)] }
const shapes = polys.map(p => { const rs = p.parts.flat(); return { id: p.id, rs, box: boxOf(rs) } })

const spans = (y, x0, x1) => {
  const out = []
  for (const c of shapes) {
    if (y < c.box[2] || y > c.box[3] || c.box[1] < x0 || c.box[0] > x1) continue
    const cuts = []
    for (const r of c.rs) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [xi, yi] = r[i], [xj, yj] = r[j]
      if ((yi > y) !== (yj > y)) cuts.push((xj - xi) * (y - yi) / (yj - yi) + xi)
    }
    cuts.sort((a, b) => a - b)
    for (let k = 0; k + 1 < cuts.length; k += 2) out.push({ id: c.id, a: cuts[k], b: cuts[k + 1] })
  }
  return out
}
const onLand = (sp, x) => sp.some(s => x >= s.a && x < s.b)
const area = r => Math.abs(r.reduce((s, [x, y], i) => { const [x2, y2] = r[(i + 1) % r.length]; return s + (x * y2 - x2 * y) }, 0)) / 2
const lattice = (pitch) => {
  const out = {}
  const e = pitch * 0.32
  for (let m = 0; m * pitch <= H; m++) {
    const y = m * pitch
    const here = spans(y, 0, 1000), up = spans(y - e, 0, 1000), down = spans(y + e, 0, 1000)
    const taken = new Set()
    for (const s of here) for (let n = Math.ceil(s.a / pitch); n * pitch < s.b; n++) {
      const x = n * pitch
      if (taken.has(n) || !onLand(here, x - e) || !onLand(here, x + e) || !onLand(up, x) || !onLand(down, x)) continue
      taken.add(n)
      ;(out[s.id] ??= []).push(+x.toFixed(2), +y.toFixed(2))
    }
  }
  // An islet or a thin part of land with no dot of its own: one dot at the middle of its box.
  for (const p of polys) for (const part of p.parts) {
    const ring = part[0]
    const [x0, x1, y0, y1] = boxOf([ring])
    const pts = out[p.id] ?? []
    let has = false
    for (let i = 0; i < pts.length; i += 2) if (pts[i] >= x0 - pitch * 0.5 && pts[i] <= x1 + pitch * 0.5 && pts[i + 1] >= y0 - pitch * 0.5 && pts[i + 1] <= y1 + pitch * 0.5) { has = true; break }
    if (!has && area(ring) > pitch * pitch * 0.02) (out[p.id] ??= []).push(+((x0 + x1) / 2).toFixed(2), +((y0 + y1) / 2).toFixed(2))
  }
  return out
}
const count = g => Object.values(g).reduce((s, a) => s + a.length / 2, 0)

const PITCH = 6
const grid = lattice(PITCH)
const FINE = 2.4
const DEEP = 1
const fine = lattice(FINE)
const deep = lattice(DEEP)
console.log('dots', count(grid), count(fine), count(deep))

const boxes = Object.fromEntries(shapes.map(s => { const m = Math.max(...s.rs.map(r => 0)); return [s.id, { x: +s.box[0].toFixed(1), y: +s.box[2].toFixed(1), w: +(s.box[1] - s.box[0]).toFixed(1), h: +(s.box[3] - s.box[2]).toFixed(1) }] }))
// The box of the district's main land (its largest part), for the zoom of a click: the islands far from it do not stretch the view.
const mains = Object.fromEntries(polys.map((p) => {
  const big = p.parts.map(pt => ({ ring: pt[0], a: area(pt[0]) })).sort((a, b) => b.a - a.a)
  const total = big.reduce((s, b) => s + b.a, 0)
  let acc = 0
  const keep = []
  for (const b of big) { keep.push(b.ring); acc += b.a; if (acc >= total * 0.9) break }
  const [x0, x1, y0, y1] = boxOf(keep)
  return [p.id, { x: +x0.toFixed(1), y: +y0.toFixed(1), w: +(x1 - x0).toFixed(1), h: +(y1 - y0).toFixed(1) }]
}))

const assets = new URL('../../../docs/redesign/prototypes/assets/gr-map/', import.meta.url)
fs.mkdirSync(assets, { recursive: true })
fs.writeFileSync(new URL('fine.json', assets), JSON.stringify(fine))
fs.writeFileSync(new URL('deep.json', assets), JSON.stringify(deep))
const view = { x: 0, y: 0, w: 1000, h: +H.toFixed(1) }
fs.writeFileSync(new URL('../../app/utils/gr-map.json', import.meta.url), JSON.stringify({ w: 1000, h: +H.toFixed(1), view, pitch: PITCH, levels: { fine: { pitch: FINE }, deep: { pitch: DEEP } }, grid, boxes, mains }))
console.log('bytes', fs.statSync(new URL('../../app/utils/gr-map.json', import.meta.url)).size, fs.statSync(new URL('fine.json', assets)).size, fs.statSync(new URL('deep.json', assets)).size)
