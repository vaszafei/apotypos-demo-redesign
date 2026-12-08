import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT = join(dirname(fileURLToPath(import.meta.url)), 'raw')

export const ELECTIONS = [
  { id: 'gr-european-2019-05', date: '2019-05-26', type: 'european', origin: 'http://ekloges-prev.singularlogic.eu', root: '/2019', kind: 'e' },
  { id: 'gr-national-2019-07', date: '2019-07-07', type: 'national', origin: 'http://ekloges-prev.singularlogic.eu', root: '/2019', kind: 'v' },
  { id: 'gr-national-2023-05', date: '2023-05-21', type: 'national', origin: 'http://ekloges-prev.singularlogic.eu', root: '/2023/may', kind: 'v' },
  { id: 'gr-national-2023-06', date: '2023-06-25', type: 'national', origin: 'http://ekloges-prev.singularlogic.eu', root: '/2023/june', kind: 'v' },
  { id: 'gr-european-2024-06', date: '2024-06-09', type: 'european', origin: 'https://ekloges.ypes.gr', root: '/current', kind: 'e' }
]

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function get (url, as = 'json') {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'user-agent': 'elections-archive/1.0' } })
      if (!res.ok) throw new Error(`${res.status} ${url}`)
      const body = as === 'json' ? await res.json() : await res.text()
      await sleep(120)
      return body
    } catch (err) {
      if (attempt >= 3) throw err
      await sleep(1000 * attempt)
    }
  }
}

function pageJson (html) {
  return [...html.matchAll(/<script type="application\/json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]))
}

export function partiesFromModel (js) {
  const parties = {}
  for (const m of js.matchAll(/\b\d+:\{id:(\d+),name:"([^"]*)",shortName:"([^"]*)",color:"([0-9A-Fa-f]{6})"/g)) {
    parties[m[1]] = { id: Number(m[1]), name: m[2].replace(/\s+/g, ' ').trim(), shortName: m[3].trim(), color: `#${m[4]}` }
  }
  return parties
}

async function archive (e) {
  const base = `${e.origin}${e.root}`
  const home = `${base}/${e.kind}/home`
  const homeHtml = await get(`${home}/`, 'text')
  const config = pageJson(homeHtml).find((j) => j.resultUrl)
  const modelSrc = homeHtml.match(/src="([^"]*\/dist\/model\.el\.js[^"]*)"/)[1]
  const parties = partiesFromModel(await get(`${e.origin}${modelSrc}`, 'text'))
  const map = config.mapUrl ? await get(`${e.origin}${config.mapUrl}`) : null

  const national = {
    result: await get(`${e.origin}${config.resultUrl}`),
    meta: await get(`${e.origin}${config.metadataUrl}`)
  }

  const firstDistrict = pageJson(await get(`${home}/districts/1/`, 'text'))
  const districtList = firstDistrict.find((j) => j.items?.[0]?.url?.includes('/districts/')).items
  const districts = {}
  const municipalities = {}
  for (const d of districtList) {
    const json = pageJson(await get(`${e.origin}${d.url}`, 'text'))
    const conf = json.find((j) => j.resultUrl)
    const munis = json.find((j) => j.items?.[0]?.url?.includes('/municipalities/'))?.items ?? []
    districts[d.id] = {
      name: d.text,
      result: await get(`${e.origin}${conf.resultUrl}`),
      meta: await get(`${e.origin}${conf.metadataUrl}`),
      municipalities: munis.map((m) => m.id)
    }
    for (const m of munis) {
      municipalities[m.id] = {
        name: m.text,
        district: d.id,
        result: await get(`${base}/dyn/${e.kind}/dhm_${m.id}.js`),
        meta: await get(`${base}/stat/${e.kind}/dhm_${m.id}.js`)
      }
    }
    process.stdout.write(`${e.id} ${d.id} ${d.text}: ${munis.length} municipalities\n`)
  }

  const out = {
    election: { id: e.id, date: e.date, type: e.type },
    source: { name: 'Υπουργείο Εσωτερικών — αποτελέσματα εκλογών', url: `${home}/`, fetchedAt: new Date().toISOString() },
    parties,
    national,
    districts,
    municipalities,
    map
  }
  await mkdir(OUT, { recursive: true })
  await writeFile(join(OUT, `${e.id}.json`), JSON.stringify(out))
  process.stdout.write(`${e.id}: ${Object.keys(districts).length} districts, ${Object.keys(municipalities).length} municipalities, ${Object.keys(parties).length} parties\n`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const wanted = process.argv.slice(2)
  for (const e of ELECTIONS.filter((x) => !wanted.length || wanted.includes(x.id))) await archive(e)
}
