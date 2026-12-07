import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { unWithOrder } from '../app/utils/un-order.ts'
import { unMapRows, unMapDays, unMapRegions, unMapDayStats } from '../app/utils/un-israel-map.ts'
import { unIsraelPage } from '../app/utils/un-israel.ts'
import { unMap, unDotPath, unTilesIn, unZoomView, UN_MAP_ZOOMS } from '../app/utils/un-map.ts'
import { UN_REGIONS } from '../app/utils/un-hall.ts'

const speeches = unWithOrder(JSON.parse(readFileSync(new URL('../public/data/speeches.json', import.meta.url), 'utf8')).rows)
const rows = unMapRows(speeches)
const page = unIsraelPage(speeches)

test('one row for each of the 192 speeches, in the order the countries spoke in, each minute of the debate counted once', () => {
  assert.equal(rows.length, 192)
  assert.ok(rows.every((r, i) => i === 0 || r.start >= rows[i - 1].start))
  assert.equal(unMapDays(speeches).length, 6)
  assert.ok(rows.every(r => r.day >= 0 && r.day < 6))
})

test('the numbers of the map are those of the page: 62 speeches on the topic, 50 attacks on Israel from 21 leaders', () => {
  assert.equal(rows.filter(r => r.share > 0).length, page.speeches)
  assert.equal(rows.reduce((a, r) => a + r.il, 0), page.israelAttacks)
  assert.equal(rows.filter(r => r.il).length, page.israel.length)
  assert.ok(Math.abs(rows.reduce((a, r) => a + r.minutes, 0) - page.minutes) < 0.01)
})

test('the regions and the days add up to the whole', () => {
  const regions = unMapRegions(rows)
  assert.deepEqual(regions.map(r => r.key), [...UN_REGIONS])
  assert.equal(regions.reduce((a, r) => a + r.speeches, 0), 192)
  assert.equal(regions.reduce((a, r) => a + r.on, 0), page.speeches)
  const days = unMapDayStats(rows, unMapDays(speeches))
  assert.equal(days.reduce((a, d) => a + d.speeches, 0), 192)
  assert.equal(days.reduce((a, d) => a + d.on, 0), page.speeches)
})

const tile = key => JSON.parse(readFileSync(new URL(`../public/assets/un-map/${key}.json`, import.meta.url), 'utf8'))

test('every country that spoke has a place on the map, and every region to zoom into has a box with tiles of the deep lattice', () => {
  assert.ok(rows.every(r => unMap.dots[r.country]), rows.filter(r => !unMap.dots[r.country]).map(r => r.country).join(', '))
  for (const z of UN_MAP_ZOOMS) { assert.ok(unMap.boxes[z], z); assert.ok(unTilesIn(unMap.levels.deep, unMap.boxes[z]).length > 0, z) }
  assert.ok(unMap.dots.Israel)
  assert.ok(Object.values(unMap.grid).every(p => p.length % 2 === 0))
})

test('a lattice becomes one path of dots', () => {
  assert.equal(unDotPath([1, 2, 3.5, 4]), 'M1 2h0M3.5 4h0')
})

test('the finer lattices are twice and four times as dense as the world, and every dot of a tile is inside it', () => {
  assert.equal(unMap.levels.fine.pitch * 2, unMap.pitch)
  assert.equal(unMap.levels.deep.pitch * 4, unMap.pitch)
  for (const [level, l] of Object.entries(unMap.levels)) for (const k of l.keys) {
    const [c, r] = k.split('_').map(Number)
    for (const pts of Object.values(tile(`${level}/${k}`))) for (let i = 0; i < pts.length; i += 2) {
      assert.ok(Math.floor(pts[i] / l.tile) === c && Math.floor(pts[i + 1] / l.tile) === r, `${level}/${k}: ${pts[i]} ${pts[i + 1]}`)
    }
  }
})

test('the wheel zooms at the pointer, keeps the shape of the view inside the world, and zoomed out is the world', () => {
  const world = unMap.view
  const v = unZoomView(world, world, 2, world.x + world.w / 2, world.y + world.h / 2, 12)
  assert.ok(Math.abs(v.w - world.w / 2) < 1e-9 && Math.abs(v.w / v.h - world.w / world.h) < 1e-9)
  assert.ok(Math.abs(v.x + v.w / 2 - (world.x + world.w / 2)) < 1e-9)
  const deepest = unZoomView(v, world, 1000, world.x, world.y, 12)
  assert.ok(Math.abs(deepest.w - world.w / 12) < 1e-9 && deepest.x >= world.x && deepest.y >= world.y)
  assert.deepEqual(unZoomView(v, world, 0.4, 0, 0, 12), world)
})
