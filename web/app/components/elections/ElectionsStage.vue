<script setup lang="ts">
// Εκλογές › Δημοσκοπήσεις as a plegma: a lane in time for every polling company (components/elections/ElectionsHouses.vue), with a line for each election since 2019. All the parties are shown to begin with (those with a poll in the window), each in its color; the picker narrows them.
// The parties are in the address (?parties=nd,elas), so the page can be sent as it is.
const props = defineProps<{ data: ElwData }>()
const route = useRoute()
const router = useRouter()
const known = computed(() => new Set(props.data.parties.map(p => p.key)))
const asked = typeof route.query.parties === 'string' ? route.query.parties.split(',').filter(k => known.value.has(k)) : []
const picked = ref(new Set<string>(asked.length ? asked : props.data.parties.map(p => p.key)))
// In the order of the parties of the data, which is by how many polls name them.
const ordered = computed(() => props.data.parties.map(p => p.key).filter(k => picked.value.has(k)))
watch(picked, () => router.replace({ query: { ...route.query, parties: ordered.value.join(',') || undefined } }))
</script>

<template>
  <div class="plegma-orbit elw">
    <div class="elw-bar">
      <ElectionsPick v-model="picked" :parties="data.parties" />
    </div>
    <ElectionsHouses :data="data" :picked="ordered" />
  </div>
</template>
