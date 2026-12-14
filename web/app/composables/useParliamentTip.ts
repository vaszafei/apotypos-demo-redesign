import type { Tip } from '~/stores/tooltip'

// The color of a group in the hall: the party's own; the deputies with no group are a neutral.
export const parColor = (group: string) => (group === 'independent' ? 'color-mix(in srgb, var(--ink) 38%, var(--surface-page))' : group === 'unknown' ? 'color-mix(in srgb, var(--ink) 14%, var(--surface-page))' : elwColor(group))

// The tooltip of a deputy in the hall: the group (and since when), the constituency, the post in the government; its button opens the page of the deputy on hellenicparliament.gr.
export const useParliamentTip = () => {
  const { t, locale } = useI18n()
  const groupName = (g: string) => (g === 'independent' ? t('elp.independent') : g === 'unknown' ? t('elp.unknown') : t(`elw.party.${g}`))
  const isId = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-/.test(id)
  const mpTip = (s: ParSitting, iso: string, posts: Record<string, string> = {}): Tip => {
    const since = parSince(s.mp, iso)
    return {
      title: s.mp.name,
      rows: [
        { label: t('elp.tip.group'), value: groupName(s.group), color: parColor(s.group) },
        ...(since ? [{ label: t(parSinceApprox(s.mp, iso) ? 'elp.tip.sinceBy' : 'elp.tip.since'), value: fmtDate(since) }] : []),
        ...(s.mp.constituency ? [{ label: t('elp.tip.constituency'), value: s.mp.constituency }] : []),
      ],
      // The post has a long name: it goes in the line of the note, which wraps.
      note: s.post ? `${t('elp.tip.post')}: ${locale.value === 'el' ? posts[s.post] ?? s.post : s.post}` : null,
      action: isId(s.mp.id) ? { label: t('elp.tip.open'), icon: 'arrow-top-right-on-square', run: () => { window.open(`https://www.hellenicparliament.gr/Vouleftes/Viografika-Stoicheia/?MPId=${s.mp.id}`, '_blank', 'noopener') } } : undefined
    }
  }
  const eventTip = (e: ParEvent, locale: string): Tip => ({
    title: e.title[locale === 'el' ? 'el' : 'en'],
    rows: [{ label: t('elw.scandal.date'), value: fmtDate(e.date) }, ...e.sources.slice(0, 2).map(src => ({ label: t('elw.scandal.source'), value: `${src.publisher} · ${fmtDay(src.published)}` }))],
    action: e.sources[0] ? { label: t('elw.scandal.open'), icon: 'arrow-top-right-on-square', run: () => { window.open(e.sources[0]!.url, '_blank', 'noopener') } } : undefined
  })
  return { mpTip, eventTip, groupName }
}
