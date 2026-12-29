// Automated Wall Geometry, Continuity, Terrain Conformity & Historical Lifecycle Integrity Tests
// Run with: node --test vite-project/tests/wallGeometry.unit.mjs

import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { THE_WALL_ROUTE, lonLatToXZ } from '../src/knownWorld/data/knownWorldGeography.js'
import { KNOWN_WORLD_LOCATIONS } from '../src/knownWorld/data/knownWorldLocations.js'
import { sampleSurfaceY } from '../src/knownWorld/engine/heightmapGenerator.js'
import {
  sampleWallSpine,
  distanceToWallXZ,
  buildContinuousWallGeometries,
  createContinuousWallSystem,
} from '../src/knownWorld/engine/theWallSystem.js'
import {
  evaluateAllStructuresAtYear,
  LIFECYCLE_STATES,
} from '../src/knownWorld/history/worldState/HistoricalStructureRegistry.js'

function getVertex(attr, vIdx) {
  return [attr.getX(vIdx), attr.getY(vIdx), attr.getZ(vIdx)]
}

function dist3(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
}

test('THE_WALL_ROUTE spans coast-to-coast across northern Westeros with natural curvature', () => {
  const samples = sampleWallSpine(96)
  assert.equal(samples.length, 97, '96 segments should yield 97 spline samples')

  const [westLon, westLat] = THE_WALL_ROUTE.path[0]
  const [eastLon, eastLat] = THE_WALL_ROUTE.path[THE_WALL_ROUTE.path.length - 1]
  const westExpected = lonLatToXZ(westLon, westLat)
  const eastExpected = lonLatToXZ(eastLon, eastLat)

  const first = samples[0]
  const last = samples[samples.length - 1]

  assert.ok(
    Math.hypot(first.x - westExpected.x, first.z - westExpected.z) < 0.01,
    'Western Wall endpoint must match Bay of Ice / Gorge route start'
  )
  assert.ok(
    Math.hypot(last.x - eastExpected.x, last.z - eastExpected.z) < 0.01,
    'Eastern Wall endpoint must match Bay of Seals / Eastwatch route end'
  )

  const totalSpan = Math.hypot(last.x - first.x, last.z - first.z)
  assert.ok(totalSpan > 22 && totalSpan < 30, `Expected full coast-to-coast span ~25u, got ${totalSpan.toFixed(2)}`)

  // Verify natural geographical curvature (non-zero deviation from straight chord)
  let maxChordDeviation = 0
  const dx = last.x - first.x
  const dz = last.z - first.z
  const chordLen = Math.hypot(dx, dz)
  for (const s of samples) {
    const dev = Math.abs((s.x - first.x) * dz - (s.z - first.z) * dx) / chordLen
    if (dev > maxChordDeviation) maxChordDeviation = dev
  }
  assert.ok(maxChordDeviation > 0.25, `Wall must follow natural curvature, got max deviation ${maxChordDeviation.toFixed(3)}`)

  // Verify Wall aligns closely with Nightfort (the-wall), Castle Black & Eastwatch-by-the-Sea
  for (const id of ['the-wall', 'castle-black', 'eastwatch']) {
    const loc = KNOWN_WORLD_LOCATIONS.find((l) => l.id === id)
    assert.ok(loc, `Missing canonical location ${id}`)
    const xz = lonLatToXZ(loc.lon, loc.lat)
    const d = distanceToWallXZ(xz.x, xz.z)
    assert.ok(d < 0.65, `Wall centerline must pass flush beside ${id} (distance=${d.toFixed(3)}u)`)
  }
})

