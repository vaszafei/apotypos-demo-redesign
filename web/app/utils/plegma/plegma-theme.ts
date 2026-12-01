import { mulberry } from './plegma-world.ts'

// The web of a group (GroupDetail.vue): the group is the center and its outlets lie around it at uneven distances. It is not a chart: the places are loose on purpose, the numbers
// are in the cards and the tooltips.

// A node around the center: `n` its articles, `slot` its color slot, `href` where a click on it goes.
export interface PlegmaThemeStory { id: number, name: string, n: number, slot?: number, href?: string }

export interface PlegmaThemeWeb {
  stories: PlegmaThemeStory[]
  // The nodes on the unit disc: node 0 is the center, then one for each story (in their order).
  n: number
  x: Float32Array
  y: Float32Array
  // The story of a node (its place in `stories`; -1 for the center).
  story: Int16Array
  // How large a node is, 0 to 1 among the stories.
  size: Float32Array
  phase: Float32Array
  speed: Float32Array
  reach: Float32Array
  // The lines, as pairs of nodes (the later node first), and how far each bows to the side, as a share of its length.
  edges: Uint32Array
  bow: Float32Array
  gap: number
}

// The most nodes around the center: more is a crowd, not a picture.
export const PLEGMA_THEME_STORIES = 12
const GAP = 0.085
// The room each node keeps around it.
const REACH = GAP * 0.9

export const buildThemeWeb = (stories: PlegmaThemeStory[], seed: number): PlegmaThemeWeb => {
  const rand = mulberry(seed * 29 + 11)
  const k = stories.length
  const total = 1 + k
  const x = new Float32Array(total)
  const y = new Float32Array(total)
  const story = new Int16Array(total).fill(-1)
  const size = new Float32Array(total)
  const phase = new Float32Array(total)
  const speed = new Float32Array(total)
  const reach = new Float32Array(total)
  const pairs: number[] = []
  const bows: number[] = []
  for (let i = 0; i < total; i++) {
    phase[i] = rand() * Math.PI * 2
    speed[i] = (0.25 + rand() * 0.6) * (rand() < 0.5 ? -1 : 1)
    reach[i] = 0.6 + rand() * 1.1
  }
  const most = Math.max(1, ...stories.map(s => s.n))
  // The nodes go round the center in an order that mixes large and small, each at a distance of its own: near and far by turns, and never quite the same.
  const turn = rand() * Math.PI * 2
  const order = stories.map((_, i) => i).sort((a, b) => ((a * 7) % k) - ((b * 7) % k) || a - b)
  order.forEach((i, place) => {
    const a = turn + ((place + (rand() - 0.5) * 0.5) / Math.max(1, k)) * Math.PI * 2
    const r = (place % 2 ? 0.72 : 0.4) + (rand() - 0.5) * 0.12
    x[1 + i] = Math.cos(a) * r
    y[1 + i] = Math.sin(a) * r
  })
  // The nodes push each other apart until they have room, and stay inside the disc.
  for (let pass = 0; pass < 80; pass++) {
    for (let i = 0; i < k; i++) {
      for (let j = 0; j < i; j++) {
        const dx = x[1 + i]! - x[1 + j]!
        const dy = y[1 + i]! - y[1 + j]!
        const d = Math.hypot(dx, dy) || 0.001
        const want = REACH * 2 + GAP * 0.6
        if (d >= want) continue
        const move = (want - d) / 2 * 0.5
        x[1 + i]! += (dx / d) * move; y[1 + i]! += (dy / d) * move
        x[1 + j]! -= (dx / d) * move; y[1 + j]! -= (dy / d) * move
      }
    }
    for (let i = 0; i < k; i++) {
      const d = Math.hypot(x[1 + i]!, y[1 + i]!) || 0.001
      const lim = Math.min(1 - REACH, Math.max(0.3, d))
      x[1 + i] = (x[1 + i]! / d) * lim
      y[1 + i] = (y[1 + i]! / d) * lim
    }
  }
  stories.forEach((s, i) => {
    story[1 + i] = i
    size[1 + i] = Math.sqrt(s.n / most)
    pairs.push(1 + i, 0)
    bows.push((rand() - 0.5) * 0.5)
  })
  return { stories, n: total, x, y, story, size, phase, speed, reach, edges: Uint32Array.from(pairs), bow: Float32Array.from(bows), gap: GAP }
}
