<script setup lang="ts">
import type { StoryDetailData } from '~/types/story-detail'
import type { GroupsData } from '~/utils/groups'

// Μέσα › Ιστορίες: all the stories as lanes on the Plegma, as the topic page has them (components/plegma/PlegmaThemeView.vue, drawn by the stage, utils/plegma/stage/stage-lanes.ts):
// every story a lane over all the days, a node per outlet and day (larger when it stands for several articles) in the color of its group, a row each, the largest at the top. The lanes open on the last week; a drag goes back in time, the wheel zooms.
definePageMeta({ backdrop: true })
const { t } = useI18n()
useHead({ title: () => `${t('nav.media')} · ${t('site.name')}` })
const plegma = usePlegmaStore()
const { status, refresh, data } = await useStories()

const detail = useFixtureLazy<StoryDetailData>('storyDetail', { required: ['outlets', 'stories', 'base'], isEmpty: b => b.stories.length === 0 })
const groups = useFixtureLazy<GroupsData>('groups', { required: ['groups'], isEmpty: b => b.groups.length === 0 })

// The days the lanes open on (the latest).
const OPEN_DAYS = 7
// Only the October stories, as on the published demo: the stories of the week test (17–23 Nov) have no lanes worth drawing across the three empty weeks before them.
const stories = computed(() => { const d = data.value; const cut = d?.weekStoryFrom; return cut ? d!.stories.filter(s => s.id < cut) : d?.stories })
const lanes = useStoryLanes(stories, detail.data, groups.data, { open: OPEN_DAYS })
// Set once the page is mounted, so the page left (a topic) clearing its lanes as it unmounts does not clear these; cleared on leaving only while they are still these.
onMounted(() => watch(lanes, l => plegma.setThemeLanes(l), { immediate: true }))
onBeforeUnmount(() => { if (lanes.value && plegma.themeLanes === lanes.value) plegma.setThemeLanes(null); plegma.setHoverStory(null) })

// The region of the lanes is the whole cell, above the note (composables/usePlegmaRegion.ts); `stage` has the box of the stage the region is a share of.
const stage = ref<HTMLElement>()
const map = ref<HTMLElement>()
usePlegmaRegion(stage, map, { fill: () => true })
</script>

<template>
  <template v-if="status === 'error'">
    <div class="error-state" role="alert" data-state="error">
      <AppIcon name="exclamation-triangle" />
      <p style="margin: 0">{{ t('state.failed') }}</p>
      <button type="button" class="button" @click="refresh()"><AppIcon name="arrow-path" class="icon icon-sm" />{{ t('state.retry') }}</button>
    </div>
  </template>
  <div v-else-if="status === 'empty'" class="dash-grid">
    <section class="dcard c-12"><div class="empty-state" data-state="empty"><AppIcon name="inbox" /><p style="margin: 0">{{ t('topics2.empty') }}</p></div></section>
  </div>
  <section v-else class="stories-lanes">
    <div ref="stage" class="stories-lanes-stage" aria-hidden="true" />
    <div ref="map" class="stories-lanes-map">
      <p class="plegma-nodes-note">{{ t('topic.map.note') }}</p>
    </div>
  </section>
  <p class="proto-note">{{ t('proto.states') }}</p>
</template>
