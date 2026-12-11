<script setup lang="ts">
import { STORY_RESEARCH } from '~/utils/plegma/plegma-story'
import type { StoryView } from '~/composables/useStoryView'

// The main narratives of a story that has no claims, and five measures of its coverage (a mock-up, 8 Dec 2026), as tabs of one card so the map keeps its room.
// Narratives: data/story-narratives.json (story id -> [label, article indexes]; by Qwen 3.7 Flash when _by says so). Each row: the narrative, its articles by
// ownership group on one scale; a click shows two of its headlines.
// Measures: data/story-metrics/<id>.json (apotypos-research/story-narratives/story_metrics.py, code only): which groups cover it more or less than usual,
// who started it and whose text was copied, whose voice the narratives carry, the same title from several outlets at once, and how long it lived.
// Everything is by ownership group; outlets are named only as facts (who published first, whose article was copied, which outlets ran the same title).
const props = defineProps<{ view: StoryView }>()
const { t, locale } = useI18n()
const sid = computed(() => props.view.model.value?.story.id)
const all = ref<Record<string, [string, number[]][]> | null>(null)
type Metrics = {
  articles: number
  skew: { group: string, n: number, share: number, base: number, index: number }[]
  spread: { first: { outlet: string, group: string, title: string, time: number }, copies: number, share: number, fromGroup: { group: string, copies: number }[], byGroup: { group: string, copies: number, of: number }[], sources: { outlet: string, group: string, title: string, copies: number, copiers: string[] }[] }
  voice: { voice: string, n: number }[] | null
  sync: { clusters: number, articles: number, top: { title: string, time: number, minutes: number, n: number, outlets: string[] }[] }
  life: { first: string, last: string, daysActive: number, peak: string, peakN: number, before: number, after: number, days: [string, number][], groups: { group: string, before: number, after: number, nAfter: number }[] }
  narr?: { dates: string[], series: { label: string, voice: string, n: number, values: number[] }[], events: [string, string, string][] } | null
  camps?: { names?: { gov: [string, string], crit: [string, string], note?: [string, string] } | null, gov: string[], crit: string[], rows: { group: string, n: number, gov: number, crit: number }[], all: { n: number, gov: number, crit: number } } | null
}
const metrics = ref<Metrics | null>(null)
onMounted(async () => { all.value = await $fetch<Record<string, [string, number[]][]>>('/data/story-narratives.json').catch(() => null) })
watch(sid, async (id) => { metrics.value = id ? await $fetch<Metrics>(`/data/story-metrics/${id}.json`).catch(() => null) : null }, { immediate: true })

const groupsFx = useFixtureLazy<{ groups: { name: string }[] }>('groups', { required: ['groups'] })
const colors = computed(() => groupColors(groupsFx.data.value?.groups ?? []))
const colorOf = (g: string) => (g ? colors.value.get(g) ?? NO_GROUP : NO_GROUP)
const nameOf = (g: string) => g || t('story.nogroup')
const order = computed(() => [...new Set(props.view.articles.value.map(a => a.group ?? ''))])

const rows = computed(() => {
  const articles = props.view.articles.value
  const list = all.value?.[String(sid.value)] ?? []
  return list.map(([label, ix], k) => {
    const parts: Record<string, number> = {}
    for (const i of ix) { const g = articles[i]?.group ?? ''; parts[g] = (parts[g] ?? 0) + 1 }
    const examples = ix.filter(i => articles[i] && articles[i]!.copyOf === undefined && articles[i]!.title).slice(0, 2).map(i => ({ outlet: articles[i]!.outlet, title: articles[i]!.title! }))
    return { k: k + 1, label, n: ix.length, parts, examples }
  }).sort((a, b) => b.n - a.n)
})
const open = ref<number | null>(null)
const meta = computed(() => all.value as unknown as { _by?: Record<string, string>, _agree?: Record<string, number> } | null)
const byQwen = computed(() => meta.value?._by?.[String(sid.value)] === 'qwen')
const agree = computed(() => meta.value?._agree?.[String(sid.value)] ?? 0)
const max = computed(() => Math.max(1, ...rows.value.map(r => r.n)))
const total = computed(() => rows.value.reduce((a, r) => a + r.n, 0))

