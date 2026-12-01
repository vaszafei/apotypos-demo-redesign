import { chromium } from '/home/zafnitlab/Documents/apotypos-demo-redesign/web/node_modules/playwright-core/index.mjs'
const D = '/tmp/claude-1000/-home-zafnitlab-Documents-apotypos-demo-redesign/f8038cea-c47b-4d8d-b264-f1df3123fbff/scratchpad/un'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const c = await b.newContext({ viewport: { width: 1918, height: 960 }, deviceScaleFactor: 2 })
await c.addInitScript(() => localStorage.setItem('proto-user', 'lolovios'))
const p = await c.newPage()
for (const [n, u] of [['sp', 'speeches-v2.html'], ['il', 'un-israel-v2.html']]) {
  await p.goto('http://localhost:3000/' + u, { waitUntil: 'networkidle' })
  await p.waitForTimeout(1200)
  const info = await p.evaluate(() => {
    const e = document.querySelector('nav[aria-label], aside, .sidebar, [class*="sidebar"]')
    const r = e && e.getBoundingClientRect()
    return { bg: getComputedStyle(document.body).backgroundColor, tag: e && e.tagName + '.' + e.className, r: r && [r.x, r.y, r.width, r.height] }
  })
  console.log(n, JSON.stringify(info))
  await p.screenshot({ path: `${D}/side-${n}.png`, clip: { x: 0, y: 70, width: 200, height: 360 } })
}
await b.close()
