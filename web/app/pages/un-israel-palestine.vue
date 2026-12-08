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
  <ClientOnly v-else><UnIsraelStage :rows="rows" /></ClientOnly>
  <p class="proto-note">{{ t('unpi.note', { n: fmtInt(onTopic) }) }}</p>
</template>
