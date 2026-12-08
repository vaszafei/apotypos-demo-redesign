// Εκλογές as a plegma (public/data/electionsWorld.json, made by scripts/elections/build-fixture.mjs): the official results and the poll records.
export interface ElwElection { id: string, date: string, type: 'parliament' | 'european', registered: number, valid: number, blank: number, invalid: number, official: boolean, results: Record<string, number>, seats: Record<string, number>, prev: string, pvalid: number, pv: Record<string, number>, v: Record<string, number> }
export interface ElwPoll { id: string, pollster: string, client: string | null, from: string, to: string, n: number | null, scope: 'parliament' | 'european', e: Record<string, number> | null, i: Record<string, number> | null, u: number | null, url: string | null }
export interface ElwData { elections: ElwElection[], parties: { key: string, n: number, vote: boolean }[], pollsters: { name: string, n: number }[], polls: ElwPoll[] }

const DAY = 86400000
export const elwDay = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / DAY

// A party has one color on every chart (the --party-* tokens); the key of Νέα Αριστερά in the tokens is near.
export const elwColor = (key: string) => `var(--party-${key === 'nea_aristera' ? 'near' : key})`

// What a poll says about a party: the estimate when it has one, else the intention over the valid vote.
export const elwValue = (p: ElwPoll, key: string) => (p.e ?? p.i)?.[key]
export const elwIsEstimate = (p: ElwPoll) => p.e !== null

// The polls that name the party, by the day fieldwork ended.
export const elwSeries = (polls: ElwPoll[], key: string) => polls.flatMap(p => { const v = elwValue(p, key); return v === undefined ? [] : [{ p, day: elwDay(p.to), v }] }).sort((a, b) => a.day - b.day)

// The weather of the polls: the median of the polls within `half` days of each of `steps` days, so one pollster's outlier does not move it.
export const elwTrend = (series: { day: number, v: number }[], from: number, to: number, half = 28, steps = 90) => {
  const out: { day: number, v: number }[] = []
  for (let k = 0; k <= steps; k++) {
    const day = from + (to - from) * k / steps
    const near = series.filter(s => Math.abs(s.day - day) <= half).map(s => s.v).sort((a, b) => a - b)
    if (near.length < 3) continue
    const mid = near.length >> 1
    out.push({ day, v: near.length % 2 ? near[mid]! : (near[mid - 1]! + near[mid]!) / 2 })
  }
  return out
}

// The step of a scale from 0 to `max`: 5 up to 30 %, 10 above.
export const elwTicks = (max: number) => { const step = max > 30 ? 10 : 5; return Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step) }


// The votes of a place in an election (a district, a municipality or a sum of them): the valid, the registered, the blank and the invalid, the votes of each party and the rest as `other`,
// and the same of the election the Ministry compares with (`pv`, `pvalid`: the national election of 2019, May 2023 or the European election of 2019).
export interface ElwVotes { valid: number, reg: number, blank: number, invalid: number, v: Record<string, number>, pvalid: number, pv: Record<string, number> }
export interface ElwDistrict { name: string, area: string | null, region: number | null, nomos: number | null, population: number | null, seats: number | null, towns: number, e: Record<string, ElwVotes> }
export interface ElwTown { name: string, district: string, e: Record<string, { valid: number, reg: number, v: Record<string, number> }> }
export interface ElwMapData { districts: Record<string, ElwDistrict>, towns: Record<string, ElwTown> }