test('Continuous Wall geometry has ZERO gaps between adjacent segments across ice body and snow crest', () => {
  const samples = sampleWallSpine(96)
  const { iceGeo, snowGeo } = buildContinuousWallGeometries(samples)
  const icePos = iceGeo.attributes.position
  const snowPos = snowGeo.attributes.position
  const segCount = samples.length - 1

  let maxIceGap = 0
  let maxSnowGap = 0

  for (let i = 0; i < segCount - 1; i++) {
    // South face: quad i trailing vertices (1, 2) must equal quad i+1 leading vertices (0, 3)
    const vs0 = (i * 3 + 0) * 4
    const vs1 = ((i + 1) * 3 + 0) * 4
    maxIceGap = Math.max(
      maxIceGap,
      dist3(getVertex(icePos, vs0 + 1), getVertex(icePos, vs1 + 0)),
      dist3(getVertex(icePos, vs0 + 2), getVertex(icePos, vs1 + 3))
    )

    // North face: quad i leading/trailing reversal (0, 3) must equal quad i+1 (1, 2)
    const vn0 = (i * 3 + 1) * 4
    const vn1 = ((i + 1) * 3 + 1) * 4
    maxIceGap = Math.max(
      maxIceGap,
      dist3(getVertex(icePos, vn0 + 0), getVertex(icePos, vn1 + 1)),
      dist3(getVertex(icePos, vn0 + 3), getVertex(icePos, vn1 + 2))
    )

    // Top shoulder: quad i (1, 2) must equal quad i+1 (0, 3)
    const vt0 = (i * 3 + 2) * 4
    const vt1 = ((i + 1) * 3 + 2) * 4
    maxIceGap = Math.max(
      maxIceGap,
      dist3(getVertex(icePos, vt0 + 1), getVertex(icePos, vt1 + 0)),
      dist3(getVertex(icePos, vt0 + 2), getVertex(icePos, vt1 + 3))
    )

    // Snow crest ribbon: quad i (1, 2) must equal quad i+1 (0, 3)
    const sn0 = i * 4
    const sn1 = (i + 1) * 4
    maxSnowGap = Math.max(
      maxSnowGap,
      dist3(getVertex(snowPos, sn0 + 1), getVertex(snowPos, sn1 + 0)),
      dist3(getVertex(snowPos, sn0 + 2), getVertex(snowPos, sn1 + 3))
    )
  }

  assert.equal(maxIceGap, 0, `Expected 0.000 gap across all ice wall segments, got ${maxIceGap}`)
  assert.equal(maxSnowGap, 0, `Expected 0.000 gap across all snow crest segments, got ${maxSnowGap}`)
})

test('Wall conforms to terrain elevation across all zoom displacement scales with no floating or buried sections', () => {
  const samples = sampleWallSpine(96)
  const { syncVertices } = buildContinuousWallGeometries(samples)

  for (const dispScale of [0.65, 2.4, 5.2]) {
    const { baseYs, topYs } = syncVertices(dispScale, 1.0, false, 1.0)
    for (let i = 0; i < samples.length; i++) {
      const s = samples[i]
      const groundY = Math.max(0.06, sampleSurfaceY(s.lat, s.lon, dispScale))
      assert.ok(
        baseYs[i] < groundY - 0.1,
        `Segment ${i} at dispScale=${dispScale} is floating! baseY=${baseYs[i].toFixed(3)}, groundY=${groundY.toFixed(3)}`
      )
      assert.ok(
        topYs[i] > groundY + 0.85,
        `Segment ${i} at dispScale=${dispScale} is clipped underground! topY=${topYs[i].toFixed(3)}, groundY=${groundY.toFixed(3)}`
      )
    }
  }
})

test('All quality/LOD presets produce unbroken non-frustum-culled Wall meshes', () => {
  for (const quality of ['low', 'medium', 'high', 'ultra']) {
    const group = new THREE.Group()
    const sys = createContinuousWallSystem(group, quality, null, null)
    assert.equal(sys.wallGroup.visible, true)
    assert.equal(sys.iceMesh.frustumCulled, false, `Quality ${quality}: iceMesh must never frustum-cull partially`)
    assert.equal(sys.snowMesh.frustumCulled, false, `Quality ${quality}: snowMesh must never frustum-cull partially`)
    assert.ok(sys.samples.length >= 65, `Quality ${quality}: insufficient spine density (${sys.samples.length})`)
    sys.dispose()
  }
})

