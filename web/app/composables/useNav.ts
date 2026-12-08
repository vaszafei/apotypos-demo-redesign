import { isHidden } from '../utils/window-pages.ts'

// The text of a section is t(`nav.${key}`) and of a tab t(`tab.${section.key}.${key}`) (the keys of assets/shell.js NAV); a footer link is t(`nav.${key}`).
export interface NavTab { key: string, to: string, icon: string, children?: NavTab[] }
export interface NavSection { key: string, to: string, icon: string, tabs: NavTab[] }

// The sections and tabs of NAV in assets/shell.js, (the routes that are not ported yet link to their static page, see NavLink).
export const NAV: NavSection[] = [
  { key: 'home', to: '/', icon: 'home', tabs: [] },
  { key: 'media', to: '/groups', icon: 'tv', tabs: [
    { key: 'ownership', to: '/groups', icon: 'account_balance' },
    { key: 'topics', to: '/media/topics', icon: 'sell' },
    { key: 'stories', to: '/stories', icon: 'sensors' },
    { key: 'writing', to: '/media/writing', icon: 'edit' }
  ].filter(tab => !isHidden(tab.to)) },
  { key: 'world', to: '/speeches', icon: 'bar_chart', tabs: [
    // The sub-tabs of a tab are listed under it while it is the current one (the Israel–Palestine page of the speeches is not ported yet, so its link is the static page).
    { key: 'speeches', to: '/speeches', icon: 'mic', children: [{ key: 'speeches.all', to: '/speeches', icon: 'mic' }, { key: 'speeches.pi', to: '/un-israel-palestine', icon: 'flag' }] },
    { key: 'pi', to: '/narrative', icon: 'space_dashboard' },
    { key: 'greekturkish', to: '/war', icon: 'local_fire_department' },
    { key: 'coverage', to: '/coverage', icon: 'find_in_page' },
    { key: 'france', to: '/france-riots', icon: 'language' },
    { key: 'rouvikonas', to: '/cases', icon: 'search' },
    { key: 'elections', to: '/elections-overview', icon: 'how_to_vote', children: [{ key: 'elections.overview', to: '/elections-overview', icon: 'how_to_vote' }, { key: 'elections.world', to: '/elections-world', icon: 'tune' }, { key: 'elections.reach', to: '/elections', icon: 'how_to_vote' }, { key: 'elections.outlets', to: '/elections/outlets', icon: 'newspaper' }, { key: 'elections.owners', to: '/elections/owners', icon: 'account_balance' }, { key: 'elections.topics', to: '/elections/topics', icon: 'sell' }, { key: 'elections.bylines', to: '/elections/bylines', icon: 'edit' }] }
  ] }
]
export const FOOTER_LINKS = [
  { key: 'methodology', to: '/methodology', icon: 'menu_book' },
  { key: 'about', to: '/about', icon: 'info' }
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
