import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildThemeWeb } from '../app/utils/plegma/plegma-theme.ts'

const stories = Array.from({ length: 12 }, (_, i) => ({ id: i + 1, name: `o${i}`, n: 200 - i * 10, href: `/outlet?slug=o${i}` }))

test('a group web has the group at the center and a node for each outlet around it, all inside the disc', () => {
  const web = buildThemeWeb(stories, 4)
  assert.equal(web.n, 1 + stories.length)
  assert.equal(Math.hypot(web.x[0], web.y[0]), 0)
  for (let i = 1; i < web.n; i++) {
    assert.equal(web.story[i], i - 1)
    assert.ok(Math.hypot(web.x[i], web.y[i]) <= 1, `node ${i} inside the disc`)
  }
})

test('every node is joined to the center, and the web is the same on every call', () => {
  const web = buildThemeWeb(stories, 4)
  assert.equal(web.bow.length, web.n - 1)
  for (let e = 0; e < web.bow.length; e++) assert.equal(web.edges[e * 2 + 1], 0)
  assert.deepEqual(buildThemeWeb(stories, 4).x, web.x)
  assert.notDeepEqual(buildThemeWeb(stories, 5).x, web.x)
})
