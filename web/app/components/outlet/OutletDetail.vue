<script setup lang="ts">
import { useWindowSize } from '@vueuse/core'
import type { MmeData } from '~/types/mme'
import type { StoriesData } from '~/types/stories'
import type { StoryDetailData } from '~/types/story-detail'
import type { Series, TopicRow } from '~/types/topics'
import type { GroupsData, MediaDaily } from '~/utils/groups'
import { PERSON_KEYS, personHref } from '~/utils/people'
import { themeSlots } from '~/utils/plegma/plegma-world'
import { athensMidnight } from '~/utils/plegma/plegma-branches'
import { arriveOutletTravel, offerOutletTravel, withdrawOutletTravel } from '~/utils/plegma/outlet-travel'
import type { PeerTravel, TravelPoint } from '~/utils/plegma/outlet-travel'
import type { PlegmaDayTheme } from '~/utils/plegma/plegma-day'
import type { DayOutlet, DayRing } from '~/components/plegma/PlegmaDayWeb.vue'

// The outlet on the Plegma: the title card with the facts of the outlet and the tabs, under it the web first (the outlet at the center, its largest stories around it in the color of
// their theme, and for each story the days the outlet wrote it: the stage draws it), then the cards of the tab, and in the last column the latest list of the tab (articles, topics or
// stories; Πρόσωπα has none). Επισκόπηση and Πρόσωπα have a chart under the web and the cards.
// The outlets of ΜΜΕ & πρόσωπα (the Greek set) also have the profile cards of outlet-v2.html; the others have the cards of the groups file.
interface OutletSample { name: string, slug: string, headlines: { title: string, url: string }[] }
interface HomeOutlets { outlets: { name: string, daily: number[] }[], issues: StoriesData['issues'], issueDaily: (number | null)[][] }
const props = defineProps<{ slug: string }>()
const { t } = useI18n()
const plegma = usePlegmaStore()
const media = useFixtureLazy<MediaDaily>('media', { required: ['dates', 'outlets', 'outletDaily', 'issues'], isEmpty: b => b.outlets.length === 0 })
const home = useFixtureLazy<HomeOutlets>('home', { required: ['outlets', 'issues', 'issueDaily'], isEmpty: b => b.outlets.length === 0 })
const list = useFixtureLazy<StoriesData>('stories', { required: ['issues', 'stories'], isEmpty: b => b.stories.length === 0 })
const detail = useFixtureLazy<StoryDetailData>('storyDetail', { required: ['outlets', 'stories'], isEmpty: b => b.stories.length === 0 })
const groupsData = useFixtureLazy<GroupsData>('groups', { required: ['groups'], isEmpty: b => b.groups.length === 0 })
// The profile cards and the sample headlines are extras: the page is drawn without them when they fail, as the static page.
const mme = useFixtureLazy<MmeData>('mme', { required: ['sets'], isEmpty: b => Object.keys(b.sets).length === 0 })
const sample = useFixtureLazy<OutletSample>('outlet', { required: ['rows'] })
const fixtures = [media, home, list, detail, groupsData]
const loading = computed(() => [...fixtures, mme, sample].some(f => f.status.value === 'loading'))
const problem = computed(() => fixtures.map(f => f.status.value).find(s => s !== 'ready'))
const retry = () => fixtures.forEach(f => f.refresh())

const colorOfGroup = computed(() => groupColors(groupsData.data.value?.groups ?? []))
const groupColor = (g: string | null) => (g && colorOfGroup.value.get(g)) || NO_GROUP
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)

// null when the slug is not one of the outlets (the 404 page).
const model = computed(() => {
  const m = media.data.value
  const l = list.data.value
  const dd = detail.data.value
  const g = groupsData.data.value
  const h = home.data.value
  if (!m || !l || !dd || !g || !h || problem.value) return null
  const k = m.outlets.findIndex(o => o.slug === props.slug)
  if (k < 0) return null
  const outlet = m.outlets[k]!
  const kd = dd.outlets.findIndex(o => o.slug === props.slug)
  const last = m.dates.length - 1
  // Collected articles per day.
  const collected = h.outlets.find(o => o.name === outlet.name)!.daily
  const stories = outletStories(l, dd, kd, last)
  const group = outlet.group
  const record = group ? g.groups.find(x => x.name === group) ?? null : null
  const writes = outletWrites(g, m, k, props.slug)
  const topics = stories.topicShares.map(r => ({ ...r, label: topicName(r.issue) }))
  return {
    m, l, dd, g, k, kd, last, outlet, group, record, collected, collectedTotal: sum(collected), writes, topics,
    ...stories
  }
})

