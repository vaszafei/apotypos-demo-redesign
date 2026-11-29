<script setup lang="ts">
import PlegmaRing from './PlegmaRing.vue'
import type { RingMiddle, RingPart } from './PlegmaRing.vue'
import type { DetailOutlet, DetailRow } from '~/types/story-detail'

// The views of a theme, as the views of a story (PlegmaStoryViews.vue), each under its name, not in a card: the ring of the outlets that wrote its stories alone on the first row, with
// their names, then the ring of their groups and the ring of the outlets that copied an earlier article of another outlet in a story of the theme (Αντίγραφα).
const props = defineProps<{ ids: number[], rows: DetailRow[], outlets: DetailOutlet[], colorOfGroup: Map<string, string> }>()
const { t } = useI18n()
const options = computed(() => [
  { value: 'outlets', label: t('story.ring.outlets') },
  { value: 'groups', label: t('story.groups.title') },
  { value: 'copies', label: t('story.views.copies') }
])
const short = (g: string | null) => (g ?? t('story.nogroup')).replace(/^(Συμφέροντα|Όμιλος)\s+/, '')
const colorOf = (o: DetailOutlet) => (o.group && props.colorOfGroup.get(o.group)) || NO_GROUP

const byOutlet = computed(() => {
  const want = new Set(props.ids)
  const count = new Map<number, number>()
  for (const r of props.rows) {
    if (!want.has(r.id)) continue
    for (let i = 0; i + 2 < r.t.length; i += 3) count.set(r.t[i]!, (count.get(r.t[i]!) ?? 0) + r.t[i + 2]!)
  }
  return count
})
const outletParts = computed<RingPart[]>(() => [...byOutlet.value].filter(([, n]) => n > 0).map(([o, n]) => {
  const outlet = props.outlets[o]!
  return { key: outlet.name, name: outlet.name, group: outlet.group, n, color: colorOf(outlet) }
}))
const total = computed(() => outletParts.value.reduce((s, p) => s + p.n, 0))
const outlets = {
  middle: computed<RingMiddle>(() => ({ big: fmtInt(total.value), bigCap: t('entity.fact.articles'), line: fmtInt(outletParts.value.length), cap: t('entity.fact.outlets') })),
  pointed: (p: RingPart): RingMiddle => ({ big: fmtInt(p.n), bigCap: t('entity.fact.articles'), line: p.name, cap: short(p.group) })
}
const groupParts = computed<RingPart[]>(() => {
  const by = new Map<string | null, number>()
  for (const p of outletParts.value) by.set(p.group, (by.get(p.group) ?? 0) + p.n)
  return [...by].map(([group, n]) => ({ key: group ?? '-', name: group ?? t('story.nogroup'), group, n, color: (group && props.colorOfGroup.get(group)) || NO_GROUP }))
})
const groups = {
  middle: computed<RingMiddle>(() => ({ big: fmtInt(groupParts.value.length), bigCap: t('story.groups.title'), line: '', cap: '' })),
  pointed: (p: RingPart): RingMiddle => ({ big: fmtPct(p.n / Math.max(1, total.value)), bigCap: t('story.copies.share'), line: short(p.name), cap: '' })
}
// Αντίγραφα: the copies in all the stories of the theme, by the outlet that published the copy (data/story-copies, places in the order of data/story-times).
const { copiers } = useThemeCopies(() => props.ids)
const copyParts = computed<RingPart[]>(() => [...copiers.value].map(([o, n]) => {
  const outlet = props.outlets[o]!
  return { key: outlet.name, name: outlet.name, group: outlet.group, n, color: colorOf(outlet) }
}))
const copyTotal = computed(() => copyParts.value.reduce((s, p) => s + p.n, 0))
const copies = {
  middle: computed<RingMiddle>(() => ({ big: fmtInt(copyTotal.value), bigCap: t('story.copies.big'), line: fmtPct(copyTotal.value / Math.max(1, total.value)), cap: t('story.copies.share') })),
  pointed: (p: RingPart): RingMiddle => ({ big: fmtInt(p.n), bigCap: t('story.copies.big'), line: p.name, cap: '' })
}
</script>

<template>
  <div class="plegma-views">
    <section v-for="o in options" :key="o.value" class="plegma-view" :class="`is-${o.value}`">
      <h3 class="plegma-view-title">{{ o.label }}</h3>
      <PlegmaRing v-if="o.value === 'outlets'" labels :parts="outletParts" :middle="outlets.middle.value" :pointed="outlets.pointed" />
      <PlegmaRing v-else-if="o.value === 'groups'" :parts="groupParts" :middle="groups.middle.value" :pointed="groups.pointed" />
      <template v-else>
        <PlegmaRing v-if="copyParts.length" :parts="copyParts" :middle="copies.middle.value" :pointed="copies.pointed" />
        <p v-else class="plegma-views-empty">{{ t('story.copies.none') }}</p>
      </template>
    </section>
  </div>
</template>
