// Εκλογές: the official results (raw/*.json) and the poll records (polls/<pollster>.json) as one compact fixture,
// docs/redesign/prototypes/data/electionsWorld.js (window.FIXTURES.electionsWorld), which `npm run sync` turns into public/data/electionsWorld.json.
// Run: node scripts/elections/build-fixture.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const here = (path) => fileURLToPath(new URL(path, import.meta.url))
const rawDir = process.env.RAW_DIR ? `${process.env.RAW_DIR}/` : here('raw/')
const pollDir = process.env.POLLS_DIR ? `${process.env.POLLS_DIR}/` : here('polls/')
const out = here('../../../docs/redesign/prototypes/data/electionsWorld.js')

// The id of a party in the Ministry files -> the key of the poll files. A party that no poll names is left to `other`.
const PARTY = { 2: 'nd', 4: 'syriza', 106: 'pasok', 3: 'kke', 108: 'el', 131: 'niki', 123: 'plefsi', 122: 'mera25', 157: 'spartiates', 166: 'nea_aristera', 158: 'fl', 164: 'dimokrates', 163: 'patriotes', 169: 'kosmos' }
// What a poll prints that is not a party: it is not part of the valid vote.
const NOT_VOTE = new Set(['undecided', 'blank_invalid', 'abstain', 'no_answer'])
const MIN_VALUES = 5
const META = new Set(['pollsters.meta.json', 'outlets.meta.json', 'coverage.json', 'leads.json', 'lead-documents-gpo.json'])
const r1 = (v) => Math.round(v * 10) / 10

const shares = (parties) => {
  const results = {}
  for (const p of parties) if (PARTY[p.PARTY_ID]) results[PARTY[p.PARTY_ID]] = r1(p.Perc)
  results.other = r1(100 - Object.values(results).reduce((s, v) => s + v, 0))
  return results
}
const raws = readdirSync(rawDir).filter((f) => f.endsWith('.json')).sort().map((file) => JSON.parse(readFileSync(`${rawDir}${file}`, 'utf8')))
const elections = raws.map((d) => {
  const res = d.national.result
  // The seats: those of the districts and of the whole country (the 12 of the state list in a parliamentary election, all 21 in the European).
  const seats = {}
  for (const p of res.party) if (PARTY[p.PARTY_ID] && (p.Edres || p.EdresEpik)) seats[PARTY[p.PARTY_ID]] = p.Edres + p.EdresEpik
  return { id: d.election.id, date: d.election.date, type: d.election.type === 'european' ? 'european' : 'parliament', registered: res.Gramenoi, valid: res.Egkyra, blank: res.Leyka, invalid: res.Akyra, official: res.official === 1 || d.election.type === 'european', results: shares(res.party), seats }
}).sort((a, b) => a.date.localeCompare(b.date))

// The districts (the 59 of the map and the votes abroad): for each election the valid votes, the registered and the share of each party.
const districts = {}
for (const d of raws) {
  for (const [id, x] of Object.entries(d.districts)) {
    const r = x.result
    const row = districts[id] ??= { name: x.meta.Descr, seats: x.meta.Edres ?? null, e: {} }
    row.e[d.election.id] = { valid: r.Egkyra, reg: r.Gramenoi, blank: r.Leyka, invalid: r.Akyra, r: shares(r.party) }
  }
}

// The intention as the share of the valid vote: what is printed for the parties and "other", over their sum.
const validShare = (intention) => {
  const keys = Object.keys(intention).filter((k) => !NOT_VOTE.has(k))
  const base = keys.reduce((s, k) => s + intention[k], 0)
  if (base <= 0) return null
  return Object.fromEntries(keys.map((k) => [k, r1(intention[k] / base * 100)]))
}

const records = []
for (const file of readdirSync(pollDir).filter((f) => f.endsWith('.json') && !META.has(f)).sort()) {
  for (const p of JSON.parse(readFileSync(`${pollDir}${file}`, 'utf8')).polls) records.push(p)
}
records.sort((a, b) => a.fieldworkEnd.localeCompare(b.fieldworkEnd) || a.id.localeCompare(b.id))

const polls = records.map((p) => {
  const intention = p.intention ?? null
  const gone = intention ? ['undecided', 'blank_invalid', 'abstain', 'no_answer'].reduce((s, k) => s + (intention[k] ?? 0), 0) : 0
  return {
    id: p.id,
    pollster: p.pollster,
    client: p.client ?? null,
    from: p.fieldworkStart,
    to: p.fieldworkEnd,
    n: p.sample ?? null,
    scope: p.question === 'european' ? 'european' : 'parliament',
    e: p.estimate ? Object.fromEntries(Object.entries(p.estimate).map(([k, v]) => [k, r1(v)])) : null,
    i: !p.estimate && intention ? validShare(intention) : null,
    // The share of the sample that did not name a party (undecided, blank, abstain), when the chart prints it.
    u: intention && gone ? r1(gone) : null,
    url: p.sourceUrl ?? null
  }
}).filter((p) => p.e || p.i)

const count = {}
for (const p of polls) for (const k of Object.keys(p.e ?? p.i)) count[k] = (count[k] ?? 0) + 1
const parties = Object.entries(count).filter(([k, n]) => n >= MIN_VALUES && k !== 'other').sort((a, b) => b[1] - a[1]).map(([key, n]) => ({
  key,
  n,
  vote: elections.filter((e) => e.results[key] !== undefined).length > 0
}))

const pollsters = [...new Set(polls.map((p) => p.pollster))].map((name) => ({ name, n: polls.filter((p) => p.pollster === name).length })).sort((a, b) => b.n - a.n)

const body = { elections, districts, parties, pollsters, polls }
writeFileSync(out, `window.FIXTURES=window.FIXTURES||{};window.FIXTURES["electionsWorld"]=${JSON.stringify(body)};\n`)
console.log(`${elections.length} elections, ${polls.length} polls (${polls.filter((p) => p.e).length} with an estimate), ${parties.length} parties, ${pollsters.length} pollsters -> ${out}`)
