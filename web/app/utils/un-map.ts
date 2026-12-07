// Αναλύσεις › ΟΗΕ › Ισραήλ–Παλαιστίνη as a map: a lattice of dots on the land of each country (110 m for the world, 50 m for the zoom into a region) and the capital of each country that spoke.
// Natural Earth (public domain) in the Equal Earth projection (an equal-area one: Africa is drawn at its true size), made once by a script outside the repo.
import map from './un-map.json' with { type: 'json' }

export interface UnMapBox { x: number, y: number, w: number, h: number, pitch: number }
export interface UnMapData { w: number, h: number, view?: { x: number, y: number, w: number, h: number }, pitch?: number, bands?: { s: number, o: number }[], shade?: Record<string, number[]>, zshade?: Record<string, Record<string, number[]>>, frame?: string, grid: Record<string, number[]>, zgrids: Record<string, Record<string, number[]>>, boxes: Record<string, UnMapBox>, dots: Record<string, { a3: string, x: number, y: number }> }
export const unMap = map as UnMapData
// The regions the map can zoom into, and the view of the world (the empty Pacific at both sides is left out). The name of a region stands on its land.
export const UN_MAP_ZOOMS = ['Middle East', 'Europe', 'Africa', 'Asia-Pacific']
// The distance between two dots of the lattice of the world (map units); a region has its own in its box.
export const UN_MAP_PITCH = 4.3
export const UN_MAP_WORLD = { x: 132, y: 0, w: 862, h: 434 }
// The other proportions on trial (assets/un-map/<name>.json of the prototype, made by scripts/un-map/variants.mjs), chosen with ?map=<name>.
export const UN_MAP_TRIALS = ['ee', 'miller', 'lens', 'dome', 'cylinder']
// Where the name of each region stands on the map of the world (map units).
// The name of the Middle East stands lower on its land, so that it does not cover Israel.
export const UN_MAP_LABEL_SHIFT: Record<string, { x: number, y: number }> = { 'Middle East': { x: 12, y: 40 }, 'Latin America & Caribbean': { x: -10, y: -55 } }
// The points of a lattice as one path of dots (a zero-length line with a round cap), so that thousands of dots cost one element.
export const unDotPath = (pts: number[]) => { let d = ''; for (let i = 0; i < pts.length; i += 2) d += `M${pts[i]} ${pts[i + 1]}h0`; return d }
