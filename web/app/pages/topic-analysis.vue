<script setup lang="ts">
// Μέσα › Θέματα › one topic › its analysis (a mock-up, 8 Dec 2026), in the manner of the France riots study: the narratives that run through the stories of a topic
// (stories put in smaller topics by a reader, then counted): how big each one is, when it runs and which groups carry it. Cases and word lenses stay in the JSON but are not shown (user, 8 Dec).
// Everything is per ownership group and never per outlet. The data is data/topic-analysis/<i>.json, made by apotypos-research/topic-analysis/scripts/build_topic.py.
definePageMeta({ detail: '/media/topics' })
const { t } = useI18n()
useHead({ title: () => `${t('ta.kind')} · ${t('site.name')}` })
const route = useRoute()
const index = computed(() => Number(route.query.i))

type Parts = Record<string, number>
type Narrative = { key: string, label: string, desc: string, n: number, stories: number, groups: Parts, days: number[], top: { id: number, title: string, n: number }[] }
type Analysis = {
  id: number, title: string, articles: number, originals: number, copies: number, stories: number, days: string[], labeller: string,
  groups: { name: string, n: number }[], narratives: Narrative[], other: { note: string, n: number, stories: number, groups: Parts, days: number[] },
  offTopic: { n: number, stories: number, examples: string[] }
}
const data = ref<Analysis | null>(null)
const state = ref<'loading' | 'ready' | 'missing'>('loading')
watch(index, async (i) => {
  state.value = 'loading'
  data.value = Number.isInteger(i) ? await $fetch<Analysis>(`/data/topic-analysis/${i}.json`).catch(() => null) : null
  state.value = data.value ? 'ready' : 'missing'
}, { immediate: true })

const groupsFx = useFixtureLazy<{ groups: { name: string }[] }>('groups', { required: ['groups'] })
const colors = computed(() => groupColors(groupsFx.data.value?.groups ?? []))
const nameOf = (g: string) => g || t('story.nogroup')
const colorOf = (g: string | null) => (g ? colors.value.get(g) ?? NO_GROUP : NO_GROUP)
const order = computed(() => data.value?.groups.map(g => g.name) ?? [])
const legend = computed(() => (data.value?.groups ?? []).map(g => ({ label: `${nameOf(g.name)} ${fmtInt(g.n)}`, color: colorOf(g.name) })))

// The narratives, biggest first; the day columns share one scale so the rows compare.
const narratives = computed(() => [...(data.value?.narratives ?? [])].sort((a, b) => b.n - a.n))
const maxN = computed(() => Math.max(1, ...narratives.value.map(n => n.n)))
const maxDay = computed(() => Math.max(1, ...narratives.value.flatMap(n => n.days)))
const open = ref<string | null>(null)
const tooltip = useTooltipStore()
const dayLabel = (iso: string) => fmtDay(iso)
const tipDay = (n: Narrative, k: number, e: PointerEvent) => tooltip.show({ title: `${n.label}: ${dayLabel(data.value!.days[k]!)} · ${fmtInt(n.days[k]!)} ${t('ta.arts')}` }, e)
const peak = (n: Narrative) => { const m = Math.max(...n.days); return data.value!.days[n.days.indexOf(m)]! }

const banner = computed(() => {
  const d = data.value
  if (!d) return ''
  return t('ta.banner', { who: d.labeller, stories: fmtInt(d.stories), off: fmtInt(d.offTopic.stories), offn: fmtInt(d.offTopic.n) })
})
</script>

