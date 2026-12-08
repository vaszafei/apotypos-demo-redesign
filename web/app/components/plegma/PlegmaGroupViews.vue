<script setup lang="ts">
import type { OutletStories } from '~/composables/useGroupStories'
import PlegmaRing from './PlegmaRing.vue'
import type { RingMiddle, RingPart } from './PlegmaRing.vue'

// The views of a group, as the views of a theme (PlegmaThemeViews.vue), each under its name, not in a card: its outlets by their articles (the names beside the ring; a click opens the outlet),
// the group among all groups, the stories its outlets published first and the articles of its outlets that copy another outlet's. The stories and the copies are those of the database
// (data/story-times, data/story-copies); the articles of the first ring and of the share are the collected ones, as in the table of Ιδιοκτησία.
const props = defineProps<{
  name: string, color: string, collected: number, outlets: { name: string, slug: string, collected: number }[]
  groups: { name: string, collected: number }[], independent: number, total: number
  stats: OutletStories[] | null, storyTotal: number, indexOf: Map<string, number>
}>()
const { t } = useI18n()
const options = computed(() => [
  { value: 'outlets', label: t('story.ring.outlets') },
  { value: 'share', label: t('group.ring.share') },
  { value: 'first', label: t('group.ring.first') },
  { value: 'copies', label: t('group.ring.copies') }
])
const mine = (slug: string) => { const i = props.indexOf.get(slug); return i === undefined ? undefined : props.stats?.[i] }

const outletParts = computed<RingPart[]>(() => props.outlets.filter(o => o.collected > 0).map(o => ({ key: o.slug, name: o.name, group: props.name, n: o.collected, color: props.color })))
const outlets = {
  middle: computed<RingMiddle>(() => ({ big: fmtInt(props.collected), bigCap: t('entity.fact.articles'), line: fmtInt(outletParts.value.length), cap: t('entity.fact.outlets') })),
  pointed: (p: RingPart): RingMiddle => ({ big: fmtInt(p.n), bigCap: t('entity.fact.articles'), line: p.name, cap: `${fmtPct(p.n / Math.max(1, props.collected))} ${t('group.ring.ofGroup')}` }),
  pick: (p: RingPart) => navigateTo(outletHref(p.key))
}

// The group among the groups: its articles against those of every group, and the outlets that belong to none together.
const shareParts = computed<RingPart[]>(() => [
  ...props.groups.filter(g => g.collected > 0).map(g => ({ key: g.name, name: g.name, group: g.name, n: g.collected, color: g.name === props.name ? props.color : NO_GROUP })),
  ...(props.independent > 0 ? [{ key: '-', name: t('story.nogroup'), group: null, n: props.independent, color: NO_GROUP }] : [])
])
const rank = computed(() => props.groups.filter(g => g.collected > props.collected).length + 1)
const share = {
  middle: computed<RingMiddle>(() => ({ big: fmtPct(props.collected / Math.max(1, props.total)), bigCap: t('story.copies.share'), line: t('group.ring.rank', { n: rank.value, of: props.groups.filter(g => g.collected > 0).length }), cap: '' })),
  pointed: (p: RingPart): RingMiddle => ({ big: fmtPct(p.n / Math.max(1, props.total)), bigCap: t('story.copies.share'), line: p.name.replace(/^(Συμφέροντα|Όμιλος)\s+/, ''), cap: '' })
}

// The stories the outlets of the group published first, and their copies.
const partsOf = (pick: (s: OutletStories) => number) => props.outlets.map((o): RingPart => ({ key: o.slug, name: o.name, group: props.name, n: pick(mine(o.slug) ?? { articles: 0, first: 0, copies: 0 }), color: props.color })).filter(p => p.n > 0)
const firstParts = computed(() => partsOf(s => s.first))
const firstTotal = computed(() => firstParts.value.reduce((s, p) => s + p.n, 0))
const first = {
  middle: computed<RingMiddle>(() => ({ big: fmtInt(firstTotal.value), bigCap: t('group.ring.firstCap'), line: fmtPct(firstTotal.value / Math.max(1, props.storyTotal)), cap: t('group.ring.ofStories') })),
  pointed: (p: RingPart): RingMiddle => ({ big: fmtInt(p.n), bigCap: t('group.ring.firstCap'), line: p.name, cap: `${fmtPct(p.n / Math.max(1, props.storyTotal))} ${t('group.ring.ofStories')}` })
}
const copyParts = computed(() => partsOf(s => s.copies))
const copyTotal = computed(() => copyParts.value.reduce((s, p) => s + p.n, 0))
const inStories = computed(() => props.outlets.reduce((s, o) => s + (mine(o.slug)?.articles ?? 0), 0))
const copies = {
  middle: computed<RingMiddle>(() => ({ big: fmtInt(copyTotal.value), bigCap: t('story.copies.big'), line: fmtPct(copyTotal.value / Math.max(1, inStories.value)), cap: t('story.copies.share') })),
  pointed: (p: RingPart): RingMiddle => ({ big: fmtInt(p.n), bigCap: t('story.copies.big'), line: p.name, cap: `${fmtPct(p.n / Math.max(1, mine(p.key)?.articles ?? 0))} ${t('story.copies.share')}` })
}
</script>

<template>
  <div class="plegma-views">
    <section v-for="o in options" :key="o.value" class="plegma-view" :class="`is-${o.value}`">
      <h3 class="plegma-view-title">{{ o.label }}</h3>
      <PlegmaRing :max-r="62" v-if="o.value === 'outlets'" :labels="outletParts.length > 1" :min-r="40" :parts="outletParts" :middle="outlets.middle.value" :pointed="outlets.pointed" class="is-picking" @pick="outlets.pick" />
      <PlegmaRing :max-r="62" v-else-if="o.value === 'share'" :parts="shareParts" :middle="share.middle.value" :pointed="share.pointed" />
      <template v-else-if="o.value === 'first'">
        <PlegmaRing :max-r="62" v-if="firstParts.length" :parts="firstParts" :middle="first.middle.value" :pointed="first.pointed" />
        <p v-else class="plegma-views-empty">{{ stats ? t('group.ring.firstNone') : '' }}</p>
      </template>
      <template v-else>
        <PlegmaRing :max-r="62" v-if="copyParts.length" :parts="copyParts" :middle="copies.middle.value" :pointed="copies.pointed" />
        <p v-else class="plegma-views-empty">{{ stats ? t('story.copies.none') : '' }}</p>
      </template>
    </section>
  </div>
</template>
