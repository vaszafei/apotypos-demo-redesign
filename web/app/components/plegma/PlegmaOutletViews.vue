<script setup lang="ts">
import type { FocusStory, OutletStories } from '~/composables/useGroupStories'
import PlegmaRing from './PlegmaRing.vue'
import type { RingMiddle, RingPart } from './PlegmaRing.vue'

// The views of an outlet, as the views of a group (PlegmaGroupViews.vue), each under its name, not in a card: its topics, the outlet among all outlets, the stories it published first, and the
// outlets whose articles it copies. The stories and the copies are those of the database (data/story-times, data/story-copies); the topics are those of the period of the page, the share is
// of the collected articles of the whole window.
const props = defineProps<{
  name: string, color: string, collected: number, total: number, all: { name: string, collected: number }[]
  topics: { k: number, name: string, n: number }[]
  stats: OutletStories | null, covered: number, storyTotal: number, sources: { o: number, name: string, group: string | null, n: number, color: string }[]
  stories: Map<number, FocusStory> | null, issueOf: Map<number, number>, tab: 'topics' | 'stories'
}>()
// What a ring is pointed at lights on the Plegma: the stories (their ids) of the arc, or none.
const emit = defineEmits<{ light: [ids: Set<number> | null] }>()
const ids = (keep: (id: number, s: FocusStory) => boolean) => new Set([...(props.stories ?? [])].filter(([id, s]) => keep(id, s)).map(([id]) => id))
onBeforeUnmount(() => emit('light', null))
const { t } = useI18n()
// The ring of the tab on its own row (Θέματα: its topics; Ιστορίες: the stories it breaks), then the share and the outlets it copies.
const options = computed(() => [
  props.tab === 'topics' ? { value: 'topics', label: t('outlet.ring.topics') } : { value: 'first', label: t('group.ring.first') },
  { value: 'share', label: t('group.ring.share') },
  { value: 'copies', label: t('outlet.ring.copies') }
])
const short = (g: string | null) => (g ?? t('story.nogroup')).replace(/^(Συμφέροντα|Όμιλος)\s+/, '')

const topicParts = computed<RingPart[]>(() => props.topics.map(x => ({ key: String(x.k), name: x.name, group: null, n: x.n, color: props.color })))
const topicTotal = computed(() => topicParts.value.reduce((s, p) => s + p.n, 0))
const topTopic = computed(() => [...topicParts.value].sort((a, b) => b.n - a.n)[0])
const topics = {
  middle: computed<RingMiddle>(() => ({ big: fmtInt(topicParts.value.length), bigCap: t('outlet.ring.topicsCap'), line: topTopic.value?.name ?? '', cap: topTopic.value ? fmtPct(topTopic.value.n / Math.max(1, topicTotal.value)) : '' })),
  pointed: (p: RingPart): RingMiddle => ({ big: fmtPct(p.n / Math.max(1, topicTotal.value)), bigCap: t('story.copies.share'), line: p.name, cap: `${fmtInt(p.n)} ${t('entity.fact.articles')}` }),
  pick: (p: RingPart) => navigateTo(topicHref(p.key)),
  hover: (p: RingPart | null) => emit('light', p ? ids(id => props.issueOf.get(id) === Number(p.key)) : null)
}

const shareParts = computed<RingPart[]>(() => props.all.filter(o => o.collected > 0).map(o => ({ key: o.name, name: o.name, group: null, n: o.collected, color: o.name === props.name ? props.color : NO_GROUP })))
const rank = computed(() => props.all.filter(o => o.collected > props.collected).length + 1)
const share = {
  middle: computed<RingMiddle>(() => ({ big: fmtPct(props.collected / Math.max(1, props.total)), bigCap: t('story.copies.share'), line: t('outlet.ring.rank', { n: rank.value, of: shareParts.value.length }), cap: '' })),
  pointed: (p: RingPart): RingMiddle => ({ big: fmtPct(p.n / Math.max(1, props.total)), bigCap: t('story.copies.share'), line: p.name, cap: '' })
}

const first = computed(() => props.stats?.first ?? 0)
const firstHover = (p: RingPart | null) => emit('light', p ? ids((_, s) => s.led === (p.key !== '-')) : null)
const copyHover = (p: RingPart | null) => emit('light', p ? ids((_, s) => s.from.has(Number(p.key))) : null)
const firstParts = computed<RingPart[]>(() => (first.value ? [{ key: props.name, name: props.name, group: null, n: first.value, color: props.color }, { key: '-', name: '', group: null, n: Math.max(0, props.covered - first.value), color: NO_GROUP }] : []))
const firsts = {
  middle: computed<RingMiddle>(() => ({ big: fmtInt(first.value), bigCap: t('group.ring.firstCap'), line: fmtPct(first.value / Math.max(1, props.covered)), cap: t('outlet.ring.ofCovered') })),
  pointed: (p: RingPart): RingMiddle => (p.key === '-'
    ? { big: fmtInt(p.n), bigCap: t('outlet.ring.later'), line: fmtPct(p.n / Math.max(1, props.covered)), cap: t('outlet.ring.ofCovered') }
    : { big: fmtInt(p.n), bigCap: t('group.ring.firstCap'), line: fmtPct(p.n / Math.max(1, props.covered)), cap: t('outlet.ring.ofCovered') })
}

const sourceParts = computed<RingPart[]>(() => props.sources.map(s => ({ key: String(s.o), name: s.name, group: s.group, n: s.n, color: s.color })))
const copyTotal = computed(() => props.stats?.copies ?? 0)
const copies = {
  middle: computed<RingMiddle>(() => ({ big: fmtInt(copyTotal.value), bigCap: t('story.copies.big'), line: fmtPct(copyTotal.value / Math.max(1, props.stats?.articles ?? 0)), cap: t('story.copies.share') })),
  pointed: (p: RingPart): RingMiddle => ({ big: fmtInt(p.n), bigCap: t('story.copies.big'), line: p.name, cap: short(p.group) })
}
</script>

<template>
  <div class="plegma-views">
    <section v-for="o in options" :key="`${tab}-${o.value}`" class="plegma-view" :class="`is-${o.value}`">
      <h3 class="plegma-view-title">{{ o.label }}</h3>
      <template v-if="o.value === 'topics'">
        <PlegmaRing :max-r="62" v-if="topicParts.length" :parts="topicParts" :middle="topics.middle.value" :pointed="topics.pointed" class="is-picking" @pick="topics.pick" @hover="topics.hover" />
      </template>
      <PlegmaRing :max-r="62" v-else-if="o.value === 'share'" :parts="shareParts" :middle="share.middle.value" :pointed="share.pointed" />
      <template v-else-if="o.value === 'first'">
        <PlegmaRing :max-r="62" v-if="firstParts.length" :parts="firstParts" :middle="firsts.middle.value" :pointed="firsts.pointed" :sorted="false" @hover="firstHover" />
        <p v-else class="plegma-views-empty">{{ stats ? t('group.ring.firstNone') : '' }}</p>
      </template>
      <template v-else>
        <PlegmaRing :max-r="62" v-if="sourceParts.length" :parts="sourceParts" :middle="copies.middle.value" :pointed="copies.pointed" @hover="copyHover" />
        <p v-else class="plegma-views-empty">{{ stats ? t('story.copies.none') : '' }}</p>
      </template>
    </section>
  </div>
</template>
