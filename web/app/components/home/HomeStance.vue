<script setup lang="ts">
// Αρχική › «Η επικαιρότητα», under «Θέματα της ημέρας»: the stance toward the government of the analysed articles of the same days, as the stance card of the
// group, outlet and story pages (StanceCard: neutral in the middle, critical to the left, supportive to the right). One row for all the articles, then one per slice
// of the donut, in its order and colours; with a slice picked, that slice against all. Rows by topic only: nothing here ranks the outlets.
// The data is home.weekStance (make-week-fixtures.py): Qwen 3.7 Flash on the 2,797 analysed articles of 17–23 Nov, [critical, neutral, supportive, no role]
// per topic name and day. October has no stance per article, so on its days the card says so.
type Slice = { name: string, color: string, topics: number[] }
type HomeData = { dates: string[], issues: { el: string }[], weekStance?: { dates: string[], topics: Record<string, number[][]> } }
const raw = defineProps<{ from: number, to: number, topics: number[] | null, slices: Slice[] | null }>()
const { t } = useI18n()
const home = useFixtureLazy<HomeData>('home', { required: ['dates', 'issues'], isEmpty: b => b.dates.length === 0 })

// No stance in this data (the 12 Oct – 24 Nov run has none): the card is left out.
// A row needs 20 articles that take a stance (a week of the sample has about 550, a day about 80); with fewer it is left out.
const MIN = 20
const counts = computed(() => {
  const d = home.data.value
  const ws = d?.weekStance
  if (!d || !ws) return null
  const from = Number.isInteger(raw.from) && raw.from >= 0 ? raw.from : raw.to
  const to = Number.isInteger(raw.to) && raw.to >= from ? raw.to : from
  const cols = ws.dates.flatMap((iso, k) => { const i = d.dates.indexOf(iso); return i >= from && i <= to ? [k] : [] })
  if (!cols.length) return null
  const of = (topics: number[]) => {
    const sum = [0, 0, 0, 0]
    for (const k of topics) {
      const row = ws.topics[d.issues[k]?.el ?? '']
      if (row) for (const c of cols) for (let j = 0; j < 4; j++) sum[j]! += row[c]![j]!
    }
    return sum
  }
  const all = [0, 0, 0, 0]
  for (const row of Object.values(ws.topics)) for (const c of cols) for (let j = 0; j < 4; j++) all[j]! += row[c]![j]!
  return { of, all }
})

const rows = computed(() => {
  const c = counts.value
  if (!c) return []
  const allRow = { label: t('entity.stance.all'), color: 'var(--text-primary)', counts: c.all.slice(0, 3) }
  const slices = raw.slices ?? []
  const picked = raw.topics ? slices.find(s => s.topics.join(',') === raw.topics!.join(',')) : null
  if (picked) return [{ label: picked.name, color: picked.color, counts: c.of(picked.topics).slice(0, 3) }, allRow]
  return [allRow, ...slices.map(s => ({ label: s.name, color: s.color, counts: c.of(s.topics).slice(0, 3) }))]
})

const foot = computed(() => {
  const c = counts.value
  if (!c) return null
  const taking = c.all[0]! + c.all[1]! + c.all[2]!
  return t('home.stance.foot', { n: fmtInt(taking), total: fmtInt(taking + c.all[3]!), min: MIN })
})
</script>

<template>
  <StanceCard
    v-if="counts"
    :rows="rows" :foot="foot" :min="MIN" :min-rows="1" legend="bottom"
    :title="t('home.stance.title')" :info="t('home.stance.info')" :none="t('home.stance.none', { min: MIN })"
  />
  <DashCard v-else-if="home.data.value?.weekStance" :title="t('home.stance.title')" :info="t('home.stance.info')">
    <p class="dcard-empty">{{ t('home.stance.onlyWeek') }}</p>
  </DashCard>
</template>
