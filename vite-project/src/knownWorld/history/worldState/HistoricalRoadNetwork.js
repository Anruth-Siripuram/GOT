// Date-Driven Historical Road & Highway Network
// Ensures modern Westerosi royal highways (Kingsroad, Roseroad, Goldroad, Riverroad built under
// Jaehaerys I ~50–85 AC) do NOT appear in ancient eras, while Valyrian Fused Stone Roads gleam
// during the Freehold and deteriorate after the Doom of 102 BC.

export const HISTORICAL_ROAD_LIFECYCLES = {
  kingsroad: {
    id: 'kingsroad',
    name: 'The Kingsroad',
    startYear: 55,
    completeYear: 85,
    approximate: true,
    note: 'Commissioned by King Jaehaerys I the Conciliator to unite Castle Black, Winterfell, King’s Landing & Storm’s End.',
  },
  roseroad: {
    id: 'roseroad',
    name: 'The Roseroad',
    startYear: 48,
    completeYear: 72,
    approximate: true,
    note: 'Formalized royal highway linking King’s Landing through Highgarden to Oldtown.',
  },
  goldroad: {
    id: 'goldroad',
    name: 'The Goldroad',
    startYear: 50,
    completeYear: 75,
    approximate: true,
    note: 'Paved highway linking Lannisport & Casterly Rock directly to King’s Landing.',
  },
  riverroad: {
    id: 'riverroad',
    name: 'The Riverroad',
    startYear: 50,
    completeYear: 78,
    approximate: true,
  },
  'high-road': {
    id: 'high-road',
    name: 'The High Road',
    startYear: -4600,
    completeYear: -3800,
    approximate: true,
  },
  'princes-pass': {
    id: 'princes-pass',
    name: "The Prince's Pass",
    startYear: -3500,
    completeYear: -2800,
    approximate: true,
  },
  boneway: {
    id: 'boneway',
    name: 'The Boneway',
    startYear: -3500,
    completeYear: -2800,
    approximate: true,
  },
  'northern-roads': {
    id: 'northern-roads',
    name: 'Northern Watch & Harbor Tracks',
    startYear: -7600,
    completeYear: -6500,
    approximate: true,
  },
  'reach-marches-road': {
    id: 'reach-marches-road',
    name: 'Reach & Marcher Road',
    startYear: -3200,
    completeYear: -2400,
    approximate: true,
  },
  'valyrian-roads': {
    id: 'valyrian-roads',
    name: 'Valyrian Fused Stone Roads',
    startYear: -4200,
    completeYear: -3200,
    deteriorateYear: -102,
    approximate: true,
    note: 'Built by the Valyrian Freehold; neglected and fractured near Valyria after the Doom of 102 BC.',
  },
  'demon-road': {
    id: 'demon-road',
    name: 'The Demon Road',
    startYear: -3600,
    completeYear: -2800,
    deteriorateYear: -102,
    approximate: true,
  },
  'dothraki-caravan': {
    id: 'dothraki-caravan',
    name: 'Eastern Steppe & Jade Caravan Trail',
    startYear: -5000,
    completeYear: -4200,
    approximate: true,
  },
}

// Pure deterministic road network evaluation for any numeric year
export function evaluateRoadsAtYear(year) {
  const states = {}
  let visibleCount = 0
  for (const [id, rec] of Object.entries(HISTORICAL_ROAD_LIFECYCLES)) {
    if (year < rec.startYear) {
      states[id] = { visible: false, progress: 0, deteriorated: false }
      continue
    }
    const span = Math.max(1, rec.completeYear - rec.startYear)
    const progress = year >= rec.completeYear ? 1 : Math.max(0.18, (year - rec.startYear) / span)
    const deteriorated = typeof rec.deteriorateYear === 'number' && year >= rec.deteriorateYear
    states[id] = { visible: true, progress, deteriorated }
    visibleCount += 1
  }
  return { states, visibleCount }
}
