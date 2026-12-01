<script setup lang="ts">
import { PLEGMA_THEME_STORIES } from '~/utils/plegma/plegma-theme'
import type { ThemeLaneData } from '~/utils/plegma/plegma-lanes'
import PlegmaThemeViews from './PlegmaThemeViews.vue'

// The theme view: the theme on the Plegma (its stories as lanes over its days, in the free cell) with, beside the map, the rings of its outlets, groups and copies (as on the story page) and
// its largest stories under them.
const props = defineProps<{ index: number }>()
const { t } = useI18n()
const plegma = usePlegmaStore()
const index = computed(() => props.index)
const { home, loading, problem, retry, colorOfGroup, model } = useTopicDetail(index)

// The name of the topic is in the trail and the title of the document as soon as the topics are there, also when another card has no data (the static title()).
const named = computed(() => { const issue = home.data.value?.issues[props.index]; return issue ? topicName(issue) : null })
provideDetailTitle(() => named.value)
useHead({ title: () => (named.value ? `${named.value} · ${t('site.name')}` : undefined) })

// The largest stories of the theme, for the card under the rings.
const listed = computed(() => (model.value ? model.value.mine.slice(0, PLEGMA_THEME_STORIES) : []))
// All the stories of the theme.
const themeIds = computed(() => (model.value ? model.value.mine.map(s => s.id) : []))
const listedRows = computed(() => listed.value.map(s => ({ id: s.id, name: storyName(s), value: fmtInt(s.articles) })))
// For the map and the rings: every story of the theme with the time, the outlet, the group and whether it is a copy of each of its articles (data/story-times, data/story-copies),
// for its lanes (utils/plegma/plegma-lanes.ts).
const { rows: timeRows, copies: copyRows, related: relatedRows } = useThemeTimes(themeIds)
const lanes = computed<ThemeLaneData | null>(() => {
  const m = model.value
  const rows = timeRows.value
  if (!m || !rows.size) return null
  const slots = m.dd.outlets.map(o => slotOfColor((o.group && colorOfGroup.value.get(o.group)) || NO_GROUP))
  const stories = m.mine.flatMap((s) => {
    const row = rows.get(s.id)
    if (!row) return []
    const k = (row.length - 1) / 2
    const t = new Float64Array(k)
    const o = new Uint16Array(k)
    const slot = new Uint8Array(k)
    const copy = new Uint8Array(k)
    for (let i = 0; i < k; i++) { t[i] = row[0]! + row[2 + i * 2]!; o[i] = row[1 + i * 2]!; slot[i] = slots[o[i]!] ?? 0 }
    const flat = copyRows.value.get(s.id) ?? []
    for (let i = 0; i + 1 < flat.length; i += 2) if (flat[i]! < k) copy[flat[i]!] = 1
    return [{ id: s.id, name: storyName(s), n: s.articles, t, o, slot, copy, related: relatedRows.value.get(s.id) ?? [] }]
  })
  return { stories, outlets: m.dd.outlets.map(o => ({ name: o.name, group: o.group ?? null })) }
})
watch(lanes, list => plegma.setThemeLanes(list), { immediate: true })
onBeforeUnmount(() => { plegma.setHoverStory(null); plegma.setThemeLanes(null) })

// The map region is the whole free cell of the map, above the note under it, as for the branches of a story (composables/usePlegmaRegion.ts).
const orbit = ref<HTMLElement>()
const map = ref<HTMLElement>()
usePlegmaRegion(orbit, map, { fill: () => true })
</script>

<template>
  <template v-if="loading" />
  <div v-else-if="problem === 'error'" class="error-state" role="alert" data-state="error">
    <AppIcon name="exclamation-triangle" />
    <p style="margin: 0">{{ t('state.failed') }}</p>
    <button type="button" class="button" @click="retry"><AppIcon name="arrow-path" class="icon icon-sm" />{{ t('state.retry') }}</button>
  </div>
  <div v-else-if="problem" class="dash-grid">
    <section class="dcard c-12"><div class="empty-state" data-state="empty"><AppIcon name="inbox" /><p style="margin: 0">{{ t('topics2.empty') }}</p></div></section>
  </div>
  <ErrorPage v-else-if="!model" :status="404" />
  <div v-else ref="orbit" class="plegma-orbit is-theme no-left" :class="{ 'is-in': plegma.landed, 'is-leaving': plegma.leaving }">
    <div class="plegma-title entity-grid">
      <EntityTitle :kind="t('hero.kind.topic')" :title="topicName(model.issue)">
        <EntityFact :label="t('entity.fact.articles')" :value="fmtInt(model.total)" />
        <EntityFact :label="t('entity.fact.stories')" :value="fmtInt(model.mine.length)" />
      </EntityTitle>
    </div>

    <div ref="map" class="orbit-map">
      <p class="plegma-nodes-note">{{ t('topic.map.note') }}</p>
    </div>

    <div class="orbit-col orbit-right">
      <div class="orbit-subs">
        <div class="orbit-sub">
          <PlegmaThemeViews :lanes="lanes" :color-of-group="colorOfGroup" />
          <PlegmaCard :at="0" :order="1" class="card-stories">
            <DashCard :title="t('topic2.stories.title')" :info="t('topic2.stories.info')">
              <StoryRows v-if="listed.length" :rows="listedRows" @hover="plegma.setHoverStory($event)" />
              <p v-else class="dcard-empty">{{ t('topic2.stories.empty') }}</p>
            </DashCard>
          </PlegmaCard>
        </div>
      </div>
    </div>
  </div>
  <p v-if="problem && problem !== 'loading'" class="proto-note">{{ t('proto.states') }}</p>
</template>
