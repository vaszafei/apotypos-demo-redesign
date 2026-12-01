// The lanes of a theme (the theme page): its largest stories, each a lane over the days of the theme from its first article to its last, the title written before the lane.
// A lane takes the first row that is free from its title to its count, so rows are shared by stories that do not overlap in time. The other stories are one strip under the lanes.

// A story with, for each of its articles in time order: the time (minutes since 1970, UTC), the outlet (its place in `outlets`), the color slot of its group, and 1 for a copy of an
// earlier article of another outlet (data/story-copies).
export interface LaneStory { id: number, name: string, n: number, t: Float64Array, o: Uint16Array, slot: Uint8Array, copy: Uint8Array }
export interface LaneOutlet { name: string, group: string | null }
// The stories of a theme and the outlets their articles name.
export interface ThemeLaneData { stories: LaneStory[], outlets: LaneOutlet[] }
export interface ThemeLane { story: number, row: number }
export interface ThemeLanes { lanes: ThemeLane[], rest: number[], rows: number }

// The most lanes: more is a list, not a picture.
export const THEME_LANES = 16
// The gap between a title and its lane, and between the count at the end of a lane and the next title on its row.
export const LANE_TITLE_GAP = 8
const LANE_ROW_GAP = 10

// `x`: the place of a minute; `titleW`: the width of the title of a story; `countW`: the width of the count after its lane (with its gap).
export const layoutLanes = (stories: LaneStory[], rows: number, x: (t: number) => number, titleW: (i: number) => number, countW: (i: number) => number, max = THEME_LANES): ThemeLanes => {
  const bySize = stories.map((_, i) => i).filter(i => stories[i]!.t.length > 0).sort((a, b) => stories[b]!.n - stories[a]!.n || a - b)
  const big = bySize.slice(0, max).sort((a, b) => stories[a]!.t[0]! - stories[b]!.t[0]! || a - b)
  const ends = new Array<number>(Math.max(0, rows)).fill(-Infinity)
  const lanes: ThemeLane[] = []
  const out = new Set<number>()
  for (const i of big) {
    const s = stories[i]!
    const from = x(s.t[0]!) - LANE_TITLE_GAP - titleW(i)
    const row = ends.findIndex(e => e < from - LANE_ROW_GAP)
    if (row < 0) { out.add(i); continue }
    ends[row] = Math.max(x(s.t.at(-1)!), x(s.t[0]!)) + countW(i)
    lanes.push({ story: i, row })
  }
  // A large story with no free row goes to the strip with the small ones.
  const rest = [...bySize.slice(max), ...out]
  return { lanes, rest, rows: Math.max(0, ...lanes.map(l => l.row + 1)) }
}
