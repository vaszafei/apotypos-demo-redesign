<script setup lang="ts">
import PlegmaRing from '~/components/plegma/PlegmaRing.vue'
import type { RingMiddle, RingPart } from '~/components/plegma/PlegmaRing.vue'
// Αναλύσεις › ΟΗΕ › Όλες οι ομιλίες, from its data: the 192 speakers in a list at the left, the hall (the Plegma) beside it with the four tabs.
const props = defineProps<{ rows: UnSpeech[] }>()
const { t, te, locale } = useI18n()
const route = useRoute()
const tab = ref<UnTab>('hall')
const hovered = ref<string | null>(null)
// Which side of the attacks the pointer is on: a country that attacked ('from'), or a target ('to').
const hoverSide = ref<'from' | 'to'>('from')
const onHover = (c: string | null, side: 'from' | 'to' = 'from') => { hovered.value = c; hoverSide.value = side }
// The countries picked to compare: the hall keeps them lit, the list and the rings count only them.
const picked = ref(new Set<string>())
const pickedTopics = ref(new Set<string>())
// The countries that stay: the ones picked (or all) whose main topic is among the topics picked (or any); null when nothing is picked.
const allowed = computed<Set<string> | null>(() => (picked.value.size || pickedTopics.value.size
  ? new Set(countries.value.filter(c => (!picked.value.size || picked.value.has(c.name)) && (!pickedTopics.value.size || pickedTopics.value.has(unTopicKey(c)))).map(c => c.name))
  : null))
const scope = computed(() => (allowed.value ? props.rows.filter(r => allowed.value!.has(r.country)) : props.rows))
const topicList = computed(() => UN_CLUSTER_TOPICS.map(key => ({ key, label: topicName(key), n: countries.value.filter(c => unTopicKey(c) === key).length })).sort((a, b) => (a.key === '*' ? 1 : b.key === '*' ? -1 : b.n - a.n)))
// The continent the pointer is on in its ring: its dots stay lit, the others dim, and the list shows it.
const ringRegion = ref<string | null>(null)
const attackBy = computed<UnAttackBy>(() => (route.query.by === 'region' ? 'region' : 'target'))
const countries = computed(() => unCountries(props.rows))
const seats = computed(() => unSeats(countries.value))
const topicName = (key: string) => (key === '*' ? t('un.other') : locale.value === 'el' && te(`un.topic.${key}`) ? t(`un.topic.${key}`) : key)
// The Ελλάδα–Κύπρος tab is hidden for now (its layout stays in un-hall.ts).
// The hall is the base state; the one tab, Επιθέσεις, is a button that rearranges it and, pressed again, brings the hall back.
const pick = (to: UnTab) => { tab.value = tab.value === to ? 'hall' : to }
// The ring of the continents, by what the tab measures.
// The labels beside a ring are short so that two rings fit in one row; the middle of the ring has the whole name.
const short = (name: string) => (locale.value === 'el' ? name.replace('Λατινική Αμερική', 'Λατ. Αμερ.').replace('Βόρεια', 'Β.').replace('Μέση', 'Μ.').replace('Ασία-Ειρηνικός', 'Ασία-Ειρην.').replace('Ευρωπαϊκή Ένωση', 'ΕΕ') : name)
const regionName = (key: string) => t(`un.region.${key}`).replace(/ (&|και) .*$/, '')
const regionParts = computed<RingPart[]>(() => {
  const parts = UN_REGIONS.map(g => ({ key: g, name: regionName(g), group: null, n: scope.value.filter(r => r.region === g).reduce((s, r) => s + unMeasure('hall', r), 0), color: unRegionColor(g) }))
  const total = Math.max(1, parts.reduce((s, p) => s + p.n, 0))
  return parts.map(p => ({ ...p, label: `${short(p.name)} · ${fmtPct(p.n / total)}` }))
})
const regionTotal = computed(() => regionParts.value.reduce((s, p) => s + p.n, 0))
// Whole: the six regions and all the minutes (or attacks) of the tab. Pointed: the region, its minutes (or attacks) and its share.
// The rings do not follow the tab: the continents are the minutes of speech and the targets the attacks; the button below them changes only the plegma.
const unitOf = () => t('un.ring.minutes', { n: '' }).trim()
const regionMiddle = computed<RingMiddle>(() => ({ big: fmtInt(Math.round(regionTotal.value / 60)), bigCap: unitOf(), line: '', cap: '' }))
const regionPointed = (p: RingPart): RingMiddle => ({ big: fmtInt(Math.round(p.n / 60)), bigCap: unitOf(), line: p.name, cap: '' })
// The ring of the attacks, by who was attacked: the five most attacked countries and the other countries (an attack that names no country is not in it). A target the pointer is on lights the countries that attacked it, in both plegmas.
const TARGET_TOP = 5
const REST = '\u0000rest'
const inScope = computed(() => (allowed.value ? countries.value.filter(c => allowed.value!.has(c.name)) : countries.value))
const countryName = (name: string) => (locale.value === 'el' ? UN_COUNTRY_EL[name] ?? name : name)
const gotBy = computed(() => {
  const got = new Map<string, number>()
  for (const c of inScope.value) for (const [to, n] of c.attacks) got.set(to, (got.get(to) ?? 0) + n)
  return [...got].sort((a, b) => b[1] - a[1])
})
const topTargets = computed(() => gotBy.value.slice(0, TARGET_TOP))
const targetParts = computed<RingPart[]>(() => {
  const regionOf = new Map(countries.value.map(c => [c.name, c.region]))
  const rest = gotBy.value.slice(TARGET_TOP).reduce((s, [, n]) => s + n, 0)
  const parts: RingPart[] = [
    ...topTargets.value.map(([to, n]) => ({ key: to, name: countryName(to), group: null, n, color: regionOf.has(to) ? unRegionColor(regionOf.get(to)!) : 'var(--bar-muted)' })),
    ...(rest ? [{ key: REST, name: t('un.ring.otherCountries'), group: null, n: rest, color: 'var(--bar-track)' }] : []),
  ]
  const total = Math.max(1, parts.reduce((s, p) => s + p.n, 0))
  return parts.map(p => ({ ...p, label: `${short(p.name)} · ${fmtPct(p.n / total)}` }))
})
const targetTotal = computed(() => targetParts.value.reduce((s, p) => s + p.n, 0))
const targetMiddle = computed<RingMiddle>(() => ({ big: fmtInt(targetTotal.value), bigCap: t('un.tab.attacks'), line: '', cap: '' }))
const targetPointed = (p: RingPart): RingMiddle => ({ big: fmtInt(p.n), bigCap: t('un.tab.attacks'), line: p.name, cap: '' })
const ringTarget = ref<string | null>(null)
watch(tab, () => { ringTarget.value = null })
const attackedBy = (key: string, c: UnCountry) => (key === REST ? c.attacks.some(([to]) => !topTargets.value.some(([top]) => top === to)) : c.attacks.some(([to]) => to === key))
// The countries kept lit: the ones picked to compare, the ones that attacked the target in the ring, or both.
const lit = computed<Set<string> | null>(() => {
  const target = ringTarget.value ? new Set(countries.value.filter(c => attackedBy(ringTarget.value!, c)).map(c => c.name)) : null
  if (target && allowed.value) return new Set([...target].filter(n => allowed.value!.has(n)))
  return target ?? allowed.value
})
</script>

