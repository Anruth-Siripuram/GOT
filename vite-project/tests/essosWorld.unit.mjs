// Unit & Integrity Test Suite for the Major Essos World-Building Upgrade:
// - Verifies bespoke Meereen, Yunkai, Astapor & Qarth 3D cities (distinct silhouettes, grounded foundations,
//   zero NaN geometry, exact child landmark alignment for Great Pyramid, Daznak's Pit & House of the Undying)
// - Verifies Essos terrain relief & seamless domain-warped biome transitions across lon=34 and lon=68
// - Verifies Dothraki Sea flora, mobile khalasar camps, roaming horse herds, smaller Essos settlements,
//   and Historical Time Machine era gating (ancient eras hide khalasars; post-400 BC & Exploration Map show them).

import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'

import {
  buildMeereenArchitecture,
  buildYunkaiArchitecture,
  buildAstaporArchitecture,
  buildQarthArchitecture,
} from '../src/knownWorld/engine/architecture/essosCitiesBuilder.js'
import {
  sampleKnownWorldTerrain,
  sampleSurfaceY,
  computeNaturalAlbedo,
} from '../src/knownWorld/engine/heightmapGenerator.js'
import {
  createEssosLandscapeSystem,
  DOTHRAKI_KHALASAR_CAMPS,
  ESSOS_MINOR_SETTLEMENTS,
} from '../src/knownWorld/engine/essosLandscapeSystem.js'
import { KNOWN_WORLD_LOCATIONS } from '../src/knownWorld/data/knownWorldLocations.js'

function createMockMaterials() {
  const mk = (hex) => new THREE.MeshStandardMaterial({ color: hex })
  return {
    granite: mk('#868f96'),
    darkStone: mk('#687079'),
    erodedGranite: mk('#7c858e'),
    redStone: mk('#a25b4b'),
    sandstone: mk('#c29b66'),
    paleMarble: mk('#d4cdc0'),
    goldStone: mk('#c4a35a'),
    obsidian: mk('#5c5a6a'),
    iron: mk('#383d44'),
    brassGear: mk('#a28240'),
    timber: mk('#6c4d32'),
    bronze: mk('#b58e52'),
    agedBronze: mk('#a8834b'),
    copperDome: mk('#568575'),
    terracotta: mk('#a2503b'),
    roofSlate: mk('#35414f'),
    greenery: mk('#396032'),
    clothRed: mk('#8f2424'),
    clothBlue: mk('#2b547e'),
    clothGold: mk('#bd9236'),
    clothPurple: mk('#6b2d7a'),
    windowDark: mk('#1a1816'),
    windowLit: mk('#e8bd6a'),
    torch: mk('#cc7c2c'),
    beacon: mk('#cfa44c'),
    shadowGlow: mk('#5a1e2c'),
    water: mk('#163f59'),
    smoke: mk('#c4cdd2'),
    ghiscariBrick: mk('#c9a378'),
    ghiscariYellow: mk('#dab364'),
    ghiscariRedBrick: mk('#ac5240'),
    qarthIvory: mk('#e5dfd0'),
    qarthBlackMarble: mk('#636878'),
    dothrakiFelt: mk('#b0966c'),
    shadeLeaf: mk('#2c528c'),
  }
}

function inspectCityGroup(group) {
  group.updateMatrixWorld(true)
  let meshCount = 0
  let totalVertices = 0
  const box = new THREE.Box3()
  const matSet = new Set()

  group.traverse((obj) => {
    if (!obj.isMesh) return
    meshCount += 1
    const pos = obj.geometry?.attributes?.position
    assert.ok(pos && pos.count > 0, 'Mesh must have valid position attribute')
    totalVertices += pos.count
    for (let i = 0; i < pos.count; i++) {
      assert.ok(
        Number.isFinite(pos.getX(i)) && Number.isFinite(pos.getY(i)) && Number.isFinite(pos.getZ(i)),
        'City mesh must not contain NaN vertices'
      )
    }
    box.expandByObject(obj)
    if (obj.material) matSet.add(obj.material)
  })
  return { meshCount, totalVertices, box, uniqueMaterials: matSet.size }
}

