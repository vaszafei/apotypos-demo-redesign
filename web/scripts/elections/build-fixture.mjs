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
const PARTY = { 2: 'nd', 4: 'syriza', 106: 'pasok', 3: 'kke', 108: 'el', 131: 'niki', 123: 'plefsi', 122: 'mera25', 157: 'spartiates', 166: 'nea_aristera', 158: 'fl', 164: 'dimokrates', 163: 'patriotes', 169: 'kosmos', 41: 'xa', 57: 'anel', 75: 'potami', 15: 'ek', 44: 'antarsya', 28: 'oikologoi' }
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
const raws = readdirSync(rawDir).filter((f) => f.endsWith('.json')).map((file) => JSON.parse(readFileSync(`${rawDir}${file}`, 'utf8'))).sort((a, b) => a.election.date.localeCompare(b.election.date))
const elections = raws.map((d) => {
  const res = d.national.result
  // The seats: those of the districts and of the whole country (the 12 of the state list in a parliamentary election, all 21 in the European).
  const seats = {}
  for (const p of res.party) if (PARTY[p.PARTY_ID] && (p.Edres || p.EdresEpik)) seats[PARTY[p.PARTY_ID]] = p.Edres + p.EdresEpik
  return { id: d.election.id, date: d.election.date, type: d.election.type === 'european' ? 'european' : 'parliament', registered: res.Gramenoi, valid: res.Egkyra, blank: res.Leyka, invalid: res.Akyra, official: res.official === 1 || d.election.type === 'european', results: shares(res.party), seats }
}).sort((a, b) => a.date.localeCompare(b.date))

// The votes of each party (the ones the polls name) and the rest as `other`, from a list of parties with VOTES, for the valid votes `valid`.
const votes = (parties, valid) => {
  const v = {}
  for (const p of parties) if (PARTY[p.PARTY_ID]) v[PARTY[p.PARTY_ID]] = (v[PARTY[p.PARTY_ID]] ?? 0) + (p.VOTES ?? p.PVOTES ?? 0)
  v.other = Math.max(0, valid - Object.values(v).reduce((s, n) => s + n, 0))
  return v
}
const asList = (prev) => Object.entries(prev ?? {}).map(([id, x]) => ({ PARTY_ID: +id, VOTES: x.PVOTES }))
// The election each one of the Ministry's files compares with (its `prev`): an election of the set, or the one before the first (the national election of 2015, the European election of 2014).
const PREV = { 'gr-european-2019-05': 'european-2014', 'gr-national-2019-07': 'national-2015', 'gr-national-2023-05': 'gr-national-2019-07', 'gr-national-2023-06': 'gr-national-2023-05', 'gr-european-2024-06': 'gr-european-2019-05' }
for (const e of elections) {
  const d = raws.find(r => r.election.id === e.id)
  e.prev = PREV[e.id]
  e.pvalid = d.national.meta.PEgkyra
  e.pv = votes(asList(d.national.meta.prev), e.pvalid)
  e.v = votes(d.national.result.party, e.valid)
}

