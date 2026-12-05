// Αναλύσεις › ΟΗΕ as a screen of the Plegma: the 192 countries of the 81st General Assembly as dots, in the places of its hall and in the arrangements the tabs ask for.
// The numbers are the speeches (data/speeches.json). The seats are not data: the order is the UN's (English alphabetical, the first seat drawn by lot: Morocco), the rows, blocks and aisles are drawn.

export interface UnSpeech {
  vid: string, speaker: string, role: string, country: string, region: string, date: string, seconds: number, words: number, url?: string
  // From utils/un-order.ts: the session of the day, the place in the day, the estimated start (minutes from midnight).
  session?: 'AM' | 'PM', rank?: number, clock?: number
  shares: [string, number][], counts: { claims: number, promises: number, attacks: number }, targets: [string, number][]
  greece: { n: number, tones: Record<string, number>, refers_to: string[] }
}
export interface UnData { rows: UnSpeech[] }
// The video of a speech: the row's own link, else the one of its video id (the data has only the id).
export const unSpeechUrl = (r: Pick<UnSpeech, 'url' | 'vid'>) => r.url || `https://www.youtube.com/watch?v=${r.vid}`
// Two names of one target in the speeches (the model wrote both): they count as one.
const UN_TARGET_ALIAS: Record<string, string> = { 'Western countries': 'Western nations', 'Houthis': 'Houthi militia', 'International Criminal Court': 'ICC', 'United Nations Security Council': 'UN Security Council' }
export const unTargetKey = (key: string) => UN_TARGET_ALIAS[key] ?? key

export const UN_REGIONS = ['North America', 'Europe', 'Middle East', 'Africa', 'Asia-Pacific', 'Latin America & Caribbean'] as const
const REGION_COLOR: Record<string, string> = {
  'North America': 'var(--cat-1)', 'Europe': 'var(--cat-3)', 'Middle East': 'var(--cat-2)', 'Africa': 'var(--cat-4)', 'Asia-Pacific': 'var(--cat-7)', 'Latin America & Caribbean': 'var(--cat-5)'
}
export const unRegionColor = (region: string) => REGION_COLOR[region] ?? 'var(--cat-0)'

// What a tab measures of a speech: the seconds of speech, the attacks, or the words about Greece and Cyprus.
export const unMeasure = (tab: UnTab, r: UnSpeech) => (tab === 'attacks' ? r.counts.attacks : tab === 'greece' ? r.greece.n : r.seconds)

export const UN_ISRAEL_TOPIC = 'Israel–Palestine'
// The topics that have a cluster of their own on the Θέματα tab, in this order; the other countries share the last cluster.
// The lane of a country: the main topic of its speech when it has a lane of its own, else the lane of the others ('*').
export const unTopicKey = (c: { main: string }) => (UN_CLUSTER_TOPICS.includes(c.main) ? c.main : '*')
export const UN_CLUSTER_TOPICS = ['Domestic affairs', 'Russia-Ukraine War', 'UN & its reform', 'Climate Change', '*', 'Artificial Intelligence', UN_ISRAEL_TOPIC]
// A name of a target in the speeches that is another name of a country of the data.
const TARGET_ALIAS: Record<string, string> = { 'Russia': 'Russian Federation', 'United States': 'United States of America', 'Turkey': 'Türkiye' }
// The seat keys of the UN's alphabetical order where it uses the official name.
const SORT_KEY: Record<string, string> = { 'Tanzania': 'United Republic of Tanzania', 'Moldova': 'Republic of Moldova', 'Syria': 'Syrian Arab Republic' }
const OBSERVERS = ['State of Palestine', 'Holy See']
const FIRST_SEAT = 'Morocco'

export interface UnCountry {
  name: string, region: string, speaker: string
  // The day of its speech (yyyymmdd), and the topics of it with their share of the speech.
  date: string, topics: [string, number][]
  session: 'AM' | 'PM', rank: number
  // Seconds of speech, and the minutes of it on the Israel–Palestine topic (the shares of each speech times its seconds).
  seconds: number, israelMinutes: number
  // The topic most of its speeches are about.
  main: string
  // The attacks it made on Israel, and on each other country of the data (to, count).
  attacksOnIsrael: number, attacks: [string, number][]
  // All its attacks (the speeches count them all, the targets keep the five largest) and the target it named most.
  attackTotal: number, topTarget: string
  // Of the attacks named in its targets, those on something that is no country of the hall (opponents, the West, bodies of the UN).
  attackOther: number
  // Its words about Greece and Cyprus: the main tone and which of the two it named. null when it said nothing of them.
  greece: { tone: string, greece: boolean, cyprus: boolean } | null
}

