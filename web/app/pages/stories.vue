<script setup lang="ts">
import type { StoryDetailData } from '~/types/story-detail'
import type { ThemeLaneData } from '~/utils/plegma/plegma-lanes'
import { athensMidnight } from '~/utils/plegma/plegma-branches'
import { groupColors, NO_GROUP, slotOfColor } from '~/utils/groups'
import type { GroupsData } from '~/utils/groups'

// Μέσα › Ιστορίες: the stories of the period as lanes on the Plegma, as the topic page has them (components/plegma/PlegmaThemeView.vue, drawn by the stage, utils/plegma/stage/stage-lanes.ts):
// each story a lane over the days of the date picker, a node per article in the color of its group. The lanes take the whole width under the date picker.
definePageMeta({ backdrop: true })
const { t } = useI18n()
useHead({ title: () => `${t('nav.media')} · ${t('site.name')}` })
const period = usePeriodStore()
const plegma = usePlegmaStore()
const { status, refresh, dates, view, list } = await useStories()

const detail = useFixtureLazy<StoryDetailData>('storyDetail', { required: ['outlets', 'stories', 'base'], isEmpty: b => b.stories.length === 0 })
const groups = useFixtureLazy<GroupsData>('groups', { required: ['groups'], isEmpty: b => b.groups.length === 0 })
const colorOfGroup = computed(() => groupColors(groups.data.value?.groups ?? []))

// The days of the period in minutes (Athens midnight of the first day to that of the day after the last): only the articles in them are on the lanes.
const minuteOf = (iso: string) => Date.parse(`${iso}T12:00:00Z`) / 60000
const span = computed(() => ({ from: athensMidnight(minuteOf(view.value.from)), to: athensMidnight(minuteOf(view.value.to) + 1440) }))

const ids = computed(() => list.value.map(r => r.s.id))
const { rows: timeRows, copies: copyRows, related: relatedRows } = useThemeTimes(ids)
const lanes = computed<ThemeLaneData | null>(() => {
  const d = detail.data.value
  const rows = timeRows.value
  if (!d || !rows.size || !groups.data.value) return null
  const slots = d.outlets.map(o => slotOfColor((o.group && colorOfGroup.value.get(o.group)) || NO_GROUP))
  const { from, to } = span.value
  const stories = list.value.flatMap(({ s }) => {
    const row = rows.get(s.id)
    if (!row) return []
    const all = (row.length - 1) / 2
    const copied = new Set<number>()
    const flat = copyRows.value.get(s.id) ?? []
    for (let i = 0; i + 1 < flat.length; i += 2) copied.add(flat[i]!)
    const keep: number[] = []
    for (let i = 0; i < all; i++) { const m = row[0]! + row[2 + i * 2]!; if (m >= from && m < to) keep.push(i) }
    if (!keep.length) return []
    const t = Float64Array.from(keep, i => row[0]! + row[2 + i * 2]!)
    const o = Uint16Array.from(keep, i => row[1 + i * 2]!)
    const slot = Uint8Array.from(o, k => slots[k] ?? 0)
    const copy = Uint8Array.from(keep, i => (copied.has(i) ? 1 : 0))
    return [{ id: s.id, name: storyName(s), n: keep.length, t, o, slot, copy, related: relatedRows.value.get(s.id) ?? [] }]
  })
  return stories.length ? { stories, outlets: d.outlets.map(o => ({ name: o.name, group: o.group ?? null })) } : null
})
// Set once the page is mounted, so the page left (a topic) clearing its lanes as it unmounts does not clear these; cleared on leaving only while they are still these.
onMounted(() => watch(lanes, l => plegma.setThemeLanes(l), { immediate: true }))
onBeforeUnmount(() => { if (lanes.value && plegma.themeLanes === lanes.value) plegma.setThemeLanes(null); plegma.setHoverStory(null) })

// The region of the lanes is the whole cell under the date picker, above the note (composables/usePlegmaRegion.ts); `stage` has the box of the stage the region is a share of.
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
    <div class="stories-date">
      <span />
      <DateRange plain :dates="dates" :from="view.from" :to="view.to" @change="r => period.set(r.from, r.to)" />
    </div>
    <div ref="map" class="stories-lanes-map">
      <p class="plegma-nodes-note">{{ t('topic.map.note') }}</p>
    </div>
  </section>
  <p class="proto-note">{{ t('proto.states') }}</p>
</template>
