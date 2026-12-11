<script setup lang="ts">
import type { StoryView } from '~/composables/useStoryView'

// The short card of a story's analysis under its map (a mock-up: utils/plegma/plegma-story.ts STORY_ANALYSIS_IDS): the versions of the story, each with its articles split by
// ownership group, side by side, and a link to the whole analysis (pages/story-analysis.vue). The data is data/story-analysis/<id>.json.
const props = defineProps<{ view: StoryView }>()
const { t } = useI18n()
const id = computed(() => props.view.model.value?.story.id ?? null)
type Data = { labeller: string, groups: { name: string }[], versions: { label: string, n: number, groups: Record<string, number> }[] }
const data = ref<Data | null>(null)
watch(id, async (sid) => { data.value = sid === null ? null : await $fetch<Data>(`/data/story-analysis/${sid}.json`).catch(() => null) }, { immediate: true })
const order = computed(() => data.value?.groups.map(g => g.name) ?? [])
const max = computed(() => Math.max(1, ...(data.value?.versions ?? []).map(v => v.n)))
</script>

<template>
  <DashCard :title="t('sa.card.title')" :info="t('sa.versions.info')">
    <template v-if="data">
      <ol class="pac-list">
        <li v-for="v in data.versions" :key="v.label" class="pac-row">
          <span class="pac-label">{{ v.label }}</span>
          <SaGroupBar :parts="v.groups" :max="max" :order="order" :label="v.label" />
        </li>
      </ol>
      <div class="pac-foot">
        <span class="dcard-sub">{{ t('sa.card.note', { who: data.labeller }) }}</span>
        <NuxtLink v-if="id !== null" :to="`/story-analysis?id=${id}`" class="button pac-open">{{ t('sa.card.open') }} →</NuxtLink>
      </div>
    </template>
  </DashCard>
</template>

<style scoped>
.pac-list { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 8px var(--space-5); }
.pac-row { display: grid; gap: 4px; }
.pac-label { font-size: 13px; color: var(--text-primary); font-weight: 600; }
.pac-foot { display: flex; justify-content: space-between; align-items: center; gap: var(--space-3); margin-top: var(--space-3); flex-wrap: wrap; }
.pac-open { pointer-events: auto; }
</style>
