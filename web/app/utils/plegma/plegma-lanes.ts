// The lanes of a theme (the theme page): each of its stories a lane over the days of the theme from its first article to its last, the title written before the lane.
// A lane takes the first row that is free from its title to its count, so rows are shared by stories that do not overlap in time; every story of the theme has its lane.

// A story with, for each of its articles in time order: the time (minutes since 1970, UTC), the outlet (its place in `outlets`), the color slot of its group, and 1 for a copy of an
// earlier article of another outlet (data/story-copies); and the ids of the stories of the theme related to it (data/story-related).
// A node may stand for several articles of its outlet on its day (Ιστορίες): `w` has how many (1 when absent), `src` the place of its first article among the story's articles.
export interface LaneStory { id: number, name: string, n: number, t: Float64Array, o: Uint16Array, slot: Uint8Array, copy: Uint8Array, related: number[], w?: Uint16Array, src?: Uint32Array }
export interface LaneOutlet { name: string, group: string | null }
// The stories of a theme and the outlets their articles name. `open`: the lanes open on the last `open` days (Ιστορίες), the most they show: the zoom goes deeper only, and a drag goes back in time.
// `bySize`: a row for each story, the largest first (Ιστορίες), instead of rows shared by stories that do not overlap.
// `overview`: under the lanes a chart of the articles over the whole time, with the days in view framed on it, in place of the band of the days in view.
// `oneDay`: the lanes show one day, the one of plegma.laneDay (Home, «Η επικαιρότητα»): the zoom goes deeper only and stays inside the day; a drag on the overview picks another day.
export interface ThemeLaneData { stories: LaneStory[], outlets: LaneOutlet[], open?: number, bySize?: boolean, overview?: boolean, oneDay?: boolean }
export interface ThemeLane { story: number, row: number }
export interface ThemeLanes { lanes: ThemeLane[], rows: number }

// The gap between a title and its lane, and between the count at the end of a lane and the next title on its row.
export const LANE_TITLE_GAP = 8
const LANE_ROW_GAP = 36

// Every story with articles is a lane, in order of its first article, on the first row that is free from its title to its count (a new row when none is).
// `x`: the place of a minute; `titleW`: the width of the title of a story; `countW`: the width of the count after its lane (with its gap).
export const layoutLanes = (stories: LaneStory[], x: (t: number) => number, titleW: (i: number) => number, countW: (i: number) => number, bySize = false): ThemeLanes => {
  if (bySize) {
    const order = stories.map((_, i) => i).filter(i => stories[i]!.t.length > 0).sort((a, b) => stories[b]!.n - stories[a]!.n || a - b)
    return { lanes: order.map((story, row) => ({ story, row })), rows: order.length }
  }
  const order = stories.map((_, i) => i).filter(i => stories[i]!.t.length > 0).sort((a, b) => stories[a]!.t[0]! - stories[b]!.t[0]! || a - b)
  const ends: number[] = []
  const lanes: ThemeLane[] = []
  for (const i of order) {
    const s = stories[i]!
    const from = x(s.t[0]!) - LANE_TITLE_GAP - titleW(i)
    let row = ends.findIndex(e => e < from - LANE_ROW_GAP)
    if (row < 0) row = ends.length
    ends[row] = Math.max(x(s.t.at(-1)!), x(s.t[0]!)) + countW(i)
    lanes.push({ story: i, row })
  }
  return { lanes, rows: ends.length }
}
