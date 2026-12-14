<script setup lang="ts">
// Εκλογές › Κοινοβούλιο: the hall of the Vouli, a dot for each deputy in the 300 seats, the groups in wedges from the left to the right. The dot of a minister has a ring.
// The dots keep their identity from one day to the next: a deputy who changes group moves to the wedge of the new group, and a seat with no deputy is hollow.
const props = defineProps<{ sitting: ParSitting[], mps: ParMp[], iso: string, seats: number, focus: string | null, posts?: Record<string, string> }>()
const emit = defineEmits<{ hover: [group: string | null] }>()
const { t } = useI18n()
const tooltip = useTooltipStore()
const { mpTip } = useParliamentTip()
const spots = computed(() => parSeatList(props.seats))
const seatOf = computed(() => new Map(props.sitting.map(s => [s.mp.id, s])))
// Every deputy of the term has a dot: the ones who do not sit on this day shrink to nothing in the middle of the hall.
const people = computed(() => props.mps.map((mp) => {
  const s = seatOf.value.get(mp.id) ?? null
  const spot = s ? spots.value[s.seat] : null
  return { mp, s, x: spot?.x ?? PAR_VIEW.w / 2, y: spot?.y ?? PAR_VIEW.h - 26 }
}))
const dim = (g: string | undefined) => !!props.focus && g !== props.focus
const total = computed(() => props.sitting.length)
const vacant = computed(() => Math.max(0, props.seats - props.sitting.length))
const ministers = computed(() => props.sitting.filter(s => s.post).length)
</script>

<template>
  <svg class="elp-hall" :viewBox="`0 0 ${PAR_VIEW.w} ${PAR_VIEW.h}`" role="img" :aria-label="t('elp.hall')" @pointerleave="tooltip.hide(); emit('hover', null)">
    <g class="elp-seats"><circle v-for="(p, i) in spots" :key="i" :cx="p.x" :cy="p.y" :r="PAR_DOT - 1.2" /></g>
    <g class="elp-mps">
      <g
        v-for="p in people" :key="p.mp.id" class="elp-mp" :class="{ 'is-away': !p.s, 'is-minister': !!p.s?.post, 'is-dim': dim(p.s?.group) }"
        :style="{ transform: `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) scale(${p.s ? 1 : 0})` }"
        @pointerenter="p.s && (tooltip.show(mpTip(p.s, iso, posts), $event), emit('hover', p.s.group))" @pointerleave="tooltip.hide()" @click="p.s && tooltip.pin(mpTip(p.s, iso, posts), $event)"
      >
        <circle class="elp-dot" :r="PAR_DOT" :fill="p.s ? parColor(p.s.group) : 'transparent'" />
        <circle v-if="p.s?.post" class="elp-ring" :r="PAR_DOT + 2.6" />
      </g>
    </g>
    <g class="elp-middle" aria-hidden="true">
      <text class="elp-date" :x="PAR_VIEW.w / 2" :y="PAR_VIEW.h - 98" text-anchor="middle">{{ fmtDate(iso) }}</text>
      <text class="elp-big" :x="PAR_VIEW.w / 2" :y="PAR_VIEW.h - 62" text-anchor="middle">{{ total }}</text>
      <text class="elp-cap" :x="PAR_VIEW.w / 2" :y="PAR_VIEW.h - 42" text-anchor="middle">{{ t('elp.mps') }}</text>
      <text class="elp-cap" :x="PAR_VIEW.w / 2" :y="PAR_VIEW.h - 26" text-anchor="middle">{{ t('elp.ministers', { n: ministers }) }}{{ vacant ? ` · ${t('elp.vacant', { n: vacant })}` : '' }}</text>
    </g>
  </svg>
</template>
