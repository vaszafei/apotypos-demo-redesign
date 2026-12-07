// Αναλύσεις › ΟΗΕ › Ισραήλ–Παλαιστίνη as a map: a lattice of dots on the land of each country, the boxes of the regions the map zooms into, and the capital of each country that spoke.
// Natural Earth 50 m (public domain) in the Miller projection, made by scripts/un-map/build.mjs. Zoomed in, two finer lattices of the whole world (twice and four times as dense) are fetched
// tile by tile, only the tiles in view (assets/un-map/<fine|deep>/<column>_<row>.json).
import map from './un-map.json' with { type: 'json' }

export interface UnMapView { x: number, y: number, w: number, h: number }
// A finer lattice: the distance between its dots, the side of its square tiles (map units) and the tiles that have land ("column_row").
export interface UnMapLevel { pitch: number, tile: number, keys: string[] }
export type UnMapLevelName = 'fine' | 'deep'
export interface UnMapData { w: number, h: number, view: UnMapView, pitch: number, levels: Record<UnMapLevelName, UnMapLevel>, grid: Record<string, number[]>, boxes: Record<string, UnMapView>, dots: Record<string, { a3: string, x: number, y: number }> }
export const unMap = map as UnMapData
// The regions the map can zoom into with a click. The name of a region stands on its land.
export const UN_MAP_ZOOMS = ['Middle East', 'Europe', 'Africa', 'Asia-Pacific']
// Where the name of each region stands on the map of the world (map units).
// The name of the Middle East stands lower on its land, so that it does not cover Israel.
export const UN_MAP_LABEL_SHIFT: Record<string, { x: number, y: number }> = { 'Middle East': { x: 12, y: 40 }, 'Latin America & Caribbean': { x: -10, y: -55 } }
// The points of a lattice as one path of dots (a zero-length line with a round cap), so that thousands of dots cost one element.
export const unDotPath = (pts: number[]) => { let d = ''; for (let i = 0; i < pts.length; i += 2) d += `M${pts[i]} ${pts[i + 1]}h0`; return d }
// The tiles with land of a finer lattice that a view touches.
const keySets = new WeakMap<UnMapLevel, Set<string>>()
export const unTilesIn = (level: UnMapLevel, v: UnMapView) => {
  if (!keySets.has(level)) keySets.set(level, new Set(level.keys))
  const has = keySets.get(level)!
  const out: string[] = []
  for (let c = Math.floor(v.x / level.tile); c <= Math.floor((v.x + v.w) / level.tile); c++) for (let r = Math.floor(v.y / level.tile); r <= Math.floor((v.y + v.h) / level.tile); r++) if (has.has(`${c}_${r}`)) out.push(`${c}_${r}`)
  return out
}
// A view zoomed by `k` around the point (px, py) of the map, with the same shape, kept inside `world` and no smaller than `world` divided by `deepest`; zoomed out to the size of the world it is the world.
export const unZoomView = (v: UnMapView, world: UnMapView, k: number, px: number, py: number, deepest: number): UnMapView => {
  const w = Math.max(world.w / deepest, v.w / k)
  if (w >= world.w * 0.98 || w * v.h / v.w >= world.h * 0.98) return { ...world }
  const h = w * v.h / v.w
  const x = px - (px - v.x) * (w / v.w)
  const y = py - (py - v.y) * (h / v.h)
  return unClampView({ x, y, w, h }, world)
}
export const unClampView = (v: UnMapView, world: UnMapView): UnMapView => ({ ...v, x: Math.min(Math.max(v.x, world.x), world.x + world.w - v.w), y: Math.min(Math.max(v.y, world.y), world.y + world.h - v.h) })
