import type { MaybeRefOrGetter } from 'vue'
import { STORY_TIME_SHARDS } from '~/composables/useStoryTimes'

// What the stories of the database say about each outlet: its articles in them, the stories it published first and its articles that copy an earlier article of another outlet
// (data/story-times and data/story-copies, all the shards, read in the browser). The outlets are those of data/storyDetail, by place. `stories`: the stories with times.
// `from`: for the copies of the outlet, how many copy each other outlet (by its place).
export interface OutletStories { articles: number, first: number, copies: number, from?: Map<number, number> }
// `focus`: the place of one outlet; for it `mine` has, for each story it has articles in, whether it published the story first and which outlets (by place) it copies there.
export interface FocusStory { led: boolean, from: Set<number> }
export const useGroupStories = (outlets: MaybeRefOrGetter<number>, focus?: MaybeRefOrGetter<number | undefined>) => {
  const by = shallowRef<OutletStories[] | null>(null)
  const stories = ref(0)
  const mine = shallowRef<Map<number, FocusStory> | null>(null)
  watch(() => [toValue(outlets), toValue(focus)] as const, async ([count, at]) => {
    by.value = null
    mine.value = null
    if (!import.meta.client || !count) return
    const get = (folder: string, k: number) => $fetch<Record<string, number[]>>(`/data/${folder}/${k}.json`).catch(() => ({} as Record<string, number[]>))
    const keys = Array.from({ length: STORY_TIME_SHARDS }, (_, k) => k)
    const [times, copies] = await Promise.all([Promise.all(keys.map(k => get('story-times', k))), Promise.all(keys.map(k => get('story-copies', k)))])
    const out = Array.from({ length: count }, (): OutletStories => ({ articles: 0, first: 0, copies: 0, from: new Map() }))
    let n = 0
    const own = new Map<number, FocusStory>()
    times.forEach((shard, k) => {
      for (const [id, row] of Object.entries(shard)) {
        n++
        const placed = (i: number) => out[row[1 + i * 2]!]
        for (let i = 0; i < (row.length - 1) / 2; i++) placed(i)!.articles++
        placed(0)!.first++
        if (at !== undefined && row.some((v, i) => i % 2 === 1 && v === at)) own.set(Number(id), { led: row[1] === at, from: new Set() })
        const flat = copies[k]![id] ?? []
        for (let j = 0; j < flat.length; j += 2) {
          const of = placed(flat[j]!)!
          of.copies++
          const src = row[1 + flat[j + 1]! * 2]!
          if (row[1 + flat[j]! * 2] === at) own.get(Number(id))?.from.add(src)
          of.from!.set(src, (of.from!.get(src) ?? 0) + 1)
        }
      }
    })
    stories.value = n
    mine.value = own
    by.value = out
  }, { immediate: true })
  return { by, stories, mine }
}