test('Historical Time Machine lifecycle: absent -> constructing -> complete -> breached -> reversible restore', () => {
  const group = new THREE.Group()
  const sys = createContinuousWallSystem(group, 'high', null, null)

  // 1. Pre-Long Night (10,000 BC): Wall does not exist yet
  const snapBefore = evaluateAllStructuresAtYear(-10000)
  assert.equal(snapBefore.structures['the-wall'].state, LIFECYCLE_STATES.NOT_YET_BUILT)
  sys.setHistoricalWallState(snapBefore.structures['the-wall'], snapBefore.structures.eastwatch)
  sys.update(2.4, 1.0)
  assert.equal(sys.wallGroup.visible, false, 'Wall must be hidden before 8050 BC')

  // 2. During Construction (7950 BC): Wall rises progressively
  const snapBuild = evaluateAllStructuresAtYear(-7950)
  assert.ok(
    snapBuild.structures['the-wall'].state === LIFECYCLE_STATES.UNDER_CONSTRUCTION ||
      snapBuild.structures['the-wall'].state === LIFECYCLE_STATES.FOUNDATION
  )
  sys.setHistoricalWallState(snapBuild.structures['the-wall'], snapBuild.structures.eastwatch)
  sys.update(2.4, 1.0)
  assert.equal(sys.wallGroup.visible, true, 'Wall must be visible during construction')

  // 3. Completed (100 AC): Continuous intact Wall from coast to coast
  const snapComplete = evaluateAllStructuresAtYear(100)
  assert.equal(snapComplete.structures['the-wall'].state, LIFECYCLE_STATES.COMPLETED)
  sys.setHistoricalWallState(snapComplete.structures['the-wall'], snapComplete.structures.eastwatch)
  sys.update(2.4, 1.0)
  assert.equal(sys.wallGroup.visible, true)
  const posAttr = sys.iceMesh.geometry.attributes.position
  const segCount = sys.samples.length - 1
  // Check top Y near Eastwatch (segment ~89) is full height when completed
  const eastSeg = Math.round(0.93 * (segCount - 1))
  const midSeg = Math.round(0.45 * (segCount - 1))
  const completeEastTopY = posAttr.getY((eastSeg * 3 + 0) * 4 + 2)
  const completeMidTopY = posAttr.getY((midSeg * 3 + 0) * 4 + 2)
  assert.ok(completeEastTopY > 1.2, `Completed Eastwatch wall topY should be high, got ${completeEastTopY}`)

  // 4. TV Canon Breach (305 AC): Localized breach at Eastwatch while central/western Wall remains intact
  const snapBreach = evaluateAllStructuresAtYear(305)
  sys.setHistoricalWallState(snapBreach.structures['the-wall'], snapBreach.structures.eastwatch)
  sys.update(2.4, 1.0)
  const breachedEastTopY = posAttr.getY((eastSeg * 3 + 0) * 4 + 2)
  const breachedMidTopY = posAttr.getY((midSeg * 3 + 0) * 4 + 2)
  assert.ok(
    breachedEastTopY < completeEastTopY - 0.75,
    `Eastwatch breach must lower Wall crest sharply (complete=${completeEastTopY.toFixed(2)}, breached=${breachedEastTopY.toFixed(2)})`
  )
  assert.ok(
    Math.abs(breachedMidTopY - completeMidTopY) < 0.01,
    'Western & central Wall must remain completely intact during Eastwatch breach'
  )

  // 5. Reverse scrub / exit Historical Mode restores 100% continuous intact Wall
  sys.setHistoricalWallState(null, null)
  sys.update(2.4, 1.0)
  const restoredEastTopY = posAttr.getY((eastSeg * 3 + 0) * 4 + 2)
  assert.ok(
    Math.abs(restoredEastTopY - completeEastTopY) < 0.01,
    'Exiting historical mode must restore exact intact Wall geometry'
  )

  sys.dispose()
})