export const unCountries = (rows: UnSpeech[]): UnCountry[] => {
  const by = new Map<string, { c: UnCountry, topics: Map<string, number>, out: Map<string, number>, named: number }>()
  for (const r of rows) {
    let e = by.get(r.country)
    if (!e) {
      e = { c: { name: r.country, region: r.region, speaker: r.speaker, date: r.date, topics: r.shares, session: r.session ?? 'AM', rank: r.rank ?? 0, seconds: 0, israelMinutes: 0, main: '', attacksOnIsrael: 0, attacks: [], attackTotal: 0, topTarget: '', attackOther: 0, greece: null }, topics: new Map(), out: new Map(), named: 0 }
      by.set(r.country, e)
    }
    e.c.seconds += r.seconds
    e.c.israelMinutes += (r.shares.find(s => s[0] === UN_ISRAEL_TOPIC)?.[1] ?? 0) * r.seconds / 60
    const main = r.shares[0]?.[0]
    if (main) e.topics.set(main, (e.topics.get(main) ?? 0) + 1)
    e.c.attackTotal += r.counts.attacks
    e.c.topTarget = TARGET_ALIAS[r.targets[0]?.[0] ?? ''] ?? r.targets[0]?.[0] ?? ''
    for (const [target, n] of r.targets) {
      if (target.includes('Israel')) e.c.attacksOnIsrael += n
      const to = TARGET_ALIAS[target] ?? target
      e.named += n
      if (to !== r.country) e.out.set(to, (e.out.get(to) ?? 0) + n)
    }
    if (r.greece.n > 0) {
      const tone = Object.entries(r.greece.tones).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'neutral'
      e.c.greece = { tone, greece: r.greece.refers_to.includes('Greece'), cyprus: r.greece.refers_to.includes('Cyprus') }
    }
  }
  const names = new Set(by.keys())
  return [...by.values()].map(({ c, topics, out, named }) => ({
    ...c,
    attackOther: named - [...out].filter(([to]) => names.has(to)).reduce((a, [, n]) => a + n, 0),
    israelMinutes: Number(c.israelMinutes.toFixed(2)),
    main: [...topics].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '',
    // Only a target that sits in the hall can be drawn.
    attacks: [...out].filter(([to]) => names.has(to))
  }))
}

// A seeded generator (the same dots in the same places each time).
const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647

// The plan is drawn in a box of UN_BOX; the hall stands at the bottom of it with the rostrum at HALL and the arc 116° wide.
export const UN_BOX = { w: 660, h: 800 }
// What the plan shows of it: the hall and the clusters of the topics stand between y 190 and 720.
export const UN_VIEW = { x: 0, y: 190, w: 660, h: 530 }
// The hall alone starts under its wall; the speakers on their branches are spread over a wider plan.
export const UN_VIEW_HALL = { x: 0, y: 300, w: 660, h: 420 }

export const UN_VIEW_WIDE = { x: 0, y: 190, w: 760, h: 690 }

const HALL = { x: 328, y: 630, half: 58, rows: 7 }
const CLUSTERS = { x: 328, y: 460 }
const rowRadius = (i: number) => 70 + i * 35
const polar = (angle: number, r: number) => [HALL.x + r * Math.sin(angle * Math.PI / 180), HALL.y - r * Math.cos(angle * Math.PI / 180)] as const

export interface UnSeat { x: number, y: number, ix: number, iy: number, angle: number, row: number, block: number }

// The countries in the UN's order: English alphabetical from Morocco, the observers last.
export const unSeatOrder = (countries: UnCountry[]) => {
  const members = countries.filter(c => !OBSERVERS.includes(c.name)).sort((a, b) => (SORT_KEY[a.name] ?? a.name).localeCompare(SORT_KEY[b.name] ?? b.name, 'en'))
  const first = members.findIndex(c => c.name === FIRST_SEAT)
  return [...members.slice(Math.max(first, 0)), ...members.slice(0, Math.max(first, 0)), ...countries.filter(c => OBSERVERS.includes(c.name))]
}

// 7 rows, a row has as many seats as its length gives it, rows are filled from the right of the President to the left; 3 blocks with two aisles.
export const unSeats = (countries: UnCountry[]) => {
  const seq = unSeatOrder(countries)
  const rnd = seeded(11)
  const total = [0, 1, 2, 3, 4, 5, 6].map(rowRadius).reduce((a, b) => a + b, 0)
  const seats = new Map<string, UnSeat>()
  const GAP = 6
  const usable = 2 * HALL.half - 2 * GAP
  let left = seq.length
  let index = 0
  for (let i = 0; i < HALL.rows; i++) {
    const n = i === HALL.rows - 1 ? left : Math.round(seq.length * rowRadius(i) / total)
    left -= n
    for (let k = 0; k < n; k++) {
      const u = n === 1 ? 0.5 : k / (n - 1)
      const angle = HALL.half - (u * usable + (u > 1 / 3 ? GAP : 0) + (u > 2 / 3 ? GAP : 0))
      const [x, y] = polar(angle, rowRadius(i))
      seats.set(seq[index++]!.name, { x: x + (rnd() - 0.5) * 5, y: y + (rnd() - 0.5) * 5, ix: x, iy: y, angle, row: i, block: u > 2 / 3 ? 2 : u > 1 / 3 ? 1 : 0 })
    }
  }
  return seats
}

