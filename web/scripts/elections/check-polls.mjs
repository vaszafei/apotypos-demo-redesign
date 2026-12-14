// The poll files (polls/<slug>.json) before they go into the fixture: the shape of each record, the source rules a script can see, and the records that were already there (unchanged since --base).
// Usage (in web/): node scripts/elections/check-polls.mjs [slug ...] [--base <git ref, default HEAD>]
// A rule broken by a new record is an error (exit code 1); by a record that was already there, a warning.
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const args = process.argv.slice(2)
const baseAt = args.indexOf('--base')
const base = baseAt >= 0 ? args[baseAt + 1] : 'HEAD'
const only = args.filter((a, i) => !a.startsWith('--') && !(baseAt >= 0 && i === baseAt + 1))
const dir = fileURLToPath(new URL('polls/', import.meta.url))
const repo = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: dir, encoding: 'utf8' }).trim()
const rel = (file) => `${dir.slice(repo.length + 1)}${file}`
const META = new Set(['pollsters.meta.json', 'outlets.meta.json', 'coverage.json', 'leads.json', 'lead-documents-gpo.json'])
const files = readdirSync(dir).filter((f) => f.endsWith('.json') && !META.has(f) && (!only.length || only.includes(f.slice(0, -5)))).sort()
const outlets = new Set(JSON.parse(readFileSync(`${dir}outlets.meta.json`, 'utf8')).outlets.map((o) => o.slug))

const FIELDS = ['id', 'pollster', 'client', 'clientSlug', 'fieldworkStart', 'fieldworkEnd', 'published', 'sample', 'method', 'scope', 'sourceTier', 'sourceUrl', 'documentUrl', 'archiveUrl', 'question', 'intention', 'estimate', 'labels', 'notes']
const KNOWN = new Set(['nd', 'syriza', 'pasok', 'kke', 'el', 'niki', 'plefsi', 'spartiates', 'mera25', 'nea_aristera', 'fl', 'kidi', 'dimokrates', 'elas', 'elpida', 'symmachia_ellinon', 'kosmos', 'antarsya', 'patriotes', 'ellines', 'ethniki_dimiourgia', 'patriotiki_enosi', 'xa', 'anel', 'potami', 'ek', 'oikologoi', 'ean', 'other', 'undecided', 'no_answer', 'blank_invalid', 'abstain'])
const NOT_PARTY = new Set(['undecided', 'no_answer', 'blank_invalid', 'abstain'])
const BANNED = /wikipedia\.org|europeelects|dimoskopiseis\.gr|politpro|politico\.eu|kalpicast|pollofpolls|electograph|wikiwand/i
const DAY = /^\d{4}-\d{2}-\d{2}$/
const URL_RE = /^https?:\/\/\S+$/

const atBase = (file) => {
  try { return JSON.parse(execFileSync('git', ['show', `${base}:${rel(file)}`], { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })) } catch { return null }
}
// Lines of the file at the base that are gone: only the "generated" line and closing brackets may change.
const removedLines = (file) => execFileSync('git', ['diff', '-U0', base, '--', rel(file)], { cwd: repo, encoding: 'utf8' })
  .split('\n').filter((l) => l.startsWith('-') && !l.startsWith('---')).map((l) => l.slice(1))
  .filter((l) => !/^\s*"generated":/.test(l) && !/^\s*[\]}],?\s*$/.test(l))

