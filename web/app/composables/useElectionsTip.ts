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
  return { pollTip }
}
