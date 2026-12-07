// Αναλύσεις › ΟΗΕ › Ισραήλ–Παλαιστίνη as a map (components/un/UnIsraelStage.vue): one row for each speech with the numbers of the topic, in the order the countries spoke in (utils/un-order.ts).
import type { UnSpeech } from './un-hall.ts'
import { UN_ISRAEL_TOPIC, UN_REGIONS } from './un-hall.ts'
import { unAttacksOn } from './un-israel.ts'

export interface UnMapRow {
  r: UnSpeech, country: string, region: string
  // The share of the speech on the topic and the minutes of it (0 when the topic is not among the main topics of the speech), the attacks on Israel and on Hamas, and all the attacks.
  share: number, minutes: number, il: number, hamas: number, attacks: number
  // The topic is the main topic of the speech; the index of the day of the session; the minutes since the start of the debate (a gap between two days is not counted).
  main: boolean, day: number, start: number
}

// The days of the session, in order (yyyymmdd).
export const unMapDays = (rows: UnSpeech[]) => [...new Set(rows.map(r => r.date))].sort()

export const unMapRows = (rows: UnSpeech[]): UnMapRow[] => {
  const days = unMapDays(rows)
  const ordered = rows.slice().sort((a, b) => (a.date + (a.session ?? '') + String((a.rank ?? 0) + 1000)).localeCompare(b.date + (b.session ?? '') + String((b.rank ?? 0) + 1000)))
  let at = 0
  let last = ''
  return ordered.map((r) => {
    if (last && r.date !== last) at += 30
    last = r.date
    const share = r.shares.find(([k]) => k === UN_ISRAEL_TOPIC)?.[1] ?? 0
    const row = { r, country: r.country, region: r.region, share, minutes: share * r.seconds / 60, il: unAttacksOn(r, 'Israel'), hamas: unAttacksOn(r, 'Hamas'), attacks: r.counts.attacks, main: r.shares[0]?.[0] === UN_ISRAEL_TOPIC, day: days.indexOf(r.date), start: at }
    at += r.seconds / 60
    return row
  })
}

// For each region: its speeches, the ones on the topic, the minutes on the topic and their share of all the minutes the region spoke.
export const unMapRegions = (rows: UnMapRow[]) => UN_REGIONS.map((g) => {
  const all = rows.filter(r => r.region === g)
  const on = all.filter(r => r.share > 0)
  const total = all.reduce((s, r) => s + r.r.seconds / 60, 0)
  const minutes = on.reduce((s, r) => s + r.minutes, 0)
  return { key: g, speeches: all.length, on: on.length, minutes, rate: total ? minutes / total : 0 }
})

// The same for each day of the session.
export const unMapDayStats = (rows: UnMapRow[], days: string[]) => days.map((d, i) => {
  const all = rows.filter(r => r.day === i)
  const total = all.reduce((s, r) => s + r.r.seconds / 60, 0)
  const minutes = all.reduce((s, r) => s + r.minutes, 0)
  return { day: d, speeches: all.length, on: all.filter(r => r.share > 0).length, minutes, rate: total ? minutes / total : 0 }
})