// The lines of the empty hall: the rows of each block as arcs, the outer wall and the rostrum.
export const unHallLines = (seats: Map<string, UnSeat>) => {
  const arcs: string[] = []
  const byBlock = new Map<string, UnSeat[]>()
  for (const s of seats.values()) {
    const key = `${s.row}:${s.block}`
    byBlock.set(key, [...(byBlock.get(key) ?? []), s])
  }
  for (const [key, list] of byBlock) {
    if (list.length < 2) continue
    const row = Number(key.split(':')[0])
    const sorted = list.slice().sort((a, b) => a.angle - b.angle)
    const a = sorted[0]!
    const z = sorted[sorted.length - 1]!
    arcs.push(`M${a.ix} ${a.iy} A${rowRadius(row)} ${rowRadius(row)} 0 0 1 ${z.ix} ${z.iy}`)
  }
  const R = rowRadius(6) + 30
  const [x0, y0] = polar(-HALL.half - 5, R)
  const [x1, y1] = polar(HALL.half + 5, R)
  return { arcs, wall: `M${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1}`, rostrum: { x: HALL.x, y: HALL.y } }
}

export type UnTab = 'speakers' | 'hall' | 'themes' | 'branches' | 'attacks' | 'greece'
export type UnAttackBy = 'target' | 'region'
export interface UnPlace { x: number, y: number, r?: number, o?: number }
export interface UnEdge { d: string, w: number, color: string, o: number, country?: string, to?: string, region?: string }
export interface UnLabel { x: number, y: number, text: string, small?: boolean, anchor?: 'start' | 'middle' | 'end', region?: string, topic?: string }
// A node of a layout that is no country (the assembly, a region): drawn as a dot of its own, not interactive.
export interface UnNode { x: number, y: number, r: number, color: string, country?: string, topic?: string }
export interface UnLayout { pos: Map<string, UnPlace>, edges: UnEdge[], labels: UnLabel[], hall: boolean, nodes?: UnNode[], view?: { x: number, y: number, w: number, h: number } }

// A dot is 2.6 px and grows with its speaking time (square root), or on the Israel–Palestine view with its minutes on the topic.
export const unRadius = (c: UnCountry, topic: boolean, maxMinutes: number) =>
  topic ? (c.israelMinutes > 0 ? 2.6 + Math.sqrt(c.israelMinutes / maxMinutes) * 8 : 1.8) : 2.6 + Math.sqrt(c.seconds / 60) * 0.6
export const unOpacity = (c: UnCountry, topic: boolean) => (topic ? (c.israelMinutes > 0 ? 0.9 : 0.22) : 0.85)

const curve = (a: { x: number, y: number }, b: { x: number, y: number }, pull: { x: number, y: number }) => {
  const mx = (a.x + b.x) / 2
  const my = (a.y + b.y) / 2
  return `M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${(mx + (pull.x - mx) * 0.55).toFixed(1)} ${(my + (pull.y - my) * 0.55).toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`
}
// The curves of a hall go up to the middle of the floor, so they cross over the seats and not along the rows.
const PULL = { x: HALL.x, y: HALL.y - 190 }
const GREECE_PULL = { x: HALL.x, y: HALL.y - 150 }
const TONE_COLOR: Record<string, string> = { hostile: 'var(--stance-critical)', critical: 'var(--stance-critical)', neutral: 'var(--bar-muted)', conciliatory: 'var(--stance-supportive)', supportive: 'var(--stance-supportive)' }

export interface UnLayoutInput {
  countries: UnCountry[]
  seats: Map<string, UnSeat>
  // The name of a country, or of a cluster key, as the page shows it.
  nameOf: (country: string) => string
  clusterName: (key: string) => string
  // The word of the first seat, shown by its label.
  firstSeat: string
  // The grouping of the repeat attackers on the attacks tab, and the name of a group.
  attackBy?: UnAttackBy
  groupName?: (key: string) => string
  dayName?: (date: string) => string
  // The hall of the page of the speeches, turned a quarter: the layouts stay in its plan, so a tab changes the dots without changing the view.
  stage?: boolean
}

const hallPos = (seats: Map<string, UnSeat>) => new Map<string, UnPlace>([...seats].map(([name, s]) => [name, { x: s.x, y: s.y }]))
const seatOf = (seats: Map<string, UnSeat>, name: string) => seats.get(name)!

export const unHallLayout = (i: UnLayoutInput): UnLayout => {
  const labels: UnLabel[] = []
  for (const name of ['Morocco', 'Greece', 'Israel', 'United States of America']) {
    const s = i.seats.get(name)
    if (s) labels.push({ x: s.x + 8, y: s.y + 4, text: name === 'Morocco' ? `${i.nameOf(name)} · ${i.firstSeat}` : i.nameOf(name) })
  }
  return { pos: hallPos(i.seats), edges: [], labels, hall: true }
}

