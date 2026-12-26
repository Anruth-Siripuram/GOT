// Numerical Historical Year Resolver for All 80+ Historical Timeline Events
// Provides deterministic numeric year coordinates (negative = BC, positive = AC) so both
// event playback and continuous reversible timeline scrubbing evaluate the exact same world state.

export const EVENT_YEAR_MAP = {
  // Era 1: Dawn Age
  'dawn-arm-of-dorne': -12000,
  'dawn-hammer-of-waters': -10500,
  'dawn-the-pact': -10000,
  'dawn-first-men-kingdoms': -9000,
  // Era 2: Long Night
  'long-night-descent': -8100,
  'long-night-battle-dawn': -8020,
  'long-night-raising-wall': -7950,
  'long-night-northern-consolidation': -7500,
  // Era 3: Age of Heroes
  'heroes-bran-builder': -7700,
  'heroes-lann-clever': -7200,
  'heroes-garth-greenhand': -7000,
  'heroes-grey-king': -6700,
  // Era 4: Andal Invasion
  'andal-landing-vale': -4800,
  'andal-riverlands-faith': -4100,
  'andal-moat-cailin-repulse': -3400,
  'andal-seven-kingdoms': -2200,
  // Era 5: Rhoynar, Valyrian Exodus & The Doom
  'rhoynar-exodus-essos': -700,
  'rhoynar-landing-sunspear': -698,
  'rhoynar-principality-dorne': -685,
  'exodus-valyria-zenith': -114,
  'exodus-daenys-dreamer': -114,
  'exodus-aenar-departure': -114,
  'exodus-voyage-dragonstone': -114,
  'exodus-dragonstone-settled': -113,
  'doom-freehold-final-days': -102.3,
  'doom-signs-of-catastrophe': -102.2,
  'doom-fourteen-flames-erupt': -102,
  'doom-destruction-valyria': -101.9,
  'doom-smoking-sea-aftermath': -101,
  'doom-dragonstone-survival': -101,
  // Era 6: Targaryen Conquest (plus Harrenhal rising right before!)
  'conquest-harrenhal-construction': -18,
  'conquest-aegon-landing': -2,
  'conquest-burning-harrenhal': -1,
  'conquest-field-of-fire': -1,
  'conquest-king-who-knelt': -1,
  'conquest-iron-throne-founded': 1,
  'conquest-dornish-resistance': 10,
  // Era 7: Targaryen Dynasty (including Red Keep & Great Sept construction!)
  'dynasty-aenys-maegor': 42,
  'dynasty-jaehaerys-golden-reign': 78,
  'dynasty-viserys-aegon-ii': 120,
  'dynasty-aegon-iii-last-dragon': 153,
  'dynasty-daeron-baelor-viserys-ii': 168,
  'dynasty-aegon-iv-daeron-ii': 187,
  'dynasty-aerys-i-maekar-aegon-v': 259,
  'dynasty-jaehaerys-ii-aerys-ii': 277,
  // Era 8: Dance of the Dragons
  'dance-green-council-coronation': 129,
  'dance-rooks-rest': 129,
  'dance-sowing-gullet': 130,
  'dance-fall-kings-landing': 130,
  'dance-gods-eye': 130,
  'dance-aftermath-hour-of-wolf': 131,
  // Era 9: Blackfyre Rebellions
  'blackfyre-redgrass-field': 196,
  'blackfyre-dunk-and-egg': 209,
  'blackfyre-third-fourth': 236,
  'blackfyre-ninepenny-kings': 260,
  // Era 10: Robert's Rebellion
  'rebellion-spark-arryn': 282,
  'rebellion-battle-of-bells': 283,
  'rebellion-trident': 283,
  'rebellion-sack-kings-landing': 283,
  'rebellion-tower-of-joy-coronation': 283,
  // Era 11: Greyjoy Rebellion
  'greyjoy-burning-lannisport': 289,
  'greyjoy-fair-isle': 289,
  'greyjoy-siege-pyke': 289,
  // Era 12: War of the Five Kings
  'wot5k-five-claims': 298,
  'wot5k-whispering-wood-oxcross': 299,
  'wot5k-ironborn-north': 299,
  'wot5k-blackwater': 299,
  'wot5k-red-wedding': 299,
  'wot5k-castle-black-stannis': 300,
  // Era 13: Daenerys's Return
  'return-slavers-bay': 300,
  'return-battle-bastards': 303,
  'return-cersei-sept-daenerys-sails': 303,
  'return-goldroad-loot-train': 304,
  // Era 14: Great War (TV)
  'great-war-fall-of-wall': 304,
  'great-war-march-south': 304,
  'great-war-battle-winterfell': 305,
  'great-war-dawn-restored': 305,
  // Era 15: Final War (TV)
  'final-war-ambush-dragonstone': 305,
  'final-war-battle-kings-landing': 305,
  'final-war-throne-melted': 305,
  'final-war-six-kingdoms-independent-north': 305,
}

export function resolveYearForEvent(event) {
  if (!event) return 300
  if (typeof event.year === 'number') return event.year
  if (typeof EVENT_YEAR_MAP[event.id] === 'number') return EVENT_YEAR_MAP[event.id]
  // Fallback parser for date strings like "130 AC" or "114 BC"
  const m = String(event.date || '').match(/(\d[\d,]*)\s*(BC|AC)/i)
  if (m) {
    const val = Number(m[1].replace(/,/g, ''))
    return m[2].toUpperCase() === 'BC' ? -val : val
  }
  return 298
}
