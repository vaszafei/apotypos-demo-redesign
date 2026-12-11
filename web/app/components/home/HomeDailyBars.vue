<script setup lang="ts">
// Αρχική › «Η επικαιρότητα», under the calendar: the articles of all the outlets for each day as columns (the card «Άρθρα ανά ημέρα» of the prototype's home).
// The picked day is in the accent, the others quiet; a day with no data has no column. A click on a column picks its day, as the calendar does.
// No mean line: October counts all the articles, 17–23 Nov only the analysed sample (about 1 in 6), so one mean of both would mislead.
const props = defineProps<{ dates: string[], totals: (number | null)[] }>()
const day = defineModel<number | null>({ required: true })
const { t } = useI18n()
const tooltip = useTooltipStore()

const max = computed(() => Math.max(1, ...props.totals.map(v => v ?? 0)))
// A label under the first day of each week (Mondays) and the last day.
const label = (i: number) => {
  const d = new Date(`${props.dates[i]}T12:00:00Z`)
  return d.getUTCDay() === 1 || i === props.dates.length - 1 ? fmtDate(props.dates[i]!).replace(/\s*\d{4}$/, '') : ''
}
const show = (i: number, e: PointerEvent) => tooltip.show({ title: fmtDate(props.dates[i]!), rows: [{ label: t('home.pie.articles'), value: props.totals[i] === null ? '–' : fmtInt(props.totals[i]!) }] }, e)
</script>

<template>
  <DashCard :title="t('home.daily.title')" :info="t('home.daily.infoFlow')">
    <div class="daily" role="group" :aria-label="t('home.daily.title')">
      <div class="daily-plot">
        <button v-for="(v, i) in totals" :key="dates[i]" type="button" class="daily-col" :class="{ 'is-on': i === day, 'is-empty': !v }" :disabled="!v" :aria-pressed="i === day" :aria-label="`${fmtDate(dates[i]!)}: ${v ?? '–'}`" @click="day = i" @pointermove="show(i, $event)" @pointerleave="tooltip.hide()">
          <i v-if="v" :style="{ height: `${(v / max) * 100}%` }" />
        </button>
      </div>
      <div class="daily-x" aria-hidden="true"><span v-for="(_, i) in dates" :key="i">{{ label(i) }}</span></div>
    </div>
  </DashCard>
</template>

<style scoped>
.daily-plot { position: relative; display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 2px; height: 150px; align-items: end; border-bottom: 1px solid var(--divider); }
.daily-col { height: 100%; display: flex; align-items: flex-end; padding: 0; border: 0; background: none; cursor: pointer; }
.daily-col:disabled { cursor: default; }
.daily-col i { display: block; width: 100%; border-radius: 3px 3px 0 0; background: color-mix(in srgb, var(--cat-1) 30%, var(--surface-card)); transition: background-color var(--motion-fast); }
.daily-col:hover i { background: color-mix(in srgb, var(--cat-1) 60%, var(--surface-card)); }
.daily-col.is-on i { background: var(--cat-1); }
.daily-col:focus-visible { outline: 2px solid var(--cat-1); outline-offset: 1px; }
.daily-x { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 2px; margin-top: 4px; font-size: 11px; color: var(--text-secondary); }
.daily-x span { white-space: nowrap; overflow: visible; }
.daily-x span:last-child { display: flex; justify-content: flex-end; }
</style>
