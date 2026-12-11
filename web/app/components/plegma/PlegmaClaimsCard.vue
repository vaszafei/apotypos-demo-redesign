<script setup lang="ts">
import type { StoryView } from '~/composables/useStoryView'

// What each article of the story claims, and how it treats the government (the week test of 17–23 Nov: data/story-claims, Qwen 3.7 Flash).
// On top, the stance of the story's articles in one bar; under it one row per article, in order of time: the outlet, the claim in one sentence,
// whether the outlet asserts it or reports someone saying it, the stance, and the words of the article that show both. Nothing ranks the outlets.
const props = defineProps<{ view: StoryView }>()
const { t } = useI18n()
const tooltip = useTooltipStore()

const STANCES = ['critical', 'neutral', 'supportive', 'none'] as const
const COLOR = { critical: 'var(--stance-critical)', neutral: 'var(--stance-neutral)', supportive: 'var(--stance-supportive)', none: 'var(--div-mid)' }

const rows = computed(() => {
  const claims = props.view.claims.value ?? []
  const articles = props.view.articles.value
  return claims.flatMap((c, i) => (c ? [{ i, outlet: articles[i]?.outlet ?? '', title: articles[i]?.title ?? '', ...c }] : []))
})
const unlabelled = computed(() => (props.view.claims.value ?? []).filter(c => !c).length)
const counts = computed(() => STANCES.map(s => ({ s, n: rows.value.filter(r => r.stance === s).length })))
const total = computed(() => rows.value.length)
const label = (s: typeof STANCES[number]) => t(`story.claims.stance.${s}`)
// The main narratives of the story (a mock-up, 8 Dec 2026: data/story-narratives.json, story id -> [label, article indexes], grouped by Claude Opus 5.5 from the claims below).
// Each row: the narrative, its articles split by ownership group; each article below carries the number of its narrative.
const narrAll = ref<Record<string, [string, number[]][]> | null>(null)
onMounted(async () => { narrAll.value = await $fetch<Record<string, [string, number[]][]>>('/data/story-narratives.json').catch(() => null) })
const narratives = computed(() => {
  const list = narrAll.value?.[String(props.view.model.value?.story.id)] ?? []
  const articles = props.view.articles.value
  return list.map(([label, ix], k) => {
    const parts: Record<string, number> = {}
    for (const i of ix) { const g = articles[i]?.group ?? ''; parts[g] = (parts[g] ?? 0) + 1 }
    return { k: k + 1, label, ix, parts }
  })
})
const narrMeta = computed(() => narrAll.value as unknown as { _by?: Record<string, string>, _agree?: Record<string, number> } | null)
const narrQwen = computed(() => narrMeta.value?._by?.[String(props.view.model.value?.story.id)] === 'qwen')
const narrAgree = computed(() => narrMeta.value?._agree?.[String(props.view.model.value?.story.id)] ?? 0)
const narrOf = computed(() => new Map(narratives.value.flatMap(n => n.ix.map(i => [i, n.k] as const))))
const narrMax = computed(() => Math.max(1, ...narratives.value.map(n => n.ix.length)))
const narrOrder = computed(() => [...new Set(props.view.articles.value.map(a => a.group ?? ''))])
const tip = (c: { s: typeof STANCES[number], n: number }, e: PointerEvent) => tooltip.show({ title: `${label(c.s)}: ${fmtInt(c.n)} ${t('story.claims.of', { n: fmtInt(total.value) })}` }, e)
</script>

