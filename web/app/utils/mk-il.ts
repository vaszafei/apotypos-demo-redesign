// MOCK ONLY (Αναλύσεις › ΟΗΕ › Ισραήλ–Παλαιστίνη): the numbers of the three mock screens, from the real speeches. Delete with the mocks.
import { unWithOrder } from './un-order'
import type { UnSpeech } from './un-hall'
import { UN_ISRAEL_TOPIC, UN_REGIONS } from './un-hall'

export const MK_DAYS = ['20260922', '20260923', '20260924', '20260925', '20260926', '20260928']
export interface MkRow {
  r: UnSpeech, country: string, region: string, share: number, minutes: number, il: number, hamas: number, attacks: number
  main: boolean, day: number, clock: number, start: number, greece: number, topics: string[]
}
export const mkRows = (rows: UnSpeech[]): MkRow[] => {
  const ordered = unWithOrder(rows).slice().sort((a, b) => (a.date + (a.session ?? '') + String((a.rank ?? 0) + 1000)).localeCompare(b.date + (b.session ?? '') + String((b.rank ?? 0) + 1000)))
  let at = 0
  let last = ''
  return ordered.map((r) => {
    if (last && r.date !== last) at += 30
    last = r.date
    const share = r.shares.find(([k]) => k === UN_ISRAEL_TOPIC)?.[1] ?? 0
    const il = r.targets.reduce((a, [k, n]) => a + (k.includes('Israel') ? n : 0), 0)
    const hamas = r.targets.reduce((a, [k, n]) => a + (k.includes('Hamas') ? n : 0), 0)
    const row = { r, country: r.country, region: r.region, share, minutes: share * r.seconds / 60, il, hamas, attacks: r.counts.attacks, main: r.shares[0]?.[0] === UN_ISRAEL_TOPIC, day: MK_DAYS.indexOf(r.date), clock: r.clock ?? 0, start: at, greece: r.greece.n, topics: r.shares.map(s => s[0]) }
    at += r.seconds / 60
    return row
  })
}
export const mkRegionStats = (rows: MkRow[]) => UN_REGIONS.map((g) => {
  const all = rows.filter(r => r.region === g)
  const on = all.filter(r => r.share > 0)
  const total = all.reduce((s, r) => s + r.r.seconds / 60, 0)
  const min = on.reduce((s, r) => s + r.minutes, 0)
  return { key: g, speeches: all.length, on: on.length, minutes: min, rate: total ? min / total : 0 }
})
export const mkCoTopics = (rows: MkRow[]) => {
  const co = new Map<string, number>()
  for (const r of rows.filter(r => r.share > 0)) for (const k of r.topics) if (k !== UN_ISRAEL_TOPIC) co.set(k, (co.get(k) ?? 0) + 1)
  return [...co].sort((a, b) => b[1] - a[1])
}
export const mkDayStats = (rows: MkRow[]) => MK_DAYS.map((d, i) => {
  const all = rows.filter(r => r.day === i)
  const total = all.reduce((s, r) => s + r.r.seconds / 60, 0)
  const min = all.reduce((s, r) => s + r.minutes, 0)
  return { day: d, speeches: all.length, on: all.filter(r => r.share > 0).length, minutes: min, rate: total ? min / total : 0 }
})
