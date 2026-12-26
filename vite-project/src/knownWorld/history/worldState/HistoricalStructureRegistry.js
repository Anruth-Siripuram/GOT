// Deterministic Date-Driven Historical Structure & Settlement Registry
// Pure-function lifecycle evaluation for every top-level location in KNOWN_WORLD_LOCATIONS
// plus independent historical sub-structures inside King's Landing (Aegonfort, Red Keep,
// City Walls, Dragonpit, Urban Districts, Great Sept of Baelor).
//
// Numeric Year Convention:
//   Negative values = BC (e.g. -12000 = 12,000 BC, -114 = 114 BC, -102 = 102 BC, -2 = 2 BC)
//   Positive values = AC (e.g. 1 = 1 AC, 45 = 45 AC, 130 = 130 AC, 171 = 171 AC, 305 = 305 AC)
//
// Uncertain prehistoric dates are explicitly flagged `approximate: true` with broad ranges.

import { KNOWN_WORLD_LOCATIONS } from '../../data/knownWorldLocations.js'
import { CANON_STATUS } from '../historicalAccuracy.js'

export const LIFECYCLE_STATES = {
  NOT_YET_BUILT: 'NOT_YET_BUILT',
  FOUNDATION: 'FOUNDATION',
  UNDER_CONSTRUCTION: 'UNDER_CONSTRUCTION',
  COMPLETED: 'COMPLETED',
  DAMAGED: 'DAMAGED',
  DESTROYED: 'DESTROYED',
  RUINED: 'RUINED',
}

// Natural geographical features that always exist across all eras (never "constructed")
const ALWAYS_NATURAL_IDS = new Set([
  'lands-of-always-winter',
  'frostfangs',
  'haunted-forest',
  'fist-of-first-men',
  'hardhome',
  'bear-island',
  'skagos',
  'gods-eye',
  'the-trident',
  'greywater-watch',
  'the-arbor',
  'tarth',
  'tower-of-joy',
  'stepstones',
  'summer-islands',
  'naath',
  'basilisk-isles',
  'sothoryos',
  'ulthos',
  'jade-sea',
  'great-moraq',
  'leng',
  'dothraki-sea',
  'vaes-dothrak',
])

