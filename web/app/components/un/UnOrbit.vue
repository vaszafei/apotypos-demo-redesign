<script setup lang="ts">
import PlegmaRing from '~/components/plegma/PlegmaRing.vue'
import PlegmaCard from '~/components/plegma/PlegmaCard.vue'
import type { RingMiddle, RingPart } from '~/components/plegma/PlegmaRing.vue'

// Αναλύσεις › ΟΗΕ › Όλες οι ομιλίες, laid out as the pages of a story and of a theme: the title and its facts, the web (here the hall of the General Assembly, a dot for each country in its seat) filling the
// stage, two rings beside it (the regions, and the view of the tab: the roles, the topics, the targets of the attacks or the tones toward Greece), the list of the speeches in one card under them, and the six
// days of the session as the date control under the hall. The rings and the days are the filters: a part of the regions ring, or a day, dims the other countries and narrows the list.
const props = defineProps<{ rows: UnSpeech[] }>()
const { t, te, locale } = useI18n()
const tab = ref<UnTab>('hall')
const region = ref<string | null>(null)
const day = ref<string | null>(null)
const hovered = ref<string | null>(null)

const countries = computed(() => unCountries(props.rows))
const seats = computed(() => unSeats(countries.value))
const everything = computed(() => unTopicMinutes(props.rows))
const topicColor = computed(() => unTopicColors(everything.value))

const nameOf = (country: string) => (locale.value === 'el' ? UN_COUNTRY_EL[country] ?? country : country)
const topicName = (key: string) => (locale.value === 'el' && te(`un.topic.${key}`) ? t(`un.topic.${key}`) : key)
const targetName = (key: string) => { const k = unTargetKey(key); return locale.value === 'el' && te(`un.target.${k}`) ? t(`un.target.${k}`) : k }
const roleName = (key: string) => (te(`un.role.${key}`) ? t(`un.role.${key}`) : key)
const regionName = (key: string) => t(`un.region.${key}`).replace(/ (&|και) .*$/, '')
const dayName = (d: string) => new Intl.DateTimeFormat(locale.value, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8)))
const hours = (rows: UnSpeech[]) => rows.reduce((s, r) => s + r.seconds, 0) / 3600

// What the rings, the list and the title count: the speeches of the day picked and, except for the ring of the regions, of the region picked.
const ofDay = computed(() => props.rows.filter(r => !day.value || r.date === day.value))
const scope = computed(() => ofDay.value.filter(r => !region.value || r.region === region.value))
const visible = computed(() => (region.value || day.value ? new Set(scope.value.map(r => r.country)) : null))

// The six days, the date control: how many speeches and hours each had.
const days = computed(() => {
  const by = new Map<string, UnSpeech[]>()
  for (const r of props.rows.filter(x => !region.value || x.region === region.value)) by.set(r.date, [...(by.get(r.date) ?? []), r])
  const list = [...new Set(props.rows.map(r => r.date))].sort().map(d => ({ key: d, name: dayName(d), n: by.get(d)?.length ?? 0, h: hours(by.get(d) ?? []) }))
  const top = Math.max(1, ...list.map(d => d.n))
  return list.map(d => ({ ...d, w: d.n / top }))
})

// Ring 1: the regions (the speeches, the hours of the one pointed at). A click on a part picks the region.
const regionParts = computed<RingPart[]>(() => UN_REGIONS.map(g => ({ key: g, name: regionName(g), group: null, n: ofDay.value.filter(r => r.region === g).length, color: unRegionColor(g) })))
const regionRing = {
  middle: computed<RingMiddle>(() => (region.value
    ? { big: fmtInt(scope.value.length), bigCap: t('un.facts.speeches'), line: regionName(region.value), cap: t('un.ring.hours', { h: fmtDec(hours(scope.value)) }) }
    : { big: fmtInt(ofDay.value.length), bigCap: t('un.facts.speeches'), line: t('un.ring.hours', { h: fmtDec(hours(ofDay.value)) }), cap: t('un.ring.regions', { n: regionParts.value.filter(p => p.n).length }) })),
  pointed: (p: RingPart): RingMiddle => ({ big: fmtInt(p.n), bigCap: t('un.facts.speeches'), line: p.name, cap: t('un.ring.hours', { h: fmtDec(hours(ofDay.value.filter(r => r.region === p.key))) }) }),
  pick: (p: RingPart) => { region.value = region.value === p.key ? null : p.key }
}

