import { articlesPerNode, nodeCount } from '../plegma-articles'
import { toScreen } from '../plegma-camera'
import { PLEGMA_WEB_MIN } from '../plegma-world'
import type { PlegmaStory } from '../plegma-world'
import type { StageState } from './stage-state'
import type { Ref } from 'vue'
import type { StageCore, StageDeps } from './stage-core'
import type { StageArticles } from './stage-articles'
import type { StageTheme } from './stage-theme'
import type { StageLanes } from './stage-lanes'
import type { LaneStory } from '../plegma-lanes'
import type { StageHero } from './stage-hero'
import type { TipAnchor } from '~/stores/tooltip'

// The pointer: the stage is behind the page, so it is read on the window; what it finds on the map (a story, an article, an arc of the ring) and what a click does.
export interface PointerDeps extends StageDeps {
  pointerFine: Ref<boolean>
  phone: Ref<boolean>
  canvas: Ref<HTMLCanvasElement | undefined>
  tooltip: ReturnType<typeof useTooltipStore>
  t: (key: string, named?: Record<string, unknown>) => string
  kick: () => void
}

// The stage is behind the page, so the pointer is read on the window; a card, a link or a control under it is not the map.
export const CAPTURES = 'a, button, input, select, textarea, [role="dialog"], .dcard, .plegma-card, .plegma-day, .plegma-title, .plegma-dock, .kpi-tile, .page-head, .section-nav, .trail-bar, .header-bar, .sidebar, .page-footer, .tooltip, .outlet-link-hit'

