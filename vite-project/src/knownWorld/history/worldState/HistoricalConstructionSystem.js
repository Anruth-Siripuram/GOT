// GPU-Instanced 3D Staged Construction Renderer
// Visually displays foundations, timber scaffolding, pivoting wooden cranes, and rising
// masonry courses wherever structures are in FOUNDATION or UNDER_CONSTRUCTION state.
// Strictly delta-time animated, LOD-aware, zero per-frame geometry allocations, and fully reversible.

import * as THREE from 'three'
import { lonLatToXZ } from '../../data/knownWorldGeography.js'
import { sampleSurfaceY } from '../../engine/heightmapGenerator.js'

const MAX_SITES = 36

export function createHistoricalConstructionSystem(parentGroup, budgets = null) {
  const group = new THREE.Group()
  group.name = 'historical-construction-sites'
  group.visible = false
  parentGroup.add(group)

  const isLow = budgets?.maxParticleScale && budgets.maxParticleScale < 0.6
  const disposables = []

  // 1. Excavated Stone Foundation Pads
  const padGeo = new THREE.RingGeometry(0.95, 1.85, 24)
  padGeo.rotateX(-Math.PI / 2)
  const padMat = new THREE.MeshBasicMaterial({
    color: '#d4b46b',
    transparent: true,
    opacity: 0.56,
    side: THREE.DoubleSide,
    depthWrite: false,
  })
  const padMesh = new THREE.InstancedMesh(padGeo, padMat, MAX_SITES)
  padMesh.frustumCulled = false
  padMesh.count = 0
  group.add(padMesh)
  disposables.push(padGeo, padMat)

  // 2. Timber Scaffolding Towers (4 corner rigs per active site)
  const scaffGeo = new THREE.BoxGeometry(0.14, 1.35, 0.14)
  scaffGeo.translate(0, 0.68, 0)
  const scaffMat = new THREE.MeshStandardMaterial({
    color: '#8c6239',
    roughness: 0.88,
    metalness: 0.05,
  })
  const scaffMesh = new THREE.InstancedMesh(scaffGeo, scaffMat, MAX_SITES * 4)
  scaffMesh.frustumCulled = false
  scaffMesh.count = 0
  group.add(scaffMesh)
  disposables.push(scaffGeo, scaffMat)

  // 3. Pivoting Medieval Wooden Treadwheel Cranes
  const craneGeo = new THREE.BoxGeometry(0.1, 0.1, 1.15)
  craneGeo.translate(0, 0, 0.45)
  const craneMat = new THREE.MeshStandardMaterial({
    color: '#a97b49',
    roughness: 0.82,
  })
  const craneMesh = new THREE.InstancedMesh(craneGeo, craneMat, MAX_SITES)
  craneMesh.frustumCulled = false
  craneMesh.count = 0
  group.add(craneMesh)
  disposables.push(craneGeo, craneMat)

  // 4. Rising Cut-Stone Masonry Blocks
  const blockGeo = new THREE.BoxGeometry(0.38, 0.28, 0.38)
  blockGeo.translate(0, 0.14, 0)
  const blockMat = new THREE.MeshStandardMaterial({
    color: '#c9bfa8',
    roughness: 0.78,
  })
  const blockMesh = new THREE.InstancedMesh(blockGeo, blockMat, MAX_SITES * 3)
  blockMesh.frustumCulled = false
  blockMesh.count = 0
  group.add(blockMesh)
  disposables.push(blockGeo, blockMat)

  const dummy = new THREE.Object3D()
  let activeSites = []
  let localClock = 0

  function setSites(sites = [], enabled = true) {
    activeSites = enabled && Array.isArray(sites) ? sites.slice(0, MAX_SITES) : []
    group.visible = activeSites.length > 0
    if (!group.visible) {
      padMesh.count = 0
      scaffMesh.count = 0
      craneMesh.count = 0
      blockMesh.count = 0
    }
  }

  function update(dt, dispScale, reducedMotion = false) {
    if (!group.visible || activeSites.length === 0) return

    const animDt = Math.min(0.05, Math.max(0.001, dt))
    if (!reducedMotion) localClock += animDt

    let pIdx = 0
    let sIdx = 0
    let cIdx = 0
    let bIdx = 0

    for (let i = 0; i < activeSites.length; i++) {
      const site = activeSites[i]
      const xz = lonLatToXZ(site.lon, site.lat)
      const baseY = sampleSurfaceY(site.lat, site.lon, dispScale) + 0.24
      const prog = Math.max(0.1, Math.min(1, site.constructionProgress || 0.35))

      // Foundation pad pulsing gently
      const padPulse = reducedMotion ? 1 : 0.96 + Math.sin(localClock * 2.2 + i) * 0.06
      dummy.position.set(xz.x, baseY + 0.04, xz.z)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.set(padPulse, 1, padPulse)
      dummy.updateMatrix()
      padMesh.setMatrixAt(pIdx++, dummy.matrix)

      // 4 Timber Scaffolding Poles around perimeter
      const scaffCount = isLow ? 2 : 4
      for (let k = 0; k < scaffCount; k++) {
        const ang = (k / scaffCount) * Math.PI * 2 + 0.45
        const r = 1.15
        dummy.position.set(xz.x + Math.cos(ang) * r, baseY, xz.z + Math.sin(ang) * r)
        dummy.rotation.set(0, ang, 0)
        dummy.scale.set(1, 0.45 + prog * 1.15, 1)
        dummy.updateMatrix()
        scaffMesh.setMatrixAt(sIdx++, dummy.matrix)
      }

      // Pivoting wooden crane jib swinging slowly overhead
      const craneYaw = reducedMotion ? i * 0.8 : Math.sin(localClock * 0.65 + i * 1.4) * 1.1
      dummy.position.set(xz.x + 0.9, baseY + 0.65 + prog * 1.1, xz.z - 0.5)
      dummy.rotation.set(-0.22, craneYaw, 0)
      dummy.scale.set(1, 1, 1)
      dummy.updateMatrix()
      craneMesh.setMatrixAt(cIdx++, dummy.matrix)

      // Rising masonry courses stepping up smoothly
      const blockCount = isLow ? 1 : 3
      for (let b = 0; b < blockCount; b++) {
        const liftCyc = reducedMotion ? 0.5 : (localClock * 0.28 + b * 0.33 + i * 0.19) % 1
        const ang = b * 2.1 + i
        dummy.position.set(
          xz.x + Math.cos(ang) * 0.68,
          baseY + liftCyc * (0.5 + prog * 0.9),
          xz.z + Math.sin(ang) * 0.68
        )
        dummy.rotation.set(0, ang, 0)
        dummy.scale.setScalar(0.85 + prog * 0.35)
        dummy.updateMatrix()
        blockMesh.setMatrixAt(bIdx++, dummy.matrix)
      }
    }

    padMesh.count = pIdx
    scaffMesh.count = sIdx
    craneMesh.count = cIdx
    blockMesh.count = bIdx
    padMesh.instanceMatrix.needsUpdate = true
    scaffMesh.instanceMatrix.needsUpdate = true
    craneMesh.instanceMatrix.needsUpdate = true
    blockMesh.instanceMatrix.needsUpdate = true
  }

  function dispose() {
    parentGroup.remove(group)
    for (const d of disposables) d.dispose()
  }

  return { setSites, update, dispose }
}