// Independent Sub-Structures of King's Landing (each with its own historical lifecycle!)
export const KINGS_LANDING_SUBSTRUCTURES = {
  'kl-settlement': {
    id: 'kl-settlement',
    parentId: 'kings-landing',
    name: 'Blackwater Landing & Early Settlement',
    startYear: -2,
    completeYear: 10,
    damageYear: 299,
    destroyYear: 305,
    ruinYear: 306,
    era: 'targaryen-conquest',
    house: 'House Targaryen',
    style: 'crownlands-harbor',
    type: 'settlement',
    canonStatus: CANON_STATUS.BOOK,
    approximate: false,
    sourceNote: 'Fire & Blood: town grew rapidly around the Blackwater mouth after Aegon landed in 2 BC.',
  },
  'kl-aegonfort': {
    id: 'kl-aegonfort',
    parentId: 'kings-landing',
    name: 'The Aegonfort (Timber & Earth Palisade)',
    startYear: -2,
    completeYear: 1,
    replacedYear: 35, // Torn down by Aegon I / Maegor I to build the stone Red Keep
    era: 'targaryen-conquest',
    house: 'House Targaryen',
    style: 'timber-fort',
    type: 'fortress',
    canonStatus: CANON_STATUS.BOOK,
    approximate: false,
    sourceNote: 'Fire & Blood: motte-and-bailey timber fortress raised atop Aegon’s High Hill in 2 BC, razed in 35 AC for the Red Keep.',
  },
  'kl-walls': {
    id: 'kl-walls',
    parentId: 'kings-landing',
    name: 'City Walls & Seven Gates of King’s Landing',
    startYear: 19,
    completeYear: 26,
    destroyYear: 305,
    ruinYear: 306,
    era: 'targaryen-dynasty',
    house: 'House Targaryen',
    style: 'crownlands-wall',
    type: 'fortification',
    canonStatus: CANON_STATUS.BOOK,
    approximate: false,
    sourceNote: 'Fire & Blood: Aegon I ordered stone city walls & seven gates raised in 19–26 AC.',
  },
  'kl-red-keep': {
    id: 'kl-red-keep',
    parentId: 'kings-landing',
    name: 'The Red Keep & Maegor’s Holdfast',
    startYear: 35,
    completeYear: 45,
    damageYear: 305,
    era: 'targaryen-dynasty',
    house: 'House Targaryen',
    style: 'crownlands-red-stone',
    type: 'royal-castle',
    canonStatus: CANON_STATUS.BOOK,
    approximate: false,
    sourceNote: 'Fire & Blood: begun in 35 AC under Aegon I and completed in 45 AC under Maegor I.',
  },
  'kl-urban-expansion': {
    id: 'kl-urban-expansion',
    parentId: 'kings-landing',
    name: 'Flea Bottom, Street of Steel & Capital Districts',
    startYear: 12,
    completeYear: 85,
    destroyYear: 305,
    ruinYear: 306,
    era: 'targaryen-dynasty',
    house: 'Crownlands Smallfolk',
    style: 'crownlands-urban',
    type: 'city-district',
    canonStatus: CANON_STATUS.BOOK,
    approximate: true,
    sourceNote: 'Fire & Blood: rapid urban expansion under Aegon I and Jaehaerys I.',
  },
  'kl-dragonpit': {
    id: 'kl-dragonpit',
    parentId: 'kings-landing',
    name: 'The Dragonpit (Rhaenys’s Hill)',
    startYear: 50,
    completeYear: 56,
    destroyYear: 130, // Storming of the Dragonpit during Dance of the Dragons
    ruinYear: 131,
    era: 'targaryen-dynasty',
    house: 'House Targaryen',
    style: 'valyrian-vault',
    type: 'monument',
    canonStatus: CANON_STATUS.BOOK,
    approximate: true,
    sourceNote: 'Fire & Blood: raised on Rhaenys’s Hill after Maegor burned the Sept of Remembrance; shattered in 130 AC.',
  },
  'kl-great-sept': {
    id: 'kl-great-sept',
    parentId: 'kings-landing',
    name: 'The Great Sept of Baelor (Visenya’s Hill)',
    startYear: 161,
    completeYear: 171,
    destroyYear: 303, // TV Canon wildfire destruction (still standing in Book Canon 300 AC)
    ruinYear: 304,
    era: 'targaryen-dynasty',
    house: 'Faith of the Seven',
    style: 'andal-marble-sept',
    type: 'cathedral',
    canonStatus: CANON_STATUS.DIVERGENCE,
    approximate: false,
    sourceNote: 'Book Canon: built under Baelor I (161–171 AC). Destruction by wildfire in 303 AC is Television Canon only.',
  },
}

