// The app shows only the days whose articles have times (14–27 Oct). The pages October has no data for yet (#204, #214; the topic page has it)
// are hidden: left out of the nav and the search, and their route goes to Ιστορίες. Πρόσωπα is removed; its old routes go to Home.
export const HIDDEN_ROUTES = ['/media', '/media/writing']
export const GONE_ROUTES = ['/fingerprints', '/fingerprints/spread']

const bare = (path: string) => path.replace(/\/+$/, '') || '/'
export const isHidden = (path: string) => HIDDEN_ROUTES.includes(bare(path))
export const isGone = (path: string) => GONE_ROUTES.includes(bare(path))
// The pages that moved, by their old route: Θέματα was /trends, now a tab of Μέσα.
const MOVED_ROUTES: Record<string, string> = { '/trends': '/media/topics' }
export const movedTo = (path: string) => MOVED_ROUTES[bare(path)]
// The kinds of the search index that lead to those pages.
export const HIDDEN_KINDS = ['topics', 'people']
// The topic of a story, a topic count or link anywhere in the app.
export const topicsShown = !HIDDEN_KINDS.includes('topics')
// The labels of the analysed Aug–Sep set: the stance towards the government, the news share and the clickbait (no October labels yet, #204).
export const analysedShown = false
