// data/story-all/<kind>.json: every shard of data/<kind>/ in one file, for the pages that read most stories (Home's lanes, a theme, Μέσα pages, a group).
// Those pages need nearly all of the 50 shards of story-times, story-copies and story-related, which is 150 requests; a story page needs one shard of each.
// The shards stay for the story page. The files are the shards put together (a story is in one shard only), so the two ways give the same rows.
// Written by sync-prototype.mjs after the window is cut, from public/data/.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'

export const STORY_ALL_KINDS = ['story-times', 'story-copies', 'story-related']

export const mergeShards = (dir, kind) => {
  const folder = `${dir}${kind}/`
  const all = {}
  if (!existsSync(folder)) return all
  for (const name of readdirSync(folder).filter((n) => /^\d+\.json$/.test(n)).sort((a, b) => parseInt(a) - parseInt(b))) {
    const shard = JSON.parse(readFileSync(`${folder}${name}`, 'utf8'))
    for (const id of Object.keys(shard)) {
      if (id in all) throw new Error(`${kind}: story ${id} is in two shards`)
      all[id] = shard[id]
    }
  }
  return all
}

export const writeStoryAll = (dir) => {
  mkdirSync(`${dir}story-all/`, { recursive: true })
  return Object.fromEntries(STORY_ALL_KINDS.map((kind) => {
    const all = mergeShards(dir, kind)
    writeFileSync(`${dir}story-all/${kind}.json`, JSON.stringify(all))
    return [kind, Object.keys(all).length]
  }))
}
