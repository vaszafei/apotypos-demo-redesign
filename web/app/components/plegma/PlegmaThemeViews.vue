<script setup lang="ts">
import type { PlegmaHighlight } from '~/utils/plegma/plegma-articles'
import type { ThemeLaneData } from '~/utils/plegma/plegma-lanes'
import type { TopicsData } from '~/types/topics'
import PlegmaRing from './PlegmaRing.vue'
import type { RingMiddle, RingPart } from './PlegmaRing.vue'

// The views of a theme, as the views of a story (PlegmaStoryViews.vue), each under its name, not in a card: the ring of the outlets that wrote its stories alone on the first row, with
// their names, then the ring of their groups. They count the articles of the lanes
// (utils/plegma/plegma-lanes.ts): of the story pointed at (on its lane or in the card of the stories), else of all the stories, and only those in view while the lanes are zoomed.
// What the pointer is on in a ring lights its articles on the lanes.
// Then the topic among all the news (Μερίδιο: its articles against those of every topic, in the days in view) and the topics next to it (Γειτονικά: the links of its stories to stories of
// other topics; a click opens that topic).
const props = defineProps<{
  lanes: ThemeLaneData | null, colorOfGroup: Map<string, string>, index: number, topics: TopicsData, daily: number[][]
  usual: { outlet: number[], group: Map<string | null, number> } | null, near: { index: number, name: string, n: number }[]
}>()
const { t } = useI18n()
const plegma = usePlegmaStore()
const options = computed(() => [
  { value: 'outlets', label: t('story.ring.outlets') },
  { value: 'groups', label: t('story.groups.title') },
  { value: 'share', label: t('topic.ring.share') },
  { value: 'near', label: t('topic.ring.near') }
])
const times = (x: number | undefined) => (x === undefined ? '' : t('topic.ring.usual', { x: fmtDec(x) }))
const short = (g: string | null) => (g ?? t('story.nogroup')).replace(/^(Συμφέροντα|Όμιλος)\s+/, '')
const colorOf = (group: string | null) => (group && props.colorOfGroup.get(group)) || NO_GROUP

let lit: PlegmaHighlight | null = null
const light = (h: PlegmaHighlight | null) => {
  if (h) { lit = h; plegma.setHighlight(h) }
  else if (lit && toRaw(plegma.highlight) === lit) { lit = null; plegma.setHighlight(null) }
}
onBeforeUnmount(() => light(null))

// The articles of each outlet (its place in lanes.outlets) in the stories counted.
const counts = computed(() => {
  const data = props.lanes
  const written = new Map<number, number>()
  if (!data) return { written }
  const one = plegma.hoverStory !== null ? data.stories.find(s => s.id === plegma.hoverStory) : undefined
  const span = plegma.viewSpan
  const pick = plegma.outletPick
  for (const s of one ? [one] : data.stories) {
    for (let i = 0; i < s.t.length; i++) {
      if (span && (s.t[i]! < span.from || s.t[i]! > span.to)) continue
      const o = s.o[i]!
      if (pick.size && !pick.has(data.outlets[o]!.name)) continue
      written.set(o, (written.get(o) ?? 0) + 1)
    }
  }
  return { written }
})
const partsOf = (by: Map<number, number>) => [...by].map(([o, n]): RingPart => {
  const outlet = props.lanes!.outlets[o]!
  return { key: outlet.name, name: outlet.name, group: outlet.group, n, color: colorOf(outlet.group) }
})
const outletParts = computed(() => partsOf(counts.value.written))
const outletIndex = computed(() => new Map((props.lanes?.outlets ?? []).map((o, i) => [o.name, i])))
const outletUsual = (name: string) => { const i = outletIndex.value.get(name); return i === undefined ? undefined : props.usual?.outlet[i] }
const total = computed(() => outletParts.value.reduce((s, p) => s + p.n, 0))
const outlets = {
  middle: computed<RingMiddle>(() => ({ big: fmtInt(total.value), bigCap: t('entity.fact.articles'), line: fmtInt(outletParts.value.length), cap: t('entity.fact.outlets') })),
  pointed: (p: RingPart): RingMiddle => ({ big: fmtInt(p.n), bigCap: t('entity.fact.articles'), line: p.name, cap: times(outletUsual(p.name)) }),
  hover: (p: RingPart | null) => light(p ? { group: p.group, outlet: p.name } : null)
}
const groupParts = computed<RingPart[]>(() => {
  const by = new Map<string | null, number>()
  for (const p of outletParts.value) by.set(p.group, (by.get(p.group) ?? 0) + p.n)
  return [...by].map(([group, n]) => ({ key: group ?? '-', name: group ?? t('story.nogroup'), group, n, color: colorOf(group) }))
})
// The middle names the group that writes the topic the most above its usual.
const groupUsual = (g: string | null) => props.usual?.group.get(g)
const groupTop = computed(() => groupParts.value.filter(p => p.n >= 20).sort((a, b) => (groupUsual(b.group) ?? 0) - (groupUsual(a.group) ?? 0))[0])
const groups = {
  middle: computed<RingMiddle>(() => ({ big: fmtInt(groupParts.value.length), bigCap: t('story.groups.title'), line: groupTop.value ? short(groupTop.value.name) : '', cap: groupTop.value ? times(groupUsual(groupTop.value.group)) : '' })),
  pointed: (p: RingPart): RingMiddle => ({ big: fmtPct(p.n / Math.max(1, total.value)), bigCap: t('story.copies.share'), line: short(p.name), cap: times(groupUsual(p.group)) }),
  hover: (p: RingPart | null) => light(p ? { group: p.group } : null)
}

