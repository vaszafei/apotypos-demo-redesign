<script setup lang="ts">
import { PLEGMA_THEME_STORIES } from '~/utils/plegma/plegma-theme'
import type { ThemeLaneData } from '~/utils/plegma/plegma-lanes'
import PlegmaThemeViews from './PlegmaThemeViews.vue'
import PlegmaStoryPick from './PlegmaStoryPick.vue'
import PlegmaTopicAnalysisCard from './PlegmaTopicAnalysisCard.vue'
import { TOPIC_ANALYSIS_IDS } from '~/utils/plegma/plegma-story'
import type { PickPart } from './PlegmaStoryPick.vue'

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
const { rows: timeRows, copies: copyRows, related: relatedRows, away: awayRows } = useThemeTimes(themeIds)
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

// For the rings of the topic: how much each outlet and each group writes this topic against how much of all their articles it takes on average (1 = as usual), over all the days.
const usual = computed(() => {
  const m = model.value
  if (!m || !m.rowsAll || !m.rowsTopic) return null
  const base = m.rowsTopic / m.rowsAll
  const outlet = m.dd.outlets.map((_, o) => (m.outletAll[o] ? m.outletTopic[o]! / m.outletAll[o]! / base : 0))
  const sums = new Map<string | null, [number, number]>()
  m.dd.outlets.forEach((o, k) => { const g = o.group ?? null; const s = sums.get(g) ?? [0, 0]; s[0] += m.outletTopic[k]!; s[1] += m.outletAll[k]!; sums.set(g, s) })
  const group = new Map([...sums].map(([g, [a, b]]) => [g, b ? a / b / base : 0]))
  return { outlet, group }
})
// The outlets and groups of the topic for the pick to compare (PlegmaStoryPick.vue), the largest first: all its articles, whatever the zoom.
const pickOutlets = computed<PickPart[]>(() => {
  const l = lanes.value
  if (!l) return []
  const by = new Map<number, number>()
  for (const s of l.stories) for (let i = 0; i < s.o.length; i++) by.set(s.o[i]!, (by.get(s.o[i]!) ?? 0) + 1)
  return [...by].map(([o, n]) => { const x = l.outlets[o]!; return { name: x.name, group: x.group, n, color: (x.group && colorOfGroup.value.get(x.group)) || NO_GROUP } }).sort((a, b) => b.n - a.n)
})
const pickGroups = computed<PickPart[]>(() => {
  const by = new Map<string | null, PickPart>()
  for (const o of pickOutlets.value) { const g = by.get(o.group) ?? { name: o.group ?? t('story.nogroup'), group: o.group, n: 0, color: o.color }; g.n += o.n; by.set(o.group, g) }
  return [...by.values()].sort((a, b) => b.n - a.n)
})
// The articles of every topic on each day (data/storyDetail), of the picked outlets when some are, for the ring of Μερίδιο.
const daily = computed(() => {
  const m = model.value
  if (!m) return []
  const pick = plegma.outletPick
  const keep = m.dd.outlets.map(o => !pick.size || pick.has(o.name))
  const issueOf = new Map(m.d.stories.map(s => [s.id, s.issue]))
  const out = m.hd.issues.map(() => new Array<number>(m.hd.dates.length).fill(0))
  const at = new Map(m.hd.dates.map((d, i) => [d, i]))
  const dayOf = m.dd.dates.map(d => at.get(d) ?? -1)
  for (const s of m.dd.stories) {
    const k = issueOf.get(s.id)
    if (k === undefined) continue
    for (let i = 0; i < s.t.length; i += 3) { const d = dayOf[s.t[i + 1]!]!; if (d >= 0 && keep[s.t[i]!]) out[k]![d]! += s.t[i + 2]! }
  }
  return out
})
// The topics whose stories are about the same thing as stories of this one (data/story-related, cosine at least 0.70): how many such links each.
const near = computed(() => {
  const m = model.value
  if (!m) return []
  const issueOf = new Map(m.d.stories.map(s => [s.id, s.issue]))
  const by = new Map<number, number>()
  for (const list of awayRows.value.values()) for (const id of list) { const k = issueOf.get(id); if (k !== undefined && k !== props.index) by.set(k, (by.get(k) ?? 0) + 1) }
  return [...by].map(([k, n]) => ({ index: k, name: topicName(m.hd.issues[k]!), n }))
})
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

    <PlegmaStoryPick :outlets="pickOutlets" :groups="pickGroups" :reset="index" />

    <div ref="map" class="orbit-map">
      <p class="plegma-nodes-note">{{ t('topic.map.note') }}</p>
    </div>

    <div class="orbit-col orbit-right">
      <div class="orbit-subs">
        <div class="orbit-sub">
          <PlegmaThemeViews :lanes="lanes" :color-of-group="colorOfGroup" :usual="usual" :near="near" :index="index" :topics="model.hd" :daily="daily" />
          <PlegmaCard :at="0" :order="1" class="card-issues">
            <PlegmaIssuesCard :index="index" />
          </PlegmaCard>
          <PlegmaCard v-if="TOPIC_ANALYSIS_IDS.has(index)" :at="0" :order="1" class="card-analysis">
            <PlegmaTopicAnalysisCard :index="index" />
          </PlegmaCard>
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