<template>
  <div class="plegma-orbit un-orbit un-stage is-in">
    <div class="un-topbar">
      <UnPick v-model="picked" v-model:topics="pickedTopics" :countries="countries" :topic-list="topicList" />
    </div>
    <div class="stage-side">
      <section class="plegma-view un-people">
        <h3 class="plegma-view-title">{{ t('un.speakers.title') }}</h3>
        <ClientOnly>
          <UnHall :countries="countries" :seats="seats" tab="branches" :topics="pickedTopics.size ? pickedTopics : null" :region="ringRegion" :visible="lit" active :speeches="rows" :focus="hovered" :attack-by="attackBy" :focus-side="hoverSide" @hover="onHover" />
        </ClientOnly>
      </section>
    </div>
    <div class="stage-hall">
      <div class="plegma-views stage-ring is-double">
        <section class="plegma-view is-regions">
          <PlegmaRing labels :min-r="40" :parts="regionParts" :middle="regionMiddle" :pointed="regionPointed" @hover="p => (ringRegion = p?.key ?? null)" />
        </section>
        <section class="plegma-view is-targets">
          <PlegmaRing labels :min-r="40" :parts="targetParts" :middle="targetMiddle" :pointed="targetPointed" @hover="p => (ringTarget = p?.key ?? null)" />
        </section>
      </div>
        <SegmentedControl :model-value="tab === 'hall' ? '' : tab" class="orbit-ring-tabs is-chart un-tabs" :label="t('un.tabs.label')" :options="[{ value: 'attacks', label: t('un.tab.attacks') }]" @update:model-value="v => pick(v as UnTab)" @again="v => pick(v as UnTab)" />
      <ClientOnly>
        <UnHall :countries="countries" :seats="seats" :tab="tab" stage :names="false" :named="allowed" :region="ringRegion" :visible="lit" active :speeches="rows" :focus="hovered" :attack-by="attackBy" :focus-side="hoverSide" @hover="onHover" />
      </ClientOnly>
    </div>
  </div>
</template>
