// Verified High Valyrian Lexicon (sourced from David J. Peterson's official High Valyrian vocabulary)
// Only verified phrases are substituted when High Valyrian Mode is enabled — no fabricated words.

export const VALYRIAN_PHRASES = [
  { hv: 'Valar Morghulis', english: 'All men must die', source: 'Canonical ASOIAF / HBO' },
  { hv: 'Valar Dohaeris', english: 'All men must serve', source: 'Canonical ASOIAF / HBO' },
  { hv: 'Dracarys', english: 'Dragonfire', source: 'Canonical ASOIAF / HBO' },
  { hv: 'Zaldrīzes buzdari iksos daor', english: 'A dragon is not a slave', source: 'Official High Valyrian (GoT S3)' },
  { hv: 'Rytsas', english: 'Hello / Greetings', source: 'Official High Valyrian (D. J. Peterson)' },
  { hv: 'Geros ilas', english: 'Farewell / Go in peace', source: 'Official High Valyrian (D. J. Peterson)' },
  { hv: 'Kirimvose', english: 'Thank you', source: 'Official High Valyrian (D. J. Peterson)' },
  { hv: 'Dārys / Dāria', english: 'King / Queen', source: 'Official High Valyrian (D. J. Peterson)' },
  { hv: 'Zaldrīzes', english: 'Dragon', source: 'Official High Valyrian (D. J. Peterson)' },
  { hv: 'Sōvēs', english: 'Fly! (Command)', source: 'Official High Valyrian (HOTD)' },
  { hv: 'Dohaerās', english: 'Serve! / Obey!', source: 'Official High Valyrian (HOTD)' },
  { hv: 'Valyrio muño ēngos ñuhys issa', english: 'Valyrian is my mother tongue', source: 'Official High Valyrian (GoT S3)' },
]

// Verified label substitutions for High Valyrian UI mode
export const VALYRIAN_UI_LABELS = {
  realmTitle: { en: 'THE REALM OF WESTEROS', hv: 'VALYRIO · THE REALM OF WESTEROS' },
  dragonsNav: { en: 'DRAGONS', hv: 'ZALDRĪZES' },
  throneNav: { en: 'THE IRON THRONE', hv: 'DĀRYS THRONE' },
  greeting: { en: 'Welcome to the Chronicles', hv: 'Rytsas · Welcome to the Chronicles' },
  farewell: { en: 'All men must die.', hv: 'Valar Morghulis.' },
  reply: { en: 'All men must serve.', hv: 'Valar Dohaeris.' },
  fireCmd: { en: 'Dragonfire', hv: 'Dracarys' },
  flyCmd: { en: 'Take Flight', hv: 'Sōvēs!' },
}

export function tValyrian(key, isValyrian) {
  const entry = VALYRIAN_UI_LABELS[key]
  if (!entry) return ''
  return isValyrian ? entry.hv : entry.en
}