// Μερίδιο: the articles of each topic in the days in view (all the days, or those of the zoom window), of the picked outlets when some are, this topic in the accent color, the others grey, the largest first.
const shareParts = computed<RingPart[]>(() => {
  const span = plegma.viewSpan
  const from = span ? athensDate(span.from) : ''
  const to = span ? athensDate(span.to) : '~'
  const days = props.topics.dates.map((d, i) => (d >= from && d <= to ? i : -1)).filter(i => i >= 0)
  return props.topics.issues.map((issue, k) => ({
    key: String(k), name: topicName(issue), group: null, n: days.reduce((s, d) => s + (props.daily[k]?.[d] ?? 0), 0),
    color: k === props.index ? 'var(--accent)' : NO_GROUP
  }))
})
const shareTotal = computed(() => shareParts.value.reduce((s, p) => s + p.n, 0))
const rankOf = (p: RingPart) => shareParts.value.filter(q => q.n > p.n).length + 1
const share = {
  middle: computed<RingMiddle>(() => {
    const mine = shareParts.value[props.index]!
    return { big: fmtPct(mine.n / Math.max(1, shareTotal.value)), bigCap: t('topic.ring.shareCap'), line: t('topic.ring.rank', { n: rankOf(mine) }), cap: t('topic.ring.rankOf', { n: shareParts.value.filter(p => p.n > 0).length }) }
  }),
  pointed: (p: RingPart): RingMiddle => ({ big: fmtPct(p.n / Math.max(1, shareTotal.value)), bigCap: t('topic.ring.shareCap'), line: p.name, cap: t('topic.ring.rank', { n: rankOf(p) }) })
}

// Γειτονικά: the other topics by the links of their stories to the stories of this one.
const nearParts = computed<RingPart[]>(() => props.near.map(p => ({ key: String(p.index), name: p.name, group: null, n: p.n, color: NO_GROUP })))
const nearTop = computed(() => [...props.near].sort((a, b) => b.n - a.n)[0])
const nearby = {
  middle: computed<RingMiddle>(() => ({ big: fmtInt(props.near.length), bigCap: t('topic.ring.nearTopics'), line: nearTop.value?.name ?? '', cap: nearTop.value ? t('topic.ring.nearClosest') : '' })),
  pointed: (p: RingPart): RingMiddle => ({ big: fmtInt(p.n), bigCap: t('topic.ring.nearLinks'), line: p.name, cap: '' }),
  pick: (p: RingPart) => navigateTo({ path: '/topic', query: { i: p.key } })
}
</script>

<template>
  <div class="plegma-views">
    <section v-for="o in options" :key="o.value" class="plegma-view" :class="`is-${o.value}`">
      <h3 class="plegma-view-title">{{ o.label }}</h3>
      <PlegmaRing v-if="o.value === 'outlets'" labels :parts="outletParts" :middle="outlets.middle.value" :pointed="outlets.pointed" @hover="outlets.hover" />
      <PlegmaRing v-else-if="o.value === 'groups'" :parts="groupParts" :middle="groups.middle.value" :pointed="groups.pointed" @hover="groups.hover" />
      <PlegmaRing v-else-if="o.value === 'share'" :parts="shareParts" :middle="share.middle.value" :pointed="share.pointed" />
      <PlegmaRing v-else-if="nearParts.length" :parts="nearParts" :middle="nearby.middle.value" :pointed="nearby.pointed" class="is-picking" @pick="nearby.pick" />
      <p v-else class="plegma-views-empty">{{ t('topic.ring.nearNone') }}</p>
    </section>
  </div>
</template>
