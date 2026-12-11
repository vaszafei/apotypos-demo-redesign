<script setup lang="ts">
// Μέσα › Ιστορίες › one story › its analysis (a mock-up, 8 Dec 2026): what the articles of one story say, beyond who wrote them when. The cards follow outside methods,
// each per ownership group and never per outlet: the versions of the story (CART: a short claim with no names, then grouped), how each side is shown (target stance, NewsMTSC),
// who speaks (quoted voices), who is blamed and what fix is put forward (Entman), the sources cited (A4E's "amplification"), and the headlines of each group (Hamborg).
// The data is data/story-analysis/<id>.json, made by apotypos-research/story-analysis-7931/scripts/build_fixture.py from labels that Claude Opus 5.5 wrote in a session.
definePageMeta({ detail: '/stories' })
const { t } = useI18n()
useHead({ title: () => `${t('sa.kind')} · ${t('site.name')}` })
const route = useRoute()
const id = computed(() => Number(route.query.id))

type Ex = { outlet: string, group: string, text: string, quote?: string, voice?: string }
type Parts = Record<string, number>
interface Analysis {
  id: number, title: string, articles: number, outlets: number, fetched: number, labelled: number, copies: number, offTopic: { n: number, notes: string[] },
  labeller: string, groups: { name: string, n: number }[], voice: { own: number, quote: number },
  versions: { label: string, desc: string, n: number, groups: Parts, examples: Ex[] }[],
  actors: { key: string, label: string, counts: number[], examples: { neg: Ex[], pos: Ex[] } }[],
  voices: { side: string, label: string, n: number, groups: Parts, who: [string, number][] }[],
  blame: { who: string, n: number, own: number, quote: number, examples: Ex[] }[],
  problems: [string, number][], remedies: [string, number][],
  sources: { name: string, n: number, groups: Parts }[], noSource: number,
  headlines: { group: string, items: { outlet: string, title: string }[] }[],
  min?: number, gov?: { counts: number[], none: number, examples: (Ex & { stance: 'critical' | 'neutral' | 'supportive' })[] }
}
const data = ref<Analysis | null>(null)
const state = ref<'loading' | 'ready' | 'missing'>('loading')
watch(id, async (sid) => {
  state.value = 'loading'
  data.value = await $fetch<Analysis>(`/data/story-analysis/${sid}.json`).catch(() => null)
  state.value = data.value ? 'ready' : 'missing'
}, { immediate: true })
// The note over the page: each sentence only when it says something (no "0 articles are left out").
const banner = computed(() => {
  const d = data.value
  if (!d) return ''
  return [
    t('sa.banner', { who: d.labeller }),
    d.fetched < d.articles ? t('sa.bannerText', { fetched: fmtInt(d.fetched), n: fmtInt(d.articles) }) : t('sa.bannerAllText'),
    d.offTopic.n ? t('sa.bannerOff', { off: fmtInt(d.offTopic.n) }) : '',
    d.copies ? t('sa.bannerCopies') : '',
    t('sa.bannerGroups'),
  ].filter(Boolean).join(' ')
})

const groupsFx = useFixtureLazy<{ groups: { name: string }[] }>('groups', { required: ['groups'] })
const colors = computed(() => groupColors(groupsFx.data.value?.groups ?? []))
const nameOf = (g: string) => g || t('story.nogroup')
const colorOf = (g: string) => (g ? colors.value.get(g) ?? NO_GROUP : NO_GROUP)
const order = computed(() => data.value?.groups.map(g => g.name) ?? [])
const legend = computed(() => (data.value?.groups ?? []).map(g => ({ label: `${nameOf(g.name)} ${fmtInt(g.n)}`, color: colorOf(g.name) })))

const open = ref<number | null>(0)
const maxOf = (rows: { n: number }[]) => Math.max(1, ...rows.map(r => r.n))
const actorRows = computed(() => (data.value?.actors ?? []).map(a => ({ label: a.label, color: 'var(--text-primary)', counts: a.counts })))
const actorPick = ref<string | null>(null)
const actor = computed(() => data.value?.actors.find(a => a.key === actorPick.value) ?? data.value?.actors[0] ?? null)
// The stance toward the Greek government, when the story has one: one row for all the articles (a row per group would be a few articles each).
const govRows = computed(() => (data.value?.gov ? [{ label: t('entity.stance.all'), color: 'var(--text-primary)', counts: data.value.gov.counts }] : []))
const govTaking = computed(() => (data.value?.gov ? data.value.gov.counts.reduce((a, b) => a + b, 0) : 0))
const ownShare = computed(() => { const v = data.value?.voice; return v && v.own + v.quote ? v.own / (v.own + v.quote) : 0 })
</script>

