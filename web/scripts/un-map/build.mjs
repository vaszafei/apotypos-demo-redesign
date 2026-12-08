// The map of Αναλύσεις › ΟΗΕ › Ισραήλ–Παλαιστίνη: node scripts/un-map/build.mjs, from web/ (after match.mjs when the speeches change).
// Natural Earth 50 m (public domain) in the Miller projection, 1000 units wide. Each country is a lattice of evenly spaced dots on its land; a dot too near the sea is left out, so that narrow seas
// (the Red Sea, the Aegean, the Gulf) stay open. Writes app/utils/un-map.json (the lattice of the world, the boxes of the regions the tab zooms into, the capitals, the index of the tiles), and two
// finer lattices of the world, twice and four times as dense, one file a tile, to docs/redesign/prototypes/assets/un-map/<fine|deep>/<column>_<row>.json, fetched when the map is zoomed in.
import fs from 'node:fs'
import { feature } from 'topojson-client'

const nm = new URL('../../node_modules/', import.meta.url)
const match = JSON.parse(fs.readFileSync(new URL('./match.json', import.meta.url), 'utf8'))
const wc = JSON.parse(fs.readFileSync(new URL('world-countries/countries.json', nm), 'utf8'))
const a3ByN3 = new Map(wc.map(c => [c.ccn3, c.cca3]))
const rad = Math.PI / 180

// Miller: a cylinder whose scale grows with the latitude more slowly than Mercator's, from 84° N to 57° S.
const millerY = lat => 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * lat * rad))
const proj = (lon, lat) => [(lon + 180) / 360 * 1000, (millerY(84) - millerY(lat)) * 1000 / (2 * Math.PI)]
const H = proj(0, -57)[1]

// The countries, their rings with the antimeridian unwrapped, and a copy moved by 360° when a ring runs past it; projected, with their boxes.
const t50 = JSON.parse(fs.readFileSync(new URL('world-atlas/countries-50m.json', nm), 'utf8'))
const shapes = feature(t50, t50.objects.countries).features.filter(f => f.id !== '010').map((f) => {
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
  const rs = rings.map(r => r.map(([lo, la]) => proj(lo, la)))
  const xs = rs.flat().map(p => p[0]), ys = rs.flat().map(p => p[1])
  return { a3: a3ByN3.get(f.id) ?? f.id, rs, box: [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)] }
})

// The lattice: rows `pitch` apart; on each row the edges of every country are cut. A dot belongs to the country it falls in, and is kept only if the land also reaches a third of the pitch
// to its left, right, above and below.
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
    for (let k = 0; k + 1 < cuts.length; k += 2) out.push({ a3: c.a3, a: cuts[k], b: cuts[k + 1] })
  }
  return out
}
const onLand = (sp, x) => sp.some(s => x >= s.a && x < s.b)
// The dots stand on one grid of the whole map: x and y are multiples of the pitch.
const lattice = (b, pitch, put) => {
  const e = pitch * 0.32
  let total = 0
  for (let m = Math.ceil(b.y0 / pitch); m * pitch <= b.y1; m++) {
    const y = m * pitch
    const here = spans(y, b.x0, b.x1), up = spans(y - e, b.x0, b.x1), down = spans(y + e, b.x0, b.x1)
    const taken = new Set()
    for (const s of here) {
      for (let n = Math.ceil(Math.max(s.a, b.x0) / pitch); n * pitch < Math.min(s.b, b.x1); n++) {
        const x = n * pitch
        if (taken.has(n) || !onLand(here, x - e) || !onLand(here, x + e) || !onLand(up, x) || !onLand(down, x)) continue
        taken.add(n)
        put(s.a3, +x.toFixed(2), +y.toFixed(2)); total++
      }
    }
  }
  return total
}
const into = obj => (a3, x, y) => (obj[a3] ??= []).push(x, y)

const PITCH = 3.2
const grid = {}
console.log('world dots', lattice({ x0: 0, x1: 1000, y0: 2, y1: H }, PITCH, into(grid)))

// The finer lattices of the whole world, twice and four times as dense, in square tiles (map units): one file a tile, so that only the tiles in view are fetched and drawn.
const LEVELS = { fine: { pitch: 1.6, tile: 125 }, deep: { pitch: 0.8, tile: 62.5 } }
const tiles = {}
for (const [level, { pitch, tile }] of Object.entries(LEVELS)) {
  const t = tiles[level] = {}
  console.log(level, 'dots', lattice({ x0: 0, x1: 1000, y0: 0, y1: H }, pitch, (a3, x, y) => { const k = `${Math.floor(x / tile)}_${Math.floor(y / tile)}`; ((t[k] ??= {})[a3] ??= []).push(+x.toFixed(1), +y.toFixed(1)) }))
}

// The regions the tab zooms into with a click: the box of each from its edges in degrees.
const BOXES = { 'Middle East': [26, 40.5, 62, 18.5], 'Europe': [-12, 70, 46, 35], 'Africa': [-20, 38, 52, -36], 'Asia-Pacific': [60, 40, 180, -48] }
const boxes = Object.fromEntries(Object.entries(BOXES).map(([name, [lo0, la0, lo1, la1]]) => { const [x0, y0] = proj(lo0, la0), [x1, y1] = proj(lo1, la1); return [name, { x: +x0.toFixed(1), y: +y0.toFixed(1), w: +(x1 - x0).toFixed(1), h: +(y1 - y0).toFixed(1) }] }))

const dots = Object.fromEntries(Object.entries({ ...match, 'European Union': { a3: 'EUU', latlng: [50.85, 4.35] } }).map(([n, m]) => { const [x, y] = proj(m.latlng[1], m.latlng[0]); return [n, { a3: m.a3, x: +x.toFixed(1), y: +y.toFixed(1) }] }))
// The view of the world: from the Bering Strait to the east end of the land.
let east = 0
for (const pts of Object.values(grid)) for (let i = 0; i < pts.length; i += 2) if (pts[i] < 995) east = Math.max(east, pts[i])
const west = proj(-169, 66)[0] - 8
const view = { x: +west.toFixed(1), y: 0, w: +(Math.min(1000, east + 8) - west).toFixed(1), h: +H.toFixed(1) }

const main = new URL('../../app/utils/un-map.json', import.meta.url)
const assets = new URL('../../../docs/redesign/prototypes/assets/un-map/', import.meta.url)
fs.rmSync(assets, { recursive: true, force: true })
const levels = {}
for (const [level, t] of Object.entries(tiles)) {
  fs.mkdirSync(new URL(`${level}/`, assets), { recursive: true })
  for (const [k, g] of Object.entries(t)) fs.writeFileSync(new URL(`${level}/${k}.json`, assets), JSON.stringify(g))
  levels[level] = { ...LEVELS[level], keys: Object.keys(t).sort() }
  const sizes = Object.keys(t).map(k => fs.statSync(new URL(`${level}/${k}.json`, assets)).size)
  console.log(level, sizes.length, 'tiles, largest', Math.max(...sizes), 'all', sizes.reduce((a, b) => a + b, 0))
}
fs.writeFileSync(main, JSON.stringify({ w: 1000, h: +H.toFixed(1), view, pitch: PITCH, levels, grid, boxes, dots }))
console.log('view', view, 'bytes', fs.statSync(main).size)