// Ring 2: by the tab.
const roleParts = computed<RingPart[]>(() => {
  const by = new Map<string, number>()
  for (const r of scope.value) by.set(r.role, (by.get(r.role) ?? 0) + 1)
  const sorted = [...by].sort((a, b) => b[1] - a[1])
  const top = sorted.slice(0, 5).map(([k, n], i) => ({ key: k, name: roleName(k), group: null, n, color: `var(--cat-${i + 1})` }))
  const rest = sorted.slice(5).reduce((s, [, n]) => s + n, 0)
  return rest ? [...top, { key: '*', name: t('un.other'), group: null, n: rest, color: NO_GROUP }] : top
})
const topicParts = computed<RingPart[]>(() => {
  const a = unAgenda(scope.value)
  const parts = a.big.map(x => ({ key: x.topic, name: topicName(x.topic), group: null, n: Math.round(x.minutes), color: topicColor.value(x.topic) }))
  return a.rest > 0 ? [...parts, { key: '*', name: t('un.other'), group: null, n: Math.round(a.rest), color: 'var(--bar-track)' }] : parts
})
const targetParts = computed<RingPart[]>(() => {
  const by = new Map<string, number>()
  for (const r of scope.value) for (const [k, n] of r.targets) by.set(targetName(k), (by.get(targetName(k)) ?? 0) + n)
  return [...by].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, n]) => ({ key: k, name: k, group: null, n, color: 'var(--stance-critical)' }))
})
const toneParts = computed<RingPart[]>(() => {
  const sum = (keys: string[]) => scope.value.reduce((s, r) => s + keys.reduce((a, k) => a + (r.greece.tones[k] ?? 0), 0), 0)
  return [
    { key: 'critical', name: `${t('un.tone.hostile')} / ${t('un.tone.critical')}`, group: null, n: sum(['hostile', 'critical']), color: 'var(--stance-critical)' },
    { key: 'neutral', name: t('un.tone.neutral'), group: null, n: sum(['neutral']), color: NO_GROUP },
    { key: 'supportive', name: `${t('un.tone.conciliatory')} / ${t('un.tone.supportive')}`, group: null, n: sum(['conciliatory', 'supportive']), color: 'var(--stance-supportive)' }
  ].filter(p => p.n > 0)
})
const second = computed(() => {
  const total = (parts: RingPart[]) => parts.reduce((s, p) => s + p.n, 0)
  if (tab.value === 'themes') return { title: t('un.view.topics'), parts: topicParts.value, middle: { big: fmtDec(total(topicParts.value) / 60), bigCap: t('un.donut.hours'), line: topicParts.value[0]?.name ?? '', cap: topicParts.value[0] ? t('un.ring.minutes', { n: fmtInt(topicParts.value[0].n) }) : '' }, pointed: (p: RingPart): RingMiddle => ({ big: fmtPct(p.n / Math.max(1, total(topicParts.value))), bigCap: t('un.ring.share'), line: p.name, cap: t('un.ring.minutes', { n: fmtInt(p.n) }) }) }
  if (tab.value === 'attacks') return { title: t('un.view.targets'), parts: targetParts.value, middle: { big: fmtInt(total(targetParts.value)), bigCap: t('un.measure.attacks'), line: targetParts.value[0]?.name ?? '', cap: targetParts.value[0] ? t('un.ring.attacks', { n: fmtInt(targetParts.value[0].n) }) : '' }, pointed: (p: RingPart): RingMiddle => ({ big: fmtInt(p.n), bigCap: t('un.measure.attacks'), line: p.name, cap: t('un.ring.leaders', { n: fmtInt(scope.value.filter(r => r.targets.some(([k]) => targetName(k) === p.key)).length) }) }) }
  if (tab.value === 'greece') return { title: t('un.view.tone'), parts: toneParts.value, middle: { big: fmtInt(total(toneParts.value)), bigCap: t('un.ring.refs'), line: t('un.ring.leaders', { n: fmtInt(scope.value.filter(r => r.greece.n).length) }), cap: '' }, pointed: (p: RingPart): RingMiddle => ({ big: fmtPct(p.n / Math.max(1, total(toneParts.value))), bigCap: t('un.ring.share'), line: p.name, cap: t('un.ring.refsOf', { n: fmtInt(p.n) }) }) }
  return { title: t('un.view.roles'), parts: roleParts.value, middle: { big: fmtInt(scope.value.length), bigCap: t('un.facts.speeches'), line: roleParts.value[0]?.name ?? '', cap: roleParts.value[0] ? t('un.ring.speeches', { n: fmtInt(roleParts.value[0].n) }) : '' }, pointed: (p: RingPart): RingMiddle => ({ big: fmtInt(p.n), bigCap: t('un.facts.speeches'), line: p.name, cap: fmtPct(p.n / Math.max(1, scope.value.length)) }) }
})
const TABS: UnTab[] = ['hall', 'themes', 'attacks', 'greece']
</script>

