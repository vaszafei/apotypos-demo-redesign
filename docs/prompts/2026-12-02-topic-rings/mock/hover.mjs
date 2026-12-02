import { createRequire } from 'node:module'
const require = createRequire('/home/zafnitlab/orca/workspaces/apotypos-demo-redesign/dungeness/web/package.json')
const { chromium } = require('playwright-core')
const out = process.argv[2]
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
const clip = { x: 1400, y: 170, width: 512, height: 735 }
for (const [i, picks] of [[2, { outlets: 0, groups: 1, share: 2, near: 0 }], [10, { groups: 0, share: 10, near: 0 }]]) {
  const p = await b.newPage({ viewport: { width: 1912, height: 905 } })
  await p.goto(`http://localhost:3000/topic?i=${i}`, { waitUntil: 'networkidle' })
  await p.waitForTimeout(5000)
  for (const [v, k] of Object.entries(picks)) {
    const pt = await p.evaluate(([v, k]) => {
      const paths = [...document.querySelectorAll(`.plegma-view.is-${v} path.por-hit`)]
      // the k-th arc in drawing order; for share, the accent arc of this topic when k is the topic index
      const el = v === 'share' ? [...document.querySelectorAll(`.plegma-view.is-${v} path.por-arc`)].findIndex(a => (a.getAttribute('stroke') || '').includes('--accent')) : k
      const path = paths[el]
      const L = path.getTotalLength(); const q = path.getPointAtLength(L / 2); const m = path.getScreenCTM()
      return { x: q.x * m.a + m.e, y: q.y * m.d + m.f }
    }, [v, k])
    await p.mouse.move(pt.x, pt.y); await p.waitForTimeout(700)
    await p.screenshot({ path: `${out}/t${i}-hover-${v}.png`, clip: v === 'outlets' ? { x: 0, y: 56, width: 1912, height: 849 } : clip })
    await p.mouse.move(5, 500); await p.waitForTimeout(300)
  }
  await p.close()
}
await b.close()
