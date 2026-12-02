import { createRequire } from 'node:module'
const require = createRequire('/home/zafnitlab/orca/workspaces/apotypos-demo-redesign/dungeness/web/package.json')
const { chromium } = require('playwright-core')
const out = process.argv[2]
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
for (const i of [2, 16, 10, 15]) {
  const p = await b.newPage({ viewport: { width: 1912, height: 905 } })
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()))
  await p.goto(`http://localhost:3000/topic?i=${i}`, { waitUntil: 'networkidle' })
  await p.waitForTimeout(5000)
  await p.screenshot({ path: `${out}/t${i}-page.png` })
  const clip = { x: 1400, y: 170, width: 512, height: 735 }
  await p.screenshot({ path: `${out}/t${i}-cards.png`, clip })
  console.log(i, errs.slice(0, 3))
  await p.close()
}
await b.close()