<template>
  <ClientOnly>
    <div v-if="state === 'loading'" />
    <div v-else-if="state === 'missing' || !data" class="dash-grid">
      <section class="dcard c-12"><div class="empty-state" data-state="empty"><AppIcon name="inbox" /><p style="margin: 0">{{ t('sa.missing') }}</p></div></section>
    </div>
    <div v-else class="sa-page">
      <div class="dash-grid">
        <div class="c-12">
          <EntityTitle :kind="t('sa.kind')" :title="data.title">
            <template #meta><NuxtLink :to="storyHref(data.id)" class="sa-back">← {{ t('sa.back') }}</NuxtLink></template>
            <EntityFact :label="t('entity.fact.articles')" :value="fmtInt(data.articles)" />
            <EntityFact :label="t('entity.fact.outlets')" :value="fmtInt(data.outlets)" />
            <EntityFact :label="t('sa.fact.labelled')" :value="fmtInt(data.labelled)" :sub="t('sa.fact.copies', { n: fmtInt(data.copies) })" />
          </EntityTitle>
          <p class="sa-banner"><AppIcon name="information-circle" class="icon icon-sm" /> {{ banner }}</p>
          <ChartLegend :items="legend" />
        </div>

        <!-- 1. The versions of the story -->
        <div class="c-12 card-col">
          <DashCard :title="t('sa.versions.title')" :info="t('sa.versions.info')">
            <ol class="sa-versions">
              <li v-for="(v, i) in data.versions" :key="v.label" class="sa-version" :class="{ 'is-open': open === i }">
                <button type="button" class="sa-version-head" :aria-expanded="open === i" @click="open = open === i ? null : i">
                  <span class="sa-version-label">{{ v.label }}</span>
                  <SaGroupBar :parts="v.groups" :max="maxOf(data.versions)" :order="order" :label="v.label" />
                </button>
                <p class="sa-version-desc">{{ v.desc }}</p>
                <ul v-if="open === i" class="sa-examples">
                  <li v-for="(e, k) in v.examples" :key="k">
                    <span class="sa-ex-src"><span class="dot" :style="`--dot:${colorOf(e.group)}`" aria-hidden="true" />{{ e.outlet }}<template v-if="e.voice"> · {{ t(`story.claims.voice.${e.voice}`) }}</template></span>
                    <span class="sa-ex-claim">{{ e.text }}</span>
                    <blockquote v-if="e.quote" class="sa-quote">«{{ e.quote }}»</blockquote>
                  </li>
                </ul>
              </li>
            </ol>
            <p class="dcard-sub">{{ t('sa.versions.foot', { own: fmtPct(ownShare) }) }}</p>
          </DashCard>
        </div>

        <!-- 1b. Stance toward the Greek government, when some articles take one -->
        <div v-if="data.gov && govTaking > 0" class="c-12 card-col">
          <StanceCard :rows="govRows" :min="1" :min-rows="1" legend="bottom" :title="t('sa.gov.title')" :info="t('sa.gov.info')" :foot="t('sa.gov.foot', { n: fmtInt(govTaking), total: fmtInt(govTaking + data.gov.none) })">
            <template #top />
          </StanceCard>
          <DashCard :title="t('sa.actors.why')">
            <ul class="sa-examples">
              <li v-for="(e, k) in data.gov.examples" :key="k">
                <span class="sa-ex-src"><span class="dot" :style="`--dot:var(--stance-${e.stance})`" aria-hidden="true" />{{ t(`story.claims.stance.${e.stance}`) }} · {{ e.outlet }}</span>
                <blockquote class="sa-quote">«{{ e.text }}»</blockquote>
              </li>
            </ul>
          </DashCard>
        </div>

        <!-- 2. How each side is shown -->
        <div class="c-6 card-col">
          <StanceCard
            :rows="actorRows" :min="data.min ?? 5" :min-rows="1" legend="bottom"
            :title="t('sa.actors.title')" :info="t('sa.actors.info')" :foot="t('sa.actors.foot', { min: data.min ?? 5 })"
          />
          <DashCard v-if="actor" :title="t('sa.actors.why')">
            <div class="sa-chips">
              <button v-for="a in data.actors" :key="a.key" type="button" class="sa-chip" :class="{ 'is-on': actor.key === a.key }" @click="actorPick = a.key">{{ a.label }}</button>
            </div>
            <div class="sa-why">
              <div v-for="side in (['neg', 'pos'] as const)" :key="side">
                <h4 class="sa-h4"><span class="dot" :style="`--dot:var(--stance-${side === 'neg' ? 'critical' : 'supportive'})`" aria-hidden="true" />{{ t(`sa.actors.${side}`) }}</h4>
                <p v-if="!actor.examples[side].length" class="dcard-empty">{{ t('sa.none') }}</p>
                <blockquote v-for="(e, k) in actor.examples[side]" :key="k" class="sa-quote">«{{ e.text }}» <span class="sa-ex-src">— {{ e.outlet }}</span></blockquote>
              </div>
            </div>
          </DashCard>
        </div>

        <!-- 3. Who speaks -->
        <div v-if="data.voices.length" class="c-6 card-col">
          <DashCard :title="t('sa.voices.title')" :info="t('sa.voices.info')">
            <ul class="sa-rows">
              <li v-for="v in data.voices" :key="v.side" class="sa-row">
                <span class="sa-row-label">{{ v.label }}</span>
                <SaGroupBar :parts="v.groups" :max="maxOf(data.voices)" :order="order" :label="v.label" />
                <span class="sa-row-sub">{{ v.who.map(([w, n]) => n > 1 ? `${w} (${n})` : w).join(', ') }}</span>
              </li>
            </ul>
            <p class="dcard-sub">{{ t('sa.voices.foot') }}</p>
          </DashCard>
        </div>

        <!-- 4. Who is blamed, the problem and the fix -->
        <div v-if="data.blame.length" class="c-6 card-col">
          <DashCard :title="t('sa.blame.title')" :info="t('sa.blame.info')">
            <ul class="sa-rows">
              <li v-for="b in data.blame" :key="b.who" class="sa-row">
                <span class="sa-row-label">{{ b.who }}</span>
                <div class="sa-split" role="img" :aria-label="t('sa.blame.split', { own: b.own, quote: b.quote })">
                  <span class="sa-split-own" :style="{ width: `${(b.own / maxOf(data.blame)) * 100}%` }" />
                  <span class="sa-split-quote" :style="{ width: `${(b.quote / maxOf(data.blame)) * 100}%` }" />
                  <span class="sa-gbar-n">{{ fmtInt(b.n) }}</span>
                </div>
                <blockquote v-if="b.examples[0]" class="sa-quote">«{{ b.examples[0].text }}» <span class="sa-ex-src">— {{ b.examples[0].outlet }}</span></blockquote>
              </li>
            </ul>
            <ChartLegend :items="[{ label: t('story.claims.voice.own'), color: 'var(--text-primary)' }, { label: t('story.claims.voice.quote'), color: 'var(--div-mid)' }]" />
          </DashCard>
        </div>
        <div class="c-6 card-col">
          <DashCard :title="t('sa.frame.title')" :info="t('sa.frame.info')">
            <div class="sa-two">
              <div>
                <h4 class="sa-h4">{{ t('sa.frame.problems') }}</h4>
                <ol class="sa-list"><li v-for="[p, n] in data.problems" :key="p">{{ p }} <span class="sa-count">{{ fmtInt(n) }}</span></li></ol>
              </div>
              <div>
                <h4 class="sa-h4">{{ t('sa.frame.remedies') }}</h4>
                <ol class="sa-list"><li v-for="[p, n] in data.remedies" :key="p">{{ p }} <span class="sa-count">{{ fmtInt(n) }}</span></li></ol>
              </div>
            </div>
          </DashCard>
        </div>

        <!-- 5. Sources cited, and the headlines of each group -->
        <div v-if="data.sources.length" class="c-6 card-col">
          <DashCard :title="t('sa.sources.title')" :info="t('sa.sources.info')">
            <ul class="sa-rows sa-rows-tight">
              <li v-for="s in data.sources" :key="s.name" class="sa-row sa-row-inline">
                <span class="sa-row-label">{{ s.name }}</span>
                <SaGroupBar :parts="s.groups" :max="maxOf(data.sources)" :order="order" :label="s.name" />
              </li>
            </ul>
            <p class="dcard-sub">{{ t('sa.sources.foot', { n: fmtInt(data.noSource), total: fmtInt(data.articles) }) }}</p>
          </DashCard>
        </div>
        <div class="c-6 card-col">
          <DashCard :title="t('sa.headlines.title')" :info="t('sa.headlines.info')">
            <div class="sa-heads">
              <div v-for="h in data.headlines" :key="h.group" class="sa-head-group">
                <h4 class="sa-h4"><span class="dot" :style="`--dot:${colorOf(h.group)}`" aria-hidden="true" />{{ nameOf(h.group) }}</h4>
                <ul class="sa-list"><li v-for="(x, k) in h.items" :key="k">{{ x.title }} <span class="sa-ex-src">— {{ x.outlet }}</span></li></ul>
              </div>
            </div>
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
.sa-version-head { all: unset; cursor: pointer; display: grid; grid-template-columns: minmax(180px, 2fr) minmax(0, 3fr); gap: var(--space-4); align-items: center; width: 100%; }
.sa-version-label { font-weight: 600; color: var(--text-primary); font-size: 15px; }
.sa-version-desc { margin: 4px 0 0; font-size: var(--text-small); color: var(--text-secondary); max-width: 70ch; }
.sa-examples { list-style: none; margin: var(--space-3) 0 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: var(--space-3) var(--space-5); }
.sa-examples > li { display: grid; gap: 4px; }
.sa-ex-src { font-size: 12px; color: var(--text-secondary); font-style: normal; display: inline-flex; align-items: center; gap: 6px; }
.sa-ex-claim { font-size: 14px; color: var(--text-primary); }
.sa-quote { margin: 4px 0 0; padding-left: 10px; border-left: 2px solid var(--divider); font-size: 13px; color: var(--text-secondary); font-style: italic; }
.sa-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: var(--space-3); }
.sa-chip { padding: 2px 10px; border: 1px solid var(--border); border-radius: 999px; background: none; color: var(--text-secondary); font-size: 12px; cursor: pointer; }
.sa-chip.is-on { color: var(--text-primary); border-color: var(--text-primary); }
.sa-why { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4); }
.sa-h4 { display: flex; align-items: center; gap: 6px; margin: 0 0 6px; font-size: 13px; font-weight: 600; color: var(--text-primary); }
.sa-rows { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-3); }
.sa-rows-tight { gap: 6px; }
.sa-row { display: grid; gap: 4px; }
.sa-row-inline { grid-template-columns: minmax(120px, 1fr) minmax(0, 2fr); align-items: center; }
.sa-row-label { font-size: 13px; font-weight: 600; color: var(--text-primary); }
.sa-row-sub { font-size: 12px; color: var(--text-secondary); }
.sa-split { display: flex; align-items: center; gap: 2px; height: 10px; }
.sa-split > span:not(.sa-gbar-n) { height: 10px; border-radius: 4px; min-width: 0; }
.sa-split-own { background: var(--text-primary); }
.sa-split-quote { background: var(--div-mid); }
.sa-gbar-n { margin-left: 6px; font-size: 12px; color: var(--text-secondary); font-variant-numeric: tabular-nums; }
.sa-two { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4); }
.sa-list { margin: 0; padding-left: 18px; display: grid; gap: 4px; font-size: 13px; color: var(--text-primary); }
.sa-count { color: var(--text-secondary); font-variant-numeric: tabular-nums; font-size: 12px; }
.sa-heads { display: grid; gap: var(--space-3); max-height: 420px; overflow-y: auto; }
@media (max-width: 760px) { .sa-version-head, .sa-why, .sa-two, .sa-row-inline { grid-template-columns: 1fr; } }
</style>
