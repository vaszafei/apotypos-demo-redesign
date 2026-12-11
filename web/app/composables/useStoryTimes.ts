import type { MaybeRefOrGetter } from 'vue'

// The time and the outlet of each article of a story of the database (#215): data/story-times/<id % STORY_TIME_SHARDS>.json, written by
// docs/redesign/prototypes/scripts/make-article-times.py. A row is [t0, outlet, minutes, outlet, minutes, ...]: t0 in minutes since 1970 UTC, each
// minutes counted from it, in order of time. Read in the browser only, when a story page opens; each file once.
// data/story-titles/<same shard>.json has the title of each article, in the same order ("" when it has none).
// data/story-related/<same shard>.json has the stories about the same thing, by the vectors of the articles (make-story-related.py): for each, the cosine
// of the two stories (x 1000) and the places, in this order, of the articles about it.
export const STORY_TIME_SHARDS = 50
// data/story-core/<same shard>.json: how near each article is to the story's vector (cosine x 1000, make-story-related.py), as `core` (0 to 1).
export type StoryTimes = { outlet: number, time: number, title?: string, core?: number }[]
export type StoryLinks = { id: number, cosine: number, picks: number[] }[]
// data/story-copies/<same shard>.json: the articles that are copies of an earlier article of another outlet, with that article ([copy, source], places in this order).
export type StoryCopies = [number, number][]
// data/story-claims/<same shard>.json (make-week-fixtures.py, the week test of 17–23 Nov): for each article, in this order, what Qwen 3.7 Flash read in it —
// [stance toward the government c/n/s/x, the phrase that shows it, the central claim, own/quote, the sentence that states it] — or null when it has no label.
// A phrase or sentence is "" when it was not found word for word in the article.
export type StoryClaim = { stance: 'critical' | 'neutral' | 'supportive' | 'none', evidence: string, claim: string, voice: 'own' | 'quote' | '', claimEvidence: string }
export type StoryClaims = (StoryClaim | null)[]
const STANCE_OF = { c: 'critical', n: 'neutral', s: 'supportive', x: 'none' } as const
export const storyClaimsOf = (rows: ([string, string, string, string, string] | null)[] | undefined): StoryClaims | null => {
  if (!rows) return null
  return rows.map(r => (r && r[0] in STANCE_OF ? { stance: STANCE_OF[r[0] as keyof typeof STANCE_OF], evidence: r[1], claim: r[2], voice: (r[3] === 'own' || r[3] === 'quote' ? r[3] : ''), claimEvidence: r[4] } : null))
}

// The day of a minute (since 1970 UTC) in Athens, as the dates of the fixtures (YYYY-MM-DD): a story's day is an Athens day.
const athens = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Athens' })
export const athensDate = (minute: number) => athens.format(new Date(minute * 60000))
// The clock time of a minute in Athens (HH:MM).
const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Athens', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
export const athensClock = (minute: number) => clock.format(new Date(minute * 60000))

const shards = new Map<string, Promise<Record<string, unknown[]>>>()
export const shardOf = <T>(folder: string, k: number) => {
  const key = `${folder}/${k}`
  if (!shards.has(key)) shards.set(key, $fetch<Record<string, unknown[]>>(`/data/${key}.json`).catch(() => { shards.delete(key); return {} }))
  return shards.get(key)! as Promise<Record<string, T[]>>
}

export const storyTimesOf = (row: number[] | undefined, titles?: string[], cores?: number[]): StoryTimes | null => {
  if (!row) return null
  const out: StoryTimes = []
  for (let i = 1; i < row.length; i += 2) {
    const title = titles?.[(i - 1) / 2]
    const core = cores?.[(i - 1) / 2]
    out.push({ outlet: row[i]!, time: row[0]! + row[i + 1]!, ...(title ? { title } : {}), ...(core !== undefined ? { core: core / 1000 } : {}) })
  }
  return out
}

