<script setup lang="ts">
// Αναλύσεις › Εκλογές › Επισκόπηση: the official results of the three elections since 2023 on the map of Greece (components/elections/ElectionsMap.vue), laid out as the map of Αναλύσεις › ΟΗΕ › Ισραήλ–Παλαιστίνη.
definePageMeta({ backdrop: true })
const { t } = useI18n()
useHead({ title: () => `${t('nav.world')} · ${t('site.name')}` })
const { data, status, refresh } = await useFixture<ElwData>('electionsWorld', { required: ['elections'], isEmpty: b => b.elections.length === 0 })
const places = await useFixture<ElwMapData>('electionsMap', { required: ['districts', 'towns'], isEmpty: b => Object.keys(b.districts).length === 0 })
</script>

<template>
  <template v-if="status === 'error' || places.status.value === 'error'">
    <div class="error-state" role="alert" data-state="error">
      <AppIcon name="exclamation-triangle" />
      <p style="margin: 0">{{ t('state.failed') }}</p>
      <button type="button" class="button" @click="refresh()"><AppIcon name="arrow-path" class="icon icon-sm" />{{ t('state.retry') }}</button>
    </div>
  </template>
  <div v-else-if="status !== 'ready' || !data || places.status.value !== 'ready' || !places.data.value" class="dash-grid">
    <section class="dcard c-12"><div class="empty-state" data-state="empty"><AppIcon name="inbox" /><p style="margin: 0">{{ t('topics2.empty') }}</p></div></section>
  </div>
  <ClientOnly v-else><ElectionsMap :data="data" :map="places.data.value" /></ClientOnly>
</template>
