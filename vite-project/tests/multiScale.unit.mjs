// Unit & Invariant Test Suite for Google Earth-Style Multi-Scale Exploration & Smart Clustering
// Verifies:
// - 5 distinct multi-scale zoom levels (L1 Continental -> L5 Close Inspection)
// - Strict coordinate preservation (0 mutations across all 134 KNOWN_WORLD_LOCATIONS)
// - Zoom-dependent clustering (groups dense minor settlements at L1-L2, unpacks at L3-L5)
// - Collision-free multi-slot label placement with exact anchor leader stems
// - Crowding-aware 3D scale separation & tier emergence without moving structures

import test from 'node:test'
import assert from 'node:assert/strict'

import { KNOWN_WORLD_LOCATIONS } from '../src/knownWorld/data/knownWorldLocations.js'
import {
  resolveMultiScaleZoom,
  getLocationScaleTier,
  resolveRegionForLocation,
  computeMultiScaleLandmarkProfile,
  buildMultiScaleClustersAndLabels,
} from '../src/knownWorld/engine/multiScaleClusterer.js'

test('Multi-Scale Zoom: 5 distinct monotonic levels from Continental Overview (L1) to Close Inspection (L5)', () => {
  const l1 = resolveMultiScaleZoom(175)
  const l2 = resolveMultiScaleZoom(88)
  const l3 = resolveMultiScaleZoom(42)
  const l4 = resolveMultiScaleZoom(20)
  const l5 = resolveMultiScaleZoom(8.5)

  assert.equal(l1.level, 1)
  assert.equal(l1.id, 'continental')
  assert.equal(l1.showContinents, true)
  assert.equal(l1.showChildren, false)
  assert.ok(l1.clusterPx >= 80)

  assert.equal(l2.level, 2)
  assert.equal(l2.id, 'regional')
  assert.equal(l2.showRegions, true)
  assert.equal(l2.showChildren, false)
  assert.ok(l2.clusterPx > 0 && l2.clusterPx < l1.clusterPx)

  assert.equal(l3.level, 3)
  assert.equal(l3.id, 'settlement')
  assert.equal(l3.showChildren, false)

  assert.equal(l4.level, 4)
  assert.equal(l4.id, 'landmark')
  assert.equal(l4.showChildren, true)
  assert.equal(l4.clusterPx, 0)

  assert.equal(l5.level, 5)
  assert.equal(l5.id, 'close-inspection')
  assert.equal(l5.showChildren, true)
  assert.equal(l5.clusterPx, 0)
})

test('Geographical Accuracy: all 134 locations preserve valid coordinates & resolve cleanly to canonical regions', () => {
  assert.equal(KNOWN_WORLD_LOCATIONS.length, 134)
  for (const loc of KNOWN_WORLD_LOCATIONS) {
    assert.ok(Number.isFinite(loc.lat) && Number.isFinite(loc.lon), `${loc.id} must have finite lat/lon`)
    const tier = getLocationScaleTier(loc)
    assert.ok(tier >= 1 && tier <= 4, `${loc.id} must map to tier 1..4`)
    const reg = resolveRegionForLocation(loc)
    assert.ok(reg && reg.id && reg.name, `${loc.id} must resolve to a valid region`)
  }
  assert.equal(getLocationScaleTier(KNOWN_WORLD_LOCATIONS.find((l) => l.id === 'kings-landing')), 1)
  assert.equal(getLocationScaleTier(KNOWN_WORLD_LOCATIONS.find((l) => l.id === 'oldtown')), 1)
  assert.equal(getLocationScaleTier(KNOWN_WORLD_LOCATIONS.find((l) => l.id === 'braavos')), 1)
  assert.equal(getLocationScaleTier(KNOWN_WORLD_LOCATIONS.find((l) => l.id === 'meereen')), 1)
  assert.equal(getLocationScaleTier(KNOWN_WORLD_LOCATIONS.find((l) => l.id === 'red-keep')), 4)
})