<template>
  <DashCard :title="t('story.claims.title')" :info="t('story.claims.info')">
    <div class="claims-bar" role="img" :aria-label="counts.map(c => `${label(c.s)} ${c.n}`).join(', ')">
      <span v-for="c in counts.filter(x => x.n)" :key="c.s" class="claims-seg" :style="{ flexGrow: c.n, background: COLOR[c.s] }" @pointermove="tip(c, $event)" @pointerleave="tooltip.hide()" />
    </div>
    <ChartLegend :items="counts.map(c => ({ label: `${label(c.s)} ${fmtInt(c.n)}`, color: COLOR[c.s] }))" />
    <section v-if="narratives.length" class="claims-narr">
      <h4 class="claims-narr-title">{{ t('story.narr.title') }}</h4>
      <ol class="claims-narr-list">
        <li v-for="n in narratives" :key="n.k" class="claims-narr-row">
          <span class="claims-narr-k">{{ n.k }}</span>
          <span class="claims-narr-label">{{ n.label }}</span>
          <SaGroupBar :parts="n.parts" :max="narrMax" :order="narrOrder" :label="n.label" />
        </li>
      </ol>
      <p v-if="narratives.length === 1" class="dcard-sub claims-narr-one">{{ t('story.narr.one') }}</p>
    </section>
    <ol class="claims-list">
      <li v-for="r in rows" :key="r.i" class="claims-row">
        <div class="claims-head">
          <span class="claims-outlet">{{ r.outlet }}</span>
          <span v-if="narrOf.get(r.i)" class="claims-tag claims-tag-narr" :title="narratives[narrOf.get(r.i)! - 1]?.label">{{ t('story.narr.tag', { k: narrOf.get(r.i) }) }}</span>
          <span class="claims-tag"><span class="claims-dot" :style="{ background: COLOR[r.stance] }" aria-hidden="true" />{{ label(r.stance) }}</span>
          <span v-if="r.voice" class="claims-tag">{{ t(`story.claims.voice.${r.voice}`) }}</span>
        </div>
        <p v-if="r.claim" class="claims-claim">{{ r.claim }}</p>
        <p v-else class="claims-title">{{ r.title }}</p>
        <blockquote v-if="r.claimEvidence" class="claims-quote">«{{ r.claimEvidence }}»</blockquote>
        <blockquote v-if="r.evidence && r.stance !== 'none' && r.evidence !== r.claimEvidence" class="claims-quote claims-quote-stance">
          <span class="claims-quote-label">{{ t('story.claims.why') }}</span> «{{ r.evidence }}»
        </blockquote>
      </li>
    </ol>
    <p class="dcard-sub"><template v-if="narratives.length">{{ narrQwen ? t('story.narr.noteQwen', { agree: narrAgree }) : t('story.narr.note') }} </template>{{ t('story.claims.note') }}<template v-if="unlabelled"> {{ t('story.claims.unlabelled', { n: fmtInt(unlabelled) }) }}</template></p>
  </DashCard>
</template>

<style scoped>
.claims-bar { display: flex; gap: 2px; height: 12px; margin: 4px 0 8px; }
.claims-seg { min-width: 4px; border-radius: 4px; }
.claims-list { list-style: none; margin: var(--space-4) 0 0; padding: 0; display: grid; gap: var(--space-3); max-height: 520px; overflow-y: auto; }
.claims-row { padding-bottom: var(--space-3); border-bottom: 1px solid var(--divider); }
.claims-row:last-child { border-bottom: 0; }
.claims-head { display: flex; flex-wrap: wrap; gap: 6px 10px; align-items: center; font-size: 12px; color: var(--text-secondary); }
.claims-outlet { font-weight: 600; color: var(--text-primary); font-size: 13px; }
.claims-tag { display: inline-flex; align-items: center; gap: 5px; padding: 1px 8px; border: 1px solid var(--border); border-radius: 999px; }
.claims-dot { width: 8px; height: 8px; border-radius: 50%; }
.claims-claim { margin: 6px 0 0; font-size: 15px; color: var(--text-primary); }
.claims-title { margin: 6px 0 0; font-size: 14px; color: var(--text-secondary); }
.claims-quote { margin: 6px 0 0; padding-left: 10px; border-left: 2px solid var(--divider); font-size: 13px; color: var(--text-secondary); font-style: italic; }
.claims-narr { margin: var(--space-4) 0 0; padding: var(--space-3) 0; border-top: 1px solid var(--divider); border-bottom: 1px solid var(--divider); }
.claims-narr-title { margin: 0 0 8px; font-size: 13px; font-weight: 600; color: var(--text-primary); }
.claims-narr-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.claims-narr-row { display: grid; grid-template-columns: 22px minmax(0, 1.6fr) minmax(90px, 1fr); gap: 10px; align-items: center; }
.claims-narr-k, .claims-tag-narr { font-variant-numeric: tabular-nums; }
.claims-narr-k { width: 20px; height: 20px; border-radius: 50%; border: 1px solid var(--border); display: inline-grid; place-items: center; font-size: 11px; color: var(--text-secondary); }
.claims-narr-label { font-size: 14px; color: var(--text-primary); }
.claims-narr-one { margin: 6px 0 0; }
.claims-quote-label { font-style: normal; font-weight: 600; }
</style>