const tab = ref('narr')
const tabs = computed(() => [{ value: 'narr', label: t('story.m.tab.narr') }, ...(metrics.value ? ['time', 'camps', 'skew', 'spread', 'voice', 'sync', 'life'].filter(k => (k !== 'voice' || metrics.value!.voice) && (k !== 'time' || metrics.value!.narr) && (k !== 'camps' || metrics.value!.camps)).map(k => ({ value: k, label: t(`story.m.tab.${k}`) })) : [])])
const info = computed(() => tab.value === 'narr' ? `${t('story.narr.info')} ${t(byQwen.value ? 'story.narr.noteQwen' : 'story.narr.noteTitles', { n: fmtInt(total.value), agree: agree.value })}` : t(`story.m.info.${tab.value}`))
const pct = (x: number) => fmtPct0(x)
const when = (m: number) => { const d = new Date(m * 60000); return `${fmtDay(d.toISOString().slice(0, 10))} ${d.toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Europe/Athens' })}` }
// Skew: a bar from the middle (1 = the group's usual share); right = more than usual, left = less, on a shared scale.
const skewMax = computed(() => Math.max(0.5, ...(metrics.value?.skew ?? []).map(s => Math.abs(Math.log2(s.index)))))
const skewBar = (x: number) => { const v = Math.log2(x) / skewMax.value; return v >= 0 ? { left: '50%', width: `${v * 50}%` } : { left: `${50 + v * 50}%`, width: `${-v * 50}%` } }
const voiceMax = computed(() => Math.max(1, ...(metrics.value?.voice ?? []).map(v => v.n)))
const voiceName = (v: string) => (v === '—' ? t('story.m.voice.none') : v)
const dayMax = computed(() => Math.max(1, ...(metrics.value?.life.days ?? []).map(d => d[1])))
const pts = (d: number) => { const r = Math.round(d * 100); return r === 0 ? '0' : `${r > 0 ? '+' : '−'}${Math.abs(r)}` }
// After the France-riots reel: the narratives as lines per day (the five largest, so the lines stay readable), with dated events checked in headlines;
// and each group's articles on the two sides of a line, critics left and the government right, on one scale (the largest side of any group).
// The narrative colors are the slots after the nine group slots, so a line never looks like a group.
const NARR_COLORS = ['var(--cat-10)', 'var(--cat-11)', 'var(--cat-12)', 'var(--cat-13)', 'var(--cat-14)']
const lines = computed(() => {
  const nr = metrics.value?.narr
  if (!nr) return null
  return { dates: nr.dates, series: nr.series.slice(0, 5).map((s, i) => ({ key: s.label, name: `${(rows.value.findIndex(r => r.label === s.label) + 1 || i + 1)}. ${s.label}`, color: NARR_COLORS[i]!, values: s.values })) }
})
const events = computed(() => (metrics.value?.narr?.events ?? []).map(([d, el, en]) => ({ d, text: locale.value === 'en' ? en : el })))
const campMax = computed(() => Math.max(0.05, ...(metrics.value?.camps?.rows ?? []).flatMap(r => [r.gov / r.n, r.crit / r.n])))
// The names of the two sides and a note are written per story (the government differs), in both languages.
const campName = (k: 'gov' | 'crit' | 'note') => metrics.value?.camps?.names?.[k]?.[locale.value === 'en' ? 1 : 0] ?? ''
const fromMax = computed(() => Math.max(1, ...(metrics.value?.spread.fromGroup ?? []).map(g => g.copies)))
const research = computed(() => (sid.value ? STORY_RESEARCH[Number(sid.value)] : undefined))
</script>

