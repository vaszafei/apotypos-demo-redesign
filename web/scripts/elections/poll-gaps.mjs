// What each pollster's file is missing in a window: the months with no record and the leads (polls/leads.json, articles that name the pollster but match no record), as Markdown.
// Usage (in web/): node scripts/elections/poll-gaps.mjs [slug ...] [--from YYYY-MM-DD] [--to YYYY-MM-DD] > gaps.md
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const args = process.argv.slice(2)
const option = (name, fallback) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : fallback }
const from = option('from', '2023-06-26')
const to = option('to', new Date().toISOString().slice(0, 10))
const only = args.filter((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'))
const dir = fileURLToPath(new URL('polls/', import.meta.url))
const META = new Set(['pollsters.meta.json', 'outlets.meta.json', 'coverage.json', 'leads.json', 'lead-documents-gpo.json'])
const leads = JSON.parse(readFileSync(`${dir}leads.json`, 'utf8')).leads
const months = []
const first = new Date(`${from.slice(0, 7)}-01T00:00:00Z`)
if (from.slice(8) !== '01') first.setUTCMonth(first.getUTCMonth() + 1)
for (const d = first; d.toISOString().slice(0, 10) <= to; d.setUTCMonth(d.getUTCMonth() + 1)) months.push(d.toISOString().slice(0, 7))

console.log(`# Poll gaps, ${from} to ${to}\n\nMade by \`node web/scripts/elections/poll-gaps.mjs\`. A month with no record is not always a gap: many pollsters publish nothing in July and August, or between series. Each pollster's \`<slug>.notes.md\` has a **Gaps** section with the polls already searched for and not found; read it before searching again.\n`)
for (const file of readdirSync(dir).filter((f) => f.endsWith('.json') && !META.has(f)).sort()) {
  const slug = file.slice(0, -5)
  if (only.length && !only.includes(slug)) continue
  const polls = JSON.parse(readFileSync(`${dir}${file}`, 'utf8')).polls.filter((p) => p.fieldworkEnd >= from && p.fieldworkEnd <= to)
  const have = new Set(polls.map((p) => p.fieldworkEnd.slice(0, 7)))
  const missing = months.filter((m) => !have.has(m))
  const mine = leads.filter((l) => l.pollster === slug && l.date >= from && l.date <= to).sort((a, b) => a.date.localeCompare(b.date))
  console.log(`## ${slug}\n\n${polls.length} records in the window, in ${have.size} of ${months.length} months.\n`)
  console.log(`- **Months with no record (${missing.length}):** ${missing.join(', ') || 'none'}`)
  console.log(`- **Leads (${mine.length}):**${mine.length ? '' : ' none'}`)
  for (const l of mine) console.log(`  - ${l.date} · ${l.outlet} · ${l.title} · ${l.url}`)
  console.log('')
}
