<script setup lang="ts">
// The parties and the polling companies to follow, one or more of each: the chart of Εκλογές shows only their polls, each party in its own color. It opens as the picker of the speeches does (assets/date-range.css).
defineProps<{ parties: { key: string, n: number }[], companies: string[] }>()
const picked = defineModel<Set<string>>({ required: true })
const houses = defineModel<Set<string>>('houses', { required: true })
const { t } = useI18n()
const open = ref(false)
const flip = (set: Set<string>, key: string) => {
  const next = new Set(set)
  if (!next.delete(key)) next.add(key)
  return next
}
const toggle = (key: string) => { picked.value = flip(picked.value, key) }
const toggleHouse = (name: string) => { houses.value = flip(houses.value, name) }
const label = computed(() => t('elw.pick.both', { n: fmtInt(picked.value.size), m: fmtInt(houses.value.size) }))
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
  <div ref="root" class="story-pick un-pick elw-pick">
    <button type="button" class="dr-trigger story-pick-trigger is-picked" aria-haspopup="dialog" :aria-expanded="tf(open)" @click="open = !open">
      <AppIcon name="arrows-right-left" class="icon dr-icon" />
      <span class="dr-text">{{ label }}</span>
      <AppIcon name="chevron-down" class="icon icon-sm dr-chev" />
    </button>
    <div class="dr-pop story-pick-pop" role="dialog" :aria-label="t('elw.pick.button')" :hidden="!open">
      <div v-if="open" class="story-pick-main">
        <p class="story-pick-head">{{ t('elw.pick.parties') }}</p>
        <ul class="story-pick-outlets">
          <li v-for="p in parties" :key="p.key">
            <button type="button" class="story-pick-outlet" :aria-pressed="tf(picked.has(p.key))" @click="toggle(p.key)">
              <i class="story-pick-check" :style="{ '--c': elwColor(p.key) }" /><span class="story-pick-name">{{ t(`elw.party.${p.key}`) }}</span>
            </button>
          </li>
        </ul>
        <p class="story-pick-head">{{ t('elw.pick.companies') }}</p>
        <ul class="story-pick-outlets">
          <li v-for="c in companies" :key="c">
            <button type="button" class="story-pick-outlet" :aria-pressed="tf(houses.has(c))" @click="toggleHouse(c)">
              <i class="story-pick-check" :style="{ '--c': 'var(--ink)' }" /><span class="story-pick-name">{{ c }}</span>
            </button>
          </li>
        </ul>
        <div class="story-pick-foot">
          <span>{{ t('elw.pick.hint') }}</span>
          <button type="button" class="button story-pick-clear" :disabled="!picked.size && !houses.size" @click="picked = new Set(); houses = new Set()">{{ t('elw.pick.clear') }}</button>
        </div>
      </div>
    </div>
  </div>
</template>
