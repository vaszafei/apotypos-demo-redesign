<script setup lang="ts">
// «Τα ζητήματα μέσα στο θέμα» beside a topic's map: the Qwen issues of the topic (12 Oct – 24 Nov 2026 run), each with its articles by ownership group
// and its largest story, then each group's share of the topic against its share of all articles. Groups, never outlets.
// The data is data/topic-issues/<i>.json (docs/redesign/prototypes/scripts/make-octnov-fixtures.py).
const props = defineProps<{ index: number }>()
const { t } = useI18n()
type Issue = { label: string, n: number, month: 'oct' | 'nov' | 'both', groups: Record<string, number>, stories: [number, string, number][] }
type Data = { topic: string, n: number, groups: string[], skew: { group: string, n: number, share: number, base: number, index: number }[], issues: Issue[] }
const data = ref<Data | null>(null)
const open = ref(false)
watch(() => props.index, async (i) => { open.value = false; data.value = await $fetch<Data>(`/data/topic-issues/${i}.json`).catch(() => null) }, { immediate: true })
const SHOW = 6
const rows = computed(() => (data.value?.issues ?? []).slice(0, open.value ? undefined : SHOW))
const max = computed(() => Math.max(1, ...(data.value?.issues ?? []).map(v => v.n)))
const skew = computed(() => [...(data.value?.skew ?? [])].sort((a, b) => b.index - a.index))
const fmtX = (x: number) => `${x.toFixed(2).replace('.', ',')}×`
</script>

<template>
  <DashCard v-if="data" :title="t('ti.title')" :info="t('ti.info')">
    <ol class="ti-list">
      <li v-for="v in rows" :key="v.label" class="ti-row">
        <span class="ti-label">{{ v.label || t('ti.other') }} <span class="ti-month">{{ t(`ti.${v.month}`) }}</span></span>
        <SaGroupBar :parts="v.groups" :max="max" :order="data.groups" :label="v.label || t('ti.other')" />
        <NuxtLink v-if="v.label && v.stories[0]" :to="`/story?id=${v.stories[0][0]}`" class="ti-story">{{ v.stories[0][1] }}</NuxtLink>
      </li>
    </ol>
    <button v-if="data.issues.length > SHOW" type="button" class="button ti-more" @click="open = !open">{{ open ? t('ti.less') : t('ti.more', { n: data.issues.length }) }}</button>
    <h4 class="ti-sub" :title="t('ti.skew.info')">{{ t('ti.skew.title') }}</h4>
    <ul class="ti-skew">
      <li v-for="g in skew" :key="g.group" :class="{ hi: g.index >= 1.2, lo: g.index <= 0.8 }"><span>{{ g.group }}</span><b>{{ fmtX(g.index) }}</b></li>
    </ul>
    <p class="dcard-sub">{{ t('ti.note') }}</p>
  </DashCard>
</template>

<style scoped>
.ti-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
.ti-row { display: grid; gap: 3px; }
.ti-label { font-size: 13px; color: var(--text-primary); font-weight: 600; }
.ti-month { font-weight: 400; font-size: 11px; color: var(--text-secondary); margin-left: 4px; white-space: nowrap; }
.ti-story { font-size: 12px; color: var(--text-secondary); text-decoration: underline; text-underline-offset: 2px; pointer-events: auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ti-more { margin-top: 8px; pointer-events: auto; }
.ti-sub { margin: 14px 0 6px; font-size: 13px; }
.ti-skew { list-style: none; margin: 0 0 8px; padding: 0; display: grid; gap: 2px; font-size: 12px; }
.ti-skew li { display: flex; justify-content: space-between; gap: 8px; color: var(--text-secondary); }
.ti-skew li b { font-variant-numeric: tabular-nums; font-weight: 600; color: var(--text-primary); }
.ti-skew li.hi b { color: var(--text-primary); text-decoration: underline; }
.ti-skew li.lo b { color: var(--text-secondary); }
</style>