test('Essos Major Cities: Meereen, Yunkai, Astapor & Qarth have distinct, grounded, high-detail 3D architecture', () => {
  const m = createMockMaterials()
  const meereen = inspectCityGroup(buildMeereenArchitecture(new THREE.Group(), m))
  const yunkai = inspectCityGroup(buildYunkaiArchitecture(new THREE.Group(), m))
  const astapor = inspectCityGroup(buildAstaporArchitecture(new THREE.Group(), m))
  const qarth = inspectCityGroup(buildQarthArchitecture(new THREE.Group(), m))

  for (const [name, info] of [
    ['Meereen', meereen],
    ['Yunkai', yunkai],
    ['Astapor', astapor],
    ['Qarth', qarth],
  ]) {
    assert.ok(info.meshCount >= 55, `${name} must have rich architecture (>= 55 meshes, got ${info.meshCount})`)
    assert.ok(info.uniqueMaterials >= 6, `${name} must use diverse architectural materials (got ${info.uniqueMaterials})`)
    assert.ok(info.box.min.y <= -0.35, `${name} foundation must embed into terrain (minY=${info.box.min.y})`)
    assert.ok(info.box.max.y >= 0.85, `${name} must have prominent vertical skyline (maxY=${info.box.max.y})`)
  }

  // Great Pyramid of Meereen must rise substantially taller than Astapor & Yunkai
  assert.ok(
    meereen.box.max.y > yunkai.box.max.y + 0.35 && meereen.box.max.y > astapor.box.max.y + 0.35,
    `Meereen Great Pyramid (${meereen.box.max.y.toFixed(2)}) must visibly tower over Yunkai (${yunkai.box.max.y.toFixed(2)}) & Astapor (${astapor.box.max.y.toFixed(2)})`
  )

  // Verify completely distinct mesh counts & silhouettes (no shared stacked-cube clone!)
  assert.notEqual(meereen.meshCount, yunkai.meshCount)
  assert.notEqual(yunkai.meshCount, astapor.meshCount)
  assert.notEqual(astapor.meshCount, qarth.meshCount)

  // Verify exact child landmark alignments (Daznak's Pit, Great Pyramid, House of the Undying)
  const daznak = KNOWN_WORLD_LOCATIONS.find((l) => l.id === 'daznaks-pit')
  const undying = KNOWN_WORLD_LOCATIONS.find((l) => l.id === 'house-of-the-undying')
  assert.ok(daznak && undying, 'Nested child landmarks for Meereen and Qarth must exist')

  const mGroup = buildMeereenArchitecture(new THREE.Group(), m)
  let foundPitNearChild = false
  mGroup.traverse((o) => {
    if (o.isMesh && Math.hypot(o.position.x - daznak.localPosition.x, o.position.z - daznak.localPosition.z) < 0.12) {
      foundPitNearChild = true
    }
  })
  assert.ok(foundPitNearChild, "Daznak's Pit geometry must align directly with daznaks-pit localPosition (0.68, 0.44)")

  const qGroup = buildQarthArchitecture(new THREE.Group(), m)
  let foundUndyingNearChild = false
  let foundShadeTrees = 0
  qGroup.traverse((o) => {
    if (o.isMesh && Math.hypot(o.position.x - undying.localPosition.x, o.position.z - undying.localPosition.z) < 0.12) {
      foundUndyingNearChild = true
    }
    if (o.isMesh && o.material === m.shadeLeaf) foundShadeTrees += 1
  })
  assert.ok(foundUndyingNearChild, 'House of the Undying geometry must align directly with house-of-the-undying localPosition (-0.58, -0.46)')
  assert.ok(foundShadeTrees >= 4, `Qarth House of the Undying must be ringed by blue shade-of-the-evening trees (found ${foundShadeTrees})`)
})

