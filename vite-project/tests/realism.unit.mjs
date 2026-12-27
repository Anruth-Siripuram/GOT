// Unit & Regression Test Suite for SRS v2.0 3D Known World Realism Upgrade
// Uses Node.js built-in test runner (node:test + node:assert/strict) — zero extra devDependencies.
// Covers Section 10.2 unit assertions and Section 11 regression locks.

import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'

import {
  KNOWN_WORLD_LOCATIONS,
} from '../src/knownWorld/data/knownWorldLocations.js'
import {
  WORLD_RIVERS,
  WORLD_WATERFALLS,
  WORLD_LAKES,
  lonLatToXZ,
} from '../src/knownWorld/data/knownWorldGeography.js'
import {
  sampleSurfaceY,
  sampleKnownWorldTerrain,
} from '../src/knownWorld/engine/heightmapGenerator.js'
import {
  getRealismParameters,
  createRealismContext,
  VISUAL_QUALITY_PRESETS,
} from '../src/knownWorld/engine/realism/index.js'
import { sampleCliffCrackDepth } from '../src/knownWorld/engine/realism/materials/cliffCracks.js'
import {
  generateWoodGrainBuffer,
  generateBarkBuffers,
  generateMossBuffer,
  hashStringToSeed,
} from '../src/knownWorld/engine/realism/materials/proceduralTextures.js'
import { buildFractalTreeGeometry } from '../src/knownWorld/engine/realism/geometry/fractalTree.js'
import { sampleArchitecturalVariation } from '../src/knownWorld/engine/realism/geometry/proceduralVariation.js'
import {
  buildFlowFieldBuffer,
  sampleFlowAtWorldXZ,
} from '../src/knownWorld/engine/realism/water/flowField.js'
import { createGlowRegistry } from '../src/knownWorld/engine/realism/glow/glowRegistry.js'
import { computeHeightmapConcavityAO } from '../src/knownWorld/engine/realism/postFx/aoPass.js'
import { computePracticalSplits } from '../src/knownWorld/engine/realism/shadows/cascades.js'

// ─── 1. Section 11 Regression Locks ───────────────────────────────────────────
test('Section 11 regression: 134 locations, additive WORLD_LAKES, rivers & waterfalls intact', () => {
  assert.equal(KNOWN_WORLD_LOCATIONS.length, 134, 'KNOWN_WORLD_LOCATIONS must retain all 134 entries')
  assert.ok(Array.isArray(WORLD_LAKES) && WORLD_LAKES.length >= 3, 'WORLD_LAKES additive export must exist')
  assert.ok(Array.isArray(WORLD_RIVERS) && WORLD_RIVERS.length >= 10, 'WORLD_RIVERS must remain intact')
  assert.ok(Array.isArray(WORLD_WATERFALLS) && WORLD_WATERFALLS.length >= 3, 'WORLD_WATERFALLS must remain intact')
})