// The profile of ΜΜΕ & πρόσωπα, for an outlet of its Greek set. The sums are for its whole window.
const mset = computed(() => mme.data.value?.sets.gr ?? null)
const mk = computed(() => mset.value?.outlets.findIndex(o => o.slug === props.slug) ?? -1)
const P = computed(() => (mset.value && mk.value >= 0 ? mmeProfile(mset.value) : null))
const live = computed(() => (P.value ? { set: mset.value!, P: P.value, k: mk.value } : null))
const liveHeadlines = computed(() => (live.value ? headlinesOf(live.value.set, mk.value) : []))
const sampleHeadlines = computed(() => (sample.data.value?.slug === props.slug ? sample.data.value.headlines : []))


// The cards of the tab in up to two columns, the latest list in the last column and the chart under them (null: none). The cards of the profile are for the outlets of ΜΜΕ & πρόσωπα only (live).
// The card under the web is the outlet over time and turns with the tab: the articles per day as bars (Επισκόπηση), the lines of its topics (Θέματα), the lines of its stories (Ιστορίες), the
// mentions of each person (Πρόσωπα). Επισκόπηση: the stance towards the government, the similarity with the other outlets of its group, the latest articles. Θέματα: the stance by topic, the latest topics.
// Ιστορίες: the big stories it did not run and the ones it pushes, its latest stories. Πρόσωπα: the people it mentions and how it portrays them.
// An outlet without the profile has no Πρόσωπα, and in Θέματα and Ιστορίες only what the stories file can give.
type CardId = 'stance' | 'similar' | 'stanceTopic' | 'portrayal' | 'skip' | 'push' | 'voices'
type TabId = 'overview' | 'topics' | 'stories' | 'people'
type LatestId = 'articles' | 'topics' | 'stories'
interface TabSpec { columns: CardId[][], latest: LatestId | null, under: 'bars' | 'topics' | 'stories' | 'mentions' }
const SPECS: Record<TabId, { live: TabSpec, plain: TabSpec }> = {
  overview: analysedShown
    ? { live: { columns: [['stance', 'similar']], latest: 'articles', under: 'bars' }, plain: { columns: [['stance', 'similar']], latest: 'articles', under: 'bars' } }
    // Without the Aug–Sep set only the similarity is of the window; the latest articles are a sample of Aug–Sep.
    : { live: { columns: [['similar']], latest: null, under: 'bars' }, plain: { columns: [['similar']], latest: null, under: 'bars' } },
  topics: { live: { columns: [['stanceTopic']], latest: 'topics', under: 'topics' }, plain: { columns: [], latest: 'topics', under: 'topics' } },
  stories: { live: { columns: [['skip'], ['push']], latest: 'stories', under: 'stories' }, plain: { columns: [], latest: 'stories', under: 'stories' } },
  people: { live: { columns: [['voices'], ['portrayal']], latest: null, under: 'mentions' }, plain: { columns: [], latest: null, under: 'bars' } }
}
// Two tabs, as the two screens of Μέσα for this outlet alone: Θέματα (the lanes of its topics, components/topic/TopicLanes.vue) and Ιστορίες (the lanes of its stories, drawn by the stage).
const tab = ref<TabId>('topics')
const spec = computed(() => SPECS[tab.value][live.value ? 'live' : 'plain'])
const tabs = computed(() => (['topics', 'stories'] as TabId[]).map(value => ({ value, label: t(`mme.o.tab.${value}`) })))

// A slug that is not an outlet has the name of the section, as the static page.
const named = computed(() => (model.value ? model.value.outlet.name : !loading.value && !problem.value ? t('nav.media') : null))
provideDetailTitle(() => named.value)
useHead({ title: () => (named.value ? `${named.value} · ${t('site.name')}` : undefined) })

