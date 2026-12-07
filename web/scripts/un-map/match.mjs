import fs from 'node:fs'
const base = process.argv[2]
const wc = JSON.parse(fs.readFileSync(`${base}/node_modules/world-countries/countries.json`, 'utf8'))
const rows = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')).rows
const names = rows.map(r => r.country)
const ALIAS = { 'United States of America': 'USA', 'Russian Federation': 'RUS', 'Türkiye': 'TUR', 'Republic of Korea': 'KOR', "Democratic People's Republic of Korea": 'PRK', 'Democratic Republic of the Congo': 'COD', 'Congo': 'COG', 'Tanzania': 'TZA', 'Moldova': 'MDA', 'Syria': 'SYR', 'Iran': 'IRN', 'Viet Nam': 'VNM', "Lao People's Democratic Republic": 'LAO', 'Naoero': 'NRU', 'Micronesia': 'FSM', 'Saint Vincent and Grenadines': 'VCT', 'Cabo Verde': 'CPV', 'Eswatini': 'SWZ', 'Sao Tome and Principe': 'STP', 'Brunei Darussalam': 'BRN', 'Czechia': 'CZE', 'Holy See': 'VAT', 'State of Palestine': 'PSE', 'European Union': null, "Côte d'Ivoire": 'CIV', 'Bolivia': 'BOL', 'Venezuela': 'VEN', 'North Macedonia': 'MKD', 'Timor-Leste': 'TLS', 'Bahamas': 'BHS', 'Gambia': 'GMB', 'Saint Kitts and Nevis': 'KNA', 'Saint Lucia': 'LCA', 'United Kingdom': 'GBR' }
const byA3 = new Map(wc.map(c => [c.cca3, c]))
const norm = s => s.toLowerCase().replace(/[^a-z]/g, '')
const out = {}
const miss = []
for (const n of names) {
  let c = ALIAS[n] !== undefined ? byA3.get(ALIAS[n]) : null
  if (!c && ALIAS[n] === undefined) c = wc.find(x => norm(x.name.common) === norm(n) || norm(x.name.official) === norm(n))
  if (c) out[n] = { a3: c.cca3, n3: c.ccn3, latlng: c.capitalInfo?.latlng?.length ? c.capitalInfo.latlng : c.latlng }
  else miss.push(n)
}
console.log('unmatched', miss, 'matched', Object.keys(out).length, 'of', names.length)
fs.writeFileSync(process.argv[4], JSON.stringify(out))