// ─── 2. Foundation Tier Matrix & Feature Flags (RS-101, C-6, C-8) ─────────────
test('RS-101 / C-6 / C-8: tier matrix and mobile-low overrides obey SRS limits', () => {
  const ultra = createRealismContext({ quality: 'ultra' }).getParams()
  const high = createRealismContext({ quality: 'high' }).getParams()
  const medium = createRealismContext({ quality: 'medium' }).getParams()
  const low = createRealismContext({ quality: 'low' }).getParams()
  const mobileLow = createRealismContext({
    quality: 'low',
    deviceProfile: { isMobile: true, tier: 'mobile-low', webglVersion: 2 },
  }).getParams()

  assert.equal(ultra.bloom.enabled, true)
  assert.equal(ultra.alphaCards.budget, 6000)
  assert.equal(high.alphaCards.budget, 6000)
  assert.equal(medium.alphaCards.budget, 3000)
  assert.equal(low.alphaCards.budget, 0)
  assert.equal(low.motionBlur.enabled, false)
  assert.equal(low.reflections.enabled, false)

  // C-8 mobile-low: ONLY bloom (quarter-res) and flowWater (low) enabled
  assert.equal(mobileLow.bloom.enabled, true)
  assert.equal(mobileLow.bloom.resScale, 0.25)
  assert.equal(mobileLow.flowWater.enabled, true)
  assert.equal(mobileLow.ao.enabled, false)
  assert.equal(mobileLow.shadows.pcssBlockerSamples, 0)
  assert.equal(mobileLow.reflections.enabled, false)
  assert.equal(mobileLow.godRays.enabled, false)
  assert.equal(mobileLow.heatHaze.enabled, false)
  assert.equal(mobileLow.motionBlur.enabled, false)

  // Balanced & Cinematic presets (RS-101)
  assert.ok(VISUAL_QUALITY_PRESETS.balanced)
  assert.ok(VISUAL_QUALITY_PRESETS.cinematic)

  // Runtime feature toggles
  const ctx = createRealismContext({ quality: 'high' })
  ctx.setFeatures({ bloom: 'off', ao: 'off' })
  assert.equal(ctx.getParams().bloom.enabled, false)
  assert.equal(ctx.getParams().ao.enabled, false)
  ctx.setFeatureLevel('bloom', 'high')
  assert.equal(ctx.getParams().bloom.enabled, true)
})

// ─── 3. RS-01 Cliff Cracks & Single Height Truth (C-3) ────────────────────────
test('RS-01 / C-3: cliff cracks vanish on flat ground, activate on steep slopes, and preserve single height truth', () => {
  assert.equal(sampleCliffCrackDepth(10, 10, 0.2), 0, 'Flat ground must have zero crack depth')
  assert.equal(sampleCliffCrackDepth(10, 10, 0.54), 0, 'Slope below 0.55 must have zero crack depth')

  // Sample multiple steep coordinates; at least some must register crack depth <= 0.06
  let maxCrack = 0
  for (let i = 0; i < 40; i += 1) {
    const d = sampleCliffCrackDepth(i * 1.37 - 15, i * 0.89 - 10, 0.92)
    assert.ok(d >= 0 && d <= 0.061, `Crack depth ${d} out of [0, 0.06] range`)
    if (d > maxCrack) maxCrack = d
  }
  assert.ok(maxCrack > 0.005, 'Steep cliffs must register non-zero Worley F2-F1 crack depth')

  // Single Height Truth across 20 real Westeros & Essos locations:
  // Heightmap texture byte value (28 + elevation*178)/255 * dispScale matches sampleSurfaceY <= 0.02
  const dispScale = 3.25
  for (const loc of KNOWN_WORLD_LOCATIONS.slice(0, 20)) {
    const yA = sampleSurfaceY(loc.lat, loc.lon, dispScale)
    const sample = sampleKnownWorldTerrain(loc.lat, loc.lon)
    const hByte = sample.isLand
      ? Math.max(24, Math.min(255, Math.round(28 + sample.elevation * 178)))
      : 0
    const yHeightmap = (hByte / 255) * dispScale
    assert.ok(
      Math.abs(yA - yHeightmap) <= 0.02,
      `Height mismatch at ${loc.id}: sampleSurfaceY=${yA} vs heightmap=${yHeightmap}`
    )
  }
})