<template>
  <ClientOnly>
    <div v-if="state === 'loading'" />
    <div v-else-if="state === 'missing' || !data" class="dash-grid">
      <section class="dcard c-12"><div class="empty-state" data-state="empty"><AppIcon name="inbox" /><p style="margin: 0">{{ t('ta.missing') }}</p></div></section>
    </div>
    <div v-else class="sa-page">
      <div class="dash-grid">
        <div class="c-12">
          <EntityTitle :kind="t('ta.kind')" :title="data.title">
            <template #meta><NuxtLink :to="`/topic?i=${data.id}`" class="sa-back">← {{ t('ta.back') }}</NuxtLink></template>
            <EntityFact :label="t('entity.fact.articles')" :value="fmtInt(data.articles)" :sub="t('sa.fact.copies', { n: fmtInt(data.copies) })" />
            <EntityFact :label="t('ta.fact.stories')" :value="fmtInt(data.stories)" />
            <EntityFact :label="t('ta.fact.window')" :value="`${dayLabel(data.days[0]!)} – ${dayLabel(data.days[data.days.length - 1]!)}`" />
          </EntityTitle>
          <p class="sa-banner"><AppIcon name="information-circle" class="icon icon-sm" /> {{ banner }}</p>
          <ChartLegend :items="legend" />
        </div>

        <!-- 1. The narratives: size by group, and the days they run -->
        <div class="c-12 card-col">
          <DashCard :title="t('ta.narr.title')" :info="t('ta.narr.info')">
            <div class="ta-head" aria-hidden="true"><span /><span>{{ t('ta.narr.byGroup') }}</span><span>{{ t('ta.narr.byDay') }}</span></div>
            <ol class="sa-versions">
              <li v-for="n in narratives" :key="n.key" class="sa-version">
                <div class="ta-row">
                  <span>
                    <span class="sa-version-label">{{ n.label }}</span>
                    <span class="sa-row-sub ta-sub">{{ t('ta.narr.stories', { n: fmtInt(n.stories) }) }}</span>
                  </span>
                  <SaGroupBar :parts="n.groups" :max="maxN" :order="order" :label="n.label" />
                  <span class="ta-days" role="img" :aria-label="t('ta.narr.peak', { label: n.label, day: dayLabel(peak(n)) })">
                    <span v-for="(v, k) in n.days" :key="k" class="ta-day" :style="{ height: `${Math.max(v ? 2 : 0, (v / maxDay) * 100)}%` }" @pointermove.stop="tipDay(n, k, $event)" @pointerleave="tooltip.hide()" />
                  </span>
                </div>
                <p class="sa-version-desc">{{ n.desc }}</p>
                <ul class="ta-top">
                  <li v-for="st in (open === n.key ? n.top : n.top.slice(0, 3))" :key="st.id"><NuxtLink :to="storyHref(st.id)">{{ st.title }}</NuxtLink> <span class="sa-count">{{ fmtInt(st.n) }}</span></li>
                </ul>
                <button v-if="n.top.length > 3" type="button" class="ta-more" @click="open = open === n.key ? null : n.key">{{ open === n.key ? t('ta.narr.less') : t('ta.narr.all', { n: fmtInt(n.top.length) }) }}</button>
              </li>
            </ol>
            <div class="ta-axis" aria-hidden="true"><span /><span /><span class="ta-axis-days"><span>{{ dayLabel(data.days[0]!) }}</span><span>{{ dayLabel(data.days[data.days.length - 1]!) }}</span></span></div>
            <p class="dcard-sub">{{ t('ta.narr.foot', { other: fmtInt(data.other.n), otherS: fmtInt(data.other.stories), note: data.other.note }) }}</p>
          </DashCard>
        </div>

      </div>
    </div>
  </ClientOnly>
</template>

<style scoped>
.sa-page { padding-bottom: var(--space-6); }
.sa-back { font-size: var(--text-small); color: var(--text-secondary); text-decoration: none; }
.sa-back:hover { color: var(--text-primary); }
.sa-banner { display: flex; gap: 8px; align-items: flex-start; margin: var(--space-3) 0; padding: 8px 12px; border: 1px dashed var(--border); border-radius: 8px; font-size: var(--text-small); color: var(--text-secondary); }
.sa-versions { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-3); }
.sa-version { padding-bottom: var(--space-3); border-bottom: 1px solid var(--divider); }
.sa-version:last-child { border-bottom: 0; }
.sa-version-label { font-weight: 600; color: var(--text-primary); font-size: 15px; }
.sa-version-desc { margin: 4px 0 0; font-size: var(--text-small); color: var(--text-secondary); max-width: 70ch; }
.ta-head, .ta-row, .ta-axis { display: grid; grid-template-columns: minmax(200px, 2fr) minmax(0, 2fr) minmax(160px, 1.4fr); gap: var(--space-4); align-items: center; }
.ta-head { font-size: 11px; text-transform: uppercase; letter-spacing: .04em; color: var(--text-secondary); margin-bottom: var(--space-2); }
.ta-row { display: grid; grid-template-columns: minmax(200px, 2fr) minmax(0, 2fr) minmax(160px, 1.4fr); gap: var(--space-4); align-items: center; width: 100%; }
.ta-sub { display: block; }
.ta-days { display: flex; align-items: flex-end; gap: 2px; height: 32px; border-bottom: 1px solid var(--divider); }
.ta-day { flex: 1; background: var(--text-primary); opacity: .75; border-radius: 2px 2px 0 0; min-width: 0; }
.ta-day:hover { opacity: 1; }
.ta-axis-days { display: flex; justify-content: space-between; font-size: 11px; color: var(--text-secondary); }
.ta-top { margin: var(--space-2) 0 0; padding-left: 18px; display: grid; gap: 4px; font-size: 13px; }
.ta-top a { color: var(--text-primary); }
.ta-more { all: unset; cursor: pointer; margin: 4px 0 0 18px; font-size: 12px; color: var(--text-secondary); text-decoration: underline; }
.ta-more:hover { color: var(--text-primary); }
.sa-rows { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-4); }
.sa-rows-tight { gap: 6px; }
.sa-row { display: grid; gap: 4px; }
.sa-row-label { font-size: 13px; font-weight: 600; color: var(--text-primary); }
.sa-row-sub { font-size: 12px; color: var(--text-secondary); margin: 0; }
.sa-ex-src { font-size: 12px; color: var(--text-secondary); display: inline-flex; align-items: center; gap: 6px; }
.sa-h4 { display: flex; align-items: center; gap: 6px; margin: 0; font-size: 13px; font-weight: 600; color: var(--text-primary); }
.sa-count { color: var(--text-secondary); font-variant-numeric: tabular-nums; font-size: 12px; }
.card-col { display: grid; gap: var(--space-4); align-content: start; }
@media (max-width: 760px) {
  .ta-head, .ta-axis { display: none; }
  .ta-row { grid-template-columns: 1fr; gap: 6px; }
}
</style>