// Explicit Historical Lifecycle Profiles for Major Cities, Castles, Monuments & Ruins
export const MAJOR_STRUCTURE_LIFECYCLES = {
  // --- King's Landing (overall city envelope; sub-structures evolve independently!) ---
  'kings-landing': {
    startYear: -2,
    completeYear: 45,
    damageYear: 299,
    destroyYear: 305,
    ruinYear: 306,
    era: 'targaryen-conquest',
    house: 'House Targaryen',
    style: 'crownlands-capital',
    type: 'capital-city',
    canonStatus: CANON_STATUS.BOOK,
    approximate: false,
    sourceNote: 'Founded at Aegon’s Landing (2 BC); developed across Aegon I, Maegor I, Jaehaerys I & Baelor I.',
  },

  // --- Harrenhal (Complete Pristine -> Melted -> Ruined Lifecycle!) ---
  harrenhal: {
    startYear: -42,
    completeYear: -2,
    destroyYear: -1,
    ruinYear: 0,
    era: 'targaryen-conquest',
    house: 'House Hoare',
    style: 'ironborn-megafortress',
    type: 'great-fortress',
    archStates: { beforeDestroy: 'pristine', afterDestroy: 'ruined' },
    canonStatus: CANON_STATUS.BOOK,
    approximate: false,
    sourceNote: 'Fire & Blood: built over 40 years by Harren the Black (c. 42–2 BC) and melted by Balerion the very day it was finished.',
  },

  // --- Old Valyria (Pristine Freehold -> 102 BC Cataclysm -> Post-Doom Ruins) ---
  valyria: {
    startYear: -5000,
    completeYear: -4500,
    destroyYear: -102,
    ruinYear: -101,
    era: 'rhoynar-migration',
    house: 'Valyrian Freehold',
    style: 'valyrian-fused-stone',
    type: 'imperial-capital',
    archStates: { beforeDestroy: 'pristine', duringDestroy: 'cataclysm', afterDestroy: 'ruined' },
    canonStatus: CANON_STATUS.BOOK,
    approximate: true,
    sourceNote: 'The World of Ice & Fire: five-thousand-year empire shattered in the Doom of 102 BC (12 years after the 114 BC Exodus).',
  },

  // --- Dragonstone (Valyrian Outpost -> 114 BC Targaryen Seat) ---
  dragonstone: {
    startYear: -320,
    completeYear: -280,
    era: 'rhoynar-migration',
    house: 'House Targaryen',
    style: 'valyrian-volcanic-citadel',
    type: 'island-fortress',
    customArchState: (year) => (year < -114 ? 'outpost' : 'default'),
    canonStatus: CANON_STATUS.BOOK,
    approximate: true,
    sourceNote: 'Built as Valyria’s westernmost outpost ~200 years before the Doom; claimed by House Targaryen in 114 BC.',
  },

  // --- The Wall & Night's Watch Castles ---
  'the-wall': {
    startYear: -8050,
    completeYear: -7800,
    damageYear: 304,
    era: 'long-night',
    house: "Night's Watch",
    style: 'ancient-ice-wall',
    type: 'mega-fortification',
    canonStatus: CANON_STATUS.LEGENDARY,
    approximate: true,
    sourceNote: 'Raised after the Battle for the Dawn (c. 8,000 BC legendary); breached at Eastwatch in 304 AC (TV Canon).',
  },
  'castle-black': {
    startYear: -7950,
    completeYear: -7750,
    era: 'long-night',
    house: "Night's Watch",
    style: 'northern-watch-keep',
    type: 'castle',
    canonStatus: CANON_STATUS.LEGENDARY,
    approximate: true,
  },
  eastwatch: {
    startYear: -7900,
    completeYear: -7700,
    destroyYear: 304, // TV Canon undead Viserion breach
    ruinYear: 305,
    era: 'long-night',
    house: "Night's Watch",
    style: 'northern-watch-port',
    type: 'castle',
    canonStatus: CANON_STATUS.TV,
    approximate: true,
  },
  'shadow-tower': {
    startYear: -7900,
    completeYear: -7700,
    era: 'long-night',
    house: "Night's Watch",
    style: 'northern-watch-keep',
    type: 'castle',
    canonStatus: CANON_STATUS.LEGENDARY,
    approximate: true,
  },

  // --- The North ---
  winterfell: {
    startYear: -8000,
    completeYear: -7400,
    damageYear: 299, // Burned by Ramsay Bolton
    rebuildYear: 303, // Restored under House Stark
    era: 'age-of-heroes',
    house: 'House Stark',
    style: 'northern-granite',
    type: 'great-castle',
    canonStatus: CANON_STATUS.LEGENDARY,
    approximate: true,
    sourceNote: 'Legendary foundation by Bran the Builder (c. 8,000 BC approx.); sacked in 299 AC.',
  },
  'white-harbor': {
    startYear: -1000,
    completeYear: -650,
    era: 'rhoynar-migration',
    house: 'House Manderly',
    style: 'northern-port-city',
    type: 'port-city',
    canonStatus: CANON_STATUS.BOOK,
    approximate: true,
    sourceNote: 'Built by House Manderly around the ancient Wolf’s Den roughly a millennium before Aegon’s Conquest.',
  },
  'moat-cailin': {
    startYear: -9500,
    completeYear: -8800,
    ruinYear: -2000, // Ancient weathered towers holding the Neck
    era: 'dawn-age',
    house: 'House Stark',
    style: 'first-men-basalt',
    type: 'causeway-fortress',
    canonStatus: CANON_STATUS.LEGENDARY,
    approximate: true,
  },
  dreadfort: { startYear: -7800, completeYear: -7200, era: 'long-night', house: 'House Bolton', style: 'northern-stone', type: 'castle', approximate: true },
  karhold: { startYear: -1000, completeYear: -850, era: 'rhoynar-migration', house: 'House Karstark', style: 'northern-stone', type: 'castle', approximate: true },
  'last-hearth': { startYear: -7500, completeYear: -7000, destroyYear: 304, ruinYear: 305, era: 'age-of-heroes', house: 'House Umber', style: 'northern-stone', type: 'castle', approximate: true },
  'deepwood-motte': { startYear: -7200, completeYear: -6800, era: 'age-of-heroes', house: 'House Glover', style: 'northern-timber', type: 'castle', approximate: true },
  'torrhens-square': { startYear: -7000, completeYear: -6600, era: 'age-of-heroes', house: 'House Tallhart', style: 'northern-stone', type: 'castle', approximate: true },
  barrowton: { startYear: -7800, completeYear: -7200, era: 'age-of-heroes', house: 'House Dustin', style: 'first-men-barrow', type: 'town', approximate: true },

  // --- Riverlands & Vale ---
  riverrun: { startYear: -7000, completeYear: -6400, era: 'age-of-heroes', house: 'House Tully', style: 'riverlands-moated', type: 'great-castle', approximate: true },
  'the-twins': {
    startYear: -320,
    completeYear: -290,
    era: 'rhoynar-migration',
    house: 'House Frey',
    style: 'riverlands-bridge-castles',
    type: 'bridge-fortress',
    canonStatus: CANON_STATUS.BOOK,
    approximate: true,
    sourceNote: 'House Frey built the twin bridge castles roughly 600 years before the War of the Five Kings (c. 300 BC).',
  },
  seagard: { startYear: -3500, completeYear: -3200, era: 'andal-invasion', house: 'House Mallister', style: 'riverlands-coastal', type: 'castle', approximate: true },
  'the-eyrie': {
    startYear: -5200,
    completeYear: -4400,
    era: 'andal-invasion',
    house: 'House Arryn',
    style: 'vale-marble-alpine',
    type: 'mountain-castle',
    canonStatus: CANON_STATUS.BOOK,
    approximate: true,
    sourceNote: 'Constructed over generations by the Andal Kings of Mountain and Vale after the Battle of the Seven Stars.',
  },
  gulltown: { startYear: -5500, completeYear: -4500, era: 'andal-invasion', house: 'House Grafton', style: 'andal-port-city', type: 'port-city', approximate: true },
  runestone: { startYear: -7600, completeYear: -7000, era: 'age-of-heroes', house: 'House Royce', style: 'first-men-stone', type: 'castle', approximate: true },
  'hearts-home': { startYear: -4800, completeYear: -4200, era: 'andal-invasion', house: 'House Corbray', style: 'vale-stone', type: 'castle', approximate: true },

  // --- Westerlands, Reach, Stormlands, Iron Islands & Dorne ---
  'casterly-rock': { startYear: -7600, completeYear: -6900, era: 'age-of-heroes', house: 'House Lannister', style: 'westerlands-mountain', type: 'great-castle', approximate: true },
  lannisport: { startYear: -6800, completeYear: -6000, damageYear: 289, rebuildYear: 292, era: 'age-of-heroes', house: 'House Lannister', style: 'westerlands-port', type: 'port-city', approximate: true },
  highgarden: { startYear: -7400, completeYear: -6600, era: 'age-of-heroes', house: 'House Gardener / Tyrell', style: 'reach-marble-garden', type: 'great-castle', approximate: true },
  oldtown: { startYear: -8200, completeYear: -7200, era: 'age-of-heroes', house: 'House Hightower', style: 'reach-ancient-city', type: 'great-city', approximate: true },
  'storms-end': { startYear: -7800, completeYear: -7200, era: 'age-of-heroes', house: 'House Durrandon / Baratheon', style: 'stormlands-drum', type: 'great-castle', approximate: true },
  summerhall: { startYear: 185, completeYear: 188, destroyYear: 259, ruinYear: 260, era: 'blackfyre-rebellions', house: 'House Targaryen', style: 'crownlands-palace', type: 'palace', canonStatus: CANON_STATUS.BOOK, approximate: false },
  pyke: { startYear: -7200, completeYear: -6500, damageYear: 289, rebuildYear: 292, era: 'age-of-heroes', house: 'House Greyjoy', style: 'ironborn-seastacks', type: 'island-castle', approximate: true },
  sunspear: { startYear: -4500, completeYear: -690, era: 'rhoynar-migration', house: 'House Martell', style: 'dornish-palace', type: 'palace-city', approximate: true },
  starfall: { startYear: -7800, completeYear: -7200, era: 'age-of-heroes', house: 'House Dayne', style: 'dornish-island', type: 'castle', approximate: true },
  yronwood: { startYear: -7400, completeYear: -6800, era: 'age-of-heroes', house: 'House Yronwood', style: 'dornish-pass', type: 'castle', approximate: true },
  hellholt: { startYear: -4200, completeYear: -3600, era: 'andal-invasion', house: 'House Uller', style: 'dornish-desert', type: 'castle', approximate: true },

  // --- Essos Free Cities & Ancient Ruins ---
  braavos: {
    startYear: -420,
    completeYear: -320,
    era: 'rhoynar-migration',
    house: 'Sealord of Braavos',
    style: 'braavosi-lagoon',
    type: 'free-city',
    canonStatus: CANON_STATUS.BOOK,
    approximate: true,
    sourceNote: 'Founded secretly by escaped Valyrian slaves roughly 300 years before the Doom (c. 400 BC approx.).',
  },
  chroyane: {
    startYear: -2500,
    completeYear: -2000,
    destroyYear: -700,
    ruinYear: -699,
    era: 'rhoynar-migration',
    house: 'Rhoynar',
    style: 'rhoynish-marble',
    type: 'river-city',
    archStates: { beforeDestroy: 'pristine', afterDestroy: 'ruined' },
    canonStatus: CANON_STATUS.BOOK,
    approximate: true,
  },
  'ghoyan-drohe': {
    startYear: -2600,
    completeYear: -2100,
    destroyYear: -700,
    ruinYear: -699,
    era: 'rhoynar-migration',
    house: 'Rhoynar',
    style: 'rhoynish-marble',
    type: 'river-city',
    archStates: { beforeDestroy: 'pristine', afterDestroy: 'ruined' },
    canonStatus: CANON_STATUS.BOOK,
    approximate: true,
  },
  volantis: { startYear: -3200, completeYear: -2600, era: 'andal-invasion', house: 'Triarchs of Volantis', style: 'valyrian-colony', type: 'free-city', approximate: true },
  pentos: { startYear: -2400, completeYear: -1900, era: 'andal-invasion', house: 'Prince of Pentos', style: 'free-city-towers', type: 'free-city', approximate: true },
  myr: { startYear: -2200, completeYear: -1700, era: 'andal-invasion', house: 'Magisters of Myr', style: 'free-city', type: 'free-city', approximate: true },
  lys: { startYear: -2300, completeYear: -1800, era: 'andal-invasion', house: 'Magisters of Lys', style: 'free-city-island', type: 'free-city', approximate: true },
  tyrosh: { startYear: -1800, completeYear: -1400, era: 'andal-invasion', house: 'Archon of Tyrosh', style: 'valyrian-outpost', type: 'free-city', approximate: true },
  norvos: { startYear: -2100, completeYear: -1600, era: 'andal-invasion', house: 'Bearded Priests', style: 'free-city-hill', type: 'free-city', approximate: true },
  qohor: { startYear: -1900, completeYear: -1500, era: 'andal-invasion', house: 'Magisters of Qohor', style: 'free-city-forest', type: 'free-city', approximate: true },
  lorath: { startYear: -1600, completeYear: -1200, era: 'andal-invasion', house: 'Lorathi', style: 'maze-makers', type: 'free-city', approximate: true },
  meereen: { startYear: -5500, completeYear: -4800, era: 'age-of-heroes', house: 'Old Ghis / Meereen', style: 'ghiscari-pyramid', type: 'great-city', approximate: true },
  astapor: { startYear: -5500, completeYear: -4800, era: 'age-of-heroes', house: 'Old Ghis / Astapor', style: 'ghiscari-pyramid', type: 'city', approximate: true },
  yunkai: { startYear: -5500, completeYear: -4800, era: 'age-of-heroes', house: 'Old Ghis / Yunkai', style: 'ghiscari-pyramid', type: 'city', approximate: true },
  qarth: { startYear: -6000, completeYear: -5000, era: 'age-of-heroes', house: 'Pureborn of Qarth', style: 'qartheen-walls', type: 'great-city', approximate: true },
  'yi-ti': { startYear: -8500, completeYear: -7500, era: 'dawn-age', house: 'Golden Empire of Yi Ti', style: 'yiti-pagoda', type: 'imperial-capital', approximate: true },
  'five-forts': { startYear: -8000, completeYear: -7600, era: 'long-night', house: 'Golden Empire of Yi Ti', style: 'fused-obsidian', type: 'mega-fortification', approximate: true },
  asshai: { startYear: -9000, completeYear: -8500, era: 'dawn-age', house: 'Shadowbinders', style: 'oily-black-stone', type: 'shadow-city', approximate: true },
}