export const elwPct = (v: Record<string, number>, valid: number, key: string) => (valid > 0 ? (v[key] ?? 0) / valid * 100 : 0)
// The parties of a place from the first to the last: [key, share of the valid vote, votes].
export const elwRank = (v: Record<string, number>, valid: number): [string, number, number][] => Object.entries(v).filter(([k]) => k !== 'other').sort((a, b) => b[1] - a[1]).map(([k, n]) => [k, valid > 0 ? n / valid * 100 : 0, n])
export const elwTurnout = (x: { valid: number, blank: number, invalid: number, reg: number }) => (x.reg > 0 ? (x.valid + x.blank + x.invalid) / x.reg * 100 : 0)
// The change of a party's share from the election before: null when there is none to compare, `isNew` when the party had no vote then (it did not stand).
export const elwSwing = (x: { valid: number, v: Record<string, number>, pvalid: number, pv: Record<string, number> }, key: string) => (x.pvalid > 0 ? { pp: elwPct(x.v, x.valid, key) - elwPct(x.pv, x.pvalid, key), isNew: (x.pv[key] ?? 0) === 0 } : null)
export const elwSum = (list: ElwVotes[]): ElwVotes => {
  const out: ElwVotes = { valid: 0, reg: 0, blank: 0, invalid: 0, v: {}, pvalid: 0, pv: {} }
  for (const x of list) {
    out.valid += x.valid; out.reg += x.reg; out.blank += x.blank; out.invalid += x.invalid; out.pvalid += x.pvalid
    for (const [k, n] of Object.entries(x.v)) out.v[k] = (out.v[k] ?? 0) + n
    for (const [k, n] of Object.entries(x.pv)) out.pv[k] = (out.pv[k] ?? 0) + n
  }
  return out
}

// The outlet that a poll was made for (its `client`), without the notes in brackets and the second names of the same outlet; null when the file does not say. The polls that a company paid itself are one outlet: «Αυτοχρηματοδοτούμενη».
export const ELW_SELF = 'Αυτοχρηματοδοτούμενη'
export function elwOutlet(p: ElwPoll): string | null {
  if (!p.client) return null
  const c = p.client.replace(/\s*\(.*\)$/, '').trim()
  if (c.startsWith(ELW_SELF)) return ELW_SELF
  if (c.startsWith('Παραπολιτικά')) return 'Παραπολιτικά'
  if (c.startsWith('ΤΑΣΕΙΣ')) return 'ΤΑΣΕΙΣ'
  return c.toUpperCase() === 'ALPHA' ? 'Alpha' : c
}

// A smooth line through points that go from left to right (a cubic curve that never goes past the points).
export const elwSmooth = (points: { x: number, y: number }[]) => {
  const p = points.filter((q, i) => i === 0 || q.x - points[i - 1]!.x >= 0.5)
  if (!p.length) return ''
  const f = (v: number) => v.toFixed(1)
  if (p.length === 1) return `M${f(p[0]!.x)} ${f(p[0]!.y)}`
  const dx = p.slice(1).map((q, i) => q.x - p[i]!.x)
  const m = p.slice(1).map((q, i) => (q.y - p[i]!.y) / dx[i]!)
  const t = p.map((_, i) => {
    if (i === 0) return m[0]!
    if (i === p.length - 1) return m[i - 1]!
    const a = m[i - 1]!
    const b = m[i]!
    return a * b <= 0 ? 0 : 3 * (dx[i - 1]! + dx[i]!) / ((2 * dx[i]! + dx[i - 1]!) / a + (dx[i]! + 2 * dx[i - 1]!) / b)
  })
  return p.slice(1).reduce((d, q, i) => `${d}C${f(p[i]!.x + dx[i]! / 3)} ${f(p[i]!.y + t[i]! * dx[i]! / 3)} ${f(q.x - dx[i]! / 3)} ${f(q.y - t[i + 1]! * dx[i]! / 3)} ${f(q.x)} ${f(q.y)}`, `M${f(p[0]!.x)} ${f(p[0]!.y)}`)
}

// The ownership group of the outlets that the polls were made for, where the groups of the app (whoownsthemedia.gr, ownership.json) say it: the outlets that the app follows (Alpha, Skai.gr, Iefimerida, Flash.gr, Parapolitika) and ANT1, the channel of Antenna Group.
// The outlets that are not here have no group in our data (MEGA, ACTION 24 and OPEN are not in it yet).
export const ELW_OUTLET_GROUP: Record<string, string> = {
  'Alpha': 'Όμιλος Βαρδινογιάννη',
  'ΣΚΑΪ': 'Όμιλος ΣΚΑΪ',
  'iefimerida': 'Συμφέροντα Μπάκου-Καϋμενάκη',
  'Flash.gr': 'Συμφέροντα Μπάκου-Καϋμενάκη',
  'Παραπολιτικά': 'DPG Digital Media',
  'ANT1': 'Antenna Group'
}
export const elwGroup = (p: ElwPoll) => ELW_OUTLET_GROUP[elwOutlet(p) ?? ''] ?? null
