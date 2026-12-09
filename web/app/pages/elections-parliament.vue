<script setup lang="ts">
// Αναλύσεις › Εκλογές › Κοινοβούλιο: the hall of the Vouli through the term, the deputies by group and the ministers, with the affairs of the timeline (components/elections/ParliamentStage.vue).
definePageMeta({ backdrop: true })
const { t } = useI18n()
useHead({ title: () => `${t('nav.world')} · ${t('site.name')}` })
const { data, status, refresh } = await useFixture<ParData>('parliament', { required: ['mps', 'events'], isEmpty: b => b.mps.length === 0 })
const world = await useFixture<ElwData>('electionsWorld', { required: ['elections'], isEmpty: b => b.elections.length === 0 })
</script>

<template>
  <template v-if="status === 'error'">
    <div class="error-state" role="alert" data-state="error">
      <AppIcon name="exclamation-triangle" />
      <p style="margin: 0">{{ t('state.failed') }}</p>
      <button type="button" class="button" @click="refresh()"><AppIcon name="arrow-path" class="icon icon-sm" />{{ t('state.retry') }}</button>
    </div>
  </template>
  <div v-else-if="status !== 'ready' || !data" class="dash-grid">
    <section class="dcard c-12"><div class="empty-state" data-state="empty"><AppIcon name="inbox" /><p style="margin: 0">{{ t('topics2.empty') }}</p></div></section>
  </div>
  <ClientOnly v-else><ParliamentStage :data="data" :scandals="world.data.value?.scandals ?? []" /></ClientOnly>
  <p class="proto-note">{{ t('elp.note') }}</p>
</template>