// Build full normalized registry for all 94 top-level locations
function buildFullStructureRegistry() {
  const map = new Map()
  for (const loc of KNOWN_WORLD_LOCATIONS) {
    if (loc.parentId) continue
    const explicit = MAJOR_STRUCTURE_LIFECYCLES[loc.id]
    const isNatural = ALWAYS_NATURAL_IDS.has(loc.id) || loc.detailTier === 'geographical-landmark'
    if (explicit) {
      map.set(loc.id, {
        id: loc.id,
        name: loc.name,
        lat: loc.lat,
        lon: loc.lon,
        region: loc.region,
        continent: loc.continent,
        isNatural: false,
        ...explicit,
      })
    } else if (isNatural) {
      map.set(loc.id, {
        id: loc.id,
        name: loc.name,
        lat: loc.lat,
        lon: loc.lon,
        region: loc.region,
        continent: loc.continent,
        isNatural: true,
        startYear: -99999,
        completeYear: -99999,
        era: 'dawn-age',
        house: loc.house,
        style: loc.archetype,
        type: 'natural-landmark',
        canonStatus: CANON_STATUS.BOOK,
        approximate: false,
      })
    } else {
      // Regional castle/settlement default based on continent/region lore era
      const isCrownlands = /Crownlands/i.test(loc.region)
      const isEssos = loc.continent === 'Essos'
      const defaultStart = isCrownlands ? -2200 : isEssos ? -3000 : -5200
      const defaultComplete = defaultStart + 600
      map.set(loc.id, {
        id: loc.id,
        name: loc.name,
        lat: loc.lat,
        lon: loc.lon,
        region: loc.region,
        continent: loc.continent,
        isNatural: false,
        startYear: defaultStart,
        completeYear: defaultComplete,
        era: isEssos ? 'andal-invasion' : 'andal-invasion',
        house: loc.house,
        style: loc.archetype,
        type: loc.type || 'settlement',
        canonStatus: CANON_STATUS.BOOK,
        approximate: true,
        sourceNote: 'Broad regional settlement range (exact founding year undocumented in canon).',
      })
    }
  }
  return map
}

