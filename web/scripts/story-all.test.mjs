import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { mergeShards, writeStoryAll, STORY_ALL_KINDS } from './build-story-all.mjs'

const dataDir = () => {
  const dir = `${mkdtempSync(join(tmpdir(), 'story-all-'))}/`
  for (const kind of STORY_ALL_KINDS) mkdirSync(`${dir}${kind}`)
  writeFileSync(`${dir}story-times/0.json`, JSON.stringify({ 50: [1, 2, 3], 100: [4, 5, 6] }))
  writeFileSync(`${dir}story-times/1.json`, JSON.stringify({ 51: [7, 8, 9] }))
  writeFileSync(`${dir}story-times/10.json`, JSON.stringify({ 60: [0] }))
  writeFileSync(`${dir}story-copies/0.json`, JSON.stringify({ 50: [1, 0] }))
  writeFileSync(`${dir}story-related/1.json`, JSON.stringify({ 51: [[50, 900, [0]]] }))
  return dir
}

test('the merged file has every row of every shard, once', () => {
  const dir = dataDir()
  assert.deepEqual(mergeShards(dir, 'story-times'), { 50: [1, 2, 3], 100: [4, 5, 6], 51: [7, 8, 9], 60: [0] })
  assert.deepEqual(Object.keys(mergeShards(dir, 'story-times')).sort(), ['100', '50', '51', '60'])
})

test('story-all/<kind>.json is written for each kind and holds the same rows as the shards', () => {
  const dir = dataDir()
  assert.deepEqual(writeStoryAll(dir), { 'story-times': 4, 'story-copies': 1, 'story-related': 1 })
  assert.deepEqual(JSON.parse(readFileSync(`${dir}story-all/story-related.json`, 'utf8')), { 51: [[50, 900, [0]]] })
})

test('a story in two shards is an error, not a silent overwrite', () => {
  const dir = dataDir()
  writeFileSync(`${dir}story-times/2.json`, JSON.stringify({ 50: [0] }))
  assert.throws(() => mergeShards(dir, 'story-times'), /story 50 is in two shards/)
})

test('a kind with no folder gives an empty file', () => {
  const dir = `${mkdtempSync(join(tmpdir(), 'story-all-'))}/`
  assert.deepEqual(writeStoryAll(dir), { 'story-times': 0, 'story-copies': 0, 'story-related': 0 })
  assert.ok(existsSync(`${dir}story-all/story-times.json`))
})
