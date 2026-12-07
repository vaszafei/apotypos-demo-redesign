import fs from 'node:fs'
import { createRequire } from 'node:module'
const base = process.argv[2]
const req = createRequire(`${base}/package.json`)
const { feature } = req('topojson-client')
const prev = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'))
const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796
const eq = (lon, lat) => {
  const l = lon * Math.PI / 180, p = lat * Math.PI / 180
  const t = Math.asin(Math.sqrt(3) / 2 * Math.sin(p)), t2 = t * t, t6 = t2 ** 3
  return [2 * Math.sqrt(3) * l * Math.cos(t) / (3 * (9 * A4 * t6 * t2 + 7 * A3 * t6 + 3 * A2 * t2 + A1)), t * (A1 + A2 * t2 + t6 * (A3 + A4 * t2))]
}
const [xmax] = eq(180, 0); const K = 1000 / (2 * xmax); const yTop = eq(0, 84)[1]
const proj = (lon, lat) => { const [x, y] = eq(lon, lat); return [K * (x + xmax), K * (yTop - y)] }
const latOfY = (y) => { let lo = -90, hi = 90; for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; if (proj(0, mid)[1] > y) lo = mid; else hi = mid } return (lo + hi) / 2 }
const load = f => JSON.parse(fs.readFileSync(`${base}/node_modules/world-atlas/${f}`, 'utf8'))
const wc = JSON.parse(fs.readFileSync(`${base}/node_modules/world-countries/countries.json`, 'utf8'))
const a3ByN3 = new Map(wc.map(c => [c.ccn3, c.cca3]))
const countries = (file) => { const t = load(file); return feature(t, t.objects.countries).features.filter(f => f.id !== '010').map((f) => {
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
  const rings = polys.flat().map((r) => { let off = 0; return r.map(([lo, la], i) => { if (i && Math.abs(lo + off - (r[i - 1][0] + (off))) > 180) off += lo < 0 ? 360 : -360; return [lo + off, la] }) })
  const pts = rings.flat(); const lo = pts.map(p => p[0]), la = pts.map(p => p[1])
  return { a3: a3ByN3.get(f.id) ?? f.id, rings, box: [Math.min(...lo), Math.max(...lo), Math.min(...la), Math.max(...la)] }
}) }
const inside = (c, lon, lat) => {
  for (const L of [lon, lon + 360, lon - 360]) {
    if (L < c.box[0] || L > c.box[1] || lat < c.box[2] || lat > c.box[3]) continue
    let n = 0
    for (const r of c.rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [xi, yi] = r[i], [xj, yj] = r[j]
      if ((yi > lat) !== (yj > lat) && L < (xj - xi) * (lat - yi) / (yj - yi) + xi) n++
    }
    if (n % 2) return true
  }
  return false
}
const make = (cs, pitch, bounds) => {
  const out = {}; let total = 0
  for (let y = bounds.y0; y <= bounds.y1; y += pitch) {
    const lat = latOfY(y)
    const sx = Math.abs(proj(1, lat)[0] - proj(0, lat)[0])
    const dl = pitch / sx
    const [x0] = proj(0, lat)
    for (let lon = -180; lon <= 180; lon += dl) {
      const x = proj(lon, lat)[0]
      if (x < bounds.x0 || x > bounds.x1) continue
      const c = cs.find(c => inside(c, lon, lat))
      if (c) { (out[c.a3] ??= []).push(+x.toFixed(1), +y.toFixed(1)); total++ }
    }
  }
  return { out, total }
}
const w = make(countries('countries-110m.json'), 4.3, { x0: 0, x1: 1000, y0: 3, y1: prev.h })
const a = proj(24, 42), b = proj(64, 8); const _e = 0
const z = make(countries('countries-50m.json'), 0.95, { x0: a[0], x1: b[0], y0: a[1], y1: b[1] })
fs.writeFileSync(process.argv[4], JSON.stringify({ w: 1000, h: prev.h, grid: w.out, zgrid: z.out, dots: prev.dots }))
console.log('world pts', w.total, 'zoom pts', z.total, 'bytes', fs.statSync(process.argv[4]).size)
