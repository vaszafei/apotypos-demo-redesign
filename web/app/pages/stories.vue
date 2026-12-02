<script setup lang="ts">
import type { StoryDetailData } from '~/types/story-detail'
import type { ThemeLaneData } from '~/utils/plegma/plegma-lanes'
import { athensMidnight } from '~/utils/plegma/plegma-branches'
import { groupColors, NO_GROUP, slotOfColor } from '~/utils/groups'
import type { GroupsData } from '~/utils/groups'

// Μέσα › Ιστορίες: all the stories as lanes on the Plegma, as the topic page has them (components/plegma/PlegmaThemeView.vue, drawn by the stage, utils/plegma/stage/stage-lanes.ts):
// every story a lane over all the days, a node per outlet and day (larger when it stands for several articles) in the color of its group, a row each, the largest at the top. The lanes open on the last week; a drag goes back in time, the wheel zooms.
definePageMeta({ backdrop: true })
const { t } = useI18n()
useHead({ title: () => `${t('nav.media')} · ${t('site.name')}` })
const plegma = usePlegmaStore()
const { status, refresh, data } = await useStories()

const detail = useFixtureLazy<StoryDetailData>('storyDetail', { required: ['outlets', 'stories', 'base'], isEmpty: b => b.stories.length === 0 })
const groups = useFixtureLazy<GroupsData>('groups', { required: ['groups'], isEmpty: b => b.groups.length === 0 })
const colorOfGroup = computed(() => groupColors(groups.data.value?.groups ?? []))

// The days the lanes open on (the latest).
const OPEN_DAYS = 7

const ids = computed(() => (data.value?.stories ?? []).map(s => s.id))
const { rows: timeRows, copies: copyRows, related: relatedRows } = useThemeTimes(ids)
const lanes = computed<ThemeLaneData | null>(() => {
  const d = detail.data.value
  const rows = timeRows.value
  if (!d || !rows.size || !groups.data.value) return null
  const slots = d.outlets.map(o => slotOfColor((o.group && colorOfGroup.value.get(o.group)) || NO_GROUP))
  const stories = (data.value?.stories ?? []).flatMap((s) => {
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
      const key = `${row[1 + i * 2]}|${athensMidnight(row[0]! + row[2 + i * 2]!)}`
      const at = nodeOf.get(key)
      if (at === undefined) { nodeOf.set(key, first.length); first.push(i); many.push(1) }
      else many[at]!++
    }
    const t = Float64Array.from(first, i => row[0]! + row[2 + i * 2]!)
    const o = Uint16Array.from(first, i => row[1 + i * 2]!)
    const slot = Uint8Array.from(o, x => slots[x] ?? 0)
    const copy = Uint8Array.from(first, i => (copied.has(i) ? 1 : 0))
    return [{ id: s.id, name: storyName(s), n: k, t, o, slot, copy, related: relatedRows.value.get(s.id) ?? [], w: Uint16Array.from(many), src: Uint32Array.from(first) }]
  })
  return stories.length ? { stories, outlets: d.outlets.map(o => ({ name: o.name, group: o.group ?? null })), open: OPEN_DAYS, bySize: true, overview: true, fixed: true } : null
})
// Set once the page is mounted, so the page left (a topic) clearing its lanes as it unmounts does not clear these; cleared on leaving only while they are still these.
onMounted(() => watch(lanes, l => plegma.setThemeLanes(l), { immediate: true }))
onBeforeUnmount(() => { if (lanes.value && plegma.themeLanes === lanes.value) plegma.setThemeLanes(null); plegma.setHoverStory(null) })

// The region of the lanes is the whole cell, above the note (composables/usePlegmaRegion.ts); `stage` has the box of the stage the region is a share of.
const stage = ref<HTMLElement>()
const map = ref<HTMLElement>()
usePlegmaRegion(stage, map, { fill: () => true })
</script>

<template>
  <template v-if="status === 'error'">
    <div class="error-state" role="alert" data-state="error">
      <AppIcon name="exclamation-triangle" />
      <p style="margin: 0">{{ t('state.failed') }}</p>
      <button type="button" class="button" @click="refresh()"><AppIcon name="arrow-path" class="icon icon-sm" />{{ t('state.retry') }}</button>
    </div>
  </template>
  <div v-else-if="status === 'empty'" class="dash-grid">
    <section class="dcard c-12"><div class="empty-state" data-state="empty"><AppIcon name="inbox" /><p style="margin: 0">{{ t('topics2.empty') }}</p></div></section>
  </div>
  <section v-else class="stories-lanes">
    <div ref="stage" class="stories-lanes-stage" aria-hidden="true" />
    <div ref="map" class="stories-lanes-map">
      <p class="plegma-nodes-note">{{ t('topic.map.note') }}</p>
    </div>
  </section>
  <p class="proto-note">{{ t('proto.states') }}</p>
</template>
