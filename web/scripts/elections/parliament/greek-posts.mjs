// The posts of the government in Greek: the English names of sources/cabinet.json are "<rank> of <ministry> (<field>)".
const MINISTRY = {
  'Citizen Protection': 'Προστασίας του Πολίτη',
  'Climate Crisis and Civil Protection': 'Κλιματικής Κρίσης και Πολιτικής Προστασίας',
  Culture: 'Πολιτισμού',
  Development: 'Ανάπτυξης',
  'Digital Governance': 'Ψηφιακής Διακυβέρνησης',
  'Education, Religious Affairs and Sports': 'Παιδείας, Θρησκευμάτων και Αθλητισμού',
  'Environment and Energy': 'Περιβάλλοντος και Ενέργειας',
  'Foreign Affairs': 'Εξωτερικών',
  Health: 'Υγείας',
  'Infrastructure and Transport': 'Υποδομών και Μεταφορών',
  Interior: 'Εσωτερικών',
  Justice: 'Δικαιοσύνης',
  'Labour and Social Security': 'Εργασίας και Κοινωνικής Ασφάλισης',
  'Migration and Asylum': 'Μετανάστευσης και Ασύλου',
  'National Defence': 'Εθνικής Άμυνας',
  'National Economy and Finance': 'Εθνικής Οικονομίας και Οικονομικών',
  'Rural Development and Food': 'Αγροτικής Ανάπτυξης και Τροφίμων',
  'Shipping and Island Policy': 'Ναυτιλίας και Νησιωτικής Πολιτικής',
  'Social Cohesion and Family': 'Κοινωνικής Συνοχής και Οικογένειας',
  Tourism: 'Τουρισμού'
}
const FIELD = {
  sports: 'Αθλητισμός',
  transport: 'Μεταφορές',
  'General Secretariat of Commerce': 'Γενική Γραμματεία Εμπορίου',
  'research and innovation': 'Έρευνα και Καινοτομία',
  'tertiary education': 'Ανώτατη Εκπαίδευση',
  'vocational education': 'Επαγγελματική Εκπαίδευση',
  energy: 'Ενέργεια',
  'European affairs': 'Ευρωπαϊκές Υποθέσεις',
  diaspora: 'Απόδημος Ελληνισμός',
  'economic diplomacy and outward orientation': 'Οικονομική Διπλωματία και Εξωστρέφεια',
  'mental health': 'Ψυχική Υγεία',
  'Macedonia-Thrace': 'Μακεδονία-Θράκη',
  'local government': 'Τοπική Αυτοδιοίκηση',
  'tax policy': 'Φορολογική Πολιτική',
  "and Director of the PM's Office": 'και Διευθυντής του Πολιτικού Γραφείου του Πρωθυπουργού',
  'titled Minister of Finance at the time': 'τότε με τίτλο Υπουργός Οικονομικών'
}
const RANK = { Minister: 'Υπουργός', 'Deputy Minister': 'Υφυπουργός', 'Alternate Minister': 'Αναπληρωτής Υπουργός' }
const WHOLE = {
  'Government Spokesperson': 'Κυβερνητικός Εκπρόσωπος',
  'Minister of State': 'Υπουργός Επικρατείας',
  'Deputy Minister to the Prime Minister': 'Υφυπουργός παρά τω Πρωθυπουργώ',
  'Deputy Minister to the Prime Minister and Government Spokesperson': 'Υφυπουργός παρά τω Πρωθυπουργώ και Κυβερνητικός Εκπρόσωπος',
  'Deputy Prime Minister (Vice President of the Government); appointed by decree also as Minister of State': 'Αντιπρόεδρος της Κυβέρνησης· ορίστηκε με διάταγμα και Υπουργός Επικρατείας',
  'Permanent Service ("Μόνιμη Υπηρεσιακή") Deputy Minister of Foreign Affairs': 'Μόνιμος Υπηρεσιακός Υφυπουργός Εξωτερικών'
}

export const greekPost = (en) => {
  if (WHOLE[en]) return WHOLE[en]
  const m = en.match(/^(Minister|Deputy Minister|Alternate Minister) of (.+?)(?: \((.+)\))?$/)
  if (m) {
    const [, rank, ministry, field] = m
    const min = MINISTRY[ministry]
    if (!min) throw new Error(`ministry not translated: ${ministry} (${en})`)
    if (field && !FIELD[field]) throw new Error(`field not translated: ${field} (${en})`)
    return `${RANK[rank]} ${min}${field ? ` (${FIELD[field]})` : ''}`
  }
  const d = en.match(/^Deputy Minister to the Prime Minister \((.+)\)$/)
  if (d) {
    if (!FIELD[d[1]]) throw new Error(`field not translated: ${d[1]} (${en})`)
    return `Υφυπουργός παρά τω Πρωθυπουργώ (${FIELD[d[1]]})`
  }
  throw new Error(`post not translated: ${en}`)
}