export const HISTORICAL_STRUCTURE_REGISTRY = buildFullStructureRegistry()

// Pure deterministic lifecycle evaluator:
// Given ANY structure record and ANY numeric year, computes its exact state & construction progress.
// 100% reversible: calling for year A -> year B -> year A ALWAYS produces identical results!
export function evaluateStructureAtYear(rec, year) {
  if (!rec) {
    return {
      state: LIFECYCLE_STATES.COMPLETED,
      visible: true,
      constructionProgress: 1,
      damageLevel: 0,
      archState: null,
    }
  }

  if (rec.isNatural) {
    return {
      state: LIFECYCLE_STATES.COMPLETED,
      visible: true,
      constructionProgress: 1,
      damageLevel: 0,
      archState: null,
    }
  }

  // Replaced structures (e.g. Aegonfort replaced by Red Keep in 35 AC)
  if (typeof rec.replacedYear === 'number' && year >= rec.replacedYear) {
    return {
      state: LIFECYCLE_STATES.NOT_YET_BUILT,
      visible: false,
      constructionProgress: 0,
      damageLevel: 0,
      archState: null,
    }
  }

  // 1. Not yet built
  if (year < rec.startYear) {
    return {
      state: LIFECYCLE_STATES.NOT_YET_BUILT,
      visible: false,
      constructionProgress: 0,
      damageLevel: 0,
      archState: null,
    }
  }

  // Custom era architectural state resolver (e.g. Dragonstone outpost -> citadel)
  const customArch = typeof rec.customArchState === 'function' ? rec.customArchState(year) : null

  // 2. Foundation & Under Construction
  if (year < rec.completeYear) {
    const span = Math.max(1, rec.completeYear - rec.startYear)
    const prog = Math.max(0.08, Math.min(0.95, (year - rec.startYear) / span))
    const state = prog < 0.25 ? LIFECYCLE_STATES.FOUNDATION : LIFECYCLE_STATES.UNDER_CONSTRUCTION
    return {
      state,
      visible: true,
      constructionProgress: prog,
      damageLevel: 0,
      archState: customArch || rec.archStates?.beforeDestroy || null,
    }
  }

  // 3. Destroyed & Persistent Ruin
  if (typeof rec.destroyYear === 'number' && year >= rec.destroyYear) {
    const isRuined = typeof rec.ruinYear === 'number' && year >= rec.ruinYear
    const archState = isRuined
      ? rec.archStates?.afterDestroy || 'ruined'
      : rec.archStates?.duringDestroy || rec.archStates?.afterDestroy || 'ruined'
    return {
      state: isRuined ? LIFECYCLE_STATES.RUINED : LIFECYCLE_STATES.DESTROYED,
      visible: true,
      constructionProgress: 1,
      damageLevel: isRuined ? 0.9 : 1.0,
      archState: customArch || archState,
    }
  }

  // 4. Temporary Damage (with optional later rebuild, e.g. Winterfell or Lannisport)
  if (typeof rec.damageYear === 'number' && year >= rec.damageYear) {
    if (typeof rec.rebuildYear !== 'number' || year < rec.rebuildYear) {
      return {
        state: LIFECYCLE_STATES.DAMAGED,
        visible: true,
        constructionProgress: 1,
        damageLevel: 0.45,
        archState: customArch || rec.archStates?.beforeDestroy || null,
      }
    }
  }

  // 5. Ancient weathered ruin without discrete destruction event (e.g. Moat Cailin)
  if (typeof rec.ruinYear === 'number' && year >= rec.ruinYear) {
    return {
      state: LIFECYCLE_STATES.RUINED,
      visible: true,
      constructionProgress: 1,
      damageLevel: 0.65,
      archState: customArch || rec.archStates?.afterDestroy || null,
    }
  }

  // 6. Completed intact state
  return {
    state: LIFECYCLE_STATES.COMPLETED,
    visible: true,
    constructionProgress: 1,
    damageLevel: 0,
    archState: customArch || rec.archStates?.beforeDestroy || null,
  }
}