test('Essos Terrain & Biomes: smooth domain-warped transitions with zero vertical cut-lines at lon=34 or lon=68', () => {
  // Check step color jump across former hard cuts at lon=34 and lon=68 at equal normalized elevation
  // (isolates pure biome-blending smoothness from steep Bone Mountains snow peaks)
  const checkSmoothBoundary = (lon, lat) => {
    const sA = sampleKnownWorldTerrain(lat, lon - 0.15)
    const sB = sampleKnownWorldTerrain(lat, lon + 0.15)
    if (!sA.isLand || !sB.isLand) return 0
    const flatA = { ...sA, elevation: 0.32, riverFactor: 0, coastDist: 5 }
    const flatB = { ...sB, elevation: 0.32, riverFactor: 0, coastDist: 5 }
    const cA = computeNaturalAlbedo(lat, lon - 0.15, flatA)
    const cB = computeNaturalAlbedo(lat, lon + 0.15, flatB)
    return Math.hypot(cA[0] - cB[0], cA[1] - cB[1], cA[2] - cB[2])
  }

  for (const lat of [0, 3, 14, 22]) {
    const jump34 = checkSmoothBoundary(34.0, lat)
    assert.ok(jump34 < 18, `Sharp biome seam detected at lon=34, lat=${lat}: deltaRGB=${jump34.toFixed(1)}`)
  }
  for (const lat of [-8, -2, 12, 20]) {
    const jump68 = checkSmoothBoundary(68.0, lat)
    assert.ok(jump68 < 18, `Sharp biome seam detected at lon=68, lat=${lat}: deltaRGB=${jump68.toFixed(1)}`)
  }

  // Verify rolling elevation variance across the Dothraki Sea (not a flat uniform plane!)
  const elevs = []
  for (let lon = 20; lon <= 56; lon += 4) {
    for (let lat = 12; lat <= 32; lat += 4) {
      const s = sampleKnownWorldTerrain(lat, lon)
      if (s.isLand) elevs.push(s.elevation)
    }
  }
  const minE = Math.min(...elevs)
  const maxE = Math.max(...elevs)
  assert.ok(maxE - minE > 0.16, `Dothraki Sea must have genuine rolling elevation relief (span=${(maxE - minE).toFixed(3)})`)
})

test('Living Essos Landscape: Dothraki grass, khalasar camps, minor settlements & Historical Time Machine gating', () => {
  const worldGroup = new THREE.Group()
  const system = createEssosLandscapeSystem(worldGroup, () => true, 'high')

  assert.ok(system.stats.grassCount >= 600, `Expected rich Dothraki grass coverage (got ${system.stats.grassCount})`)
  assert.ok(system.stats.steppeTreeCount >= 30, `Expected sparse steppe trees (got ${system.stats.steppeTreeCount})`)
  assert.equal(system.stats.campCount, DOTHRAKI_KHALASAR_CAMPS.length, 'All 6 Dothraki khalasar camps must be placed on land')
  assert.ok(system.stats.horseCount >= 24, `Expected roaming Dothraki horse herds (got ${system.stats.horseCount})`)
  assert.equal(system.stats.minorSettlementCount, ESSOS_MINOR_SETTLEMENTS.length, 'All 9 Essos minor settlements must be placed on land')

  // Verify every camp & minor settlement has valid dry-land terrain elevation
  for (const camp of DOTHRAKI_KHALASAR_CAMPS) {
    const s = sampleKnownWorldTerrain(camp.lat, camp.lon)
    assert.ok(s.isLand, `Dothraki camp ${camp.id} must be on dry land`)
    assert.ok(sampleSurfaceY(camp.lat, camp.lon, 3.0) > 0.2, `Dothraki camp ${camp.id} must sit above sea level`)
  }
  for (const st of ESSOS_MINOR_SETTLEMENTS) {
    const s = sampleKnownWorldTerrain(st.lat, st.lon)
    assert.ok(s.isLand, `Minor Essos settlement ${st.id} must be on dry land`)
    assert.ok(st.canonBasis === 'canon-grounded' || st.canonBasis === 'speculative-regional')
  }

  // Original Exploration Map (year === null): khalasar camps visible at zoomed-in emergence
  system.setHistoricalYear(null)
  system.update(3.5, 0.85, 1.0, false)
  assert.equal(system.khalasarGroup.visible, true, 'Khalasar camps must be visible in Exploration Map')
  assert.equal(system.minorGroup.visible, true, 'Minor Essos settlements must be visible at zoomed-in emergence')

  // Ancient Era (-8000 BC): Dothraki khalasars had not yet swept the Grass Sea -> hidden!
  system.setHistoricalYear(-8000)
  system.update(3.5, 0.85, 2.0, false)
  assert.equal(system.khalasarGroup.visible, false, 'Khalasar camps must hide in ancient pre-Dothraki eras')

  // GOT Era (298 AC): Dothraki khalasars active -> visible!
  system.setHistoricalYear(298)
  system.update(3.5, 0.85, 3.0, false)
  assert.equal(system.khalasarGroup.visible, true, 'Khalasar camps must reappear in Dothraki/GOT eras')

  system.dispose()
})
