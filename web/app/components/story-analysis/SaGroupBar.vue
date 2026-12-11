<script setup lang="ts">
// One bar of the story-analysis page (pages/story-analysis.vue): a count split into the ownership groups of the articles, in the colours of the groups, on a scale shared by the rows of a card.
// Nothing here ranks the outlets: the parts are groups ("" is the articles with no group).
const props = defineProps<{ parts: Record<string, number>, max: number, order: string[], label: string }>()
const { t } = useI18n()
const tooltip = useTooltipStore()
const groups = useFixtureLazy<{ groups: { name: string }[] }>('groups', { required: ['groups'] })
const colors = computed(() => groupColors(groups.data.value?.groups ?? []))
const nameOf = (g: string) => g || t('story.nogroup')
const colorOf = (g: string) => (g ? colors.value.get(g) ?? NO_GROUP : NO_GROUP)
const total = computed(() => Object.values(props.parts).reduce((a, b) => a + b, 0))
const segs = computed(() => props.order.filter(g => props.parts[g]).map(g => ({ g, n: props.parts[g]! })))
const tip = (s: { g: string, n: number }, e: PointerEvent) => tooltip.show({ title: `${props.label}: ${nameOf(s.g)} ${fmtInt(s.n)} ${t('sa.of', { n: fmtInt(total.value) })}` }, e)
</script>

<template>
  <div class="sa-gbar" role="img" :aria-label="`${label}: ${segs.map(s => `${nameOf(s.g)} ${s.n}`).join(', ')}`">
    <div class="sa-gbar-track" :style="{ width: `${(total / Math.max(max, 1)) * 100}%` }">
      <span v-for="s in segs" :key="s.g" class="sa-gbar-seg" :style="{ flexGrow: s.n, background: colorOf(s.g) }" @pointermove="tip(s, $event)" @pointerleave="tooltip.hide()" />
    </div>
    <span class="sa-gbar-n">{{ fmtInt(total) }}</span>
  </div>
</template>

<style scoped>
.sa-gbar { display: flex; align-items: center; gap: 8px; min-width: 0; }
.sa-gbar-track { display: flex; gap: 2px; height: 10px; min-width: 4px; }
.sa-gbar-seg { min-width: 3px; border-radius: 4px; }
.sa-gbar-n { font-size: 12px; color: var(--text-secondary); font-variant-numeric: tabular-nums; flex: none; }
</style>
