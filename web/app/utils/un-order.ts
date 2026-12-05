// The order in which the countries spoke in the General Debate of the 81st session (22-28 Sep 2026), a morning and an afternoon session each day.
// Source: the list of the general debate on Wikipedia (en.wikipedia.org/wiki/General_debate_of_the_eighty-first_session_of_the_United_Nations_General_Assembly), checked against the UN transcript of Day 1
// (transcripts.un.org/en/asset/k17/k17s3dutob), where the 13 morning speakers come in the same order. The official list (gadebate.un.org, journal.un.org) could not be opened. The data of the speeches
// (data/speeches.json) has only the date the video was published (UTC), so the speakers of the evening are a day late there: the day of this list is used.
import type { UnSpeech } from './un-hall'

const UN_ORDER: Record<string, string[]> = {
  '20260922 AM': ['Brazil', 'United States of America', 'Jordan', 'Türkiye', 'Kyrgyzstan', 'Qatar', 'Lithuania', 'Peru', 'Chile', 'Finland', 'Luxembourg', 'France', 'Angola'],
  '20260922 PM': ['Mongolia', 'Republic of Korea', 'Suriname', 'Sierra Leone', 'Bosnia and Herzegovina', 'Dominica', 'Switzerland', 'Seychelles', 'Naoero', 'Viet Nam', 'Tanzania', 'Bhutan', 'Trinidad and Tobago', 'Japan', 'United Kingdom', 'Croatia', 'Belgium', 'Morocco'],
  '20260923 AM': ['Syria', 'Latvia', 'Romania', 'Burundi', 'Iran', 'Paraguay', 'Czechia', 'Argentina', 'Estonia', 'Timor-Leste', 'Libya', 'Palau', 'Cyprus', 'Dominican Republic', 'Botswana', 'Ecuador', 'Ukraine', 'Bulgaria', 'Central African Republic', 'Panama', 'Ethiopia'],
  '20260923 PM': ['Poland', 'Namibia', 'Slovakia', 'Kenya', 'Serbia', 'Mozambique', 'Guinea', 'Eswatini', 'Honduras', 'Montenegro', 'Venezuela', 'Uganda', 'Rwanda', 'Spain', 'Andorra', 'Democratic Republic of the Congo', 'Italy', 'Uzbekistan'],
  '20260924 AM': ['Zimbabwe', 'Madagascar', 'Ghana', 'State of Palestine', 'Guyana', 'Somalia', 'Comoros', 'Liberia', 'Bolivia', 'Hungary', 'Uruguay', 'European Union', 'Equatorial Guinea', 'Gambia', 'Colombia', 'Israel', 'Portugal'],
  '20260924 PM': ['Senegal', 'Fiji', "Côte d'Ivoire", 'Nigeria', 'Yemen', 'Kuwait', 'Barbados', 'Armenia', 'Thailand', 'Georgia', 'Bangladesh', 'Netherlands', 'Slovenia', 'Greece', 'Australia', 'Ireland', 'Nepal', 'Austria', 'South Africa'],
  '20260925 AM': ['Kiribati', 'Maldives', 'Iraq', 'Lebanon', 'Monaco', 'Marshall Islands', 'Malta', 'Lesotho', 'Tuvalu', 'North Macedonia', 'Solomon Islands', 'Saint Lucia', 'Albania', 'Papua New Guinea', 'Niger', 'Bahamas', 'Haiti', 'Liechtenstein'],
  '20260925 PM': ['Guinea-Bissau', 'Egypt', 'Saint Vincent and Grenadines', 'Tonga', 'Samoa', 'Saint Kitts and Nevis', 'Bahrain', 'Azerbaijan', 'Kazakhstan', 'Mauritania', 'Mexico', 'Mauritius', 'Chad', 'Norway', 'Guatemala', 'Sweden', 'Togo'],
  '20260926 AM': ['China', 'Micronesia', 'Belize', 'Cabo Verde', 'Moldova', 'Holy See', "Lao People's Democratic Republic", 'Cambodia', 'Philippines', 'Cuba', 'Russian Federation', 'Brunei Darussalam', 'Saudi Arabia', 'Singapore', 'Nicaragua', 'India', 'Germany', 'Belarus', 'Tajikistan', 'Tunisia'],
  '20260926 PM': ['San Marino', 'Djibouti', 'Malaysia', 'Oman', 'Gabon', 'Canada', 'Jamaica', 'Sao Tome and Principe', 'Zambia', 'Indonesia', 'Cameroon'],
  '20260928 AM': ['Mali', 'Eritrea', 'Burkina Faso', 'Algeria', 'El Salvador', 'Malawi', 'Sri Lanka', 'Congo', 'Sudan', 'United Arab Emirates', "Democratic People's Republic of Korea", 'New Zealand', 'Turkmenistan', 'Antigua and Barbuda', 'Grenada', 'South Sudan', 'Denmark', 'Costa Rica', 'Vanuatu', 'Benin'],
}

// The sessions start at 9:00 and 15:00 (A/INF/81/4). On the first day the Secretary-General and the President of the Assembly come first (Brazil began 80 minutes into the meeting).
const SESSION_START = { AM: 9 * 60, PM: 15 * 60 }
const FIRST_DAY_OPENING = 80
// The pause between two speakers, measured on Day 1 (the estimate there was within 9 minutes of the transcript for every one of the morning speakers).
const CHANGE_OVER = 2

// The speeches with the day of the list, the session, the place in the day and the estimated start (minutes from midnight; an estimate: the sum of the speeches before it in the session).
export const unWithOrder = (rows: UnSpeech[]): UnSpeech[] => {
  const by = new Map(rows.map(r => [r.country, r]))
  const out = new Map<string, UnSpeech>()
  for (const [key, countries] of Object.entries(UN_ORDER)) {
    const [day, session] = key.split(' ') as [string, 'AM' | 'PM']
    let at = SESSION_START[session] + (key === '20260922 AM' ? FIRST_DAY_OPENING : 0)
    for (const country of countries) {
      const r = by.get(country)
      if (!r) continue
      out.set(country, { ...r, date: day, session, clock: Math.round(at) })
      at += r.seconds / 60 + CHANGE_OVER
    }
  }
  const rank = new Map<string, number>()
  const perDay = new Map<string, number>()
  for (const key of Object.keys(UN_ORDER)) {
    const day = key.split(' ')[0]!
    for (const c of UN_ORDER[key]!) { if (!out.has(c)) continue; perDay.set(day, (perDay.get(day) ?? 0) + 1); rank.set(c, perDay.get(day)!) }
  }
  return rows.map((r) => { const o = out.get(r.country); return o ? { ...o, rank: rank.get(r.country) } : r })
}
