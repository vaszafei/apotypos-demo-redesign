import type { Ref } from 'vue'
import { isZoomed, zoomDown, zoomHome, zoomMove, zoomUp, zoomWheel } from '../plegma-zoom'
import type { StageState } from './stage-state'
import type { StageCore, StageDeps } from './stage-core'
import type { StageArticles } from './stage-articles'
import type { StageLanes } from './stage-lanes'
import type { WebZoom } from '../plegma-zoom'
import { CAPTURES } from './stage-pointer'

// The input of the zoom of the story web (#222, utils/plegma/plegma-zoom.ts) and of the lanes of a theme (stage-lanes.ts, along the time only): on a story page with Κλαδιά or over
// the lanes of a theme, from 1280 px wide and with a mouse or a trackpad, the wheel or a pinch zooms; zoomed, a drag pans and a double-click goes back to the whole web. Over a card
// or a control the page keeps the pointer.
export const ZOOM_MIN_WIDTH = 1280
export interface ZoomDeps extends StageDeps {
  pointerFine: Ref<boolean>
  canvas: Ref<HTMLCanvasElement | undefined>
  kick: () => void
}

export const createStageZoom = (st: StageState, deps: ZoomDeps, core: StageCore, articles: StageArticles, lanes: StageLanes) => {
  const { plegma, pointerFine, canvas, kick } = deps
  // The zoom in view: the story's web, or the lanes of a theme when the point is over them.
  const target = (x: number, y: number): { zs: WebZoom, frame: { cx: number, cy: number, k: number }, pans?: boolean, aim?: (y: number) => void } | null => {
    const story = core.focusStory()
    if (story) {
      if (!articles.isBranch(story)) return null
      const frame = articles.zoomFrame(story)
      return frame ? { zs: st.zoom, frame } : null
    }
    const own = lanes.zoomTarget()
    return own && own.inside(x, y) ? own : null
  }
  let held: ReturnType<typeof target> = null
  // The zoom and the point of the event in px of its framing from the middle of the web, or null when the zoom does not take it.
  const viewAt = (e: MouseEvent) => {
    if (!plegma.active || !plegma.landed || plegma.leaving || !pointerFine.value || window.innerWidth < ZOOM_MIN_WIDTH) return null
    if ((e.target as Element | null)?.closest?.(CAPTURES)) return null
    const box = canvas.value?.getBoundingClientRect()
    if (!box) return null
    const tg = target(e.clientX - box.left, e.clientY - box.top)
    if (!tg) return null
    return { zs: tg.zs, at: { x: (e.clientX - box.left - tg.frame.cx) / tg.frame.k, y: (e.clientY - box.top - tg.frame.cy) / tg.frame.k }, tg }
  }
  const onWheel = (e: WheelEvent) => {
    const v = viewAt(e)
    if (!v) return
    e.preventDefault()
    // Fixed lanes do not zoom: the wheel scrolls their rows, and sideways moves their time.
    if (lanes.fixed() && v.zs !== st.zoom) {
      const k = e.deltaMode === 1 ? 32 : 1
      lanes.scrollBy(e.deltaX * k, e.deltaY * k)
      kick()
      return
    }
    zoomWheel(v.zs, { dy: e.deltaY * (e.deltaMode === 1 ? 32 : 1), ctrl: e.ctrlKey, at: v.at }, performance.now())
    v.tg.aim?.(v.at.y * v.tg.frame.k + v.tg.frame.cy)
    kick()
  }
  // A drag that moved is not a click: the click that ends it opens nothing (stage-pointer.ts reads defaultPrevented).
  let dragged = false
  // A drag on the overview of fixed lanes moves the days in view: from where it is held, or centered on the pointer when it starts outside them (`offset`: minutes from their start).
  let seek: { offset: number } | null = null
  const canvasX = (e: MouseEvent) => e.clientX - (canvas.value?.getBoundingClientRect().left ?? 0)
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return
    const box = canvas.value?.getBoundingClientRect()
    const now = lanes.viewNow()
    if (box && now && lanes.fixed() && plegma.active && plegma.landed && !plegma.leaving && !(e.target as Element | null)?.closest?.(CAPTURES) && lanes.overviewAt(e.clientX - box.left, e.clientY - box.top)) {
      e.preventDefault()
      const m = lanes.overviewMinute(e.clientX - box.left)
      seek = { offset: m >= now.from && m <= now.to ? m - now.from : (now.to - now.from) / 2 }
      lanes.seekTo(m - seek.offset)
      dragged = true
      document.documentElement.style.cursor = 'grabbing'
      kick()
      return
    }
    const v = viewAt(e)
    // The lanes of a theme that do not fit scroll with a drag even before a zoom.
    if (!v || (!isZoomed(v.zs) && !v.tg.pans)) return
    // The page under the map does not select its text while the web is dragged or double-clicked.
    e.preventDefault()
    dragged = false
    held = v.tg
    zoomDown(v.zs, v.at, performance.now())
    kick()
  }
  const onMove = (e: PointerEvent) => {
    if (seek) { lanes.seekTo(lanes.overviewMinute(canvasX(e)) - seek.offset); kick(); return }
    if (!held?.zs.drag) return
    const box = canvas.value?.getBoundingClientRect()
    if (!box) return
    const { zs, frame } = held
    zoomMove(zs, { x: (e.clientX - box.left - frame.cx) / frame.k, y: (e.clientY - box.top - frame.cy) / frame.k }, performance.now())
    document.documentElement.style.cursor = 'grabbing'
    kick()
  }
  const onUp = () => {
    if (seek) { seek = null; document.documentElement.style.cursor = ''; kick(); return }
    if (!held?.zs.drag) return
    dragged = zoomUp(held.zs, performance.now()) > 4
    held = null
    document.documentElement.style.cursor = ''
    kick()
  }
  const onClickCapture = (e: MouseEvent) => {
    if (!dragged) return
    dragged = false
    e.preventDefault()
  }
  const onDouble = (e: MouseEvent) => {
    const v = viewAt(e)
    if (!v || !isZoomed(v.zs) || (lanes.fixed() && v.zs !== st.zoom)) return
    zoomHome(v.zs, v.at, performance.now())
    v.tg.aim?.(v.at.y * v.tg.frame.k + v.tg.frame.cy)
    kick()
  }
  return { onWheel, onDown, onMove, onUp, onClickCapture, onDouble }
}
