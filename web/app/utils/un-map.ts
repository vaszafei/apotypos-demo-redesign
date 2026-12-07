// Αναλύσεις › ΟΗΕ › Ισραήλ–Παλαιστίνη as a map: a lattice of dots on the land of each country (110 m for the world, 50 m for the zoom into a region) and the capital of each country that spoke.
// Natural Earth (public domain) in the Equal Earth projection (an equal-area one: Africa is drawn at its true size), made once by a script outside the repo.
import map from './un-map.json' with { type: 'json' }

export interface UnMapBox { x: number, y: number, w: number, h: number, pitch: number }
export interface UnMapData { w: number, h: number, grid: Record<string, number[]>, zgrids: Record<string, Record<string, number[]>>, boxes: Record<string, UnMapBox>, dots: Record<string, { a3: string, x: number, y: number }> }
export const unMap = map as UnMapData
// The regions the map can zoom into, and the view of the world (the empty Pacific at both sides is left out).
export const UN_MAP_ZOOMS = ['Middle East', 'Europe', 'Africa', 'Asia-Pacific']
export const UN_MAP_WORLD = { x: 132, y: 0, w: 862, h: 434 }
// Where the name of each region stands on the map of the world (map units).
export const UN_MAP_LABELS: Record<string, { x: number, y: number }> = { 'North America': { x: 140, y: 190 }, 'Latin America & Caribbean': { x: 150, y: 330 }, 'Europe': { x: 395, y: 38 }, 'Africa': { x: 380, y: 330 }, 'Asia-Pacific': { x: 790, y: 418 }, 'Middle East': { x: 640, y: 250 } }
// The points of a lattice as one path of dots (a zero-length line with a round cap), so that thousands of dots cost one element.
export const unDotPath = (pts: number[]) => { let d = ''; for (let i = 0; i < pts.length; i += 2) d += `M${pts[i]} ${pts[i + 1]}h0`; return d }
