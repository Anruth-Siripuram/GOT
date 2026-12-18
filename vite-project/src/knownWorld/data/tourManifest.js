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
  winterfell: { distance: 11.0, tilt: 0.8, startYaw: -0.45, sweepYaw: 0.55 },
  'kings-landing': { distance: 11.8, tilt: 0.82, startYaw: 0.55, sweepYaw: -0.65 },
  'red-keep': { distance: 9.6, tilt: 0.84, startYaw: 0.42, sweepYaw: -0.5 },
  dragonstone: { distance: 10.6, tilt: 0.82, startYaw: -0.5, sweepYaw: 0.6 },
  'the-eyrie': { distance: 11.2, tilt: 0.86, startYaw: -0.35, sweepYaw: 0.55 },
  pyke: { distance: 10.8, tilt: 0.8, startYaw: 0.48, sweepYaw: -0.6 },
  harrenhal: { distance: 12.2, tilt: 0.78, startYaw: -0.4, sweepYaw: 0.5 },
  braavos: { distance: 11.4, tilt: 0.82, startYaw: -0.55, sweepYaw: 0.7 },
  valyria: { distance: 12.0, tilt: 0.82, startYaw: 0.5, sweepYaw: -0.65 },
  meereen: { distance: 11.6, tilt: 0.8, startYaw: -0.42, sweepYaw: 0.55 },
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
      distance: loc.detailTier === 'geographical-landmark' ? 24 : 12.6,
      tilt: loc.detailTier === 'geographical-landmark' ? 0.56 : 0.76,
      startYaw: (index % 2 === 0 ? -1 : 1) * 0.3,
      sweepYaw: (index % 2 === 0 ? 1 : -1) * 0.4,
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
