// The dotted map of the Israel–Palestine tab: a lattice of dots on the land of each country (110 m for the world, 50 m for the zoom into a region) and the capital of each country that spoke.
// Natural Earth (public domain) in the Equal Earth projection, made once by a script outside the repo.
import dotted from './mk-world4.json'

export interface MkRegionBox { x: number, y: number, w: number, h: number, pitch: number }
export interface MkMap { w: number, h: number, grid: Record<string, number[]>, zgrids: Record<string, Record<string, number[]>>, boxes: Record<string, MkRegionBox>, dots: Record<string, { a3: string, x: number, y: number }> }
export const mkMap = dotted as MkMap
// The points of a lattice as one path of dots (a zero-length line with a round cap), so that thousands of dots cost one element.
export const mkDotPath = (pts: number[]) => { let d = ''; for (let i = 0; i < pts.length; i += 2) d += `M${pts[i]} ${pts[i + 1]}h0`; return d }
