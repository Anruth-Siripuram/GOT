// Complete Royal Archive of Westeros — 24 Royal Dossiers (23 Official Monarchs + 1 Contested Claimant)
// Modularly split across Early Targaryens (+ Dance of the Dragons), Late Targaryens, and Post-Targaryen Eras.

import { EARLY_TARGARYEN_RULERS } from './rulers/earlyTargaryens.js'
import { LATE_TARGARYEN_RULERS } from './rulers/lateTargaryens.js'
import { POST_TARGARYEN_RULERS } from './rulers/postTargaryens.js'

export const RULERS = [
  ...EARLY_TARGARYEN_RULERS,
  ...LATE_TARGARYEN_RULERS,
  ...POST_TARGARYEN_RULERS,
]

export const RULER_DYNASTIES = ['ALL', 'Targaryen', 'Baratheon', 'Lannister', 'Stark']

export const RULER_CATEGORIES = [
  'ALL',
  'Conquerors',
  'Peaceful Rulers',
  'Warrior Kings',
  'Controversial Rulers',
  'Contested Claimants',
]

export const CANON_CLASSIFICATIONS = [
  'Shared Canon',
  'Book Canon',
  'Book & HOTD Canon',
  'TV Canon Only',
  'Shared Canon (Diverges)',
]

export const ROYAL_ARCHIVE_COUNTS = {
  total: RULERS.length,
  officialMonarchs: RULERS.filter((r) => !r.isContestedClaimant).length,
  contestedClaimants: RULERS.filter((r) => Boolean(r.isContestedClaimant)).length,
}

export function getRulerById(id) {
  if (!id) return null
  const clean = String(id).toLowerCase().trim()
  if (clean === 'aegon-ii-rhaenyra') return RULERS.find((r) => r.id === 'aegon-ii') || null
  return RULERS.find((r) => r.id === clean) || null
}
