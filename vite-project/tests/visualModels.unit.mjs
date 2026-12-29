// Automated 3D Asset Quality, Grounding, Proportion & Dragon Anatomy Integrity Tests
// Run with: node --test vite-project/tests/visualModels.unit.mjs

import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { buildAnatomicalDragonRig, resolveDragonSpeciesProfile } from '../src/knownWorld/engine/dragonModelBuilder.js'
import { buildBraavosArchitecture } from '../src/knownWorld/engine/architecture/braavosTitanSculpture.js'
import { buildValyriaArchitecture } from '../src/knownWorld/engine/architecture/valyriaArchitecture.js'
import { buildWesterosArchitecture } from '../src/knownWorld/engine/architecture/westerosLandmarks.js'
import {
  createMedievalShipHullGeometry,
  createBillowedSailGeometry,
  createSculptedFoundationGeometry,
} from '../src/knownWorld/engine/architecture/architecturePrimitives.js'

function createMockMaterials() {
  const mat = new THREE.MeshStandardMaterial({ color: '#888888' })
  return new Proxy(
    {},
    {
      get: () => mat,
    }
  )
}

function inspectGroupGeometry(group) {
  group.updateMatrixWorld(true)
  const box = new THREE.Box3()
  let meshCount = 0
  let totalTriangles = 0
  let nanCount = 0

  group.traverse((obj) => {
    if (!obj.isMesh || !obj.geometry) return
    meshCount += 1
    const pos = obj.geometry.attributes.position
    if (pos) {
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i)
        const y = pos.getY(i)
        const z = pos.getZ(i)
        if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
          nanCount += 1
        }
      }
      const idx = obj.geometry.index
      totalTriangles += idx ? idx.count / 3 : pos.count / 3
    }
    obj.geometry.computeBoundingBox()
    if (obj.geometry.boundingBox) {
      const b = obj.geometry.boundingBox.clone().applyMatrix4(obj.matrixWorld)
      box.union(b)
    }
  })

  return { meshCount, totalTriangles, nanCount, box }
}

test('Multi-species articulated 3D dragons have distinct silhouettes, full anatomy & rich geometry', () => {
  const speciesConfigs = [
    { name: 'Balerion', scale: 1.35, breathColor: '#ff4500' },
    { name: 'Vhagar', scale: 1.3, breathColor: '#d97706' },
    { name: 'Caraxes', scale: 1.15, breathColor: '#dc2626' },
    { name: 'Drogon', scale: 1.15, breathColor: '#ff7b1c' },
    { name: 'Viserion', scale: 1.05, breathColor: '#38bdf8' },
    { name: 'Rhaegal', scale: 1.05, breathColor: '#ff942e' },
  ]

  const balerionProf = resolveDragonSpeciesProfile(speciesConfigs[0])
  const vhagarProf = resolveDragonSpeciesProfile(speciesConfigs[1])
  const caraxesProf = resolveDragonSpeciesProfile(speciesConfigs[2])
  const wightProf = resolveDragonSpeciesProfile(speciesConfigs[4])

  assert.ok(balerionProf.sizeMul > caraxesProf.sizeMul, 'Balerion must be larger than Caraxes')
  assert.ok(caraxesProf.neckLen > balerionProf.neckLen * 1.25, 'Caraxes must have distinctively longer serpentine neck')
  assert.equal(vhagarProf.hasDewlap, true, 'Vhagar must feature ancient throat dewlap')
  assert.equal(caraxesProf.hasLegFins, true, 'Caraxes must feature hind-leg wing fins')
  assert.equal(wightProf.isWight, true, 'Ice-breath Viserion must resolve as Wight Viserion')

  for (const cfg of speciesConfigs) {
    const rig = buildAnatomicalDragonRig(cfg)
    assert.ok(rig.jawPivot, `${cfg.name}: missing articulated jawPivot`)
    assert.ok(rig.neckPivot && rig.neckMidPivot && rig.headPivot, `${cfg.name}: missing multi-segment neck/head`)
    assert.ok(rig.leftLegPivot && rig.rightLegPivot, `${cfg.name}: missing articulated clawed rear legs`)
    assert.ok(rig.leftInnerPivot && rig.leftOuterPivot && rig.rightInnerPivot && rig.rightOuterPivot, `${cfg.name}: missing 2-segment wings`)
    assert.ok(rig.tailPivot && rig.tailMidPivot && rig.tailTipPivot, `${cfg.name}: missing 3-segment whip-tail`)
    assert.ok(rig.breathMesh && rig.breathCore, `${cfg.name}: missing layered fire/ice breath rig`)

    const info = inspectGroupGeometry(rig.root)
    assert.equal(info.nanCount, 0, `${cfg.name}: geometry contains NaN vertices`)
    assert.ok(
      info.totalTriangles >= 2500,
      `${cfg.name}: expected cinema-detail sculpted dragon (>= 2500 tris), got ${info.totalTriangles}`
    )
  }
})

