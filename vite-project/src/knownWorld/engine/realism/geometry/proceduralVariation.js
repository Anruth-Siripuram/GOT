// Deterministic Seeded Procedural Variation Helpers (RS-X1-01 to RS-X1-04)
// Varies wall height, window rhythm, roof pitch, rock displacement & tree curvature per seed
// while strictly preserving every location's footprint & coordinates (C-2, C-9, C-12).

import { mulberry32, hashStringToSeed } from '../materials/proceduralTextures.js'

export function sampleArchitecturalVariation(locationId = 'winterfell') {
  const rng = mulberry32(hashStringToSeed(locationId))
  return {
    seed: hashStringToSeed(locationId),
    wallHeightScale: Number((0.92 + rng() * 0.18).toFixed(4)),
    windowRhythm: Math.floor(2 + rng() * 3), // 2, 3, or 4 bays
    roofPitchScale: Number((0.9 + rng() * 0.24).toFixed(4)),
    rockDisplacement: Number((0.88 + rng() * 0.26).toFixed(4)),
    treeCurvature: Number((-0.12 + rng() * 0.24).toFixed(4)),
  }
}