// The speakers at the left and the topics at the right: the speakers stand in a line in the order they spoke (a day after a day, the morning before the afternoon), each topic is a node at the right, and a curve
// goes from a speaker to every topic of its speech, as thick as the minutes it gave to the topic. The largest topics are named, the others share the last node.
export const UN_TOPIC_NODES = 12
export const unSpeakersLayout = (i: UnLayoutInput): UnLayout => {
  const total = new Map<string, number>()
  for (const c of i.countries) for (const [k, sh] of c.topics) total.set(k, (total.get(k) ?? 0) + sh * c.seconds / 60)
  const top = [...total].sort((a, b) => b[1] - a[1]).slice(0, UN_TOPIC_NODES).map(t => t[0])
  const keyOf = (k: string) => (top.includes(k) ? k : '*')
  const keys = [...top, '*']
  const minutes = new Map(keys.map(k => [k, 0]))
  for (const [k, m] of total) minutes.set(keyOf(k), minutes.get(keyOf(k))! + m)
  const sum = [...minutes.values()].reduce((a, b) => a + b, 0)
  const ordered = i.countries.slice().sort((a, b) => a.date.localeCompare(b.date) || (a.session === b.session ? 0 : a.session === 'AM' ? -1 : 1) || a.rank - b.rank)
  const TOP = 236
  const BOTTOM = 846
  const SX = 150
  const TX = 500
  const GAP = 9
  const days = [...new Set(ordered.map(c => c.date))]
  const pitch = (BOTTOM - TOP - GAP * (days.length - 1)) / Math.max(1, ordered.length - 1)
  const pos = new Map<string, UnPlace>()
  const labels: UnLabel[] = []
  const edges: UnEdge[] = []
  const nodes: UnNode[] = []
  let y = TOP
  let day = ''
  let dayTop = TOP
  const dayLabel = (d: string, from: number, to: number) => labels.push({ x: SX - 40, y: (from + to) / 2 + 3.5, text: i.dayName?.(d) ?? d, small: true, anchor: 'end' })
  ordered.forEach((c, k) => {
    if (c.date !== day) {
      if (day) { dayLabel(day, dayTop, y - pitch); y += GAP }
      day = c.date
      dayTop = y
    }
    pos.set(c.name, { x: SX, y, r: 0.9 + Math.sqrt(c.seconds / 60) * 0.12, o: 0.95 })
    y += pitch
    if (k === ordered.length - 1) dayLabel(day, dayTop, y - pitch)
  })
  // The nodes of the topics, from the largest, spaced down the right side.
  const tys = new Map<string, number>()
  keys.slice().sort((a, b) => minutes.get(b)! - minutes.get(a)!).forEach((k, j, all) => {
    const ty = TOP + 14 + j * ((BOTTOM - TOP - 28) / Math.max(1, all.length - 1))
    tys.set(k, ty)
    nodes.push({ x: TX, y: ty, r: 2.5 + Math.sqrt(minutes.get(k)! / sum) * 14, color: 'var(--ink)' })
    labels.push({ x: TX + 14, y: ty + 4, text: `${i.clusterName(k)} · ${Math.round(100 * minutes.get(k)! / sum)}%`, small: true, anchor: 'start' })
  })
  const bez = (a: { x: number, y: number }, b: { x: number, y: number }) => { const m = (a.x + b.x) / 2; return `M${a.x} ${a.y.toFixed(1)} C${m} ${a.y.toFixed(1)} ${m} ${b.y.toFixed(1)} ${b.x} ${b.y.toFixed(1)}` }
  for (const c of ordered) {
    const a = pos.get(c.name)!
    const by = new Map<string, number>()
    for (const [k, sh] of c.topics) by.set(keyOf(k), (by.get(keyOf(k)) ?? 0) + sh * c.seconds / 60)
    for (const [k, m] of by) edges.push({ d: bez(a, { x: TX, y: tys.get(k)! }), w: 0.25 + m * 0.045, color: unRegionColor(c.region), o: 0.22, country: c.name })
  }
  // The longest speeches are named, each name clear of the one above.
  let lastY = -99
  for (const c of ordered.slice().sort((a, b) => b.seconds - a.seconds).slice(0, 40).sort((a, b) => pos.get(a.name)!.y - pos.get(b.name)!.y)) {
    const p = pos.get(c.name)!
    if (p.y - lastY < 12) continue
    labels.push({ x: SX - 8, y: p.y + 3.5, text: i.nameOf(c.name), small: true, anchor: 'end' })
    lastY = p.y
  }
  return { pos, edges, labels, hall: false, nodes }
}

// Each country at the cluster of its main topic (a phyllotaxis spiral, the largest speaker at the middle); the topics stand on an ellipse.
export const unThemesLayout = (i: UnLayoutInput): UnLayout => {
  const pos = new Map<string, UnPlace>()
  const labels: UnLabel[] = []
  const keyOf = (c: UnCountry) => (UN_CLUSTER_TOPICS.includes(c.main) ? c.main : '*')
  const K = UN_CLUSTER_TOPICS.length
  UN_CLUSTER_TOPICS.forEach((key, k) => {
    const angle = -90 + 360 * k / K + (K === 7 ? 6 : 0)
    const cx = CLUSTERS.x + 190 * Math.cos(angle * Math.PI / 180)
    const cy = CLUSTERS.y + 225 * Math.sin(angle * Math.PI / 180)
    const members = i.countries.filter(c => keyOf(c) === key).sort((a, b) => b.seconds - a.seconds)
    members.forEach((c, j) => {
      const a = j * 2.39996
      const r = 7.4 * Math.sqrt(j + 0.5)
      pos.set(c.name, { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) })
    })
    labels.push({ x: cx, y: cy - (7.4 * Math.sqrt(members.length) + 14) - 6, text: `${i.clusterName(key)} · ${members.length}` })
  })
  return { pos, edges: [], labels, hall: false }
}

