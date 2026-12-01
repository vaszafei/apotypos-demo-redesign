import { chromium } from '/home/zafnitlab/Documents/apotypos-demo-redesign/web/node_modules/playwright-core/index.mjs'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] })
const p = await b.newPage({ viewport: { width: 1918, height: 960 } })
const errs = []
p.on('pageerror', e => errs.push(String(e)))
p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) })
const plan = { x: 200, y: 64, width: 690, height: 896 }
const jobs = [
  ['overview', 'themes', [0, 250, 500, 2000]],
  ['topic', 'attacks', [0, 300, 700, 2200]],
]
for (const [page, tab, times] of jobs) {
  await p.goto('file://' + process.cwd() + '/v8-' + page + '.html')
  await p.waitForTimeout(500)
  await p.evaluate(t => window.__go(t), tab)
  let last = 0
  for (const t of times) {
    await p.waitForTimeout(t - last); last = t
    await p.screenshot({ path: `f8-${page}-${tab}-${t}.png`, clip: plan })
  }
  if (page === 'overview' && tab === 'themes') await p.screenshot({ path: 'v8-overview-agenda-full.png' })
  if (page === 'topic' && tab === 'attacks') await p.screenshot({ path: 'v8-topic-attacks-full.png' })
}
await p.goto('file://' + process.cwd() + '/v8-topic.html#loose'); await p.reload(); await p.waitForTimeout(500); await p.evaluate(() => window.__go('attacks')); await p.waitForTimeout(2300); await p.screenshot({ path: 'v8-topic-loose.png' })
await p.goto('file://' + process.cwd() + '/v8-overview.html'); await p.waitForTimeout(600); await p.screenshot({ path: 'v8-overview-hall.png' })
console.log('errors', errs.slice(0, 5))
await b.close()
