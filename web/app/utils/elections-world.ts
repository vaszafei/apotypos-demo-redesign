// Εκλογές as a plegma (public/data/electionsWorld.json, made by scripts/elections/build-fixture.mjs): the official results and the poll records.
export interface ElwElection { id: string, date: string, type: 'parliament' | 'european', registered: number, valid: number, blank: number, invalid: number, official: boolean, results: Record<string, number>, seats: Record<string, number> }
// A district (the ids of the Ministry): its seats and, for each election, the valid votes, the registered, the blank and the invalid, and the share of each party.
export interface ElwDistrict { name: string, seats: number | null, e: Record<string, { valid: number, reg: number, blank: number, invalid: number, r: Record<string, number> }> }
// `e` is the vote estimate as printed; `i` the intention as a share of the valid vote, only when the release has no estimate; `u` the share of the sample that named no party.
export interface ElwPoll { id: string, pollster: string, client: string | null, from: string, to: string, n: number | null, scope: 'parliament' | 'european', e: Record<string, number> | null, i: Record<string, number> | null, u: number | null, url: string | null }
export interface ElwData { elections: ElwElection[], districts: Record<string, ElwDistrict>, parties: { key: string, n: number, vote: boolean }[], pollsters: { name: string, n: number }[], polls: ElwPoll[] }
export type ElwView = 'time' | 'lanes'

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

export const ELW_DEFAULT = ['nd', 'pasok', 'elas']