// The speakers by the main topic of their speech, drawn as the Plegma of a story: the topic is the first dot at the left, each country is a branch that ends in a ring placed by the time it spoke (the days run along the top),
// and the continents are the groups: the color of the branches and a band with its name at the right. The topics go down the page, the largest first and the others last.
export const unBranchesLayout = (i: UnLayoutInput): UnLayout => {
  const pos = new Map<string, UnPlace>()
  const edges: UnEdge[] = []
  const labels: UnLabel[] = []
  const nodes: UnNode[] = []
  const keyOf = (c: UnCountry) => (UN_CLUSTER_TOPICS.includes(c.main) ? c.main : '*')
  const ordered = i.countries.slice().sort((a, b) => a.date.localeCompare(b.date) || (a.session === b.session ? 0 : a.session === 'AM' ? -1 : 1) || a.rank - b.rank)
  const X0 = 48
  const FIRST = 150
  const LAST = 630
  const xOf = new Map(ordered.map((c, k) => [c.name, FIRST + (k / Math.max(1, ordered.length - 1)) * (LAST - FIRST)]))
  const lanes = UN_CLUSTER_TOPICS.map(key => ({ key, members: ordered.filter(c => keyOf(c) === key) }))
    .sort((a, b) => (a.key === '*' ? 1 : b.key === '*' ? -1 : b.members.length - a.members.length))
  const PITCH = 8.5
  const PAD = 3
  const TITLE = 30
  const AXIS = 16
  // Each continent is a band; its countries go on the first row of the band where the ring does not touch the one before.
  const bandsOf = (members: UnCountry[]) => UN_REGIONS.map((region) => {
    const list = members.filter(c => c.region === region)
    const ends: number[] = []
    const row = new Map<string, number>()
    for (const c of list) {
      const x = xOf.get(c.name)!
      let r = ends.findIndex(e => x - e >= 10)
      if (r < 0) { r = ends.length; ends.push(x) } else ends[r] = x
      row.set(c.name, r)
    }
    return { region, list, row, rows: ends.length }
  }).filter(b => b.list.length).sort((a, b) => b.list.length - a.list.length)
  const bandsHeight = (bands: ReturnType<typeof bandsOf>) => bands.reduce((s, b) => s + b.rows * PITCH + PAD, 0)
  const headOf = (bands: ReturnType<typeof bandsOf>) => Math.max(4, TITLE - bandsHeight(bands) / 2)
  const laneHeight = (bands: ReturnType<typeof bandsOf>) => headOf(bands) + bandsHeight(bands)
  const total = lanes.reduce((s, l) => s + laneHeight(bandsOf(l.members)), AXIS)
  const room = 14
  const height = total + room * (lanes.length - 1) + 24
  // The days along the bottom, each at the first speech of the day, with a faint line up the page.
  let y0 = UN_VIEW_WIDE.y + 10
  const days = [...new Set(ordered.map(c => c.date))]
  const lanesBottom = y0 + (total - AXIS) + room * (lanes.length - 1)
  for (const d of days) {
    const x = xOf.get(ordered.find(c => c.date === d)!.name)!
    labels.push({ x, y: lanesBottom + 22, text: i.dayName?.(d) ?? d, small: true, anchor: 'middle' })
    edges.push({ d: `M${x.toFixed(1)} ${y0} L${x.toFixed(1)} ${(lanesBottom + 6).toFixed(1)}`, w: 0.6, color: 'var(--ink)', o: 0.07 })
  }
  for (const lane of lanes) {
    const bands = bandsOf(lane.members)
    const h = laneHeight(bands)
    const hub = { x: X0, y: y0 + headOf(bands) + (bandsHeight(bands) - PAD) / 2 }
    const r = 5 + Math.sqrt(lane.members.length) * 0.5
    const start = lane.members[0] ? unRegionColor(lane.members[0].region) : 'var(--ink)'
    nodes.push({ x: hub.x, y: hub.y, r: r * 1.9, color: `color-mix(in srgb, ${start} 22%, transparent)`, topic: lane.key }, { x: hub.x, y: hub.y, r, color: start, topic: lane.key })
    labels.push({ x: hub.x - r, y: hub.y - r * 1.9 - 6, text: `${i.clusterName(lane.key)} · ${lane.members.length}`, topic: lane.key })
    let by = y0 + headOf(bands)
    for (const b of bands) {
      const color = unRegionColor(b.region)
      for (const c of b.list) {
        const x = xOf.get(c.name)!
        const y = by + b.row.get(c.name)! * PITCH + PITCH / 2
        pos.set(c.name, { x, y, r: 3.4, o: 1 })
        const mx = X0 + (x - X0) * 0.5
        edges.push({ d: `M${hub.x} ${hub.y.toFixed(1)} C${mx.toFixed(1)} ${hub.y.toFixed(1)} ${mx.toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`, w: 0.8, color, o: 0.5, country: c.name, region: b.region })
      }
      labels.push({ x: LAST + 14, y: by + (b.rows * PITCH) / 2 + 3, text: `${i.groupName?.(b.region) ?? b.region} · ${b.list.length}`, small: true, region: b.region })
      by += b.rows * PITCH + PAD
    }
    y0 += h + room
  }
  return { pos, edges, labels, hall: false, nodes, view: { x: UN_VIEW_WIDE.x, y: UN_VIEW_WIDE.y, w: UN_VIEW_WIDE.w, h: height } }
}

