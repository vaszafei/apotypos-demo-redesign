import { createRequire } from 'node:module'
const require = createRequire('/home/zafnitlab/Documents/apotypos-demo-redesign/web/package.json')
const { chromium } = require('playwright-core')
// node shot.mjs <topic,comma> <width> <height> <name>
const [,, topics, w = '1912', h = '905', name = 'now'] = process.argv
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
for (const i of topics.split(',')) {
  const p = await b.newPage({ viewport: { width: +w, height: +h } })
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()))
  await p.goto(`http://localhost:3000/topic?i=${i}`, { waitUntil: 'networkidle' })
  await p.waitForTimeout(5000)
  await p.screenshot({ path: `shots/${name}-t${i}-${w}.png` })
  console.log(i, p.url(), errs.slice(0, 3))
  await p.close()
}
await b.close()
