// Dynamic Complete World Tour Manifest — automatically generated from KNOWN_WORLD_LOCATIONS.
// Guarantees EVERY tour-eligible location in the database is included across Chapters I – IX.

import { KNOWN_WORLD_LOCATIONS } from './knownWorldLocations.js'

export const TOUR_CHAPTERS = [
  { id: 1, numeral: 'I', title: 'The North', subtitle: 'From the Lands of Always Winter to Moat Cailin' },
  { id: 2, numeral: 'II', title: 'The Riverlands & Vale', subtitle: 'Crossings of the Trident, Harrenhal & the Eyrie' },
  { id: 3, numeral: 'III', title: 'The Westerlands & Iron Islands', subtitle: 'Gold of Casterly Rock & Sea-Stacks of Pyke' },
  { id: 4, numeral: 'IV', title: 'The Reach & Crownlands', subtitle: 'Oldtown, Highgarden, King’s Landing & Dragonstone' },
  { id: 5, numeral: 'V', title: 'The Stormlands & Dorne', subtitle: 'Shipbreaker Bay, Sunspear & the Red Mountains' },
  { id: 6, numeral: 'VI', title: 'The Free Cities', subtitle: 'From the Titan of Braavos to the Long Bridge of Volantis' },
  { id: 7, numeral: 'VII', title: 'Central & Eastern Essos', subtitle: 'The Rhoyne, Vaes Dothrak, Qarth, Slaver’s Bay & Old Valyria' },
  { id: 8, numeral: 'VIII', title: 'The Far East', subtitle: 'Jade Sea, Golden Empire of Yi Ti, Five Forts & Asshai' },
  { id: 9, numeral: 'IX', title: 'The Southern Lands', subtitle: 'Summer Isles, Naath, Basilisk Isles, Sothoryos & Ulthos' },
]

export const TOUR_PACES = {
  short: { id: 'short', label: 'Fast', flyDuration: 1.35, dwellSeconds: 2.0, orbitSpeed: 0.32 },
  standard: { id: 'standard', label: 'Standard', flyDuration: 1.9, dwellSeconds: 3.2, orbitSpeed: 0.4 },
  extended: { id: 'extended', label: 'Extended', flyDuration: 2.5, dwellSeconds: 5.2, orbitSpeed: 0.46 },
  cinematic: { id: 'cinematic', label: 'Cinematic', flyDuration: 3.2, dwellSeconds: 7.5, orbitSpeed: 0.54 },
}