// Who attacked whom, among the countries in the hall: a curve from the seat of the speaker to the seat of the target; the 6 most attacked are larger and named.
export const unAttacksLayout = (i: UnLayoutInput): UnLayout => {
  const pos = hallPos(i.seats)
  const total = new Map<string, number>()
  for (const c of i.countries) for (const [to, n] of c.attacks) total.set(to, (total.get(to) ?? 0) + n)
  const top = [...total].sort((a, b) => b[1] - a[1]).slice(0, 6)
  const topNames = new Set(top.map(t => t[0]))
  const edges: UnEdge[] = []
  for (const c of i.countries) {
    for (const [to, n] of c.attacks) {
      if (topNames.has(to)) edges.push({ d: curve(seatOf(i.seats, c.name), seatOf(i.seats, to), PULL), w: 0.7 + n * 0.35, color: 'var(--stance-critical)', o: 0.55 })
    }
  }
  const labels: UnLabel[] = []
  for (const [to, n] of top) {
    const s = seatOf(i.seats, to)
    pos.set(to, { x: s.x, y: s.y, r: 4 + Math.sqrt(n) * 1.2 })
    labels.push({ x: s.x + 9, y: s.y + 4, text: `${i.nameOf(to)} · ${n}` })
  }
  return { pos, edges, labels, hall: true }
}

// Who named Greece and Cyprus: curves from the seat of whoever did, colored by the tone; the rest of the hall dims.
export const unGreeceLayout = (i: UnLayoutInput): UnLayout => {
  const pos = new Map<string, UnPlace>([...i.seats].map(([name, s]) => [name, { x: s.x, y: s.y, o: 0.3 }]))
  const labels: UnLabel[] = []
  const edges: UnEdge[] = []
  for (const name of ['Greece', 'Cyprus']) {
    const s = i.seats.get(name)
    if (!s) continue
    pos.set(name, { x: s.x, y: s.y, r: 7, o: 1 })
    labels.push({ x: s.x + 9, y: s.y + 4, text: i.nameOf(name) })
  }
  for (const c of i.countries) {
    if (!c.greece) continue
    const s = seatOf(i.seats, c.name)
    pos.set(c.name, { x: s.x, y: s.y, r: 5, o: 1 })
    if (c.name !== 'Greece' && c.name !== 'Cyprus') labels.push({ x: s.x + 8, y: s.y + 4, text: i.nameOf(c.name), small: true })
    for (const [named, flag] of [['Greece', c.greece.greece], ['Cyprus', c.greece.cyprus]] as const) {
      if (flag && named !== c.name && i.seats.has(named)) edges.push({ d: curve(s, seatOf(i.seats, named), GREECE_PULL), w: 1.6, color: TONE_COLOR[c.greece.tone] ?? 'var(--bar-muted)', o: 0.8 })
    }
  }
  return { pos, edges, labels, hall: true }
}

// Παλαιστίνη–Ισραήλ: the hall stays, Israel is the large dot, the others fade and whoever attacked it grows with its attacks, a curve to its seat.
export const unIsraelLayout = (i: UnLayoutInput): UnLayout => {
  const israel = i.seats.get('Israel')
  const pos = new Map<string, UnPlace>([...i.seats].map(([name, s]) => [name, { x: s.x, y: s.y, o: 0.14 }]))
  if (!israel) return { pos, edges: [], labels: [], hall: true }
  pos.set('Israel', { x: israel.x, y: israel.y, r: 9, o: 1 })
  const labels: UnLabel[] = [{ x: israel.x + 11, y: israel.y + 4, text: i.nameOf('Israel') }]
  const edges: UnEdge[] = []
  const attackers = i.countries.filter(c => c.attacksOnIsrael > 0 && c.name !== 'Israel').sort((a, b) => b.attacksOnIsrael - a.attacksOnIsrael)
  attackers.forEach((c, k) => {
    const s = seatOf(i.seats, c.name)
    pos.set(c.name, { x: s.x, y: s.y, r: 3.6 + Math.sqrt(c.attacksOnIsrael) * 2.4, o: 0.95 })
    edges.push({ d: curve(s, israel, { x: HALL.x, y: HALL.y - 200 }), w: 0.8 + c.attacksOnIsrael * 0.35, color: 'var(--stance-critical)', o: 0.6 })
    if (k < 4) labels.push({ x: s.x + 9, y: s.y - 8, text: `${i.nameOf(c.name)} ${c.attacksOnIsrael}` })
  })
  return { pos, edges, labels, hall: true }
}

export const UN_BIG_TARGETS = ['Russian Federation', 'Israel', 'Iran', 'United States of America']
export interface UnGroup { key: string, members: UnCountry[] }
// The attackers by how many times they attacked: once (alone), more than once (grouped by the target they named most, or by region), and the countries that did not attack.
export const unAttackGroups = (countries: UnCountry[], by: UnAttackBy) => {
  const names = new Set(countries.map(c => c.name))
  const sorted = countries.slice().sort((a, b) => b.attackTotal - a.attackTotal || b.seconds - a.seconds)
  const keyOf = (c: UnCountry) => (by === 'region' ? c.region : UN_BIG_TARGETS.includes(c.topTarget) ? c.topTarget : names.has(c.topTarget) ? 'other-country' : 'no-country')
  const groups = new Map<string, UnCountry[]>()
  for (const c of sorted.filter(x => x.attackTotal > 1)) groups.set(keyOf(c), [...(groups.get(keyOf(c)) ?? []), c])
  return {
    lone: sorted.filter(c => c.attackTotal === 1),
    quiet: sorted.filter(c => c.attackTotal === 0),
    groups: [...groups].map(([key, members]) => ({ key, members } as UnGroup)).sort((a, b) => b.members.length - a.members.length)
  }
}

