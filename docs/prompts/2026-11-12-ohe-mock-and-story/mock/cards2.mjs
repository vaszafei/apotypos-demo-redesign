import { chromium } from '/home/zafnitlab/Documents/apotypos-demo-redesign/web/node_modules/playwright-core/index.mjs'
const D = '/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/f8038cea-c47b-4d8d-b264-f1df3123fbff/scratchpad/un'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const c = await b.newContext({ viewport: { width: +process.argv[2], height: 960 }, deviceScaleFactor: 2 })
await c.addInitScript(() => localStorage.setItem('proto-user', 'lolovios'))
const p = await c.newPage()
for (const [n, u] of [['sp', 'speeches-v2.html'], ['il', 'un-israel-v2.html']]) {
  await p.goto('http://localhost:3000/' + u, { waitUntil: 'networkidle' })
  await p.waitForTimeout(1500)
  await p.addStyleTag({ content: 'header, [class*="topbar"], [class*="app-header"] { visibility: hidden !important }' })
  const els = await p.$$('.dash-grid .dcard')
  let i = 0
  for (const el of els) {
    if (!(n === 'sp' && i === 4) && !(n === 'il' && i === 7)) { i++; continue }
    const bb = await el.boundingBox()
    const t = (await el.innerText()).slice(0, 28).replace(/\n/g, ' ')
    console.log(n, i, t, Math.round(bb.width), Math.round(bb.height))
    await el.screenshot({ path: `${D}/card-${n}-${i}-n.png` })
    i++
  }
}
await b.close()