// `times` and `links` are null for a story with no times (`from`: the first id that has them); `pending` is true while its files load.
export const useStoryTimes = (id: MaybeRefOrGetter<number>, from: MaybeRefOrGetter<number | undefined>) => {
  const times = ref<StoryTimes | null>(null)
  const links = ref<StoryLinks | null>(null)
  const copies = ref<StoryCopies | null>(null)
  const claims = ref<StoryClaims | null>(null)
  const pending = ref(false)
  watch(() => [toValue(id), toValue(from)] as const, async ([sid, first]) => {
    times.value = null
    links.value = null
    copies.value = null
    claims.value = null
    pending.value = false
    if (!import.meta.client || first === undefined || sid < first) return
    pending.value = true
    const k = sid % STORY_TIME_SHARDS
    const [shard, titled, linked, copied, cored, claimed] = await Promise.all([shardOf<number>('story-times', k), shardOf<string>('story-titles', k), shardOf<[number, number, number[]]>('story-related', k), shardOf<number>('story-copies', k), shardOf<number>('story-core', k), shardOf<[string, string, string, string, string] | null>('story-claims', k)])
    if (toValue(id) !== sid) return
    times.value = storyTimesOf(shard[String(sid)], titled[String(sid)], cored[String(sid)])
    links.value = times.value ? (linked[String(sid)] ?? []).map(([other, cosine, picks]) => ({ id: other, cosine: cosine / 1000, picks })) : null
    const flat = copied[String(sid)] ?? []
    claims.value = times.value ? storyClaimsOf(claimed[String(sid)]) : null
    copies.value = times.value ? Array.from({ length: flat.length / 2 }, (_, i) => [flat[i * 2]!, flat[i * 2 + 1]!] as [number, number]) : null
    pending.value = false
  }, { immediate: true })
  return { times, links, copies, claims, pending }
}

// The rows of data/story-times and data/story-copies for a set of stories (a theme), by story id; empty until their shards are loaded. Loads the shards of those stories only, in the browser.
export const useThemeTimes = (ids: MaybeRefOrGetter<number[]>) => {
  const rows = shallowRef(new Map<number, number[]>())
  const copies = shallowRef(new Map<number, number[]>())
  // The stories of the same theme about the same thing (data/story-related), each way: a story is related to another when either names the other.
  const related = shallowRef(new Map<number, number[]>())
  // The stories of other themes that each story names as about the same thing.
  const away = shallowRef(new Map<number, number[]>())
  watch(() => toValue(ids), async (list) => {
    rows.value = new Map()
    copies.value = new Map()
    related.value = new Map()
    away.value = new Map()
    if (!import.meta.client || !list.length) return
    const keys = [...new Set(list.map(id => id % STORY_TIME_SHARDS))]
    const loaded = await Promise.all(keys.map(k => Promise.all([shardOf<number>('story-times', k), shardOf<number>('story-copies', k), shardOf<[number, number, number[]]>('story-related', k)])))
    if (toValue(ids) !== list) return
    const shard = new Map(keys.map((k, i) => [k, loaded[i]!]))
    const out = new Map<number, number[]>()
    const copied = new Map<number, number[]>()
    const inTheme = new Set(list)
    const linked = new Map<number, Set<number>>()
    const outside = new Map<number, number[]>()
    const link = (a: number, b: number) => { const set = linked.get(a) ?? new Set<number>(); set.add(b); linked.set(a, set) }
    for (const id of list) {
      const [times, copy, near] = shard.get(id % STORY_TIME_SHARDS)!
      for (const [other] of near[String(id)] ?? []) {
        if (other !== id && inTheme.has(other)) { link(id, other); link(other, id) }
        else if (!inTheme.has(other)) outside.set(id, [...(outside.get(id) ?? []), other])
      }
      const row = times[String(id)]
      if (row) out.set(id, row)
      const flat = copy[String(id)]
      if (flat?.length) copied.set(id, flat)
    }
    copies.value = copied
    related.value = new Map([...linked].map(([id, set]) => [id, [...set]]))
    away.value = outside
    rows.value = out
  }, { immediate: true })
  return { rows, copies, related, away }
}

// The titles of the articles of a story (data/story-titles, in the order of data/story-times), loaded once for each shard.
export const storyTitles = async (id: number) => (await shardOf<string>('story-titles', id % STORY_TIME_SHARDS))[String(id)] ?? null

// The rows of data/story-times and the related stories (data/story-related) of every story, from all the shards (about 0.4 MB), for the lanes of Θέματα (TopicLanes.vue).
export const useAllStoryTimes = () => {
  const times = shallowRef(new Map<number, number[]>())
  const related = shallowRef(new Map<number, number[]>())
  if (import.meta.client) {
    Promise.all(Array.from({ length: STORY_TIME_SHARDS }, (_, k) => Promise.all([shardOf<number>('story-times', k), shardOf<[number, number, number[]]>('story-related', k)]))).then((all) => {
      const t = new Map<number, number[]>()
      const r = new Map<number, number[]>()
      for (const [rows, near] of all) {
        for (const id in rows) t.set(Number(id), rows[id]!)
        for (const id in near) r.set(Number(id), near[id]!.map(x => x[0]))
      }
      related.value = r
      times.value = t
    })
  }
  return { times, related }
}
