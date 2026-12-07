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
const [xmax] = eq(180, 0)
const K = 1000 / (2 * xmax)
const yTop = eq(0, 84)[1]
const proj = (lon, lat) => { const [x, y] = eq(lon, lat); return [K * (x + xmax), K * (yTop - y)] }
const latOfY = (y) => { let lo = -90, hi = 90; for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; if (proj(0, mid)[1] > y) lo = mid; else hi = mid } return (lo + hi) / 2 }
const t50 = JSON.parse(fs.readFileSync(`${base}/node_modules/world-atlas/countries-50m.json`, 'utf8'))
const wc = JSON.parse(fs.readFileSync(`${base}/node_modules/world-countries/countries.json`, 'utf8'))
const a3ByN3 = new Map(wc.map(c => [c.ccn3, c.cca3]))
const cs = feature(t50, t50.objects.countries).features.filter(f => f.id !== '010').map((f) => {
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
  const rings = polys.flat().map((r) => { let off = 0; return r.map(([lo, la], i) => { if (i && Math.abs(lo + off - (r[i - 1][0] + off)) > 180) off += lo < 0 ? 360 : -360; return [lo + off, la] }) })
  const pts = rings.flat(); const lo = pts.map(p => p[0]), la = pts.map(p => p[1])
  return { a3: a3ByN3.get(f.id) ?? f.id, rings, box: [Math.min(...lo), Math.max(...lo), Math.min(...la), Math.max(...la)] }
})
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
const BOXES = {
  'Middle East': [26, 40.5, 62, 18.5],
  'Europe': [-12, 70, 46, 35],
  'Africa': [-20, 38, 52, -36],
  'Asia-Pacific': [60, 40, 180, -48]
}
const out = {}
const boxes = {}
for (const [name, [lo0, la0, lo1, la1]] of Object.entries(BOXES)) {
  const corners = [proj(lo0, la0), proj(lo1, la0), proj(lo0, la1), proj(lo1, la1)]
  const x0 = Math.min(...corners.map(c => c[0])), x1 = Math.max(...corners.map(c => c[0]))
  const y0 = Math.min(...corners.map(c => c[1])), y1 = Math.max(...corners.map(c => c[1]))
  const pitch = (x1 - x0) / 150
  const near = cs.filter(c => c.box[1] > lo0 - 5 && c.box[0] < lo1 + 5 && c.box[3] > Math.min(la0, la1) - 5 && c.box[2] < Math.max(la0, la1) + 5)
  const g = {}
  let total = 0
  for (let y = y0; y <= y1; y += pitch) {
    const lat = latOfY(y)
    const sx = Math.abs(proj(1, lat)[0] - proj(0, lat)[0])
    const dl = pitch / sx
    for (let lon = lo0; lon <= lo1; lon += dl) {
      const x = proj(lon, lat)[0]
      if (x < x0 || x > x1) continue
      const c = near.find(c => inside(c, lon, lat))
      if (c) { (g[c.a3] ??= []).push(+x.toFixed(1), +y.toFixed(1)); total++ }
    }
  }
  out[name] = g
  boxes[name] = { x: +x0.toFixed(1), y: +y0.toFixed(1), w: +(x1 - x0).toFixed(1), h: +(y1 - y0).toFixed(1), pitch: +pitch.toFixed(2) }
  console.log(name, total, boxes[name])
}
fs.writeFileSync(process.argv[4], JSON.stringify({ w: prev.w, h: prev.h, grid: prev.grid, zgrids: out, boxes, dots: prev.dots }))
console.log('bytes', fs.statSync(process.argv[4]).size)
