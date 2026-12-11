// Which cards a story view has and where each one goes (KTD8): the title on top; under it the map, and on its right, side by side, the stance and the other stories of the theme
// (how the story was written is not shown, so the map has the room of the left column); the days over time in a card under that row, and the people the story names beside it.
// A story with no profile has the other stories alone on the right, and under the map its views (PlegmaStoryViews.vue) in place of the days, which are drawn in the Plegma under its web.
export type PlegmaStoryCard = 'days' | 'how' | 'related' | 'stance' | 'people' | 'claims' | 'analysis' | 'narratives'
// `right` are the columns of the row beside the map; on a narrow screen they stack.
export interface PlegmaStoryColumns { left: PlegmaStoryCard[], right: PlegmaStoryCard[][], under: PlegmaStoryCard[] }

// A story with no profile (every story from 1 October on has no stance, framing or sections) has no stance, how or people card: the map and, on its right, the other stories.
// A story of the week test (17–23 Nov) also has what each article claims, with its stance toward the government (PlegmaClaimsCard.vue), in a card under the map.
// A story with an analysis page (pages/story-analysis.vue, a mock-up: STORY_ANALYSIS_IDS) has its short card (PlegmaAnalysisCard.vue) in that row too.
export const STORY_ANALYSIS_IDS = new Set<number>([]) // the mock-ups of redesign-novweek are on other story ids
// A topic with an analysis page (pages/topic-analysis.vue, a mock-up) has its short card (PlegmaTopicAnalysisCard.vue) beside its map, over its stories.
// A story with no claims but with its main narratives coded from the titles (data/story-narratives.json, a mock-up) has them in a card under the map, where the claims card goes (PlegmaNarrativesCard.vue).
export const STORY_NARRATIVE_IDS = new Set([7700]) // Albania protests (Qwen narratives, 10 Dec 2026)
// A story with a research page of its own (static, docs/redesign/prototypes/): a link at the foot of its narratives card.
export const STORY_RESEARCH: Record<number, string> = { 7700: '/europe-unrest/albania.html' } // apotypos-research/europe-unrest, 9 Dec 2026
export const TOPIC_ANALYSIS_IDS = new Set<number>([])
export const plegmaStoryColumns = (labelled: boolean, claims = false, analysis = false, narratives = false): PlegmaStoryColumns =>
  labelled
    ? { left: [], right: [['stance'], ['related']], under: ['days', 'people'] }
    : { left: [], right: [['related']], under: [...(claims ? ['claims' as const] : []), ...(narratives && !claims ? ['narratives' as const] : []), ...(analysis ? ['analysis' as const] : [])] }