// The period of the page: the days with articles of the outlet (the picker has no other days, and «all», the default, is from its first to its last), or the period that was picked. Everything that is
// told by day (the web, the latest lists and the charts) follows it; the cards of the profile are for the whole window of ΜΜΕ & πρόσωπα.
const spanDays = computed(() => {
  const c = model.value?.collected ?? []
  return { a: Math.max(0, c.findIndex(v => v > 0)), b: Math.max(0, c.reduce((at, v, i) => (v > 0 ? i : at), -1)) }
})
const allDates = computed(() => (model.value ? model.value.m.dates.slice(spanDays.value.a, spanDays.value.b + 1) : []))
const picked = ref<{ from: string, to: string } | null>(null)
watch(() => props.slug, () => { picked.value = null })
// As Μέσα › Ιστορίες opens on its last week, Θέματα opens on the last 7 days of the outlet; the line under the lanes moves the window (OutletTimeNav.vue), there is no date picker.
const WEEK = 7
watch(allDates, (d) => { if (!picked.value && d.length) picked.value = { from: d[Math.max(0, d.length - WEEK)]!, to: d[d.length - 1]! } }, { immediate: true })
// The line under the lanes is the overview of Ιστορίες: the articles of the outlet in its stories, in 3-hour bins lightly smoothed, over the days of the page.
const NAV_STEP = 180
const navBins = computed(() => {
  const l = storyLanes.value
  const d = allDates.value
  if (!l || !d.length) return []
  const day = (s: string) => Date.parse(`${s}T12:00:00Z`) / 60000
  const t0 = athensMidnight(day(d[0]!))
  const t1 = athensMidnight(athensMidnight(day(d.at(-1)!)) + 1440 + 720)
  const raw = new Float32Array(Math.ceil((t1 - t0) / NAV_STEP))
  for (const s of l.stories) for (let j = 0; j < s.t.length; j++) { const b = Math.floor((s.t[j]! - t0) / NAV_STEP); if (b >= 0 && b < raw.length) raw[b]! += s.w?.[j] ?? 1 }
  return Array.from(raw, (v, b) => ((raw[b - 1] ?? v) + 2 * v + (raw[b + 1] ?? v)) / 4)
})
const navFrom = computed(() => Math.max(0, allDates.value.indexOf(view.value.from)))
const navTo = computed(() => Math.max(navFrom.value, allDates.value.indexOf(view.value.to)))
const navTo_ = (a: number, b: number) => { picked.value = { from: allDates.value[a]!, to: allDates.value[b]! } }
const view = computed(() => {
  const d = allDates.value
  const p = picked.value
  const ok = p && d.includes(p.from) && d.includes(p.to)
  return { from: ok ? p.from : d[0] ?? '', to: ok ? p.to : d[d.length - 1] ?? '' }
})
const i0 = computed(() => Math.max(0, model.value?.m.dates.indexOf(view.value.from) ?? 0))
const i1 = computed(() => Math.max(i0.value, model.value?.m.dates.indexOf(view.value.to) ?? 0))
const inPeriod = (days: number[]) => sum(days.slice(i0.value, i1.value + 1))
// The other outlets of its group with the similarity (the stories they share over the stories of either), for the whole window.
const hoverPeer = ref<string | null>(null)
// The move to another outlet of the group goes along the line to its row (utils/plegma/outlet-travel.ts): this page offers the line while the web of Επισκόπηση is shown, and its own web arrives along
// the line when the move came here.
const peerLinks = ref<{ lineOf: (i: number) => { c: TravelPoint, q: TravelPoint, e: TravelPoint } | null }>()
const mapWeb = ref<HTMLElement>()
const mapCell = ref<HTMLElement>()
// Θέματα: a lane for each topic of the outlet, as thick as its articles each day (the stories of the topic are the nodes, of this outlet's articles only).
const topicRows = computed<TopicRow[]>(() => {
  const m = model.value
  if (!m) return []
  return [...m.topicDays].filter(([k]) => !m.l.issues[k]?.catchAll)
    .map(([k, days]) => ({ k, issue: m.l.issues[k]! as TopicRow['issue'], daily: days, count: sum(days.slice(i0.value, i1.value + 1)), change: null }))
    .filter(r => r.count > 0)
})
// Ιστορίες: the lanes of Μέσα › Ιστορίες with the stories this outlet wrote and its articles only, opening on the last week.
const laneStories = computed(() => list.data.value?.stories)
const mine = computed(() => (only.value === undefined ? null : storyStats.value?.[only.value] ?? null))
// The stories the outlet wrote (its articles in the stories of the database are at least one).
const covered = computed(() => storyLanes.value?.stories.length ?? 0)
const ringTopics = computed(() => topicRows.value.map(r => ({ k: r.k, name: topicName(r.issue), n: r.count })))
const ringAll = computed(() => { const g = model.value?.g; return g ? [...g.groups.flatMap(x => x.outlets), ...(g.ungrouped ?? [])].map(o => ({ name: o.name, collected: o.collected })) : [] })
const ringSources = computed(() => {
  const d = detail.data.value
  return d && mine.value?.from ? [...mine.value.from].map(([o, n]) => ({ o, name: d.outlets[o]!.name, group: d.outlets[o]!.group ?? null, n, color: groupColor(d.outlets[o]!.group ?? null) })) : []
})
const only = computed(() => (model.value && model.value.kd >= 0 ? model.value.kd : undefined))
const storyLanes = useStoryLanes(laneStories, detail.data, groupsData.data, { open: 7 }, only)
const { by: storyStats, stories: storyTotal, mine: focusStories } = useGroupStories(() => detail.data.value?.outlets.length ?? 0, only)
onMounted(() => watch([storyLanes, tab], ([l, tb]) => plegma.setThemeLanes(tb === 'stories' ? l : null), { immediate: true }))
onBeforeUnmount(() => { if (plegma.themeLanes === storyLanes.value) plegma.setThemeLanes(null) })
// What a ring is pointed at (its stories): the lanes of Ιστορίες light them on the stage, those of Θέματα as TopicLanes does.
const litStories = ref<Set<number> | null>(null)
watch([litStories, tab], ([ids, tb]) => plegma.setHighlight(tb === 'stories' && ids ? { lanes: ids } : null))
watch(tab, () => { litStories.value = null })
onBeforeUnmount(() => plegma.setHighlight(null))
const issueOfStory = computed(() => new Map((list.data.value?.stories ?? []).map(s => [s.id, s.issue])))
const offerLine = (slug: string): PeerTravel | null => {
  const i = groupSimilar.value.findIndex(r => r.slug === slug)
  const line = i >= 0 && tab.value === 'overview' ? peerLinks.value?.lineOf(i) : null
  const canvas = mapWeb.value?.querySelector<HTMLCanvasElement>('.outlet-article-web canvas')
  return line && canvas && model.value ? { ...line, canvas, color: groupColor(model.value.group) } : null
}
onMounted(() => offerOutletTravel(offerLine))
onBeforeUnmount(() => withdrawOutletTravel(offerLine))
const stopArrive = watch(mapWeb, (el) => { if (!el) return; arriveOutletTravel(props.slug, el); stopArrive() })
// When the card of the similarity arrives (its order in its column, as the template gives it): the lines to its rows come in with it.
const similarOrder = computed(() => { for (const ids of spec.value.columns) { const r = ids.indexOf('similar'); if (r >= 0) return r + 1 } return 0 })
const orbit = ref<HTMLElement>()
usePlegmaRegion(orbit, mapCell, { fill: () => true })
const groupSimilar = computed(() => (model.value ? relatedOutlets(model.value.dd, model.value.kd, props.slug, model.value.group, model.value.record).related.filter(r => r.same) : []))
const startedHere = computed(() => (model.value ? model.value.mine.filter(r => r.story && r.first >= i0.value && r.first <= i1.value) : []))
const latestStories = computed(() => (model.value ? latestStoriesOf(model.value.mine, i0.value, i1.value) : []))
const latestRows = computed(() => latestStories.value.map(r => ({ id: r.story!.id, name: storyName(r.story!), value: fmtInt(r.n), issue: r.story!.issue, theme: topicName(model.value!.l.issues[r.story!.issue]!) })))

