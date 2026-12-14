import type { Tip } from '~/stores/tooltip'

// The tooltip of a poll in Εκλογές: what it says about one party.
export const useElectionsTip = () => {
  const { t } = useI18n()
  const pct = (v: number) => `${fmtDec(v)}%`
  const pollTip = (p: ElwPoll, key: string, vote?: { label: string, value: number }): Tip => ({
    title: `${p.pollster} · ${fmtDay(p.to)}`,
    rows: [
      { label: t(`elw.party.${key}`), value: pct(elwValue(p, key) ?? 0), color: elwColor(key) },
      { label: t('elw.tip.kind'), value: t(elwIsEstimate(p) ? 'elw.kind.estimate' : 'elw.kind.intention') },
      { label: t('elw.tip.question'), value: t(`elw.question.${p.scope}`) },
      { label: t('elw.tip.fieldwork'), value: `${fmtDay(p.from)} – ${fmtDate(p.to)}` },
      ...(p.n ? [{ label: t('elw.tip.sample'), value: fmtInt(p.n) }] : []),
      ...(p.client ? [{ label: t('elw.tip.client'), value: p.client }] : []),
      ...(p.u !== null ? [{ label: t('elw.tip.undecided'), value: pct(p.u) }] : []),
      ...(vote ? [{ label: t('elw.tip.gap', { vote: vote.label }), value: `${fmtSigned((elwValue(p, key) ?? 0) - vote.value)} ${t('elw.pp')}` }] : [])
    ],
    note: elwIsEstimate(p) ? null : t('elw.tip.rescaled')
  })
  // The tooltip of an affair on the timeline: when, what, who wrote it, and which polls asked about it; its button opens the first source.
  const { locale } = useI18n()
  const OUTLET: Record<string, string> = { flash: 'Flash.gr', iefimerida: 'Iefimerida', 'in-gr': 'in.gr', naftemporiki: 'Naftemporiki', newsbomb: 'Newsbomb', protothema: 'Protothema', tanea: locale.value === 'el' ? 'Τα Νέα' : 'Ta Nea', tovima: locale.value === 'el' ? 'Το Βήμα' : 'To Vima' }
  // The notes are written in English: the Greek tooltip carries only the flag of an unconfirmed date.
  const scandalNote = (s: ElwScandal) => [s.confirmed ? null : t('elw.scandal.unconfirmed'), locale.value === 'en' ? s.note : null].filter(Boolean).join(' ') || null
  const scandalTip = (s: ElwScandal): Tip => ({
    title: s.title[locale.value === 'el' ? 'el' : 'en'],
    rows: [
      { label: t('elw.scandal.date'), value: fmtDate(s.date) },
      { label: t('elw.scandal.affair'), value: t(`elw.scandal.${s.affair}`) },
      ...s.sources.slice(0, 3).map(src => ({ label: t('elw.scandal.source'), value: `${src.publisher} · ${fmtDay(src.published)}` })),
      ...s.polls.slice(0, 2).map(p => ({ label: t('elw.scandal.asked'), value: `${OUTLET[p.outlet] ?? p.outlet} · ${fmtDay(p.date)}` }))
    ],
    note: scandalNote(s),
    action: { label: t('elw.scandal.open'), icon: 'arrow-top-right-on-square', run: () => { window.open(s.sources[0]!.url, '_blank', 'noopener') } }
  })
  return { pollTip, scandalTip }
}