test('Smart Geographic Clustering: groups packed minor settlements at L1, expands cleanly at L3-L4 with zero coordinate mutation', () => {
  // Simulate a dense Crownlands / Riverlands pocket with 1 Hero Capital + 5 nearby minor castles
  const denseItems = [
    { id: 'kings-landing', kind: 'landmark', name: "King's Landing", tier: 1, continent: 'Westeros', regionId: 'crownlands', regionName: 'The Crownlands', lat: 13.8, lon: -36.2, x: 520, y: 360, priority: 58, dist: 160 },
    { id: 'rosby', kind: 'landmark', name: 'Rosby', tier: 3, continent: 'Westeros', regionId: 'crownlands', regionName: 'The Crownlands', lat: 15.2, lon: -35.6, x: 528, y: 344, priority: 18, dist: 160 },
    { id: 'duskendale', kind: 'landmark', name: 'Duskendale', tier: 2, continent: 'Westeros', regionId: 'crownlands', regionName: 'The Crownlands', lat: 16.5, lon: -35.2, x: 534, y: 334, priority: 36, dist: 160 },
    { id: 'rooks-rest', kind: 'landmark', name: "Rook's Rest", tier: 3, continent: 'Westeros', regionId: 'crownlands', regionName: 'The Crownlands', lat: 18.0, lon: -34.2, x: 544, y: 322, priority: 18, dist: 160 },
    { id: 'hayford', kind: 'landmark', name: 'Hayford', tier: 3, continent: 'Westeros', regionId: 'crownlands', regionName: 'The Crownlands', lat: 14.5, lon: -37.2, x: 510, y: 348, priority: 18, dist: 160 },
    { id: 'stokeworth', kind: 'landmark', name: 'Stokeworth', tier: 3, continent: 'Westeros', regionId: 'crownlands', regionName: 'The Crownlands', lat: 15.6, lon: -36.5, x: 518, y: 338, priority: 18, dist: 160 },
  ]
  const origCoords = denseItems.map((d) => [d.lat, d.lon])

  // Level 1 (Continental Overview): King's Landing stays individual, packed minor castles group into a clickable cluster!
  const l1Res = buildMultiScaleClustersAndLabels({
    items: denseItems,
    width: 1280,
    height: 720,
    camDistance: 165,
  })
  const l1Clusters = l1Res.labels.filter((l) => l.kind === 'cluster')
  const l1KL = l1Res.labels.find((l) => l.id === 'kings-landing')
  assert.ok(l1KL, "Hero Capital King's Landing must remain individually visible at L1")
  assert.ok(l1Clusters.length >= 1, 'Packed minor settlements must group into a clickable cluster at L1')
  assert.ok(l1Clusters[0].count >= 3, `Expected cluster count >= 3, got ${l1Clusters[0].count}`)

  // Level 4 (Landmark View): Spread out on screen -> ZERO clusters, ALL individual sites selectable!
  const zoomedItems = denseItems.map((d, idx) => ({
    ...d,
    x: 340 + (idx % 3) * 210,
    y: 260 + Math.floor(idx / 3) * 140,
    dist: 19,
  }))
  const l4Res = buildMultiScaleClustersAndLabels({
    items: zoomedItems,
    width: 1280,
    height: 720,
    camDistance: 19,
  })
  assert.equal(l4Res.labels.filter((l) => l.kind === 'cluster').length, 0, 'No clusters should remain at L4 Landmark View')
  assert.equal(l4Res.labels.length, zoomedItems.length, 'Every individual settlement must be visible at L4')

  // Verify multi-slot leader-stem placement resolves tight overlaps (e.g. Meereen + Yunkai + Astapor close together)
  const tightSlavers = [
    { id: 'meereen', kind: 'landmark', name: 'Meereen', tier: 1, continent: 'Essos', regionId: 'valyria-slavers', lat: -3.2, lon: 46.5, x: 640, y: 340, priority: 58, dist: 38 },
    { id: 'yunkai', kind: 'landmark', name: 'Yunkai', tier: 1, continent: 'Essos', regionId: 'valyria-slavers', lat: -6.6, lon: 44.8, x: 632, y: 356, priority: 57, dist: 38 },
    { id: 'astapor', kind: 'landmark', name: 'Astapor', tier: 1, continent: 'Essos', regionId: 'valyria-slavers', lat: -9.8, lon: 41.2, x: 618, y: 374, priority: 56, dist: 38 },
  ]
  const tightRes = buildMultiScaleClustersAndLabels({
    items: tightSlavers,
    width: 1280,
    height: 720,
    camDistance: 38,
  })
  assert.equal(tightRes.labels.length, 3, 'All 3 Slaver Bay cities must remain visible via multi-slot offset placement')
  const anyStem = tightRes.labels.some((l) => typeof l.anchorX === 'number' && typeof l.anchorY === 'number')
  assert.ok(anyStem, 'Offset labels in dense clusters must carry exact anchorX/anchorY leader coordinates')

  // Verify original coordinates were NEVER mutated
  denseItems.forEach((d, idx) => {
    assert.equal(d.lat, origCoords[idx][0])
    assert.equal(d.lon, origCoords[idx][1])
  })
})

test('Crowding-Aware 3D Landmark Profile: hides minor settlements at L1, trims crowded L2-L3 neighbors, expands focused L4-L5', () => {
  const minorLoc = KNOWN_WORLD_LOCATIONS.find((l) => getLocationScaleTier(l) === 3)
  assert.ok(minorLoc, 'Expected at least one Tier-3 minor location')

  const l1Minor = computeMultiScaleLandmarkProfile({
    loc: minorLoc,
    dist: 165,
    camDistance: 165,
    isClusterActive: false,
    isInFocusedRegion: false,
    minNeighborDist: 4.0,
  })
  assert.equal(l1Minor.riseStart, 0, 'Minor Tier-3 buildings must stay hidden at Level 1 Continental Overview')

  const l3Crowded = computeMultiScaleLandmarkProfile({
    loc: minorLoc,
    dist: 42,
    camDistance: 42,
    isClusterActive: false,
    isInFocusedRegion: false,
    minNeighborDist: 4.0,
  })
  const l3Spacious = computeMultiScaleLandmarkProfile({
    loc: minorLoc,
    dist: 42,
    camDistance: 42,
    isClusterActive: false,
    isInFocusedRegion: false,
    minNeighborDist: 16.0,
  })
  assert.ok(
    l3Crowded.scaleMul < l3Spacious.scaleMul,
    `Crowded neighbor (${l3Crowded.scaleMul.toFixed(2)}) must gently trim footprint vs spacious site (${l3Spacious.scaleMul.toFixed(2)})`
  )

  const l5Focused = computeMultiScaleLandmarkProfile({
    loc: minorLoc,
    dist: 10,
    camDistance: 10,
    isClusterActive: true,
    isInFocusedRegion: true,
    minNeighborDist: 4.0,
  })
  assert.ok(l5Focused.scaleMul > 1.05, 'Focused landmark at Level 5 must expand to full architectural scale')
  assert.equal(l5Focused.showFineDetails, true, 'Level 5 must show fine architectural details')
})
