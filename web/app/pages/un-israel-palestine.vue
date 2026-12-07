<script setup lang="ts">
import { unWithOrder } from '~/utils/un-order'
// Αναλύσεις › ΟΗΕ › Ισραήλ–Παλαιστίνη (un-israel-v2.html): the 192 speeches of the 81st General Assembly on the earth (components/un/UnIsraelStage.vue): each country is its own land, tinted by how much of its
// speech was about the topic; the attacks on Israel are its second layer, and a region can be zoomed into. Rings and lists in a column beside the map.
definePageMeta({ backdrop: true })
const { t } = useI18n()
useHead({ title: () => `${t('nav.world')} · ${t('site.name')}` })
const { data, status, refresh } = await useFixture<UnData>('speeches', { required: ['rows'], isEmpty: b => b.rows.length === 0 })
const rows = computed(() => unWithOrder(data.value?.rows ?? []))
const onTopic = computed(() => unIsraelPage(rows.value).onTopic.length)
// A map in other proportions (?map=<name>), on trial: fetched when asked, and the stage starts again on it.
const route = useRoute()
const { app } = useRuntimeConfig()
const trial = shallowRef<{ name: string, map?: UnMapData }>({ name: '' })
watch(() => route.query.map, async (m) => {
  const name = UN_MAP_TRIALS.includes(m as string) ? (m as string) : ''
  trial.value = name ? { name, map: await $fetch<UnMapData>(`${app.baseURL}assets/un-map/${name}.json`) } : { name }
}, { immediate: true })
</script>

<template>
  <template v-if="status === 'error'">
    <div class="error-state" role="alert" data-state="error">
      <AppIcon name="exclamation-triangle" />
      <p style="margin: 0">{{ t('state.failed') }}</p>
      <button type="button" class="button" @click="refresh()"><AppIcon name="arrow-path" class="icon icon-sm" />{{ t('state.retry') }}</button>
    </div>
  </template>
  <div v-else-if="status !== 'ready'" class="dash-grid">
    <section class="dcard c-12"><div class="empty-state" data-state="empty"><AppIcon name="inbox" /><p style="margin: 0">{{ t('topics2.empty') }}</p></div></section>
  </div>
  <ClientOnly v-else><UnIsraelStage :key="trial.name" :rows="rows" :map="trial.map" /></ClientOnly>
  <p class="proto-note">{{ t('unpi.note', { n: fmtInt(onTopic) }) }}</p>
</template>