// The stage is only the dim world behind the page. The web of each tab is drawn in the map cell, as the pages of Μέσα do: Επισκόπηση the articles of the outlet with the ring of its stance, Θέματα and
// Ιστορίες the web of Μέσα › Θέματα and Μέσα › Ιστορίες (PlegmaDayWeb) with the stories of this outlet, Πρόσωπα the people it quotes.
const slots = computed(() => (home.data.value ? themeSlots(home.data.value) : new Map<number, number>()))
onMounted(() => plegma.setHomeDim(true))
onBeforeUnmount(() => { plegma.setHomeDim(false); plegma.setHoverStory(null) })
const groupSlot = computed(() => (model.value ? slotOfColor(groupColor(model.value.group)) : 0))
const themeOptions = computed(() => ({
  groupSlot: groupSlot.value, slotOf: (issue: number) => slots.value.get(issue) ?? 0, nameOf: (issue: number) => topicName(model.value!.l.issues[issue]!), storyName
}))
const periodArticles = computed(() => (model.value ? inPeriod(model.value.collected) : 0))
const webThemes = computed(() => (model.value ? outletThemes(model.value.mine, model.value.l.issues, i0.value, i1.value, { ...themeOptions.value, maxThemes: 8, perTheme: 3, skipCatchAll: true }) : []))
const themeRing = computed<DayRing[]>(() => webThemes.value.map(th => ({ issue: th.issue, name: th.name, slot: th.slot, n: th.n })))
const webStoryThemes = computed(() => (model.value ? outletThemes(model.value.mine, model.value.l.issues, i0.value, i1.value, { ...themeOptions.value, maxThemes: 8, maxStories: 14 }) : []))
// The ring of the web of the stories: an arc for each theme of the stories shown (the stories are the outlet's own, so the ring is not the outlets).
const storyRing = computed<DayOutlet[]>(() => webStoryThemes.value.map(th => ({ name: th.name, slot: th.slot, n: th.n, group: null })))
// The people the outlet quotes in the period: the days of the set of ΜΜΕ & πρόσωπα are its own (mmeRange).
const mmeRange = computed(() => {
  const l = live.value
  if (!l) return null
  const lo = l.set.dates.findIndex(d => d >= view.value.from)
  const hi = l.set.dates.reduce((at, d, i) => (d <= view.value.to ? i : at), -1)
  return lo >= 0 && hi >= lo ? { lo, hi } : null
})
const personRows = computed(() => {
  const l = live.value
  const r = mmeRange.value
  if (!l || !r) return []
  return mentionsOf(l.set, l.k).map(x => ({ ...x, n: sum(x.values.slice(r.lo, r.hi + 1)) })).filter(x => x.n > 0).sort((a, b) => b.n - a.n)
})
const personThemes = computed<PlegmaDayTheme[]>(() => {
  const most = Math.max(1, ...personRows.value.map(r => r.n))
  return personRows.value.map((r, i) => ({ issue: r.j, name: r.p.name, slot: i < 8 ? i + 1 : 0, n: r.n, stories: [], rest: Math.max(1, Math.round(14 * Math.sqrt(r.n / most))) }))
})
const personRing = computed<DayRing[]>(() => personThemes.value.map(th => ({ issue: th.issue, name: th.name, slot: th.slot, n: th.n })))
const openPerson = (j: number) => {
  const key = PERSON_KEYS[personRows.value.find(r => r.j === j)?.p.name ?? '']
  if (key) navigateTo(personHref(key))
}
const mapNote = computed(() => {
  if (tab.value === 'overview') {
    const n = Math.ceil(periodArticles.value / Math.max(1, Math.min(periodArticles.value, 250)))
    const key = analysedShown ? 'overview' : 'overviewBare'
    return n > 1 ? t(`outlet.web.note.${key}`, { n: fmtInt(n) }) : t(`outlet.web.note.${key}1`)
  }
  return t(`outlet.web.note.${tab.value}`)
})

