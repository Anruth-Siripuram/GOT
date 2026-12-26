// Deterministic Era-Dependent Environmental & Settlement Development State
// Controls how densely inhabited countryside settlements, ancient forest cover,
// Long Night frost, and Doom volcanic haze appear at any numeric historical year.

export function evaluateEnvironmentAtYear(year) {
  // Countryside hamlet / farmland growth curve across millennia:
  // Dawn Age (-12000) -> sparse prehistoric wilderness (0.08)
  // Age of Heroes (-7000) -> early First Men settlements (0.35)
  // Andal Era (-4000) -> spreading medieval kingdoms (0.68)
  // Conquest & Dynasty (1..305 AC) -> full Seven Kingdoms countryside (1.0)
  let settlementDensity
  if (year < -8500) settlementDensity = 0.08
  else if (year < -6000) settlementDensity = 0.34
  else if (year < -1000) settlementDensity = 0.66
  else if (year < 1) settlementDensity = 0.82
  else settlementDensity = 1.0

  // Primeval Westeros had denser forest coverage before the Andal Invasion cleared southern woods
  const forestDensity = year < -4500 ? 1.12 : 1.0

  // Era climate flags
  const isLongNight = (year >= -8150 && year <= -7850) || (year >= 304 && year <= 304.9)
  const isDoomPeak = year >= -102.5 && year <= -101.5

  return {
    settlementDensity,
    forestDensity,
    isLongNight,
    isDoomPeak,
    eraPeriodLabel: formatHistoricalYear(year),
  }
}

export function formatHistoricalYear(year) {
  const y = Math.round(Number(year) || 0)
  if (y < 0) {
    const bc = Math.abs(y)
    if (bc >= 1000) return `c. ${bc.toLocaleString('en-US')} BC`
    return `${bc} BC`
  }
  if (y === 0) return '1 BC / 1 AC'
  return `${y} AC`
}
