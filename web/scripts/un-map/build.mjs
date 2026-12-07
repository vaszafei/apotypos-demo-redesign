import fs from 'node:fs'
import { createRequire } from 'node:module'
const base = process.argv[2]
const req = createRequire(`${base}/package.json`)
const { feature } = req('topojson-client')
const match = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'))
match['European Union'] = { a3: 'EUU', n3: null, latlng: [50.85, 4.35] }
// Equal Earth
const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796
const eq = (lon, lat) => {
  const l = lon * Math.PI / 180, p = lat * Math.PI / 180
  const t = Math.asin(Math.sqrt(3) / 2 * Math.sin(p)), t2 = t * t, t6 = t2 ** 3
  const x = 2 * Math.sqrt(3) * l * Math.cos(t) / (3 * (9 * A4 * t6 * t2 + 7 * A3 * t6 + 3 * A2 * t2 + A1))
  const y = t * (A1 + A2 * t2 + t6 * (A3 + A4 * t2))
  return [x, y]
}
const [xmax] = eq(180, 0)
const K = 1000 / (2 * xmax)
const LAT_TOP = 84, LAT_BOT = -57
const yTop = eq(0, LAT_TOP)[1]
const proj = (lon, lat) => { const [x, y] = eq(lon, lat); return [K * (x + xmax), K * (yTop - y)] }
const H = K * (yTop - eq(0, LAT_BOT)[1])
const path = (geom, eps) => {
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates
  let d = ''
  for (const poly of polys) for (const ring of poly) {
    let last = null, s = ''
    ring.forEach(([lon, lat], i) => {
      const p = proj(lon, lat)
      if (last && Math.hypot(p[0] - last[0], p[1] - last[1]) < eps && i < ring.length - 1) return
      const jump = last && Math.abs(p[0] - last[0]) > 400
      s += (s && !jump ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)
      last = p
    })
    d += s + (s.split('M').length > 2 ? '' : 'Z')
  }
  return d
}
const load = f => JSON.parse(fs.readFileSync(`${base}/node_modules/world-atlas/${f}`, 'utf8'))
const wc = JSON.parse(fs.readFileSync(`${base}/node_modules/world-countries/countries.json`, 'utf8'))
const a3ByN3 = new Map(wc.map(c => [c.ccn3, c.cca3]))
const mk = (file, eps, keep) => {
  const t = load(file)
  return feature(t, t.objects.countries).features.filter(f => f.id !== '010').map(f => ({ a3: a3ByN3.get(f.id) ?? f.id, name: f.properties.name, d: path(f.geometry, eps), box: f.geometry })).filter(keep)
}
const world = mk('countries-110m.json', 0.5, () => true).map(({ a3, name, d }) => ({ a3, name, d }))
// the zoom: the 50 m shapes of the Middle East and its neighbours only
const inBox = (g) => { const pts = (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).flat(2); return pts.some(([lo, la]) => lo > 24 && lo < 64 && la > 8 && la < 42) }
const zoom = mk('countries-50m.json', 0.12, c => inBox(c.box)).map(({ a3, name, d }) => ({ a3, name, d }))
const dots = Object.fromEntries(Object.entries(match).map(([n, m]) => { const [x, y] = proj(m.latlng[1], m.latlng[0]); return [n, { a3: m.a3, x: +x.toFixed(1), y: +y.toFixed(1) }] }))
const out = { w: 1000, h: +H.toFixed(1), world, zoom, dots }
fs.writeFileSync(process.argv[4], JSON.stringify(out))
console.log('world', world.length, 'zoom', zoom.length, 'bytes', JSON.stringify(out).length, 'h', out.h)
