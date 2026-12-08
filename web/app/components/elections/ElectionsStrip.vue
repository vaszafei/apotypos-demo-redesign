<script setup lang="ts">
// The strip of all the years under a chart of Εκλογές (inside its svg): a tick for each election, a faint one for each poll, and the window on it, which a press or a drag moves.
type Win = ReturnType<typeof useElectionsWindow>
const props = defineProps<{ win: Win, polls: ElwPoll[], elections: ElwElection[], height: number }>()
const w = props.win
const base = computed(() => props.height - ELW_STRIP.top + ELW_STRIP.h)
const years = Array.from({ length: 2027 - 2019 + 1 }, (_, i) => 2019 + i)
const yearX = (yr: number) => w.mx(Date.UTC(yr, 0, 1) / 86400000)
const pollsX = computed(() => props.polls.map(p => w.mx(elwDay(p.to))))
</script>

<template>
  <g class="elw-mini" @pointerdown.stop="w.stripDown" @pointermove="w.stripMove" @pointerup="w.stripUp" @pointercancel="w.stripUp">
    <rect class="elw-mini-hit" :x="w.mx(ELW_FULL.from)" :y="height - ELW_STRIP.top - 6" :width="w.PW.value" :height="ELW_STRIP.h + 12" />
    <line class="elw-mini-base" :x1="w.mx(ELW_FULL.from)" :x2="w.mx(ELW_FULL.to)" :y1="base" :y2="base" />
    <line v-for="(px, i) in pollsX" :key="i" class="elw-mini-poll" :x1="px" :x2="px" :y1="base - 7" :y2="base" />
    <g v-for="yr in years" :key="yr">
      <line class="elw-mini-year" :x1="yearX(yr)" :x2="yearX(yr)" :y1="base" :y2="base + 4" />
      <text class="elw-axis" :x="yearX(yr) + 3" :y="base + 14">{{ yr }}</text>
    </g>
    <line v-for="e in elections" :key="e.id" class="elw-mini-election" :x1="w.mx(elwDay(e.date))" :x2="w.mx(elwDay(e.date))" :y1="height - ELW_STRIP.top" :y2="base" />
    <rect class="elw-mini-window" :x="w.mx(w.view.value.from)" :y="height - ELW_STRIP.top - 2" :width="Math.max(6, w.mx(w.view.value.to) - w.mx(w.view.value.from))" :height="ELW_STRIP.h + 4" rx="3" />
  </g>
</template>