// ─── 4. RS-02 Fractal Trees: Determinism & LOD Vertex Caps ────────────────────
test('RS-02 (AC-02-a, AC-02-b): fractal trees are deterministic and obey LOD vertex caps', () => {
  const lod0A = buildFractalTreeGeometry({ species: 'pine', seed: 1337, lod: 0 })
  const lod0B = buildFractalTreeGeometry({ species: 'pine', seed: 1337, lod: 0 })
  const lod1 = buildFractalTreeGeometry({ species: 'pine', seed: 1337, lod: 1 })
  const lod2 = buildFractalTreeGeometry({ species: 'pine', seed: 1337, lod: 2 })

  assert.ok(lod0A.vertexCount <= 4000, `LOD0 verts=${lod0A.vertexCount} > 4000`)
  assert.ok(lod1.vertexCount <= 600, `LOD1 verts=${lod1.vertexCount} > 600`)
  assert.ok(lod2.vertexCount <= 120, `LOD2 verts=${lod2.vertexCount} > 120`)
  assert.ok(lod0A.leafAnchors.length >= 6, 'Fractal tree must expose terminal leafAnchors for foliage cards')

  // Byte-identical vertex positions for identical seed
  const arrA = lod0A.geometry.attributes.position.array
  const arrB = lod0B.geometry.attributes.position.array
  assert.equal(arrA.length, arrB.length)
  for (let i = 0; i < arrA.length; i += 1) {
    assert.equal(arrA[i], arrB[i], `Non-deterministic vertex at index ${i}`)
  }

  for (const sp of ['broadleaf', 'weirwood', 'cypress', 'jungle']) {
    for (const [lod, cap] of [[0, 4000], [1, 600], [2, 120]]) {
      const built = buildFractalTreeGeometry({ species: sp, seed: 42, lod })
      assert.ok(built.vertexCount <= cap, `${sp} LOD${lod} verts=${built.vertexCount} > ${cap}`)
      built.geometry.dispose()
    }
  }
  lod0A.geometry.dispose()
  lod0B.geometry.dispose()
  lod1.geometry.dispose()
  lod2.geometry.dispose()
})

// ─── 5. RS-04 Procedural Textures: Seamless Wrap & Determinism ────────────────
test('RS-04 (AC-04-b, AC-04-c): procedural wood, bark, and moss tile seamlessly and deterministically', () => {
  const size = 64
  const wood1 = generateWoodGrainBuffer(size, 101)
  const wood2 = generateWoodGrainBuffer(size, 101)
  assert.deepEqual(wood1, wood2, 'Wood generator must be deterministic')

  const bark = generateBarkBuffers(size, 202)
  const moss = generateMossBuffer(size, 303)

  // Check periodic wrap continuity between row 0 and row size-1, and col 0 and col size-1
  const checkPeriodicSmoothness = (buf, label) => {
    let maxRowStep = 0
    let maxColStep = 0
    let maxInteriorStep = 0
    for (let y = 0; y < size; y += 1) {
      const i0 = (y * size + 0) * 4
      const iEnd = (y * size + (size - 1)) * 4
      const iMid0 = (y * size + 16) * 4
      const iMid1 = (y * size + 17) * 4
      maxColStep = Math.max(maxColStep, Math.abs(buf[i0] - buf[iEnd]))
      maxInteriorStep = Math.max(maxInteriorStep, Math.abs(buf[iMid0] - buf[iMid1]))
    }
    for (let x = 0; x < size; x += 1) {
      const i0 = (0 * size + x) * 4
      const iEnd = ((size - 1) * size + x) * 4
      maxRowStep = Math.max(maxRowStep, Math.abs(buf[i0] - buf[iEnd]))
    }
    const bound = Math.max(24, maxInteriorStep * 1.6)
    assert.ok(maxColStep <= bound, `${label} horizontal wrap step ${maxColStep} exceeds ${bound}`)
    assert.ok(maxRowStep <= bound, `${label} vertical wrap step ${maxRowStep} exceeds ${bound}`)
  }

  checkPeriodicSmoothness(wood1, 'wood')
  checkPeriodicSmoothness(bark.albedo, 'bark')
  checkPeriodicSmoothness(moss, 'moss')

  assert.equal(hashStringToSeed('winterfell'), hashStringToSeed('winterfell'))
  assert.notEqual(hashStringToSeed('winterfell'), hashStringToSeed('kings-landing'))
})

