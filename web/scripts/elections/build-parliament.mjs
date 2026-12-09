// Εκλογές › Κοινοβούλιο: the deputies (parliament/mps.json) and the dated changes of the groups (parliament/events.json) as one fixture,
// docs/redesign/prototypes/data/parliament.js (window.FIXTURES.parliament), which `npm run sync` turns into public/data/parliament.json.
// Run: node scripts/elections/build-parliament.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const here = (path) => fileURLToPath(new URL(path, import.meta.url))
const mps = JSON.parse(readFileSync(here('parliament/mps.json'), 'utf8'))
const events = JSON.parse(readFileSync(here('parliament/events.json'), 'utf8'))
const posts = JSON.parse(readFileSync(here('parliament/posts.json'), 'utf8'))
const START = '2023-06-25'
const END = '2026-12-09'
for (const mp of mps) {
  if (!mp.seq?.length) throw new Error(`no group: ${mp.id}`)
  for (const [d] of mp.seq) if (d !== null && (d < START || d > END)) throw new Error(`group date out of the term: ${mp.id} ${d}`)
}
const body = { start: START, end: END, seats: 300, mps, events: events.sort((a, b) => a.date.localeCompare(b.date)), posts }
writeFileSync(here('../../../docs/redesign/prototypes/data/parliament.js'), `window.FIXTURES=window.FIXTURES||{};window.FIXTURES["parliament"]=${JSON.stringify(body)};\n`)
const sitting = mps.filter((m) => m.out === null).length
console.log(`${mps.length} deputies (${sitting} sit today), ${events.length} dated events`)
