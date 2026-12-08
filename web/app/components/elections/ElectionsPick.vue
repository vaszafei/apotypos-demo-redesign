<script setup lang="ts">
// The parties to follow, one or more: every chart of Εκλογές shows only them, each in its own color. It opens as the picker of the speeches does (assets/date-range.css).
defineProps<{ parties: { key: string, n: number }[] }>()
const picked = defineModel<Set<string>>({ required: true })
const { t } = useI18n()
const open = ref(false)
const toggle = (key: string) => {
  const next = new Set(picked.value)
  if (!next.delete(key)) next.add(key)
  picked.value = next
}
const label = computed(() => (picked.value.size === 1 ? t(`elw.party.${[...picked.value][0]}`) : picked.value.size ? t('elw.pick.count', { n: fmtInt(picked.value.size) }) : t('elw.pick.button')))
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
        <div class="story-pick-foot">
          <span>{{ t('elw.pick.hint') }}</span>
          <button type="button" class="button story-pick-clear" :disabled="!picked.size" @click="picked = new Set()">{{ t('elw.pick.clear') }}</button>
        </div>
      </div>
    </div>
  </div>
</template>