// ─── 6. RS-08 Flow Field Alignment Along 3 Named Rivers ───────────────────────
test('RS-08 (AC-08-a): rasterized flow field aligns downstream along 3 named rivers', () => {
  const width = 256
  const height = 128
  const buffer = buildFlowFieldBuffer(width, height)
  const rivers = WORLD_RIVERS.filter((r) => Array.isArray(r.path) && r.path.length >= 3).slice(0, 3)
  assert.equal(rivers.length, 3, 'Expected at least 3 multi-segment rivers in WORLD_RIVERS')

  for (const river of rivers) {
    const midIdx = Math.floor(river.path.length / 2)
    const p0 = river.path[Math.max(0, midIdx - 1)]
    const p1 = river.path[Math.min(river.path.length - 1, midIdx)]
    const a = lonLatToXZ(p0[0], p0[1])
    const b = lonLatToXZ(p1[0], p1[1])
    const tx = b.x - a.x
    const tz = b.z - a.z
    const len = Math.hypot(tx, tz) || 1
    const mx = (a.x + b.x) * 0.5
    const mz = (a.z + b.z) * 0.5

    const sample = sampleFlowAtWorldXZ(buffer, width, height, mx, mz)
    const dot = sample.tx * (tx / len) + sample.tz * (tz / len)
    assert.ok(dot > 0.5, `River ${river.id} flow dot=${dot.toFixed(3)} expected > 0.5`)
    assert.ok(sample.speed > 0.1, `River ${river.id} flow speed=${sample.speed} expected > 0.1`)
  }
})

// ─── 7. RS-11 HDR Glow Registry Peaks ─────────────────────────────────────────
test('RS-11 (AC-11-b): GLOW_REGISTRY lanterns exceed HDR bloom threshold (>= 2.6) at dusk/night', () => {
  const reg = createGlowRegistry()
  const lanternMat = new THREE.MeshStandardMaterial({
    color: '#ffdf9a',
    emissive: new THREE.Color('#ffaa44'),
    emissiveIntensity: 1.0,
  })
  reg.register('test-lantern', lanternMat, { peakIntensity: 3.1, isLantern: true })

  reg.setLightingMode('dusk', 1.0)
  assert.ok(reg.getPeakLinearValue('test-lantern') >= 2.6, `Dusk peak ${reg.getPeakLinearValue('test-lantern')} < 2.6`)

  reg.setLightingMode('night', 1.0)
  assert.ok(reg.getPeakLinearValue('test-lantern') >= 2.6, `Night peak ${reg.getPeakLinearValue('test-lantern')} < 2.6`)

  const duskVal = reg.getPeakLinearValue('test-lantern')
  reg.setLightingMode('day', 1.0)
  assert.ok(reg.getPeakLinearValue('test-lantern') < duskVal, 'Daylight lantern peak should moderate below dusk peak')
  lanternMat.dispose()
})

// ─── 8. RS-06 Concavity AO Bounds ─────────────────────────────────────────────
test('RS-06 (AC-06-a, AC-06-b): heightmap concavity AO is neutral on flat ground and capped at 35%', () => {
  const flatSampler = () => 1.0
  const aoFlat = computeHeightmapConcavityAO(12, -20, flatSampler)
  assert.ok(aoFlat >= 0.99 && aoFlat <= 1.01, `Flat AO ${aoFlat} should be ~1.0`)

  // Extreme pit concavity: center 0, neighbors 50
  const pitSampler = (lat, lon) => (lat === 12 && lon === -20 ? 0 : 50)
  const aoPit = computeHeightmapConcavityAO(12, -20, pitSampler)
  assert.ok(aoPit >= 0.65 - 1e-6 && aoPit <= 1.0, `Pit AO ${aoPit} must never darken more than 35% (>= 0.65)`)
})

// ─── 9. RS-X6 Cascade Practical Splits & RS-X1 Procedural Variation ───────────
test('RS-X6 & RS-X1: cascade splits are monotonic and architectural variation is deterministic', () => {
  const splits = computePracticalSplits(0.6, 200, 3, 0.6)
  assert.equal(splits.length, 3)
  assert.ok(splits[0] > 0.6 && splits[2] === 200)
  for (let i = 1; i < splits.length; i += 1) {
    assert.ok(splits[i] > splits[i - 1], `Cascade split ${i} not strictly increasing`)
  }

  const v1 = sampleArchitecturalVariation('winterfell')
  const v2 = sampleArchitecturalVariation('winterfell')
  const v3 = sampleArchitecturalVariation('kings-landing')
  assert.deepEqual(v1, v2)
  assert.notDeepEqual(v1, v3)
})
