<script setup lang="ts">
// Εκλογές as a plegma: the official results and the polls of the pollsters, three ways in (the bar at the top). Both show only the parties picked, each in its color.
// The lanes compare the polls with the vote, so they take the elections since the polls begin (2023); the time view takes all five.
// The view and the parties are in the address (?view=lanes&parties=nd,elas), so a view can be sent as it is.
const props = defineProps<{ data: ElwData }>()
const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const polled = computed(() => ({ ...props.data, elections: props.data.elections.filter(e => e.date >= '2023-01-01') }))
const known = computed(() => new Set(props.data.parties.map(p => p.key)))
const view = ref<ElwView>(route.query.view === 'lanes' ? 'lanes' : route.query.view === 'houses' ? 'houses' : 'time')
const asked = typeof route.query.parties === 'string' ? route.query.parties.split(',').filter(k => known.value.has(k)) : []
const picked = ref(new Set<string>(asked.length ? asked : ELW_DEFAULT))
// In the order of the parties of the data, which is by how many polls name them.
const ordered = computed(() => props.data.parties.map(p => p.key).filter(k => picked.value.has(k)))
watch([view, picked], () => router.replace({ query: { ...route.query, view: view.value === 'time' ? undefined : view.value, parties: ordered.value.join(',') || undefined } }))
</script>

<template>
  <div class="plegma-orbit elw" :class="`is-${view}`">
    <div class="elw-bar">
      <SegmentedControl v-model="view" class="is-chart" :label="t('elw.view.label')" :options="[{ value: 'time', label: t('elw.view.time') }, { value: 'houses', label: t('elw.view.houses') }, { value: 'lanes', label: t('elw.view.lanes') }]" />
      <ElectionsPick v-model="picked" :parties="data.parties" />
    </div>
    <ElectionsTime v-if="view === 'time'" :data="data" :picked="ordered" />
    <ElectionsHouses v-else-if="view === 'houses'" :data="data" :picked="ordered" />
    <ElectionsLanes v-else :data="polled" :picked="ordered" />
  </div>
</template>