// Who attacked whom, as two columns: the countries that attacked at the left (in the colors of their regions, the largest named), the countries they attacked at the right (all named, with the
// attacks they got), a curve for each pair. What was attacked and is no country (opponents, the West…) is one more row at the bottom of the right column, so every attacker has a curve.
// The countries that did not attack are a faint band under the columns.
export const unAttackWebLayout = (i: UnLayoutInput): UnLayout => {
  const name = (key: string) => (i.groupName ? i.groupName(key) : key)
  const regionIx = new Map(UN_REGIONS.map((g, k) => [g as string, k]))
  const attackers = i.countries.filter(c => c.attackTotal > 0).sort((a, b) => (regionIx.get(a.region) ?? 9) - (regionIx.get(b.region) ?? 9) || b.attackTotal - a.attackTotal)
  const quiet = i.countries.filter(c => c.attackTotal === 0)
  const got = new Map<string, number>()
  for (const c of i.countries) for (const [to, n] of c.attacks) got.set(to, (got.get(to) ?? 0) + n)
  const otherTotal = i.countries.reduce((s, c) => s + c.attackOther, 0)
  const targets = [...got].sort((a, b) => b[1] - a[1])
  const pos = new Map<string, UnPlace>()
  const labels: UnLabel[] = []
  const TOP = 222
  const BOTTOM = 600
  const AX = [200, 224]
  const pitch = (BOTTOM - TOP) / Math.max(1, attackers.length - 1)
  let lastLabel = -99
  attackers.forEach((c, k) => {
    const y = TOP + k * pitch
    pos.set(c.name, { x: AX[k % 2]!, y, r: 2.4 + Math.sqrt(c.attackTotal) * 0.45, o: 0.95 })
    if (c.attackTotal >= 5 && y - lastLabel >= 12) { labels.push({ x: AX[0]! - 9, y: y + 4, text: i.nameOf(c.name), small: true, anchor: 'end' }); lastLabel = y }
  })
  const TX = 470
  const rows = targets.length + 1
  const ty = (k: number) => TOP + (k + (k === rows - 1 ? 0.6 : 0)) * ((BOTTOM - TOP) / rows)
  targets.forEach(([to, n], k) => {
    pos.set(to, { x: TX, y: ty(k), r: 3.4 + Math.sqrt(n) * 1.2, o: 1 })
    labels.push({ x: TX + 12, y: ty(k) + 4, text: `${i.nameOf(to)} · ${n}`, anchor: 'start' })
  })
  const otherY = ty(rows - 1)
  labels.push({ x: TX + 12, y: otherY + 4, text: `${name('no-country')} · ${otherTotal}`, anchor: 'start' })
  labels.push({ x: AX[0]! - 9, y: TOP - 18, text: `${name('attackers')} · ${attackers.length}`, anchor: 'end' })
  labels.push({ x: TX + 12, y: TOP - 18, text: name('attacked'), anchor: 'start' })
  // The ones that did not attack: three rows of faint dots under the columns.
  const band = quiet.filter(c => !got.has(c.name))
  band.forEach((c, k) => pos.set(c.name, { x: 60 + (k % 36) * 15.6, y: 650 + Math.floor(k / 36) * 14, o: 0.28 }))
  labels.push({ x: 60, y: 632, text: `${name('quiet')} · ${band.length}`, anchor: 'start' })
  const bez = (a: { x: number, y: number }, b: { x: number, y: number }) => { const m = (a.x + b.x) / 2; return `M${a.x.toFixed(1)} ${a.y.toFixed(1)} C${m.toFixed(1)} ${a.y.toFixed(1)} ${m.toFixed(1)} ${b.y.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}` }
  const edges: UnEdge[] = []
  const other = { x: TX, y: otherY }
  pos.set('\u0000other', { x: TX, y: otherY, r: 5, o: 0 })
  for (const c of attackers) {
    const a = pos.get(c.name)!
    for (const [to, n] of c.attacks) { const b = pos.get(to); if (b) edges.push({ d: bez(a, b), w: 0.5 + n * 0.3, color: 'var(--stance-critical)', o: 0.4 }) }
    if (c.attackOther > 0) edges.push({ d: bez(a, other), w: 0.5 + c.attackOther * 0.3, color: 'var(--stance-critical)', o: 0.28 })
  }
  pos.delete('\u0000other')
  // A dot that is attacked and sits in the quiet band moves up into the right column; the rest of the countries (no attack, not attacked) are in the band.
  i.countries.forEach((c) => { if (!pos.has(c.name)) pos.set(c.name, { x: 328, y: 700, o: 0.1 }) })
  return { pos, edges, labels, hall: false }
}