<template>
  <DashCard v-if="rows.length" :title="t('story.narr.title')" :info="info">
    <SegmentedControl v-if="tabs.length > 1" v-model="tab" class="sn-tabs" :label="t('story.m.label')" :options="tabs" />
    <div class="sn-body">
      <!-- Narratives -->
      <ol v-if="tab === 'narr'" class="sn-list">
        <li v-for="r in rows" :key="r.k" class="sn-row">
          <button type="button" class="sn-head" :aria-expanded="open === r.k" @click="open = open === r.k ? null : r.k">
            <span class="sn-label">{{ r.label }}</span>
            <SaGroupBar :parts="r.parts" :max="max" :order="order" :label="r.label" />
          </button>
          <ul v-if="open === r.k" class="sn-ex">
            <li v-for="(e, j) in r.examples" :key="j"><span class="sn-src">{{ e.outlet }}</span> {{ e.title }}</li>
          </ul>
        </li>
      </ol>

      <!-- Narratives over time -->
      <template v-else-if="tab === 'time' && lines">
        <!-- The lines end close together (the story fades out), so a legend names them, not the line ends. -->
        <ChartLegend class="sn-legend" :items="lines.series.map(x => ({ label: x.name, color: x.color }))" />
        <LinesChart :dates="lines.dates" :series="lines.series" :caption="t('story.m.time.caption')" :tall="190" plain :href-of="() => ''" />
        <h4 class="sn-h">{{ t('story.m.time.events') }}</h4>
        <ul class="sn-ev">
          <li v-for="e in events" :key="e.d"><span class="sn-src">{{ fmtDay(e.d) }}</span> {{ e.text }}</li>
        </ul>
      </template>

      <!-- Which side each group's articles carry -->
      <template v-else-if="tab === 'camps' && metrics?.camps">
        <p class="sn-lead">{{ t('story.m.camps.lead', { gov: fmtInt(metrics.camps.all.gov), crit: fmtInt(metrics.camps.all.crit) }) }}</p>
        <div class="sn-camp-key"><span><span class="dot" style="--dot: var(--stance-critical)" aria-hidden="true" />{{ campName('crit') }}</span><span><span class="dot" style="--dot: var(--stance-supportive)" aria-hidden="true" />{{ campName('gov') }}</span></div>
        <ol class="sn-list">
          <li v-for="r in metrics.camps.rows" :key="r.group" class="sn-mrow sn-mrow-3">
            <span class="sn-g"><span class="dot" :style="`--dot:${colorOf(r.group)}`" aria-hidden="true" />{{ nameOf(r.group) }}</span>
            <DivergingBar :left="r.crit / r.n" :right="r.gov / r.n" :scale="campMax" :colors="['var(--stance-critical)', null, 'var(--stance-supportive)']" :label="`${nameOf(r.group)}: ${t('story.m.camps.row', { n: r.n, crit: pct(r.crit / r.n), gov: pct(r.gov / r.n) })}`" />
            <span class="sn-num">{{ pct(r.crit / r.n) }} | {{ pct(r.gov / r.n) }}</span>
          </li>
        </ol>
        <p v-if="campName('note')" class="sn-sub sn-note">{{ campName('note') }}</p>
      </template>

      <!-- 1. Which groups cover it more or less than usual -->
      <template v-else-if="tab === 'skew' && metrics">
        <p class="sn-lead">{{ t('story.m.skew.lead') }}</p>
        <ol class="sn-list">
          <li v-for="s in metrics.skew" :key="s.group" class="sn-mrow">
            <span class="sn-g"><span class="dot" :style="`--dot:${colorOf(s.group)}`" aria-hidden="true" />{{ nameOf(s.group) }}</span>
            <span class="sn-div"><span class="sn-div-mid" /><span class="sn-div-bar" :class="s.index >= 1 ? 'is-up' : 'is-down'" :style="skewBar(s.index)" /></span>
            <span class="sn-num">{{ s.index.toFixed(2).replace('.', ',') }}×</span>
            <span class="sn-sub">{{ t('story.m.skew.row', { share: pct(s.share), base: pct(s.base) }) }}</span>
          </li>
        </ol>
      </template>

      <!-- 2. Who started it and whose text spread -->
      <template v-else-if="tab === 'spread' && metrics">
        <p class="sn-lead">{{ t('story.m.spread.first', { outlet: metrics.spread.first.outlet, group: nameOf(metrics.spread.first.group), when: when(metrics.spread.first.time) }) }} <span class="sn-q">«{{ metrics.spread.first.title }}»</span></p>
        <p class="sn-lead">{{ t('story.m.spread.copies', { n: fmtInt(metrics.spread.copies), pct: pct(metrics.spread.share) }) }}</p>
        <div class="sn-cols">
          <section>
            <h4 class="sn-h">{{ t('story.m.spread.from') }}</h4>
            <ol class="sn-list">
              <li v-for="g in metrics.spread.fromGroup" :key="g.group" class="sn-mrow sn-mrow-3">
                <span class="sn-g"><span class="dot" :style="`--dot:${colorOf(g.group)}`" aria-hidden="true" />{{ nameOf(g.group) }}</span>
                <span class="sn-track"><span class="sn-fill" :style="{ width: `${(g.copies / fromMax) * 100}%`, background: colorOf(g.group) }" /></span>
                <span class="sn-num">{{ fmtInt(g.copies) }}</span>
              </li>
            </ol>
          </section>
          <section>
            <h4 class="sn-h">{{ t('story.m.spread.top') }}</h4>
            <ol class="sn-ex sn-ex-tight">
              <li v-for="(s, j) in metrics.spread.sources" :key="j"><span class="sn-src">{{ s.outlet }} · ×{{ s.copies }}</span> {{ s.title }} <span class="sn-src">← {{ s.copiers.join(', ') }}</span></li>
            </ol>
          </section>
        </div>
      </template>

      <!-- 3. Whose voice the narratives carry -->
      <template v-else-if="tab === 'voice' && metrics?.voice">
        <p class="sn-lead">{{ t('story.m.voice.lead') }}</p>
        <ol class="sn-list">
          <li v-for="v in metrics.voice" :key="v.voice" class="sn-mrow sn-mrow-3">
            <span class="sn-g">{{ voiceName(v.voice) }}</span>
            <span class="sn-track"><span class="sn-fill" :style="{ width: `${(v.n / voiceMax) * 100}%` }" /></span>
            <span class="sn-num">{{ fmtInt(v.n) }} · {{ pct(v.n / metrics.articles) }}</span>
          </li>
        </ol>
      </template>

      <!-- 4. The same title from several outlets at once -->
      <template v-else-if="tab === 'sync' && metrics">
        <p class="sn-lead">{{ t('story.m.sync.lead', { c: fmtInt(metrics.sync.clusters), n: fmtInt(metrics.sync.articles), pct: pct(metrics.sync.articles / metrics.articles) }) }}</p>
        <ol class="sn-ex sn-ex-tight">
          <li v-for="(s, j) in metrics.sync.top" :key="j"><span class="sn-src">{{ when(s.time) }} · {{ t('story.m.sync.row', { n: s.n, m: s.minutes }) }}</span> «{{ s.title }}» <span class="sn-src">— {{ s.outlets.join(', ') }}</span></li>
        </ol>
        <p class="sn-sub">{{ t('story.m.sync.caveat') }}</p>
      </template>

      <!-- 5. How long it lived -->
      <template v-else-if="tab === 'life' && metrics">
        <p class="sn-lead">{{ t('story.m.life.lead', { days: fmtInt(metrics.life.daysActive), first: fmtDay(metrics.life.first), last: fmtDay(metrics.life.last), peak: fmtDay(metrics.life.peak), peakN: fmtInt(metrics.life.peakN), after: pct(metrics.life.after / metrics.articles) }) }}</p>
        <div class="sn-days" role="img" :aria-label="t('story.m.life.lead', { days: metrics.life.daysActive, first: metrics.life.first, last: metrics.life.last, peak: metrics.life.peak, peakN: metrics.life.peakN, after: '' })">
          <span v-for="d in metrics.life.days" :key="d[0]" class="sn-day" :class="{ 'is-peak': d[0] === metrics.life.peak }" :style="{ height: `${(d[1] / dayMax) * 100}%` }" :title="`${fmtDay(d[0])}: ${d[1]}`" />
        </div>
        <h4 class="sn-h">{{ t('story.m.life.groups') }}</h4>
        <ol class="sn-list sn-life">
          <li v-for="g in metrics.life.groups" :key="g.group" class="sn-mrow sn-mrow-3">
            <span class="sn-g"><span class="dot" :style="`--dot:${colorOf(g.group)}`" aria-hidden="true" />{{ nameOf(g.group) }}</span>
            <span class="sn-sub">{{ pct(g.before) }} → {{ pct(g.after) }}</span>
            <span class="sn-num" :class="g.after - g.before >= 0.01 ? 'is-up' : g.after - g.before <= -0.01 ? 'is-down' : ''">{{ pts(g.after - g.before) }}</span>
          </li>
        </ol>
      </template>
    </div>
    <a v-if="research" :href="research" target="_blank" rel="noopener" class="button sn-research">{{ t('story.research') }} →</a>
  </DashCard>
