export interface StoryIssue { el: string, en: string, soft: boolean, catchAll: boolean }
// days: pairs of [day index, articles]. A generic story ("Άλλα διεθνή") is a bucket, not a story.
export interface Story { id: number, el: string, en?: string, issue: number, outlets: number, generic: boolean, days: number[] }
// weekStoryFrom: the first id of the stories of the week test (17–23 Nov, make-week-fixtures.py); the page Ιστορίες leaves them out, as the published demo has only October.
export interface StoriesData { dates: string[], issues: StoryIssue[], stories: Story[], updatedAt: string, weekStoryFrom?: number }
export interface StoryDay { s: Story, n: number }