<template>
  <div class="plegma-orbit un-orbit is-in">
    <div class="plegma-title entity-grid">
      <EntityTitle :kind="t('un.kind')" :title="t('un.session')">
        <EntityFact :label="t('un.facts.speeches')" :value="fmtInt(scope.length)" />
        <EntityFact :label="t('un.facts.hours')" :value="fmtDec(hours(scope))" />
        <EntityFact :label="t('un.facts.days')" :value="fmtInt(new Set(scope.map(r => r.date)).size)" />
      </EntityTitle>
    </div>

    <div class="orbit-map">
      <SegmentedControl v-model="tab" class="un-tabs" :label="t('un.tabs.label')" :options="TABS.map(k => ({ value: k, label: t(`un.tab.${k}`) }))" />
      <ClientOnly>
        <UnHall :countries="countries" :seats="seats" :tab="tab" :region="null" :visible="visible" active :speeches="rows" :focus="hovered" @hover="c => (hovered = c)" />
      </ClientOnly>
    </div>

    <div class="orbit-under">
      <div class="un-days" role="group" :aria-label="t('un.days.label')">
        <button v-for="d in days" :key="d.key" type="button" :aria-pressed="day === d.key" :title="t('un.ring.hours', { h: fmtDec(d.h) })" @click="day = day === d.key ? null : d.key">
          <span class="un-day-name">{{ d.name }}</span>
          <span class="un-day-bar"><i :style="{ width: `${d.w * 100}%` }" /></span>
          <span class="un-day-n muted-text">{{ t('un.days.n', { n: fmtInt(d.n) }) }}</span>
        </button>
      </div>
    </div>

    <div class="orbit-col orbit-right">
      <div class="orbit-subs">
        <div class="orbit-sub">
          <div class="plegma-views">
            <section class="plegma-view is-regions">
              <h3 class="plegma-view-title">{{ t('un.view.regions') }}</h3>
              <PlegmaRing labels :parts="regionParts" :middle="regionRing.middle.value" :pointed="regionRing.pointed" class="is-picking" @pick="regionRing.pick" />
            </section>
            <section class="plegma-view is-second">
              <h3 class="plegma-view-title">{{ second.title }}</h3>
              <PlegmaRing :key="tab" labels :parts="second.parts" :middle="second.middle" :pointed="second.pointed" />
            </section>
          </div>
          <PlegmaCard :at="0" :order="1" class="card-speeches">
            <DashCard :title="t('un.table.title')" :info="t('un.table.info')">
              <UnSpeechList :rows="scope" :topic-name="topicName" :focus="hovered" @hover="c => (hovered = c)" />
            </DashCard>
          </PlegmaCard>
        </div>
      </div>
    </div>
  </div>
</template>