</template>

<style scoped>
.sn-tabs { margin: 0 0 var(--space-3); }
.sn-body { max-height: 260px; overflow-y: auto; }
.sn-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
.sn-row { padding: 2px 0; }
.sn-head { all: unset; cursor: pointer; display: grid; grid-template-columns: minmax(0, 1fr) minmax(120px, 1.2fr); gap: 10px; align-items: center; width: 100%; }
.sn-head:hover .sn-label { text-decoration: underline; }
.sn-label { font-weight: 500; font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--text-primary); }
.sn-ex { list-style: none; margin: 6px 0 0; padding: 0; display: grid; gap: 3px; font-size: 13px; color: var(--text-primary); }
.sn-ex-tight { margin: 0 0 6px; gap: 6px; }
.sn-src { font-size: 12px; color: var(--text-secondary); margin-right: 4px; }
.sn-lead { margin: 0 0 8px; font-size: 13px; color: var(--text-primary); }
.sn-q { color: var(--text-secondary); }
.sn-h { margin: 6px 0 4px; font-size: 12px; font-weight: 600; color: var(--text-secondary); }
.sn-cols { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr); gap: var(--space-5); }
.sn-mrow { display: grid; grid-template-columns: minmax(150px, 1.2fr) minmax(80px, 1.4fr) 52px minmax(0, 1.4fr); gap: 10px; align-items: center; font-size: 12px; }
.sn-mrow-3 { grid-template-columns: minmax(150px, 1.2fr) minmax(80px, 1.6fr) 80px; }
.sn-life { grid-template-columns: 1fr; }
.sn-life .sn-mrow-3 { grid-template-columns: minmax(150px, 1.2fr) 110px 40px; }
.sn-g { display: inline-flex; align-items: center; gap: 6px; color: var(--text-primary); overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.sn-num { font-variant-numeric: tabular-nums; color: var(--text-primary); text-align: right; }
.sn-sub { font-size: 12px; color: var(--text-secondary); }
.sn-num.is-up, .sn-div-bar.is-up { color: var(--text-primary); }
.sn-num.is-down { color: var(--text-secondary); }
.sn-div { position: relative; height: 10px; }
.sn-div-mid { position: absolute; left: 50%; top: -2px; bottom: -2px; width: 1px; background: var(--text-secondary); }
.sn-div-bar { position: absolute; top: 0; bottom: 0; border-radius: 4px; }
.sn-div-bar.is-up { background: var(--text-primary); }
.sn-div-bar.is-down { background: var(--div-mid, #bbb); }
.sn-track { display: block; height: 10px; background: var(--divider); border-radius: 4px; overflow: hidden; }
.sn-fill { display: block; height: 100%; background: var(--text-primary); border-radius: 4px; }
.sn-legend { margin: 0 0 4px; font-size: 12px; }
.sn-note { margin: 8px 0 0; }
.sn-ev { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 2px 14px; font-size: 12px; color: var(--text-primary); }
.sn-camp-key { display: flex; justify-content: space-between; gap: 12px; font-size: 12px; color: var(--text-secondary); margin: 0 0 6px; padding-left: calc(min(150px, 30%) + 10px); }
.sn-camp-key > span { display: inline-flex; align-items: center; gap: 6px; }
.sn-days { display: flex; align-items: flex-end; gap: 3px; height: 40px; border-bottom: 1px solid var(--divider); margin-bottom: 6px; max-width: 420px; }
.sn-day { flex: 1; background: var(--text-secondary); opacity: .6; border-radius: 2px 2px 0 0; }
.sn-day.is-peak { background: var(--text-primary); opacity: 1; }
@media (max-width: 760px) { .sn-cols { grid-template-columns: 1fr; } .sn-mrow { grid-template-columns: minmax(120px, 1fr) minmax(60px, 1fr) 48px; } .sn-mrow > .sn-sub:last-child { display: none; } }
.sn-research { margin-top: var(--space-3); pointer-events: auto; display: inline-flex; }
</style>