// The outlet over time: its articles each day as bars, its largest topics or stories as lines (OutletTimeLines), and the quotes of each person each day (Πρόσωπα).
const { height: windowHeight } = useWindowSize()
const tall = computed(() => Math.round(Math.min(300, Math.max(110, windowHeight.value * 0.2))))
const bars = computed(() => {
  const m = model.value
  if (!m) return null
  return { dates: m.m.dates.slice(i0.value, i1.value + 1), series: [{ name: m.outlet.name, color: m.group ? groupColor(m.group) : 'var(--ink)', values: m.collected.slice(i0.value, i1.value + 1) as (number | null)[] }] }
})
const barTip = (i: number) => t('story.daily.tip', { date: fmtDate(bars.value!.dates[i]!), n: fmtInt(bars.value!.series[0]!.values[i] ?? 0) })
const latestTopicRows = computed(() => (model.value ? latestTopics(model.value.topicDays, model.value.l.issues, i0.value, i1.value) : []))
// The quotes of each person in the period (the set of ΜΜΕ & πρόσωπα has its own days), from the first day with a quote to the last.
const mentions = computed(() => {
  const l = live.value
  const r = mmeRange.value
  if (!l || !r) return { dates: [] as string[], series: [] as Series[] }
  const rows = personRows.value.map(x => ({ ...x, values: x.values.slice(r.lo, r.hi + 1) })).slice(0, OUTLET_LINES)
  const span = dataSpan(rows)
  if (!span) return { dates: [] as string[], series: [] as Series[] }
  return {
    dates: l.set.dates.slice(r.lo, r.hi + 1).slice(span[0], span[1] + 1),
    series: rows.map((x, i) => ({ key: PERSON_KEYS[x.p.name] ?? String(x.j), name: x.p.name, color: `var(--cat-${i + 1})`, values: x.values.slice(span[0], span[1] + 1) })) as Series[]
  }
})
const headlinesShown = computed(() => liveHeadlines.value.filter(x => String(x[0]) >= view.value.from && String(x[0]) <= view.value.to))
</script>

