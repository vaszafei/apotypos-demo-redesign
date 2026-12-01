import { createRequire } from 'node:module'
const require = createRequire('/home/zafnitlab/Documents/apotypos-demo-redesign/web/package.json')
const { chromium } = require('playwright-core')
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
const p = await b.newPage({ viewport: { width: 1912, height: 905 } })
await p.goto('http://localhost:3000/story?id=' + process.argv[2], { waitUntil: 'networkidle' })
await p.waitForTimeout(6000)
await p.screenshot({ path: `shots/story-${process.argv[2]}.png` })
await b.close()
