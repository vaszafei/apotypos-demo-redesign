<script setup lang="ts">
// Εκλογές › Δημοσκοπήσεις as a plegma: one chart with a dot for every poll (components/elections/ElectionsPolls.vue), with a tab for each kind of poll: the vote estimate of the company, or the intention
// (the share of the valid vote, from the intention the company printed). All the parties are shown to begin with (those with a poll in the window), each in its color; the picker narrows them.
// The kind, the parties and the companies (when not all) are in the address (?kind=intention&parties=nd,elas&companies=Alco), so the page can be sent as it is.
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
const names = computed(() => props.data.pollsters.map(h => h.name))
const askedHouses = typeof route.query.companies === 'string' ? route.query.companies.split(',').filter(n => names.value.includes(n)) : []
const houses = ref(new Set<string>(askedHouses.length ? askedHouses : names.value))
// A poll can print both (the estimate and the intention): each tab takes the polls that have its figure and shows that figure alone.
const ofKind = computed(() => ({ ...props.data, polls: props.data.polls.filter(p => houses.value.has(p.pollster) && (kind.value === 'estimate' ? p.e : p.i)).map(p => (kind.value === 'estimate' ? { ...p, i: null } : { ...p, e: null })) }))
watch([kind, picked, houses], () => router.replace({ query: { ...route.query, kind: kind.value === 'estimate' ? undefined : kind.value, parties: ordered.value.join(',') || undefined, companies: houses.value.size === names.value.length ? undefined : [...houses.value].join(',') || undefined } }))
</script>

<template>
  <div class="plegma-orbit elw is-polls">
    <div class="elw-bar">
      <SegmentedControl v-model="kind" class="elw-map-tab" :label="t('elw.tab.label')" :options="[{ value: 'estimate', label: t('elw.tab.estimate') }, { value: 'intention', label: t('elw.tab.intention') }]" />
      <ElectionsPick v-model="picked" v-model:houses="houses" :parties="data.parties" :companies="names" />
    </div>
    <ElectionsPolls :data="ofKind" :picked="ordered" />
  </div>
</template>