<template>
  <template v-if="loading" />
  <div v-else-if="problem === 'error'" class="error-state" role="alert" data-state="error">
    <AppIcon name="exclamation-triangle" />
    <p style="margin: 0">{{ t('state.failed') }}</p>
    <button type="button" class="button" @click="retry"><AppIcon name="arrow-path" class="icon icon-sm" />{{ t('state.retry') }}</button>
  </div>
  <div v-else-if="problem" class="dash-grid">
    <section class="dcard c-12"><div class="empty-state" data-state="empty"><AppIcon name="inbox" /><p style="margin: 0">{{ t('topics2.empty') }}</p></div></section>
  </div>
  <ErrorPage v-else-if="!model" :status="404" />
  <div v-else ref="orbit" class="plegma-orbit is-outlet lanes-tabs" :class="[`tab-${tab}`, { 'is-in': plegma.landed, 'is-leaving': plegma.leaving }]">
    <div class="plegma-title entity-grid">
      <EntityTitle :kind="t('hero.kind.outlet')" :title="model.outlet.name">
        <template #meta>{{ t('entity.fact.group') }}: <EntityLink v-if="model.group && model.record?.slug" type="group" :to="groupPageHref(model.record.slug)">{{ model.group }}</EntityLink><template v-else>{{ model.group ?? t('story.nogroup') }}</template></template>
      </EntityTitle>
    </div>
    <SegmentedControl v-model="tab" class="orbit-ring-tabs" :label="t('mme.o.tab.label')" :options="tabs" />

    <div ref="mapCell" class="orbit-map">
      <div v-if="tab === 'topics'" class="outlet-lanes-box">
        <ClientOnly><TopicLanes :rows="topicRows" :dates="model.m.dates" :range="[i0, i1]" :only="only" :lit="litStories">
          <OutletTimeNav :dates="allDates" :bins="navBins" :step="NAV_STEP" :from="navFrom" :to="navTo" :label="t('outlet.nav.label')" @change="navTo_" />
        </TopicLanes></ClientOnly>
      </div>
      <p v-else class="plegma-nodes-note">{{ t('topic.map.note') }}</p>
    </div>

    <div class="orbit-col orbit-right">
      <div class="orbit-subs">
        <div class="orbit-sub">
          <PlegmaOutletViews
            :name="model.outlet.name" :color="groupColor(model.group)" :collected="model.writes.file?.collected ?? 0" :total="model.g.totalCollected" :all="ringAll" :topics="ringTopics"
            :stats="mine" :covered="covered" :story-total="storyTotal" :sources="ringSources" :stories="focusStories" :issue-of="issueOfStory" :tab="tab === 'stories' ? 'stories' : 'topics'" @light="litStories = $event"
          />
        </div>
      </div>
    </div>
  </div>
  <p v-if="problem && problem !== 'loading'" class="proto-note">{{ t('proto.states') }}</p>
</template>