// The plan the turned hall and the attacks share on the page of the speeches, so that the dots move from one to the other without the view zooming.
export const UN_VIEW_STAGE = { x: 0, y: 232, w: 660, h: 490 }

// The attacks on the page of the speeches: at the left the countries that attacked another country, by region (the most attacks first), at the right the countries they attacked, a curve for each attack.
// The countries that took no part fade out where they are, the unnamed opponents are left out, and the dots do not change their scale: the plan is the one of the hall.
export const unAttackStageLayout = (i: UnLayoutInput): UnLayout => {
  const V = UN_VIEW_STAGE
  const name = (key: string) => (i.groupName ? i.groupName(key) : key)
  const regionIx = new Map(UN_REGIONS.map((g, k) => [g as string, k]))
  const attackers = i.countries.filter(c => c.attacks.length > 0).sort((a, b) => (regionIx.get(a.region) ?? 9) - (regionIx.get(b.region) ?? 9) || b.attackTotal - a.attackTotal)
  const got = new Map<string, number>()
  for (const c of attackers) for (const [to, n] of c.attacks) got.set(to, (got.get(to) ?? 0) + n)
  const targets = [...got].sort((a, b) => b[1] - a[1])
  const regionOf = new Map(i.countries.map(c => [c.name, c.region]))
  const pos = new Map<string, UnPlace>()
  const labels: UnLabel[] = []
  const nodes: UnNode[] = []
  const edges: UnEdge[] = []
  const TOP = V.y + 46
  const BOTTOM = V.y + V.h - 14
  const GROUP_GAP = 9
  const AX = 214
  const TX = 470
  const groups = UN_REGIONS.map(region => ({ region, list: attackers.filter(c => c.region === region) })).filter(g => g.list.length)
  const pitch = (BOTTOM - TOP - GROUP_GAP * (groups.length - 1)) / Math.max(1, attackers.length - 1)
  let y = TOP
  let lastLabel = -99
  const at = new Map<string, { x: number, y: number }>()
  for (const g of groups) {
    labels.push({ x: V.x + 14, y: y + 4, text: `${name(g.region)} · ${g.list.length}`, small: true })
    nodes.push({ x: V.x + 6, y, r: 3, color: unRegionColor(g.region) })
    for (const c of g.list) {
      const r = 2.2 + Math.sqrt(c.attackTotal) * 0.32
      pos.set(c.name, { x: AX, y, r, o: 1 })
      at.set(c.name, { x: AX, y })
      if (c.attackTotal >= 3 && y - lastLabel >= 10) { labels.push({ x: AX - 9, y: y + 4, text: i.nameOf(c.name), small: true, anchor: 'end' }); lastLabel = y }
      y += pitch
    }
    y += GROUP_GAP
  }
  const rows = targets.length
  const ty = (k: number) => TOP + 8 + k * ((BOTTOM - TOP - 16) / Math.max(1, rows - 1))
  const to = new Map<string, { x: number, y: number }>()
  targets.forEach(([country, n], k) => {
    const r = 3.6 + Math.sqrt(n) * 1.1
    to.set(country, { x: TX, y: ty(k) })
    nodes.push({ x: TX, y: ty(k), r, color: regionOf.has(country) ? unRegionColor(regionOf.get(country)!) : 'var(--bar-muted)', country })
    labels.push({ x: TX + r + 8, y: ty(k) + 4, text: `${i.nameOf(country)} · ${n}`, anchor: 'start' })
  })
  labels.push({ x: V.x + 6, y: TOP - 20, text: `${name('attackers')} · ${attackers.length}`, anchor: 'start' })
  labels.push({ x: TX - 8, y: TOP - 20, text: `${name('attacked')} · ${rows}`, anchor: 'start' })
  const bez = (a: { x: number, y: number }, b: { x: number, y: number }) => { const m = (a.x + b.x) / 2; return `M${a.x.toFixed(1)} ${a.y.toFixed(1)} C${m.toFixed(1)} ${a.y.toFixed(1)} ${m.toFixed(1)} ${b.y.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}` }
  for (const c of attackers) {
    for (const [country, n] of c.attacks) {
      const b = to.get(country)
      if (b) edges.push({ d: bez(at.get(c.name)!, b), w: 0.6 + n * 0.35, color: unRegionColor(c.region), o: 0.4, country: c.name, to: country })
    }
  }
  // Whoever took no part, or was only attacked (its place is the node at the right), fades out where it stands in the hall.
  const seats = new Map([...i.seats].map(([k, s]) => [k, { x: s.x, y: s.y }]))
  for (const c of i.countries) if (!pos.has(c.name)) pos.set(c.name, { ...seats.get(c.name)!, o: 0 })
  return { pos, edges, labels, hall: false, nodes }
}

export const unLayout = (tab: UnTab, i: UnLayoutInput): UnLayout =>
  tab === 'speakers' ? unSpeakersLayout(i) : tab === 'themes' ? unThemesLayout(i) : tab === 'branches' ? unBranchesLayout(i) : tab === 'attacks' ? (i.stage ? unAttackStageLayout(i) : i.attackBy ? unAttackWebLayout(i) : unAttacksLayout(i)) : tab === 'greece' ? unGreeceLayout(i) : unHallLayout(i)
