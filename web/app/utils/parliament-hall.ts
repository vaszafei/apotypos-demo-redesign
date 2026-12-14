// Εκλογές › Κοινοβούλιο: the 300 seats of the hall and who sits in them on a day (public/data/parliament.json, made by scripts/elections/build-parliament.mjs).
// The hall is drawn, not measured: concentric arcs with the groups in wedges from the left to the right of the house (the order of PAR_ORDER).

// A deputy: the group of each stretch of the term (`seq`: from a date, null = from the start of the term), the days of the seat (`in`, `out`: null = from the start / to today)
// and the posts in the government (`min`: from, to, post; a null date is the start of the term / still in the post).
export interface ParMp { id: string, name: string, constituency: string, seq: [string | null, string, number?][], in: string | null, out: string | null, min: [string | null, string | null, string][] }
export interface ParEvent { date: string, kind: string, title: { el: string, en: string }, sources: { publisher: string, published: string, url: string }[] }
// `posts`: the Greek name of each post in the government, by its English name.
export interface ParData { start: string, end: string, seats: number, mps: ParMp[], events: ParEvent[], posts?: Record<string, string> }

// From the left of the house to the right. The deputies with no group sit after the others; an empty seat is drawn hollow.
export const PAR_ORDER = ['kke', 'nea_aristera', 'syriza', 'plefsi', 'pasok', 'nd', 'spartiates', 'niki', 'el', 'independent', 'unknown']
export const PAR_VIEW = { w: 800, h: 430 }
const CX = PAR_VIEW.w / 2
const CY = PAR_VIEW.h - 26
const ROWS = 9
const R_IN = 128
const R_OUT = 352
export const PAR_DOT = 9.2

export interface ParSeat { x: number, y: number, a: number, row: number }
// The seats, from the left to the right (an angle each, the rows of the same angle from the inside to the outside).
export const parSeatList = (n: number): ParSeat[] => {
  const radii = Array.from({ length: ROWS }, (_, i) => R_IN + (R_OUT - R_IN) * i / (ROWS - 1))
  const total = radii.reduce((s, r) => s + r, 0)
  const raw = radii.map(r => r / total * n)
  const counts = raw.map(Math.floor)
  let left = n - counts.reduce((s, c) => s + c, 0)
  const order = raw.map((v, i) => [v - Math.floor(v), i] as const).sort((a, b) => b[0] - a[0])
  for (let k = 0; left > 0; k++, left--) counts[order[k % ROWS]![1]]!++
  const seats: ParSeat[] = []
  radii.forEach((r, row) => {
    for (let j = 0; j < counts[row]!; j++) {
      const a = Math.PI - (j + 0.5) / counts[row]! * Math.PI
      seats.push({ x: CX + r * Math.cos(a), y: CY - r * Math.sin(a), a, row })
    }
  })
  return seats.sort((p, q) => q.a - p.a || p.row - q.row)
}

const DAY = 86400000
const day = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / DAY
export const parDay = day

// The group of a deputy on a day: the last stretch that has begun.
export const parGroupAt = (mp: ParMp, iso: string) => {
  let g = mp.seq[0]![1]
  for (const [from, key] of mp.seq) if (from === null || from <= iso) g = key
  return g
}
// Since when the deputy is in that group (null: from the start of the term).
export const parSince = (mp: ParMp, iso: string) => {
  let since: string | null = null
  let g = mp.seq[0]![1]
  for (const [from, key] of mp.seq) if (from === null || from <= iso) { if (key !== g) since = from; g = key }
  return since
}
// The date of the last change of group is only known to be no later than that day.
export const parSinceApprox = (mp: ParMp, iso: string) => {
  let approx = false
  for (const [from, , a] of mp.seq) if (from === null || from <= iso) approx = !!a
  return approx
}
export const parPostAt = (mp: ParMp, iso: string) => mp.min.find(([from, to]) => (from === null || from <= iso) && (to === null || iso < to))?.[2] ?? null
export const parSits = (mp: ParMp, iso: string) => (mp.in === null || mp.in <= iso) && (mp.out === null || iso < mp.out)

export interface ParSitting { mp: ParMp, group: string, post: string | null, seat: number }
// Who sits on a day, in their seats: the groups one after the other in the order of the house, the deputies of a group in the order of the data.
export const parSitting = (data: ParData, iso: string): ParSitting[] => {
  const rank = (g: string) => { const i = PAR_ORDER.indexOf(g); return i < 0 ? PAR_ORDER.length : i }
  const here = data.mps.map((mp, i) => ({ mp, i, group: parGroupAt(mp, iso) })).filter(x => parSits(x.mp, iso))
  here.sort((a, b) => rank(a.group) - rank(b.group) || a.i - b.i)
  return here.map((x, seat) => ({ mp: x.mp, group: x.group, post: parPostAt(x.mp, iso), seat }))
}
export const parCounts = (sitting: ParSitting[]) => {
  const out: Record<string, number> = {}
  for (const s of sitting) out[s.group] = (out[s.group] ?? 0) + 1
  return out
}
