import type { Tip } from '~/stores/tooltip'

// The tooltip of one speech of Αναλύσεις › ΟΗΕ, one for the dot of the hall and for the row of the list: who spoke, when, how long, what they claimed, promised and attacked, and about what.
export const useUnTip = () => {
  const { t, te, locale } = useI18n()
  const countryName = (c: string) => (locale.value === 'el' ? UN_COUNTRY_EL[c] ?? c : c)
  const topicName = (k: string) => (locale.value === 'el' && te(`un.topic.${k}`) ? t(`un.topic.${k}`) : k)
  const targetName = (key: string) => { const k = unTargetKey(key); return locale.value === 'el' && te(`un.target.${k}`) ? t(`un.target.${k}`) : k }
  const roleName = (k: string) => (te(`un.role.${k}`) ? t(`un.role.${k}`) : k)
  // The date of the data is 20260922.
  const dayName = (d: string) => new Intl.DateTimeFormat(locale.value, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8)))
  const speechTip = (r: UnSpeech, extra: Tip['rows'] = []): Tip => ({
    title: countryName(r.country),
    rows: [
      { label: t('un.tip.speaker'), value: r.speaker },
      { label: t('un.tip.role'), value: roleName(r.role) },
      { label: t('un.tip.region'), value: t(`un.region.${r.region}`), color: unRegionColor(r.region) },
      { label: t('un.tip.day'), value: r.clock ? `${dayName(r.date)} · ≈ ${String(Math.floor(r.clock / 60)).padStart(2, '0')}:${String(r.clock % 60).padStart(2, '0')}` : dayName(r.date) },
      { label: t('un.tip.minutes'), value: fmtInt(Math.round(r.seconds / 60)) },
      { label: t('un.tip.words'), value: `${fmtInt(r.words)} · ${t('un.tip.pace', { n: fmtInt(Math.round(r.words / (r.seconds / 60))) })}` },
      { label: t('un.measure.claims'), value: fmtInt(r.counts.claims) },
      { label: t('un.measure.promises'), value: fmtInt(r.counts.promises) },
      { label: t('un.measure.attacks'), value: fmtInt(r.counts.attacks) },
      ...extra
    ],
    note: [
      r.shares.length ? `${t('un.tip.topics')}: ${r.shares.slice(0, 3).map(([k, s]) => `${topicName(k)} ${fmtPct(s)}`).join(', ')}` : '',
      r.targets.length ? `${t('un.tip.targets')}: ${r.targets.slice(0, 3).map(([k, n]) => `${targetName(k)} ${n}`).join(', ')}` : '',
      r.greece.n ? `${t('un.tab.greece')}: ${t('un.greece.refs', { n: r.greece.n })} (${Object.entries(r.greece.tones).filter(([, n]) => n).map(([k, n]) => `${t(`un.tone.${k}`)} ${n}`).join(', ')})` : ''
    ].filter(Boolean).join('. ') || null,
    action: { label: t('un.tip.open'), icon: 'arrow-top-right-on-square', run: () => { window.open(unSpeechUrl(r), '_blank', 'noopener') } }
  })
  return { speechTip }
}
