// Αναλύσεις › ΟΗΕ › Ισραήλ–Παλαιστίνη as a map: a lattice of dots on the land of each country, the boxes of the regions the map zooms into, and the capital of each country that spoke.
// Natural Earth 50 m (public domain) in the Miller projection, made by scripts/un-map/build.mjs. Two finer lattices are fetched when the map is zoomed in: the whole world twice as dense
// (assets/un-map/fine.json) and the boxes of the regions four times as dense (assets/un-map/deep.json).
import map from './un-map.json' with { type: 'json' }

export interface UnMapView { x: number, y: number, w: number, h: number }
export interface UnMapData { w: number, h: number, view: UnMapView, pitch: number, grid: Record<string, number[]>, boxes: Record<string, UnMapView>, dots: Record<string, { a3: string, x: number, y: number }> }
// A finer lattice in square tiles of `tile` units, keyed "column,row", so that only the tiles in view are drawn.
export interface UnMapFine { pitch: number, tile: number, tiles: Record<string, Record<string, number[]>> }
export const unMap = map as UnMapData
// The regions the map can zoom into with a click. The name of a region stands on its land.
export const UN_MAP_ZOOMS = ['Middle East', 'Europe', 'Africa', 'Asia-Pacific']
// Where the name of each region stands on the map of the world (map units).
// The name of the Middle East stands lower on its land, so that it does not cover Israel.
export const UN_MAP_LABEL_SHIFT: Record<string, { x: number, y: number }> = { 'Middle East': { x: 12, y: 40 }, 'Latin America & Caribbean': { x: -10, y: -55 } }
// The points of a lattice as one path of dots (a zero-length line with a round cap), so that thousands of dots cost one element.
export const unDotPath = (pts: number[]) => { let d = ''; for (let i = 0; i < pts.length; i += 2) d += `M${pts[i]} ${pts[i + 1]}h0`; return d }
// The tiles of a finer lattice that a view touches.
export const unTilesIn = (fine: UnMapFine, v: UnMapView) => {
  const out: string[] = []
  for (let c = Math.floor(v.x / fine.tile); c <= Math.floor((v.x + v.w) / fine.tile); c++) for (let r = Math.floor(v.y / fine.tile); r <= Math.floor((v.y + v.h) / fine.tile); r++) if (fine.tiles[`${c},${r}`]) out.push(`${c},${r}`)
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