export const createStagePointer = (st: StageState, deps: PointerDeps, core: StageCore, articles: StageArticles, theme: StageTheme, hero: StageHero, lanes: StageLanes) => {
  const { plegma, reduced, locale, pointerFine, phone, canvas, tooltip, t, kick } = deps
  const { visible, placed, drift, focusStory, webFocus, behind, name } = core
  const { articleAt, ringAt, sectorOf, byOutlet, nodeArticle, isBranch, lagText, bandAt, nodePoint } = articles
  const { themeNodeAt, themeWebOf, themeRingAt } = theme
  const { explore } = hero
  const pickAt = (x: number, y: number, reach: number) => {
    if (!st.world) return null
    let best: PlegmaStory | null = null
    let bestDistance = reach
    for (const s of visible(reach / st.cam.z + 20)) {
      if (s.n < PLEGMA_WEB_MIN && s !== focusStory()) continue
      const p = { ...toScreen(st.cam, st.width, st.height, placed(s)) }
      // On Home the stories drift (draw), so the pointer finds them where they are drawn.
      if (!plegma.focus && !reduced.value) { const o = drift(s, performance.now() / 1000); p.x += o.x; p.y += o.y }
      const d = Math.hypot(p.x - x, p.y - y)
      if (d < bestDistance) { bestDistance = d; best = s }
    }
    return best
  }
  // What the stage has put in the tooltip, so that it is the stage that takes it away (the tooltip is shared with the charts of the cards): every way out of a hover ends in `leave`.
  let tipOn = false
  const show = (tip: Parameters<typeof tooltip.show>[0], e: PointerEvent, at?: TipAnchor) => { tipOn = true; tooltip.show(tip, e, at) }
  // The pointer is on the overview of the lanes (its cursor is set).
  let onOverview = false
  const hide = () => { if (!tipOn) return; tipOn = false; tooltip.hide() }
  const local = (e: PointerEvent) => {
    const box = canvas.value!.getBoundingClientRect()
    return { x: e.clientX - box.left, y: e.clientY - box.top }
  }
  // A line from the story in view to another story (as the frame last drew it at rest, st.links): the pointer near it lights it as the row of the card does, and a click opens that story.
  const LINK_REACH = 6
  let hoverLink: number | null = null
  const linkAt = (story: PlegmaStory, x: number, y: number) => {
    if (!st.world || st.links?.from !== story.id) return null
    let best: number | null = null
    let bestDistance = LINK_REACH
    for (const [id, l] of st.links.to) {
      const b = st.world.byId.get(id)
      if (!b) continue
      const a = toScreen(st.cam, st.width, st.height, l.s)
      const c = toScreen(st.cam, st.width, st.height, l.c)
      const e = toScreen(st.cam, st.width, st.height, placed(b))
      let px = a.x
      let py = a.y
      for (let i = 1; i <= 32; i++) {
        const t = i / 32
        const u = 1 - t
        const qx = u * u * a.x + 2 * u * t * c.x + t * t * e.x
        const qy = u * u * a.y + 2 * u * t * c.y + t * t * e.y
        const dx = qx - px
        const dy = qy - py
        const k = Math.max(0, Math.min(1, ((x - px) * dx + (y - py) * dy) / (dx * dx + dy * dy || 1)))
        const d = Math.hypot(px + dx * k - x, py + dy * k - y)
        if (d < bestDistance) { bestDistance = d; best = id }
        px = qx
        py = qy
      }
    }
    return best
  }
  const dropLink = () => {
    if (hoverLink === null) return
    if (plegma.hoverStory === hoverLink) plegma.setHoverStory(null)
    hoverLink = null
    document.documentElement.style.cursor = ''
  }
  const leave = () => {
    st.lantern.on = false
    dropLink()
    if (st.hoverLane >= 0) dropLane()
    if (!tipOn && !st.hover && st.hoverArticle < 0 && st.hoverNode < 0 && !st.hoverRing && st.hoverBand < 0) return
    st.hover = null
    st.hoverArticle = -1
    st.hoverBand = -1
    st.hoverNode = -1
    st.hoverRing = ''
    if (st.ringLit) { st.ringLit = false; plegma.setHighlight(null) }
    hide()
    if (reduced.value) kick()
  }
  // A node in the window: the tooltip of an article stands on its right, so the pointer can go into it.
  const anchorOf = (i: number): TipAnchor | undefined => {
    const n = nodePoint(i)
    if (!n) return undefined
    const box = canvas.value!.getBoundingClientRect()
    return { x: box.left + n.x, y: box.top + n.y, r: n.r }
  }
  // On Κλαδιά a node is one article with its time: its outlet, group, day and hour, and how long after the first it came (the start node is the first).
  // The eye opens the article in the drawer (the tooltip is held beside the node, and a click on the node pins it).
  const branchTip = (i: number) => {
    const list = plegma.articles!
    const article = list[i]!
    return {
      title: article.title ?? article.outlet,
      rows: [
        ...(article.title ? [{ label: article.outlet, value: '' }] : []),
        { label: article.group ?? t('story.nogroup'), value: `${fmtDate(athensDate(article.time!))}, ${athensClock(article.time!)}`, color: `var(--cat-${plegma.inkSlot(article)})` },
        i === 0 ? { label: t('story.branches.first'), value: '' } : { label: t('story.branches.after'), value: lagText(article.time! - list[0]!.time!) }
      ],
      field: true,
      action: { label: t('story.article.open'), icon: 'eye', run: () => plegma.read(i) }
    }
  }
  // A lane of a theme pointed at (stage-lanes.ts): the story is lit there and in the rings (stores/plegma.ts hoverStory).
  const dropLane = () => {
    const s = lanes.laneStory(st.hoverLane)
    st.hoverLane = -1
    tipKey = ''
    document.documentElement.style.cursor = ''
    if (s && plegma.hoverStory === s.id) plegma.setHoverStory(null)
  }
  // An article on a lane: its title (data/story-titles, loaded for its story when it is first pointed at), outlet, group, time and how long after the story's first article it came,
  // held beside its node.
  const titles = new Map<number, string[] | null>()
  let tipKey = ''
  const laneArticle = (s: LaneStory, lane: number, j: number, e: PointerEvent) => {
    const key = `${s.id}|${j}`
    const tip = () => {
      const o = plegma.themeLanes!.outlets[s.o[j]!]!
      const title = titles.get(s.id)?.[s.src?.[j] ?? j] || ''
      const many = s.w?.[j] ?? 1
      return {
        title: title || o.name,
        rows: [
          ...(title ? [{ label: o.name, value: '' }] : []),
          { label: o.group ?? t('story.nogroup'), value: `${fmtDate(athensDate(s.t[j]!))}, ${athensClock(s.t[j]!)}`, color: `var(--cat-${s.slot[j]})` },
          ...(many > 1 ? [{ label: t('home.field.articles'), value: fmtInt(many) }] : []),
          j === 0 ? { label: t('story.branches.first'), value: '' } : { label: t('story.branches.after'), value: lagText(s.t[j]! - s.t[0]!) }
        ],
        field: true
      }
    }
    const at = () => {
      const n = lanes.articlePoint(lane, j)
      const box = canvas.value!.getBoundingClientRect()
      return n ? { x: box.left + n.x, y: box.top + n.y, r: n.r + 3 } : undefined
    }
    if (tipKey === key && titles.get(s.id) !== null) return
    tipKey = key
    show(tip(), e, at())
    if (titles.has(s.id)) return
    titles.set(s.id, null)
    storyTitles(s.id).then((list) => {
      titles.set(s.id, list)
      if (tipKey === key) show(tip(), e, at())
    }).catch(() => titles.delete(s.id))
  }
  let last: { clientX: number, clientY: number, pointerType: string } | null = null
  let scrollFrame = 0
  const onScroll = () => {
    if (!last || scrollFrame) return
    scrollFrame = requestAnimationFrame(() => requestAnimationFrame(() => {
      scrollFrame = 0
      if (last) onMove({ ...last, buttons: 0, target: document.elementFromPoint(last.clientX, last.clientY) } as unknown as PointerEvent)
    }))
  }
  const forget = () => { last = null }
  const onMove = (e: PointerEvent) => {
    last = { clientX: e.clientX, clientY: e.clientY, pointerType: e.pointerType }
    if (!plegma.active || !st.world || e.pointerType === 'touch' || !pointerFine.value || phone.value) return
    // The pointer in a held tooltip: what it tells about stays lit.
    if (tooltip.over) return
    if ((e.target as Element | null)?.closest?.(CAPTURES)) return leave()
    // A drag of the lanes (stage-zoom.ts) moves the time and the rows: nothing under the pointer lights while it lasts.
    if (e.buttons & 1 && core.lanesOn()) return leave()
    const p = local(e)
    // In the hero the pointer is a lantern: a small patch of the ground under it clears.
    const inHero = plegma.focus === null && !behind()
    st.lantern.on = inHero && !reduced.value
    if (st.lantern.on) { st.lantern.x = p.x; st.lantern.y = p.y }
    // On the picked story the pointer finds an article first: its outlet and its day.
    const story = focusStory()
    const list = plegma.articles
    if (story && list && list.length === story.n && plegma.landed) {
      const i = articleAt(story, p.x, p.y)
      if (i >= 0 && isBranch(story)) {
        if (st.hoverArticle !== i && reduced.value) kick()
        st.hover = null
        st.hoverArticle = i
        if (st.ringLit) { st.ringLit = false; plegma.setHighlight(null) }
        show(branchTip(i), e, anchorOf(i))
        return
      }
      if (i >= 0) {
        const article = list[nodeArticle(i, list.length)]!
        const per = articlesPerNode(story.n)
        if (st.hoverArticle !== i && reduced.value) kick()
        st.hover = null
        st.hoverArticle = i
        if (st.ringLit) { st.ringLit = false; plegma.setHighlight(null) }
        // The center is the story itself, not an article: its name and its articles.
        if (i === 0) {
          st.hover = null
          if (st.hoverArticle >= 0) { st.hoverArticle = -1; if (reduced.value) kick() }
          show({ title: core.name(story), rows: [{ label: t('entity.fact.articles'), value: fmtInt(story.n) }], field: true }, e)
          return
        }
        // A node that stands for an article of the sample of headlines (or for several, one of which is in it) has the title of that article, with its outlet and day under it.
        const nodes = nodeCount(story.n)
        const from = Math.floor((i * story.n) / nodes)
        const to = Math.max(from + 1, Math.floor(((i + 1) * story.n) / nodes))
        let titled: typeof article | undefined
        for (let k = from; k < to && !titled; k++) if (list[k]!.title) titled = list[k]
        const group = article.group ?? t('story.nogroup')
        const date = fmtDate(st.world.dates[(titled ?? article).day]!)
        show(titled
          ? {
              title: titled.title!,
              rows: [
                { label: titled.outlet, value: date, color: `var(--cat-${plegma.inkSlot(titled)})` },
                { label: titled.group ?? t('story.nogroup'), value: '' },
                ...(per > 1 ? [{ label: t('story.nodes.per'), value: fmtInt(per) }] : [])
              ],
              field: true
            }
          : {
              title: article.outlet,
              rows: [
                { label: group, value: date, color: `var(--cat-${plegma.inkSlot(article)})` },
                ...(per > 1 ? [{ label: t('story.nodes.per'), value: fmtInt(per) }] : [])
              ],
              field: true
            }, e)
        return
      }
      if (st.hoverArticle >= 0) { st.hoverArticle = -1; if (reduced.value) kick() }
      // The band of the days under Κλαδιά: a step of it lights its articles on the branches, with its time and its articles in the tooltip.
      const step = bandAt(story, p.x, p.y)
      if (step) {
        if (st.hoverBand !== step.bin) {
          st.hoverBand = step.bin
          plegma.setHighlight({ from: step.from, to: step.to })
          st.ringLit = true
          kick()
        }
        show({ title: step.label, rows: [{ label: t('entity.fact.articles'), value: fmtInt(step.n) }], field: true }, e)
        return
      }
      if (st.hoverBand >= 0) {
        st.hoverBand = -1
        if (st.ringLit) { st.ringLit = false; plegma.setHighlight(null) }
        hide()
        kick()
      }
      const arc = ringAt(story, p.x, p.y)
      if (arc) {
        const key = `${arc.kind}${arc.k}`
        if (st.hoverRing !== key && reduced.value) kick()
        const changed = st.hoverRing !== key
        st.hover = null
        st.hoverRing = key
        if (arc.kind === 'g') {
          const mine = list.filter(x => sectorOf(x) === arc.k)
          const first = mine[0]
          if (changed && first) { plegma.setHighlight(byOutlet() ? { group: first.group, outlet: first.outlet } : { group: first.group }); st.ringLit = true }
          show({
            title: byOutlet() ? first?.outlet ?? '' : first?.group ?? t('story.nogroup'),
            rows: [{ label: t('home.field.articles'), value: `${fmtInt(mine.length)} · ${fmtPct(mine.length / list.length)}`, color: `var(--cat-${first?.slot ?? 0})` }],
            field: true
          }, e)
        } else {
          const counts = plegma.stance!
          const total = counts.reduce((x, y) => x + y, 0)
          show({
            title: t(`stance.${['critical', 'neutral', 'supportive'][arc.k]}`),
            rows: [{ label: t('home.field.articles'), value: `${fmtInt(counts[arc.k]!)} · ${fmtPct(counts[arc.k]! / total)}`, color: `var(--stance-${['critical', 'neutral', 'supportive'][arc.k]})` }],
            field: true
          }, e)
        }
        return
      }
      if (st.hoverRing) { st.hoverRing = ''; hide(); if (reduced.value) kick() }
      if (st.ringLit) { st.ringLit = false; plegma.setHighlight(null) }
    }
    const linked = story && plegma.landed && !plegma.leaving ? linkAt(story, p.x, p.y) : null
    if (linked !== null) {
      const b = st.world.byId.get(linked)!
      st.hover = null
      if (hoverLink !== linked) { dropLink(); hoverLink = linked; plegma.setHoverStory(linked); document.documentElement.style.cursor = 'pointer' }
      show({ title: name(b), rows: [{ label: t('home.field.articles'), value: fmtInt(b.n) }], field: true }, e)
      return
    }
    dropLink()
    // On a theme the pointer finds an article on a lane, or a lane (its title, its line or its count); the rings follow the story pointed at.
    if (core.lanesOn()) {
      // The overview of the lanes: the days in view are held there to move them.
      if (lanes.overviewAt(p.x, p.y)) {
        if (st.hoverLane >= 0) dropLane()
        hide()
        st.hover = null
        onOverview = true
        document.documentElement.style.cursor = 'grab'
        return
      }
      if (onOverview) { onOverview = false; document.documentElement.style.cursor = '' }
      const hit = lanes.laneAt(p.x, p.y)
      const s = hit ? lanes.laneStory(hit.story) : null
      if (hit && s) {
        if (st.hoverLane !== hit.story) { st.hoverLane = hit.story; plegma.setHoverStory(s.id); if (reduced.value) kick() }
        document.documentElement.style.cursor = 'pointer'
        st.hover = null
        if (hit.article >= 0) laneArticle(s, hit.story, hit.article, e)
        else {
          tipKey = ''
          // While the lanes are zoomed the rings count the articles in view: the tooltip says how many, so the two agree.
          const span = plegma.viewSpan
          let seen = 0
          if (span) for (let j = 0; j < s.t.length; j++) if (s.t[j]! >= span.from && s.t[j]! <= span.to) seen += s.w?.[j] ?? 1
          show({ title: s.name, rows: [{ label: t('home.field.articles'), value: fmtInt(s.n) }, ...(span ? [{ label: t('topic.lanes.inView'), value: fmtInt(seen) }] : []), ...(s.related.length ? [{ label: t('story.related.title'), value: fmtInt(s.related.length) }] : []), { label: t('story.branches.started'), value: `${fmtDay(athensDate(s.t[0]!))}, ${athensClock(s.t[0]!)}` }], field: true }, e)
        }
        return
      }
      if (st.hoverLane >= 0) { dropLane(); hide(); if (reduced.value) kick() }
    }
    // On the web of a group the pointer finds an outlet.
    if (webFocus()) {
      const i = themeNodeAt(p.x, p.y)
      const web = themeWebOf()
      if (i > 0 && web) {
        if (st.hoverNode !== i && reduced.value) kick()
        st.hover = null
        st.hoverNode = i
        const s = web.stories[web.story[i]!]!
        show({ title: s.name, rows: [{ label: t('home.field.articles'), value: fmtInt(s.n) }], field: true }, e)
        return
      }
      if (st.hoverNode >= 0) { st.hoverNode = -1; if (reduced.value) kick() }
      const arc = themeRingAt(p.x, p.y)
      if (arc) {
        const key = `${arc.kind}${arc.k}`
        if (st.hoverRing !== key && reduced.value) kick()
        st.hover = null
        st.hoverRing = key
        if (arc.kind === 'g') {
          const groups = plegma.themeGroups!
          const mine = groups[arc.k]!
          show({
            title: mine.name,
            rows: [{ label: t('home.field.articles'), value: `${fmtInt(mine.n)} · ${fmtPct(mine.n / groups.reduce((x, y) => x + y.n, 0))}`, color: `var(--cat-${mine.slot})` }],
            field: true
          }, e)
        } else {
          const counts = plegma.stance!
          const total = counts.reduce((x, y) => x + y, 0)
          show({
            title: t(`stance.${['critical', 'neutral', 'supportive'][arc.k]}`),
            rows: [{ label: t('home.field.articles'), value: `${fmtInt(counts[arc.k]!)} · ${fmtPct(counts[arc.k]! / total)}`, color: `var(--stance-${['critical', 'neutral', 'supportive'][arc.k]})` }],
            field: true
          }, e)
        }
        return
      }
      if (st.hoverRing) { st.hoverRing = ''; hide(); if (reduced.value) kick() }
    }
    // Only the hero tells of the stories of the world; behind a view (a story, a theme, an outlet, a group) the dots are only its background.
    if (!inHero) return leave()
    const best = pickAt(p.x, p.y, 14)
    if (!best) return leave()
    // Ground that is still black has nothing to tell yet.
    if (!st.heroCleared && (st.heroRev.get(best.id) ?? 0) < 0.9) { st.hover = null; hide(); return }
    // The story pointed at is lit.
    if (st.hover !== best && reduced.value) kick()
    st.hover = best
    const issueName = (st.world.issues[best.issue]!)
    show({
      title: name(best),
      rows: [
        { label: t('home.field.topic'), value: (locale.value === 'en' && issueName.en) || issueName.el, color: best.slot > 0 ? `var(--cat-${best.slot})` : undefined },
        { label: t('home.field.articles'), value: fmtInt(best.n) }
      ],
      field: true
    }, e)
  }
  const onClick = (e: MouseEvent) => {
    if (!plegma.active || !st.world || e.button !== 0 || e.defaultPrevented || plegma.leaving) return
    if ((e.target as Element | null)?.closest?.(CAPTURES)) return
    const box = canvas.value!.getBoundingClientRect()
    const p = { x: e.clientX - box.left, y: e.clientY - box.top }
    // In the hero a click explores: it opens no story (any pointer, a phone too).
    if (plegma.focus === null && !behind()) { explore(p.x, p.y); return }
    const story = focusStory()
    if (pointerFine.value && !phone.value && story && st.hoverArticle >= 0 && isBranch(story) && plegma.articles?.length === story.n) { tooltip.pin(branchTip(st.hoverArticle), e, anchorOf(st.hoverArticle)); return }
    if (!pointerFine.value || phone.value || st.hoverArticle >= 0 || st.hoverRing) return
    // A line from the story in view opens the story it goes to.
    if (hoverLink !== null) {
      // The line stays lit (the route change clears it), so the camera travels along the line that was clicked.
      const id = hoverLink
      hide()
      hoverLink = null
      document.documentElement.style.cursor = ''
      navigateTo(storyHref(id))
      return
    }
    // A lane of a theme opens its story.
    const lane = st.hoverLane >= 0 ? lanes.laneStory(st.hoverLane) : null
    if (lane) {
      hide()
      st.hoverLane = -1
      document.documentElement.style.cursor = ''
      navigateTo(storyHref(lane.id))
      return
    }
    // An outlet of the web of a group opens that outlet.
    const web = webFocus() ? themeWebOf() : null
    if (web && st.hoverNode > 0 && st.hoverNode < web.n) {
      const picked = web.stories[web.story[st.hoverNode]!]!
      hide()
      st.hoverNode = -1
      navigateTo(picked.href ?? storyHref(picked.id))
      return
    }
  }
  return { onMove, onScroll, forget, onClick, leave }
}
