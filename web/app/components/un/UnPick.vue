<script setup lang="ts">
// The topics and the countries picked to follow, one or more of each: the countries from anywhere or all those of a region (a region on the left picks or drops its countries at once), the topics as the lanes of the speakers.
// A country stays when it is one of those picked and its main topic is one of those picked; the hall, the plegmas and the rings show only them. It opens as the date picker does (assets/date-range.css).
const props = defineProps<{ countries: { name: string, region: string }[], topicList: { key: string, label: string, n: number }[] }>()
const picked = defineModel<Set<string>>({ required: true })
const topics = defineModel<Set<string>>('topics', { required: true })
const { t, locale } = useI18n()
const open = ref(false)
const nameOf = (c: string) => (locale.value === 'el' ? UN_COUNTRY_EL[c] ?? c : c)
const regionName = (key: string) => t(`un.region.${key}`).replace(/ (&|και) .*$/, '')
const list = computed(() => props.countries.map(c => ({ ...c, label: nameOf(c.name) })).sort((a, b) => a.label.localeCompare(b.label, locale.value)))
const regions = computed(() => UN_REGIONS.map(g => ({ key: g, names: props.countries.filter(c => c.region === g).map(c => c.name) })).filter(g => g.names.length))
const has = (name: string) => picked.value.has(name)
const set = (next: Set<string>) => { picked.value = next }
const toggle = (name: string) => { const next = new Set(picked.value); if (!next.delete(name)) next.add(name); set(next) }
const toggleRegion = (names: string[]) => { const next = new Set(picked.value); const all = names.every(has); for (const n of names) if (all) next.delete(n); else next.add(n); set(next) }
const toggleTopic = (key: string) => { const next = new Set(topics.value); if (!next.delete(key)) next.add(key); topics.value = next }
const clear = () => { set(new Set()); topics.value = new Set() }
const label = computed(() => {
  const parts = [
    topics.value.size === 1 ? props.topicList.find(x => x.key === [...topics.value][0])?.label ?? '' : topics.value.size ? t('un.pick.topicsCount', { n: fmtInt(topics.value.size) }) : '',
    picked.value.size === 1 ? nameOf([...picked.value][0]!) : picked.value.size ? t('un.pick.count', { n: fmtInt(picked.value.size) }) : ''
  ].filter(Boolean)
  return parts.length ? parts.join(' · ') : t('un.pick.button')
})
const colorOf = (region: string) => unRegionColor(region)

const root = ref<HTMLElement | null>(null)
onMounted(() => {
  const away = (e: PointerEvent) => { if (open.value && root.value && !root.value.contains(e.target as Node)) open.value = false }
  const key = (e: KeyboardEvent) => { if (open.value && e.key === 'Escape') open.value = false }
  document.addEventListener('pointerdown', away)
  document.addEventListener('keydown', key)
  onBeforeUnmount(() => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', key) })
})
</script>

<template>
  <div ref="root" class="story-pick un-pick">
    <button type="button" class="dr-trigger story-pick-trigger" :class="{ 'is-picked': picked.size || topics.size }" aria-haspopup="dialog" :aria-expanded="tf(open)" @click="open = !open">
      <AppIcon name="arrows-right-left" class="icon dr-icon" />
      <span class="dr-text">{{ label }}</span>
      <AppIcon name="chevron-down" class="icon icon-sm dr-chev" />
    </button>
    <div class="dr-pop story-pick-pop" role="dialog" :aria-label="t('un.pick.button')" :hidden="!open">
      <template v-if="open">
        <div class="dr-presets story-pick-groups">
          <p class="story-pick-head">{{ t('un.view.regions') }}</p>
          <button v-for="g in regions" :key="g.key" type="button" class="dr-preset story-pick-group" :aria-pressed="tf(g.names.every(has))" @click="toggleRegion(g.names)">
            <i class="story-pick-swatch" :style="{ background: colorOf(g.key) }" /><span class="story-pick-name">{{ regionName(g.key) }}</span><span v-if="g.names.some(has)" class="story-pick-chip">{{ fmtInt(g.names.filter(has).length) }}/{{ fmtInt(g.names.length) }}</span><span v-else class="story-pick-n">{{ fmtInt(g.names.length) }}</span>
          </button>
          <p class="story-pick-head story-pick-head-2">{{ t('un.pick.topics') }}</p>
          <button v-for="x in topicList" :key="x.key" type="button" class="dr-preset story-pick-group" :aria-pressed="tf(topics.has(x.key))" @click="toggleTopic(x.key)">
            <span class="story-pick-name">{{ x.label }}</span><span class="story-pick-n">{{ fmtInt(x.n) }}</span>
          </button>
        </div>
        <div class="story-pick-main">
          <p class="story-pick-head">{{ t('un.pick.countries') }}</p>
          <ul class="story-pick-outlets">
            <li v-for="c in list" :key="c.name">
              <button type="button" class="story-pick-outlet" :aria-pressed="tf(has(c.name))" @click="toggle(c.name)">
                <i class="story-pick-check" :style="{ '--c': colorOf(c.region) }" /><span class="story-pick-name">{{ c.label }}</span>
              </button>
            </li>
          </ul>
          <div class="story-pick-foot">
            <span>{{ t('un.pick.hint') }}</span>
            <button type="button" class="button story-pick-clear" :disabled="!picked.size && !topics.size" @click="clear">{{ t('un.pick.clear') }}</button>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>
