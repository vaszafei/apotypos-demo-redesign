<script setup lang="ts">
// The short card of a topic's analysis beside its map (a mock-up: utils/plegma/plegma-story.ts TOPIC_ANALYSIS_IDS): the narratives of the topic, biggest first, each with its
// articles by ownership group, and a link to the whole analysis (pages/topic-analysis.vue). The data is data/topic-analysis/<i>.json.
const props = defineProps<{ index: number }>()
const { t } = useI18n()
type Data = { labeller: string, groups: { name: string }[], narratives: { key: string, label: string, n: number, groups: Record<string, number> }[] }
const data = ref<Data | null>(null)
watch(() => props.index, async (i) => { data.value = await $fetch<Data>(`/data/topic-analysis/${i}.json`).catch(() => null) }, { immediate: true })
const order = computed(() => data.value?.groups.map(g => g.name) ?? [])
const rows = computed(() => [...(data.value?.narratives ?? [])].sort((a, b) => b.n - a.n))
const max = computed(() => Math.max(1, ...rows.value.map(v => v.n)))
</script>

<template>
  <DashCard v-if="data" :title="t('ta.card.title')" :info="t('ta.narr.info')">
    <ol class="pac-list">
      <li v-for="v in rows" :key="v.key" class="pac-row">
        <span class="pac-label">{{ v.label }}</span>
        <SaGroupBar :parts="v.groups" :max="max" :order="order" :label="v.label" />
      </li>
    </ol>
    <div class="pac-foot">
      <span class="dcard-sub">{{ t('ta.card.note', { who: data.labeller }) }}</span>
      <NuxtLink :to="`/topic-analysis?i=${index}`" class="button pac-open">{{ t('ta.card.open') }} →</NuxtLink>
    </div>
  </DashCard>
</template>

<style scoped>
.pac-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.pac-row { display: grid; gap: 4px; }
.pac-label { font-size: 13px; color: var(--text-primary); font-weight: 600; }
.pac-foot { display: flex; justify-content: space-between; align-items: center; gap: var(--space-3); margin-top: var(--space-3); flex-wrap: wrap; }
.pac-open { pointer-events: auto; }
</style>
