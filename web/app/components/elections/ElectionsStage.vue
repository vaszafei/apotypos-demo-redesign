<script setup lang="ts">
// Εκλογές › Δημοσκοπήσεις as a plegma: a chart for every party and a line in it for every polling company (components/elections/ElectionsHouses.vue), with a tab for each kind of poll: the vote estimate of the company, or the intention
// (the share of the valid vote, from the intention the company printed). All the parties are shown to begin with (those with a poll in the window), each in its color; the picker narrows them.
// The kind and the parties are in the address (?kind=intention&parties=nd,elas), so the page can be sent as it is.
const props = defineProps<{ data: ElwData }>()
const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const known = computed(() => new Set(props.data.parties.map(p => p.key)))
const kind = ref<'estimate' | 'intention'>(route.query.kind === 'intention' ? 'intention' : 'estimate')
const asked = typeof route.query.parties === 'string' ? route.query.parties.split(',').filter(k => known.value.has(k)) : []
const picked = ref(new Set<string>(asked.length ? asked : props.data.parties.map(p => p.key)))
// In the order of the parties of the data, which is by how many polls name them.
const ordered = computed(() => props.data.parties.map(p => p.key).filter(k => picked.value.has(k)))
const ofKind = computed(() => ({ ...props.data, polls: props.data.polls.filter(p => elwIsEstimate(p) === (kind.value === 'estimate')) }))
watch([kind, picked], () => router.replace({ query: { ...route.query, kind: kind.value === 'estimate' ? undefined : kind.value, parties: ordered.value.join(',') || undefined } }))
</script>

<template>
  <div class="plegma-orbit elw">
    <div class="elw-bar">
      <SegmentedControl v-model="kind" class="is-chart" :label="t('elw.tab.label')" :options="[{ value: 'estimate', label: t('elw.tab.estimate') }, { value: 'intention', label: t('elw.tab.intention') }]" />
      <ElectionsPick v-model="picked" :parties="data.parties" />
    </div>
    <ElectionsHouses :data="ofKind" :picked="ordered" />
  </div>
</template>
