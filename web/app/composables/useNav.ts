import { isHidden } from '../utils/window-pages.ts'

// The text of a section is t(`nav.${key}`) and of a tab t(`tab.${section.key}.${key}`) (the keys of assets/shell.js NAV); a footer link is t(`nav.${key}`).
export interface NavTab { key: string, to: string, icon: string, children?: NavTab[] }
export interface NavSection { key: string, to: string, icon: string, tabs: NavTab[] }

// Icons: the Heroicons of the tabs of the earlier apotypos.org (TAB_ICONS in its assets/shell.js), 11 Dec 2026.
// The sections and tabs of NAV in assets/shell.js, (the routes that are not ported yet link to their static page, see NavLink).
export const NAV: NavSection[] = [
  { key: 'home', to: '/', icon: 'home', tabs: [] },
  { key: 'media', to: '/groups', icon: 'tv', tabs: [
    { key: 'ownership', to: '/groups', icon: 'building-office-2' },
    { key: 'topics', to: '/media/topics', icon: 'tag' },
    { key: 'stories', to: '/stories', icon: 'newspaper' },
    { key: 'writing', to: '/media/writing', icon: 'pencil-square' }
  ].filter(tab => !isHidden(tab.to)) },
  { key: 'world', to: '/speeches', icon: 'document-magnifying-glass', tabs: [
    // The sub-tabs of a tab are listed under it while it is the current one (the Israel–Palestine page of the speeches is not ported yet, so its link is the static page).
    { key: 'speeches', to: '/speeches', icon: 'microphone', children: [{ key: 'speeches.all', to: '/speeches', icon: 'microphone' }, { key: 'speeches.pi', to: '/un-israel-palestine', icon: 'globe-europe-africa' }] },
    { key: 'pi', to: '/narrative', icon: 'globe-europe-africa' },
    { key: 'greekturkish', to: '/war', icon: 'flag' },
    { key: 'coverage', to: '/coverage', icon: 'eye' },
    { key: 'france', to: '/france-riots', icon: 'map-pin' },
    { key: 'rouvikonas', to: '/cases', icon: 'folder' },
    { key: 'parliament', to: '/parliament', icon: 'chat-bubble-bottom-center-text' },
    { key: 'councils', to: '/councils', icon: 'users' },
    { key: 'housing', to: '/housing', icon: 'home' },
    { key: 'elections', to: '/elections-overview', icon: 'chart-pie', children: [{ key: 'elections.overview', to: '/elections-overview', icon: 'chart-pie' }, { key: 'elections.world', to: '/elections-world', icon: 'globe-europe-africa' }] }
  ] }
]
export const FOOTER_LINKS = [
  { key: 'methodology', to: '/methodology', icon: 'book-open' },
  { key: 'about', to: '/about', icon: 'information-circle' }
]

// A detail page (the page of a story) is a page of the section of its parent tab, definePageMeta({ detail: '/stories' }); the tab that lists it is marked in the nav
// (the details of NAV in assets/shell.js).
declare module '#app' { interface PageMeta { detail?: string } }

export const useNav = () => {
  const route = useRoute()
  const detail = computed(() => route.meta.detail)
  const path = computed(() => detail.value ?? route.path)
  const section = computed(() => NAV.find(s => s.to === path.value || s.tabs.some(t => t.to === path.value || t.children?.some(c => c.to === path.value))) ?? NAV[1]!)
  const parent = computed(() => section.value.tabs.find(t => t.to === detail.value))
  return { sections: NAV, section, detail, parent }
}