test('The Titan of Braavos: monumental stone/marble scale, RIGHT-hand sword, LEFT-hand shield & zero bronze', () => {
  const namedMats = new Map()
  const m = new Proxy(
    {},
    {
      get: (_t, prop) => {
        const key = String(prop)
        if (!namedMats.has(key)) {
          const mat = new THREE.MeshStandardMaterial({ color: '#888888' })
          mat.name = key
          namedMats.set(key, mat)
        }
        return namedMats.get(key)
      },
    }
  )

  const g = new THREE.Group()
  buildBraavosArchitecture(g, m)

  const info = inspectGroupGeometry(g)
  assert.equal(info.nanCount, 0, 'Braavos & Titan geometry must have zero NaNs')
  assert.ok(info.box.max.y >= 5.2, `Monumental stone Titan must tower >= 5.2u to sword tip, got ${info.box.max.y.toFixed(2)}`)
  assert.ok(info.box.min.y <= 0.0, `Titan cliff islands must ground firmly below waterline (minY=${info.box.min.y.toFixed(2)})`)
  assert.ok(info.totalTriangles >= 5000, `Expected high-detail sculpted stone Titan & Braavos, got ${info.totalTriangles} tris`)

  const titanGroup = g.getObjectByName('titan-of-braavos-colossus')
  assert.ok(titanGroup, 'Missing titan-of-braavos-colossus group')

  // Verify ZERO bronze, copper, or brass metallic materials on the Titan statue itself
  const forbidden = new Set(['bronze', 'agedBronze', 'patinaBronze', 'copperDome', 'brassGear', 'goldStone'])
  const usedMatNames = new Set()
  titanGroup.traverse((obj) => {
    if (obj.isMesh && obj.material?.name) {
      usedMatNames.add(obj.material.name)
      assert.ok(
        !forbidden.has(obj.material.name),
        `Titan must use carved stone/marble, NOT metallic material "${obj.material.name}"`
      )
    }
  })
  assert.ok(usedMatNames.has('titanMarble'), 'Titan must use weathered grey marble (titanMarble)')
  assert.ok(usedMatNames.has('titanLimestone'), 'Titan must use pale carved limestone (titanLimestone)')
  assert.ok(usedMatNames.has('titanDarkStone'), 'Titan must use dark aged stone (titanDarkStone)')

  // Mathematical proof of Titan anatomical handedness (Titan faces +Z, +Y up):
  //   Right = forward x up = (0,0,1) x (0,1,0) = (-1,0,0)
  //   Left  = up x forward = (0,1,0) x (0,0,1) = (+1,0,0)
  const forward = new THREE.Vector3(...(titanGroup.userData.facing || [0, 0, 1])).normalize()
  const up = new THREE.Vector3(0, 1, 0)
  const anatomicalRight = new THREE.Vector3().crossVectors(forward, up).normalize()
  const anatomicalLeft = new THREE.Vector3().crossVectors(up, forward).normalize()

  const swordObj = titanGroup.getObjectByName('titan-right-hand-sword')
  const shieldObj = titanGroup.getObjectByName('titan-left-hand-shield')
  assert.ok(swordObj, 'Missing titan-right-hand-sword group')
  assert.ok(shieldObj, 'Missing titan-left-hand-shield group')

  const swordBox = new THREE.Box3().setFromObject(swordObj)
  const shieldBox = new THREE.Box3().setFromObject(shieldObj)
  const swordCenter = swordBox.getCenter(new THREE.Vector3())
  const shieldCenter = shieldBox.getCenter(new THREE.Vector3())
  const torsoCenter = new THREE.Vector3(0, 3.0, 1.72)

  const swordRightDot = swordCenter.clone().sub(torsoCenter).dot(anatomicalRight)
  const shieldLeftDot = shieldCenter.clone().sub(torsoCenter).dot(anatomicalLeft)
  assert.ok(
    swordRightDot > 0.7,
    `Sword MUST be in Titan's anatomical RIGHT hand (dot=${swordRightDot.toFixed(3)}, swordCenter.x=${swordCenter.x.toFixed(3)})`
  )
  assert.ok(
    shieldLeftDot > 0.7,
    `Shield MUST be in Titan's anatomical LEFT hand (dot=${shieldLeftDot.toFixed(3)}, shieldCenter.x=${shieldCenter.x.toFixed(3)})`
  )
})

