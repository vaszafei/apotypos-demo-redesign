import { createRequire } from 'node:module'
import { readFileSync, renameSync } from 'node:fs'
const require = createRequire('/home/zafnitlab/Documents/apotypos-demo-redesign/web/package.json')
const { chromium } = require('playwright-core')
// node zoom.mjs <A|B> [id] [width]  -> <opt>-<id>.webm (the recording) and stills <opt>-<id>-<n>.png
const [,, opt = 'A', id = '529', w = '1440'] = process.argv
const vw = +w, vh = vw > 1500 ? 1080 : 900
const b = await chromium.launch({ executablePath: '/home/zafnitlab/.cache/ms-playwright/chromium-1237/chrome-linux64/chrome', args: ['--hide-scrollbars'] })
const ctx = await b.newContext({ viewport: { width: vw, height: vh }, recordVideo: { dir: '.', size: { width: vw, height: vh } } })
const p = await ctx.newPage()
await p.goto(`http://localhost:3100/story?id=${id}`, { waitUntil: 'networkidle' })
await p.waitForTimeout(5000)
await p.addScriptTag({ content: readFileSync(new URL('./zoom-overlay.js', import.meta.url), 'utf8') })
console.log(JSON.stringify(await p.evaluate(o => window.__zoomMock(o), opt)))
const m = p.mouse, wait = ms => p.waitForTimeout(ms)
const at = async f => p.evaluate(f)
let shot = 0
const still = async () => { await p.screenshot({ path: `${opt}-${id}-${++shot}.png` }); console.log('still', shot, 'z', (await at(() => window.__zm.z())).toFixed(2)) }
// glide the pointer like a hand
const moveTo = async (q, ms = 500) => m.move(q.x, q.y, { steps: Math.round(ms / 16) })
const notch = async (n, dy, gap) => { for (let i = 0; i < n; i++) { await m.wheel(0, dy); await wait(gap) } }
const pad = async (total, dy = 4) => { for (let i = 0; i < Math.abs(total / dy); i++) { await m.wheel(0, Math.sign(total) * dy); await wait(16) } }
await wait(800); await still()
const big = await at(() => window.__zm.big())
await moveTo({ x: big.x - 120, y: big.y + 60 }, 300); await moveTo(big, 600); await wait(300)
if (opt === 'M') {
  await m.wheel(0, -100); await wait(900); await still()        // a mouse: one notch, level 2
  await m.wheel(0, -100); await wait(900); await still()        // one more, level 3
} else if (opt === 'A') {
  await notch(4, -100, 140); await wait(700); await still()      // a mouse: four notches in
  await notch(3, -100, 140); await wait(900); await still()      // three more
} else {
  await m.wheel(0, -100); await wait(1100); await still()        // one notch: level 2
  await m.wheel(0, -100); await wait(1100); await still()        // one more: level 3
}
// drag to pan along the branch, let go (a little inertia)
await m.down(); await moveTo({ x: big.x - 260, y: big.y - 40 }, 450); await m.up(); await wait(1200); await still()
const c = await at(() => window.__zm.center())
await moveTo(c, 500)
if (opt === 'M') { await pad(160, 8); await wait(900); await still() } // a trackpad: a swipe out, settles on the whole web
else if (opt === 'A') { await pad(380, 4); await wait(600); await still() } // a trackpad: a slow swipe out
else { await m.wheel(0, 100); await wait(1100); await still() }
// back in near the start, then double-click home
const s = await at(() => window.__zm.start())
await moveTo({ x: Math.max(c.x - 300, s.x + 30), y: c.y + 20 }, 600)
if (opt === 'A') await pad(-500, 5); else if (opt === 'M') await pad(-240, 8); else { await m.wheel(0, -100); await wait(1100); await m.wheel(0, -100) }
await wait(1100); await still()
await m.dblclick(c.x - 200, c.y + 40); await wait(1400); await still()
await wait(500)
const v = p.video(); await ctx.close(); renameSync(await v.path(), `${opt}-${id}.webm`)
await b.close(); console.log(`${opt}-${id}.webm`)
