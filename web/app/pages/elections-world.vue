<script setup lang="ts">
// Αναλύσεις › Εκλογές › Ψήφος και δημοσκοπήσεις: the official results of the three elections since 2023 and the polls of the pollsters, as a plegma (components/elections/ElectionsStage.vue).
definePageMeta({ backdrop: true })
const { t } = useI18n()
useHead({ title: () => `${t('nav.world')} · ${t('site.name')}` })
const { data, status, refresh } = await useFixture<ElwData>('electionsWorld', { required: ['elections', 'polls'], isEmpty: b => b.polls.length === 0 })
// The polls begin in 2023: the elections before them are on the map of Επισκόπηση.
const polled = computed(() => (data.value ? { ...data.value, elections: data.value.elections.filter(e => e.date >= '2023-01-01') } : null))
</script>

<template>
  <template v-if="status === 'error'">
    <div class="error-state" role="alert" data-state="error">
      <AppIcon name="exclamation-triangle" />
      <p style="margin: 0">{{ t('state.failed') }}</p>
      <button type="button" class="button" @click="refresh()"><AppIcon name="arrow-path" class="icon icon-sm" />{{ t('state.retry') }}</button>
    </div>
  </template>
  <div v-else-if="status !== 'ready' || !polled" class="dash-grid">
    <section class="dcard c-12"><div class="empty-state" data-state="empty"><AppIcon name="inbox" /><p style="margin: 0">{{ t('topics2.empty') }}</p></div></section>
  </div>
  <ClientOnly v-else><ElectionsStage :data="polled" /></ClientOnly>
  <p class="proto-note">{{ t('elw.note') }}</p>
</template>