let errors = 0
let newKeys = new Set()
for (const file of files) {
  const slug = file.slice(0, -5)
  const out = { error: [], warn: [] }
  let body
  try { body = JSON.parse(readFileSync(`${dir}${file}`, 'utf8')) } catch (e) { console.log(`FAIL ${file}: not JSON (${e.message})`); errors++; continue }
  const before = atBase(file)
  const old = new Map((before?.polls ?? []).map((p) => [p.id, p]))
  if (body.pollster !== slug) out.error.push(`top-level pollster is "${body.pollster}", not "${slug}"`)
  if (!Array.isArray(body.polls)) { console.log(`FAIL ${file}: no polls list`); errors++; continue }
  for (const line of before ? removedLines(file) : []) out.error.push(`a line of the base changed or went: ${line.trim().slice(0, 100)}`)
  for (const id of old.keys()) if (!body.polls.some((p) => p.id === id)) out.error.push(`record ${id} of the base is gone`)
  const seen = new Set()
  let last = ''
  let added = 0
  for (const p of body.polls) {
    const isNew = !old.has(p.id)
    if (isNew) added++
    const bad = (msg) => (isNew ? out.error : out.warn).push(`${p.id}: ${msg}`)
    for (const f of FIELDS) if (!(f in p)) bad(`no field ${f}`)
    for (const f of Object.keys(p)) if (!FIELDS.includes(f)) bad(`unknown field ${f}`)
    if (seen.has(p.id)) out.error.push(`${p.id}: id used twice`)
    seen.add(p.id)
    if (!new RegExp(`^${slug}-${p.fieldworkEnd}(-\\d+)?$`).test(p.id)) bad(`id is not ${slug}-<fieldworkEnd>`)
    if (p.fieldworkEnd < last) bad('not sorted by fieldworkEnd')
    last = p.fieldworkEnd ?? last
    if (!DAY.test(p.fieldworkStart ?? '') || !DAY.test(p.fieldworkEnd ?? '')) bad('fieldwork dates missing or not YYYY-MM-DD (no printed dates = a gap, not a record)')
    else if (p.fieldworkStart > p.fieldworkEnd) bad('fieldworkStart after fieldworkEnd')
    if (p.published !== null && (!DAY.test(p.published ?? '') || p.published < p.fieldworkEnd)) bad(`published ${p.published} is not a date on or after fieldworkEnd`)
    if (!Number.isInteger(p.sample) || p.sample < 100) bad(`sample ${p.sample} (no printed sample = a gap, not a record)`)
    if (p.scope !== 'national') bad(`scope ${p.scope}`)
    if (!['parliament', 'european'].includes(p.question)) bad(`question ${p.question}`)
    if (!['pollster-site', 'pollster-document'].includes(p.sourceTier)) bad(`sourceTier ${p.sourceTier}`)
    if (!URL_RE.test(p.sourceUrl ?? '')) bad('sourceUrl missing')
    for (const f of ['documentUrl', 'archiveUrl']) if (p[f] !== null && !URL_RE.test(p[f] ?? '')) bad(`${f} is not a URL or null`)
    if (p.sourceTier === 'pollster-document' && !p.documentUrl) bad('pollster-document without documentUrl')
    for (const f of ['sourceUrl', 'documentUrl', 'archiveUrl']) if (BANNED.test(p[f] ?? '')) out.error.push(`${p.id}: ${f} is an aggregator or encyclopedia (${p[f]})`)
    if (p.clientSlug !== null && !outlets.has(p.clientSlug)) bad(`clientSlug ${p.clientSlug} is not in outlets.meta.json`)
    if (!p.intention && !p.estimate) bad('neither intention nor estimate')
    for (const set of ['intention', 'estimate']) {
      const v = p[set]
      if (v === null) continue
      if (typeof v !== 'object') { bad(`${set} is not an object or null`); continue }
      const parties = Object.keys(v).filter((k) => !NOT_PARTY.has(k))
      if (parties.length < 3) bad(`${set} has ${parties.length} parties`)
      for (const [k, x] of Object.entries(v)) {
        if (!/^[a-z][a-z0-9_]*$/.test(k)) bad(`${set}.${k} is not snake_case`)
        if (!KNOWN.has(k)) newKeys.add(`${k} (${p.id})`)
        if (typeof x !== 'number' || !(x > 0) || x > 100) bad(`${set}.${k} = ${x} (never 0 for a party that is not printed)`)
        else if (Math.round(x * 100) !== Math.round(x * 10) * 10) bad(`${set}.${k} = ${x} has more than one decimal`)
      }
      if (set === 'estimate') for (const k of NOT_PARTY) if (k in v) bad(`estimate has ${k}`)
      const sum = Object.values(v).reduce((s, x) => s + (typeof x === 'number' ? x : 0), 0)
      if (sum < 99.5 || sum > 101) {
        const why = /\bsum/i.test(p.notes ?? '')
        ;(why ? out.warn : isNew ? out.error : out.warn).push(`${p.id}: ${set} sums to ${sum.toFixed(1)}${why ? ' (explained in notes)' : ' and the notes do not say why'}`)
      }
    }
    if (!p.labels || typeof p.labels !== 'object') bad('labels missing')
    else for (const k of Object.keys({ ...p.intention, ...p.estimate })) if (!NOT_PARTY.has(k) && k !== 'other' && !(k in p.labels)) bad(`no label for ${k}`)
  }
  const head = out.error.length ? 'FAIL' : 'ok  '
  console.log(`${head} ${file}: ${body.polls.length} records, ${added} new since ${base}${out.warn.length ? `, ${out.warn.length} warnings` : ''}`)
  for (const e of out.error) console.log(`     error  ${e}`)
  for (const w of out.warn) console.log(`     warn   ${w}`)
  errors += out.error.length
}
if (newKeys.size) console.log(`New party keys (add them to the PARTY map of build-fixture.mjs if they are in the Ministry results, and say what they are in the notes): ${[...newKeys].join(', ')}`)
console.log(errors ? `${errors} errors` : 'No errors. Next: node scripts/elections/build-fixture.mjs && npm test')
process.exit(errors ? 1 : 0)
