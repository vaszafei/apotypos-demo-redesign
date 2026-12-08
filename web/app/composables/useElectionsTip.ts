import type { Tip } from '~/stores/tooltip'

// The tooltips of Εκλογές: a poll (what it says about one party) and an election (what the vote was for one party).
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
  const electionTip = (e: ElwElection, key: string): Tip => ({
    title: `${t(`elw.election.${e.type}`)} · ${fmtDate(e.date)}`,
    rows: [
      { label: t(`elw.party.${key}`), value: pct(e.results[key] ?? 0), color: elwColor(key) },
      { label: t('elw.tip.valid'), value: fmtInt(e.valid) },
      { label: t('elw.tip.turnout'), value: pct((e.valid + e.blank + e.invalid) / e.registered * 100) }
    ],
    note: t(e.official ? 'elw.tip.official' : 'elw.tip.unofficial')
  })
  return { pollTip, electionTip }
}