export function evaluateAllStructuresAtYear(year) {
  const structures = {}
  const klSubstructures = {}
  const activeConstructions = []
  const activeRuins = []

  for (const [id, rec] of HISTORICAL_STRUCTURE_REGISTRY.entries()) {
    const res = evaluateStructureAtYear(rec, year)
    structures[id] = res
    if (res.state === LIFECYCLE_STATES.FOUNDATION || res.state === LIFECYCLE_STATES.UNDER_CONSTRUCTION) {
      activeConstructions.push({ id, name: rec.name, lat: rec.lat, lon: rec.lon, ...res })
    } else if (
      res.state === LIFECYCLE_STATES.DAMAGED ||
      res.state === LIFECYCLE_STATES.DESTROYED ||
      res.state === LIFECYCLE_STATES.RUINED
    ) {
      activeRuins.push({ id, name: rec.name, lat: rec.lat, lon: rec.lon, ...res })
    }
  }

  for (const [subId, subRec] of Object.entries(KINGS_LANDING_SUBSTRUCTURES)) {
    const res = evaluateStructureAtYear(subRec, year)
    klSubstructures[subId] = res
    if (res.state === LIFECYCLE_STATES.FOUNDATION || res.state === LIFECYCLE_STATES.UNDER_CONSTRUCTION) {
      activeConstructions.push({
        id: subId,
        parentId: 'kings-landing',
        name: subRec.name,
        lat: 13.8,
        lon: -36.2,
        ...res,
      })
    }
  }

  return { structures, klSubstructures, activeConstructions, activeRuins }
}
