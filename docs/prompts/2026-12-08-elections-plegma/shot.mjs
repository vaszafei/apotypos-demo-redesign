// node shot.mjs <out.png> <path> [wait ms] [theme] [hoverX,hoverY]
import { createRequire } from 'node:module'
const require = createRequire('/home/zafnitlab/Documents/apotypos-demo-redesign/web/package.json')
const { chromium } = require('playwright-core')
const [out, path, wait, theme, hover] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
const p = await b.newPage({ viewport: { width: 1916, height: 1000 } })
await p.addInitScript((th) => { localStorage.setItem('proto-user', 'lolovios'); if (th) localStorage.setItem('proto-theme', th) }, theme || '')
const errs = []
p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()))
await p.goto('http://localhost:3123' + path, { waitUntil: 'networkidle' })
await p.waitForTimeout(+(wait || 3000))
if (hover) { const [x, y] = hover.split(',').map(Number); await p.mouse.move(x, y); await p.waitForTimeout(500) }
await p.screenshot({ path: out })
console.log('errors:', errs.slice(0, 6))
await b.close()