// Bespoke camera choreography for iconic destinations (approach angle, close distance, tilt & sweep)
const BESPOKE_CHOREOGRAPHY = {
  winterfell: { distance: 11.4, tilt: 0.84, startYaw: -0.45, sweepYaw: 0.55 },
  oldtown: { distance: 12.2, tilt: 0.84, startYaw: -0.42, sweepYaw: 0.55 },
  'the-hightower': { distance: 6.8, tilt: 0.96, startYaw: 0.35, sweepYaw: -0.5 },
  'the-citadel': { distance: 6.4, tilt: 0.94, startYaw: -0.32, sweepYaw: 0.48 },
  'starry-sept': { distance: 6.4, tilt: 0.94, startYaw: -0.25, sweepYaw: 0.45 },
  'oldtown-harbor': { distance: 7.2, tilt: 0.9, startYaw: 0.25, sweepYaw: -0.42 },
  'kings-landing': { distance: 12.6, tilt: 0.84, startYaw: 0.52, sweepYaw: -0.62 },
  'red-keep': { distance: 6.6, tilt: 0.96, startYaw: 0.42, sweepYaw: -0.52 },
  'great-sept-of-baelor': { distance: 6.4, tilt: 0.95, startYaw: -0.38, sweepYaw: 0.5 },
  dragonpit: { distance: 6.5, tilt: 0.94, startYaw: -0.2, sweepYaw: 0.46 },
  'flea-bottom': { distance: 6.4, tilt: 0.92, startYaw: 0.2, sweepYaw: -0.42 },
  'kings-landing-harbor': { distance: 7.4, tilt: 0.9, startYaw: 0.35, sweepYaw: -0.45 },
  dragonstone: { distance: 10.6, tilt: 0.84, startYaw: -0.5, sweepYaw: 0.6 },
  'the-eyrie': { distance: 11.2, tilt: 0.88, startYaw: -0.35, sweepYaw: 0.55 },
  pyke: { distance: 10.8, tilt: 0.82, startYaw: 0.48, sweepYaw: -0.6 },
  harrenhal: { distance: 12.2, tilt: 0.8, startYaw: -0.4, sweepYaw: 0.5 },
  // Braavos Cinematic Approach: Sea -> Titan -> Under the Archway -> Arsenal -> Canal of Heroes -> Long Canal -> Iron Bank & House of Black & White -> Harbors
  braavos: { distance: 15.8, tilt: 0.82, startYaw: 0.14, sweepYaw: -0.28 },
  'titan-of-braavos': { distance: 12.6, tilt: 0.96, startYaw: 0.08, sweepYaw: -0.18 },
  'braavos-arsenal': { distance: 8.6, tilt: 0.84, startYaw: -0.28, sweepYaw: 0.42 },
  'canal-of-heroes': { distance: 7.8, tilt: 0.88, startYaw: 0.06, sweepYaw: -0.2 },
  'long-canal': { distance: 8.2, tilt: 0.86, startYaw: -0.18, sweepYaw: 0.34 },
  'iron-bank': { distance: 7.8, tilt: 0.88, startYaw: 0.25, sweepYaw: -0.35 },
  'house-of-black-and-white': { distance: 7.8, tilt: 0.88, startYaw: -0.3, sweepYaw: 0.4 },
  'palace-of-truth': { distance: 8.2, tilt: 0.86, startYaw: 0.28, sweepYaw: -0.36 },
  'ragmans-harbor': { distance: 8.6, tilt: 0.84, startYaw: -0.15, sweepYaw: 0.3 },
  // Vaes Dothrak Cinematic Approach: Grass Sea -> Mother of Mountains & Womb -> Horse Gate -> Under Stallions along Godsway -> Western Market -> Dosh Khaleen -> Eastern Market
  'vaes-dothrak': { distance: 16.2, tilt: 0.82, startYaw: 0.06, sweepYaw: -0.22 },
  'womb-of-the-world': { distance: 12.8, tilt: 0.86, startYaw: -0.18, sweepYaw: 0.34 },
  'horse-gate': { distance: 11.4, tilt: 0.94, startYaw: 0.04, sweepYaw: -0.16 },
  'the-godsway': { distance: 8.6, tilt: 0.9, startYaw: 0.04, sweepYaw: -0.14 },
  'western-market': { distance: 8.8, tilt: 0.84, startYaw: -0.32, sweepYaw: 0.38 },
  'dosh-khaleen': { distance: 8.4, tilt: 0.86, startYaw: 0.12, sweepYaw: -0.28 },
  'eastern-market': { distance: 8.8, tilt: 0.84, startYaw: 0.32, sweepYaw: -0.38 },
  volantis: { distance: 11.8, tilt: 0.84, startYaw: 0.45, sweepYaw: -0.55 },
  valyria: { distance: 12.0, tilt: 0.84, startYaw: 0.5, sweepYaw: -0.65 },
  meereen: { distance: 11.6, tilt: 0.82, startYaw: -0.42, sweepYaw: 0.55 },
  asshai: { distance: 11.8, tilt: 0.82, startYaw: 0.45, sweepYaw: -0.55 },
}

export function buildCompleteTourManifest() {
  const eligible = KNOWN_WORLD_LOCATIONS.filter((l) => l.tourEligible !== false)
  // Sort deterministically by chapter then tourSeq so every location in the DB is guaranteed included
  const ordered = [...eligible].sort((a, b) => {
    const chDiff = (a.chapter || 99) - (b.chapter || 99)
    if (chDiff !== 0) return chDiff
    return (a.tourSeq || 999) - (b.tourSeq || 999)
  })

  const stops = ordered.map((loc, index) => {
    const chapterMeta = TOUR_CHAPTERS.find((c) => c.id === loc.chapter) || TOUR_CHAPTERS[0]
    const choreo = BESPOKE_CHOREOGRAPHY[loc.id] || {
      distance: loc.parentId ? 6.6 : loc.detailTier === 'geographical-landmark' ? 24 : 12.2,
      tilt: loc.parentId ? 0.94 : loc.detailTier === 'geographical-landmark' ? 0.56 : 0.78,
      startYaw: (index % 2 === 0 ? -1 : 1) * 0.3,
      sweepYaw: (index % 2 === 0 ? 1 : -1) * 0.42,
    }
    return {
      index,
      location: loc,
      chapter: chapterMeta,
      choreography: choreo,
    }
  })

  const chapterStartIndices = new Map()
  for (const stop of stops) {
    if (!chapterStartIndices.has(stop.chapter.id)) {
      chapterStartIndices.set(stop.chapter.id, stop.index)
    }
  }

  return {
    stops,
    totalStops: stops.length,
    chapters: TOUR_CHAPTERS,
    chapterStartIndices,
  }
}
