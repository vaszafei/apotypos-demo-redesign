// Εκλογές › Επισκόπηση as a map: a lattice of dots on the land of each district of the Ministry of the Interior's map, made by scripts/elections/build-map.mjs. Zoomed in, two finer lattices (twice and four times as dense)
// are fetched (assets/gr-map/<fine|deep>.json) and only the dots in view are drawn.
import map from './gr-map.json' with { type: 'json' }

export interface GrView { x: number, y: number, w: number, h: number }
export type GrLevelName = 'fine' | 'deep'
export interface GrMapData { w: number, h: number, view: GrView, pitch: number, levels: Record<GrLevelName, { pitch: number }>, grid: Record<string, number[]>, boxes: Record<string, GrView>, mains: Record<string, GrView> }
export const grMap = map as GrMapData

// The points of a lattice as one path of dots (a zero-length line with a round cap), so that thousands of dots cost one element. With a view, only the dots in it (and a little around it).
export const grDotPath = (pts: number[], v?: GrView) => {
  let d = ''
  const mx = v ? v.w * 0.05 : 0
  for (let i = 0; i < pts.length; i += 2) {
    const x = pts[i]!, y = pts[i + 1]!
    if (v && (x < v.x - mx || x > v.x + v.w + mx || y < v.y - mx || y > v.y + v.h + mx)) continue
    d += `M${x} ${y}h0`
  }
  return d
}
export const grClampView = (v: GrView, world: GrView): GrView => ({ ...v, x: Math.min(Math.max(v.x, world.x), world.x + world.w - v.w), y: Math.min(Math.max(v.y, world.y), world.y + world.h - v.h) })
// A view zoomed by `k` around the point (px, py) of the map, the same shape, kept inside the world and no smaller than the world divided by `deepest`; zoomed out to the size of the world it is the world.
export const grZoomView = (v: GrView, world: GrView, k: number, px: number, py: number, deepest: number): GrView => {
  const w = Math.max(world.w / deepest, v.w / k)
  if (w >= world.w * 0.98 || w * v.h / v.w >= world.h * 0.98) return { ...world }
  const h = w * v.h / v.w
  return grClampView({ x: px - (px - v.x) * (w / v.w), y: py - (py - v.y) * (h / v.h), w, h }, world)
}
// The view that shows a box with room around it, in the shape of the map (so that the map does not change its shape).
export const grViewOf = (b: GrView, world: GrView, pad = 0.35): GrView => {
  const ratio = world.w / world.h
  let w = b.w * (1 + pad * 2), h = b.h * (1 + pad * 2)
  if (w / h < ratio) w = h * ratio; else h = w / ratio
  w = Math.max(w, world.w / 12)
  h = w / ratio
  if (w >= world.w) return { ...world }
  return grClampView({ x: b.x + b.w / 2 - w / 2, y: b.y + b.h / 2 - h / 2, w, h }, world)
}
