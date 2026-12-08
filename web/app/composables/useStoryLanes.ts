import type { Story } from '~/types/stories'
import type { StoryDetailData } from '~/types/story-detail'
import type { ThemeLaneData } from '~/utils/plegma/plegma-lanes'
import { athensMidnight } from '~/utils/plegma/plegma-branches'
import { groupColors, NO_GROUP, slotOfColor } from '~/utils/groups'
import type { GroupsData } from '~/utils/groups'

// The stories as lanes on the Plegma (Μέσα › Ιστορίες, Home's «Η επικαιρότητα»; drawn by the stage, utils/plegma/stage/stage-lanes.ts): every story a lane over all the days, a node per
// outlet and day (larger when it stands for several articles) in the color of its group, a row each, the largest at the top, with the overview of the days under them. `view` says
// which days they show (ThemeLaneData `open` or `oneDay`). `only`: the place (in the outlets of the detail) of the one outlet whose articles they show (an outlet's page).
export const useStoryLanes = (stories: Ref<Story[] | undefined>, detail: Ref<StoryDetailData | null | undefined>, groups: Ref<GroupsData | null | undefined>, view: Pick<ThemeLaneData, 'open' | 'oneDay'>, only?: Ref<number | undefined>) => {
  const colorOfGroup = computed(() => groupColors(groups.value?.groups ?? []))
  const ids = computed(() => (stories.value ?? []).map(s => s.id))
  const { rows: timeRows, copies: copyRows, related: relatedRows } = useThemeTimes(ids)
  return computed<ThemeLaneData | null>(() => {
    const d = detail.value
    const rows = timeRows.value
    if (!d || !rows.size || !groups.value) return null
    const slots = d.outlets.map(o => slotOfColor((o.group && colorOfGroup.value.get(o.group)) || NO_GROUP))
    const lanes = (stories.value ?? []).flatMap((s) => {
      const row = rows.get(s.id)
      if (!row) return []
      const k = (row.length - 1) / 2
      const copied = new Set<number>()
      const flat = copyRows.value.get(s.id) ?? []
      for (let i = 0; i + 1 < flat.length; i += 2) copied.add(flat[i]!)
      // The articles of one outlet on one day (Athens) are one node, at the time of the first of them.
      const nodeOf = new Map<string, number>()
      const first: number[] = []
      const many: number[] = []
      for (let i = 0; i < k; i++) {
        if (only?.value !== undefined && row[1 + i * 2] !== only.value) continue
        const key = `${row[1 + i * 2]}|${athensMidnight(row[0]! + row[2 + i * 2]!)}`
        const at = nodeOf.get(key)
        if (at === undefined) { nodeOf.set(key, first.length); first.push(i); many.push(1) }
        else many[at]!++
      }
      if (!first.length) return []
      const t = Float64Array.from(first, i => row[0]! + row[2 + i * 2]!)
      const o = Uint16Array.from(first, i => row[1 + i * 2]!)
      const slot = Uint8Array.from(o, x => slots[x] ?? 0)
      const copy = Uint8Array.from(first, i => (copied.has(i) ? 1 : 0))
      return [{ id: s.id, name: storyName(s), n: many.reduce((a, b) => a + b, 0), t, o, slot, copy, related: relatedRows.value.get(s.id) ?? [], w: Uint16Array.from(many), src: Uint32Array.from(first) }]
    })
    return lanes.length ? { stories: lanes, outlets: d.outlets.map(o => ({ name: o.name, group: o.group ?? null })), bySize: true, overview: true, ...view } : null
  })
}
