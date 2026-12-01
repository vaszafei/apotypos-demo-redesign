<script setup lang="ts">
import type { PlegmaHighlight } from '~/utils/plegma/plegma-articles'
import type { ThemeLaneData } from '~/utils/plegma/plegma-lanes'
import PlegmaRing from './PlegmaRing.vue'
import type { RingMiddle, RingPart } from './PlegmaRing.vue'

// The views of a theme, as the views of a story (PlegmaStoryViews.vue), each under its name, not in a card: the ring of the outlets that wrote its stories alone on the first row, with
// their names, then the ring of their groups and the ring of the outlets that copied an earlier article of another outlet (Αντίγραφα). They count the articles of the lanes
// (utils/plegma/plegma-lanes.ts): of the story pointed at (on its lane or in the card of the stories), else of all the stories, and only those in view while the lanes are zoomed.
// What the pointer is on in a ring lights its articles on the lanes.
const props = defineProps<{ lanes: ThemeLaneData | null, colorOfGroup: Map<string, string> }>()
const { t } = useI18n()
const plegma = usePlegmaStore()
const options = computed(() => [
  { value: 'outlets', label: t('story.ring.outlets') },
  { value: 'groups', label: t('story.groups.title') },
  { value: 'copies', label: t('story.views.copies') }
])
const short = (g: string | null) => (g ?? t('story.nogroup')).replace(/^(Συμφέροντα|Όμιλος)\s+/, '')
const colorOf = (group: string | null) => (group && props.colorOfGroup.get(group)) || NO_GROUP

let lit: PlegmaHighlight | null = null
const light = (h: PlegmaHighlight | null) => {
  if (h) { lit = h; plegma.setHighlight(h) }
  else if (lit && toRaw(plegma.highlight) === lit) { lit = null; plegma.setHighlight(null) }
}
onBeforeUnmount(() => light(null))

// The articles and the copies of each outlet (its place in lanes.outlets) in the stories counted.
const counts = computed(() => {
  const data = props.lanes
  const written = new Map<number, number>()
  const copied = new Map<number, number>()
  if (!data) return { written, copied }
  const one = plegma.hoverStory !== null ? data.stories.find(s => s.id === plegma.hoverStory) : undefined
  const span = plegma.viewSpan
  for (const s of one ? [one] : data.stories) {
    for (let i = 0; i < s.t.length; i++) {
      if (span && (s.t[i]! < span.from || s.t[i]! > span.to)) continue
      const o = s.o[i]!
      written.set(o, (written.get(o) ?? 0) + 1)
      if (s.copy[i]) copied.set(o, (copied.get(o) ?? 0) + 1)
    }
  }
  return { written, copied }
})
const partsOf = (by: Map<number, number>) => [...by].map(([o, n]): RingPart => {
  const outlet = props.lanes!.outlets[o]!
  return { key: outlet.name, name: outlet.name, group: outlet.group, n, color: colorOf(outlet.group) }
})
const outletParts = computed(() => partsOf(counts.value.written))
const total = computed(() => outletParts.value.reduce((s, p) => s + p.n, 0))
const outlets = {
  middle: computed<RingMiddle>(() => ({ big: fmtInt(total.value), bigCap: t('entity.fact.articles'), line: fmtInt(outletParts.value.length), cap: t('entity.fact.outlets') })),
  pointed: (p: RingPart): RingMiddle => ({ big: fmtInt(p.n), bigCap: t('entity.fact.articles'), line: p.name, cap: short(p.group) }),
  hover: (p: RingPart | null) => light(p ? { group: p.group, outlet: p.name } : null)
}
const groupParts = computed<RingPart[]>(() => {
  const by = new Map<string | null, number>()
  for (const p of outletParts.value) by.set(p.group, (by.get(p.group) ?? 0) + p.n)
  return [...by].map(([group, n]) => ({ key: group ?? '-', name: group ?? t('story.nogroup'), group, n, color: colorOf(group) }))
})
const groups = {
  middle: computed<RingMiddle>(() => ({ big: fmtInt(groupParts.value.length), bigCap: t('story.groups.title'), line: '', cap: '' })),
  pointed: (p: RingPart): RingMiddle => ({ big: fmtPct(p.n / Math.max(1, total.value)), bigCap: t('story.copies.share'), line: short(p.name), cap: '' }),
  hover: (p: RingPart | null) => light(p ? { group: p.group } : null)
}
const copyParts = computed(() => partsOf(counts.value.copied))
const copyTotal = computed(() => copyParts.value.reduce((s, p) => s + p.n, 0))
const copies = {
  middle: computed<RingMiddle>(() => ({ big: fmtInt(copyTotal.value), bigCap: t('story.copies.big'), line: fmtPct(copyTotal.value / Math.max(1, total.value)), cap: t('story.copies.share') })),
  pointed: (p: RingPart): RingMiddle => ({ big: fmtInt(p.n), bigCap: t('story.copies.big'), line: p.name, cap: '' }),
  hover: (p: RingPart | null) => light(p ? { group: p.group, outlet: p.name, copy: true } : null)
}
</script>

<template>
  <div class="plegma-views">
    <section v-for="o in options" :key="o.value" class="plegma-view" :class="`is-${o.value}`">
      <h3 class="plegma-view-title">{{ o.label }}</h3>
      <PlegmaRing v-if="o.value === 'outlets'" labels :parts="outletParts" :middle="outlets.middle.value" :pointed="outlets.pointed" @hover="outlets.hover" />
      <PlegmaRing v-else-if="o.value === 'groups'" :parts="groupParts" :middle="groups.middle.value" :pointed="groups.pointed" @hover="groups.hover" />
      <template v-else>
        <PlegmaRing v-if="copyParts.length || !lanes" :parts="copyParts" :middle="copies.middle.value" :pointed="copies.pointed" @hover="copies.hover" />
        <p v-else class="plegma-views-empty">{{ t('story.copies.none') }}</p>
      </template>
    </section>
  </div>
</template>