test('Major Westeros & Essos landmarks ground deeply into terrain (zero floating) with valid geometry', () => {
  const m = createMockMaterials()
  const westerosCases = ['winterfell', 'kings-landing', 'dragonstone', 'eyrie', 'oldtown', 'castle-black', 'eastwatch', 'harrenhal']

  for (const archetype of westerosCases) {
    const extra = []
    const g = buildWesterosArchitecture({ id: archetype, archetype, houseId: 'stark' }, m, extra, null)
    assert.ok(g, `Missing builder for ${archetype}`)
    const info = inspectGroupGeometry(g)
    assert.equal(info.nanCount, 0, `${archetype}: geometry contains NaN vertices`)
    assert.ok(
      info.box.min.y <= -0.35,
      `${archetype}: foundation must embed below y=0 to prevent floating (minY=${info.box.min.y.toFixed(2)})`
    )
    assert.ok(
      info.box.max.y >= 1.2,
      `${archetype}: architectural silhouette height too low (maxY=${info.box.max.y.toFixed(2)})`
    )
  }

  for (const eraState of ['pristine', 'cataclysm', 'ruined']) {
    const g = new THREE.Group()
    buildValyriaArchitecture(g, m, eraState)
    const info = inspectGroupGeometry(g)
    assert.equal(info.nanCount, 0, `Valyria (${eraState}): geometry contains NaN vertices`)
    assert.ok(info.box.min.y <= -0.35, `Valyria (${eraState}): must embed solidly into terrain`)
    assert.ok(info.box.max.y >= 1.35, `Valyria (${eraState}): calderas/spires must have dramatic relief`)
  }
})

test('Sculpted medieval ship hulls, billowed sails & organic foundations generate valid meshes', () => {
  const hull = createMedievalShipHullGeometry()
  const sail = createBillowedSailGeometry()
  const base = createSculptedFoundationGeometry(1.2, 1.5, 0.8)

  for (const [label, geo] of [
    ['shipHull', hull],
    ['billowedSail', sail],
    ['sculptedFoundation', base],
  ]) {
    const pos = geo.attributes.position
    assert.ok(pos && pos.count > 20, `${label} should have sculpted vertex detail`)
    for (let i = 0; i < pos.count; i++) {
      assert.ok(Number.isFinite(pos.getX(i)) && Number.isFinite(pos.getY(i)) && Number.isFinite(pos.getZ(i)), `${label} NaN`)
    }
    geo.dispose()
  }
})