// The districts (the 59 of the map and the votes abroad), the regions they belong to (SNOM_ID of the Ministry, the 13 Περιφέρειες) and the municipalities, for the map of the overview.
const districts = {}
for (const d of raws) {
  for (const [id, x] of Object.entries(d.districts)) {
    const r = x.result, m = x.meta
    const row = districts[id] ??= { name: m.Descr, area: m.ElectionAreaGr ?? null, region: m.SNOM_ID || null, nomos: m.NOMOS_ID || null, population: m.Population || null, seats: m.Edres ?? null, towns: Object.entries(d.municipalities).filter(([, t]) => t.district === id).length, e: {} }
    row.name = m.Descr
    row.e[d.election.id] = { valid: r.Egkyra, reg: r.Gramenoi, blank: r.Leyka, invalid: r.Akyra, v: votes(r.party, r.Egkyra), pvalid: m.PEgkyra, pv: votes(asList(m.prev), m.PEgkyra) }
  }
}
const towns = {}
for (const d of raws) {
  for (const [id, t] of Object.entries(d.municipalities)) {
    const row = towns[id] ??= { name: t.name, district: t.district, e: {} }
    row.name = t.name; row.district = t.district
    row.e[d.election.id] = { valid: t.result.Egkyra, reg: t.result.Gramenoi, v: votes(t.result.party, t.result.Egkyra) }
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

// The group that owns the outlet a poll was made for: from the outlets of polls/outlets.meta.json and its groups, then the media clients of polls/pollsters.meta.json (which also say `independent`).
// The names of the groups are those of the app (docs/redesign/prototypes/data/ownership.json) where it has the group. A client that no file knows (Παραπολιτικά is in the media of the app, under DPG; ΤΑΣΕΙΣ is the barometer of MRB; a self-funded poll) has none.
const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s*\(.*\)$/, '').trim()
const APP_GROUP = [[/^Wide Media/, 'Συμφέροντα Μπάκου-Καϋμενάκη'], [/^Vardinogiannis/, 'Όμιλος Βαρδινογιάννη'], [/SKAI/, 'Όμιλος ΣΚΑΪ'], [/^Dimera/, 'Συμφέροντα Σαββίδη']]
const appGroup = (g) => APP_GROUP.find(([re]) => re.test(g))?.[1] ?? g
const outletGroup = new Map([['παραπολιτικα', 'DPG Digital Media']])
const outletsMeta = JSON.parse(readFileSync(`${pollDir}outlets.meta.json`, 'utf8'))
const slugGroup = new Map(outletsMeta.outlets.map((o) => [o.slug, o.appGroup ?? appGroup(o.group)]))
for (const o of outletsMeta.outlets) outletGroup.set(plain(o.name), o.appGroup ?? appGroup(o.group))
for (const g of outletsMeta.groups) for (const name of g.outlets) outletGroup.set(plain(name), appGroup(g.name))
for (const pm of JSON.parse(readFileSync(`${pollDir}pollsters.meta.json`, 'utf8')).pollsters) for (const c of pm.mediaClients ?? []) if (!outletGroup.has(plain(c.outlet))) outletGroup.set(plain(c.outlet), appGroup(c.group))
const groupOf = (p) => (p.clientSlug && slugGroup.get(p.clientSlug)) || (p.client ? outletGroup.get(plain(p.client.replace(/\s+90,1 FM$/, ''))) ?? null : null)

// Ownership that changed inside the window (the `changes` of polls/outlets.meta.json): before the date the outlet belonged to a person or a cooperative with no group, so its polls are `independent`.
const OWNED_FROM = { protagon: '2026-11-03', efsyn: '2025-12-12', iefimerida: '2026-01-01' }
const groupAt = (p) => (p.clientSlug in OWNED_FROM && p.fieldworkEnd < OWNED_FROM[p.clientSlug] ? 'independent' : groupOf(p))

const polls = records.map((p) => {
  const intention = p.intention ?? null
  const gone = intention ? ['undecided', 'blank_invalid', 'abstain', 'no_answer'].reduce((s, k) => s + (intention[k] ?? 0), 0) : 0
  return {
    id: p.id,
    pollster: p.pollster,
    client: p.client ?? null,
    g: groupAt(p),
    from: p.fieldworkStart,
    to: p.fieldworkEnd,
    n: p.sample ?? null,
    scope: p.question === 'european' ? 'european' : 'parliament',
    e: p.estimate ? Object.fromEntries(Object.entries(p.estimate).map(([k, v]) => [k, r1(v)])) : null,
    i: intention ? validShare(intention) : null,
    // The share of the sample that did not name a party (undecided, blank, abstain), when the chart prints it.
    u: intention && gone ? r1(gone) : null,
    url: p.sourceUrl ?? null
  }
}).filter((p) => p.e || p.i)

const count = {}
for (const p of polls) for (const k of new Set([...Object.keys(p.e ?? {}), ...Object.keys(p.i ?? {})])) count[k] = (count[k] ?? 0) + 1
const parties = Object.entries(count).filter(([k, n]) => n >= MIN_VALUES && k !== 'other').sort((a, b) => b[1] - a[1]).map(([key, n]) => ({
  key,
  n,
  vote: elections.filter((e) => e.results[key] !== undefined).length > 0
}))

const pollsters = [...new Set(polls.map((p) => p.pollster))].map((name) => ({ name, n: polls.filter((p) => p.pollster === name).length })).sort((a, b) => b.n - a.n)

// The affairs of scandals.json (one level above polls/): what the timeline draws as a dashed line with a source to open.
const scandals = JSON.parse(readFileSync(here('scandals.json'), 'utf8')).scandals.map((s) => ({ id: s.id, date: s.date, affair: s.affair, confirmed: s.confirmed, title: s.title, note: s.note, sources: s.sources, polls: s.polls }))

const body = { elections, parties, pollsters, polls, scandals }
writeFileSync(out, `window.FIXTURES=window.FIXTURES||{};window.FIXTURES["electionsWorld"]=${JSON.stringify(body)};\n`)
const outMap = here('../../../docs/redesign/prototypes/data/electionsMap.js')
writeFileSync(outMap, `window.FIXTURES=window.FIXTURES||{};window.FIXTURES["electionsMap"]=${JSON.stringify({ districts, towns })};\n`)
console.log(`${elections.length} elections, ${polls.length} polls (${polls.filter((p) => p.e).length} with an estimate, ${polls.filter((p) => p.i).length} with an intention, ${polls.filter((p) => p.g).length} with a group), ${parties.length} parties, ${pollsters.length} pollsters -> ${out}`)
