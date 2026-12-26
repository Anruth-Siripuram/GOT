// GPU-Instanced Persistent Historical Ruin & Destruction Overlay Renderer
// Renders scorched earth rings, broken rubble blocks, and subtle smoldering embers
// for all structures in DAMAGED, DESTROYED, or RUINED state at the selected historical year.
// Fully deterministic & reversible: scrubbing before a destruction date removes all damage cleanly!

import * as THREE from 'three'
import { lonLatToXZ } from '../../data/knownWorldGeography.js'
import { sampleSurfaceY } from '../../engine/heightmapGenerator.js'
import { LIFECYCLE_STATES } from './HistoricalStructureRegistry.js'

const MAX_RUIN_SITES = 36

export function createHistoricalDestructionSystem(parentGroup, budgets = null) {
  const group = new THREE.Group()
  group.name = 'historical-destruction-ruins'
  group.visible = false
  parentGroup.add(group)

  const isLow = budgets?.maxParticleScale && budgets.maxParticleScale < 0.6
  const disposables = []

  // 1. Scorched / Weathered Ground Footprint Discs
  const scorchGeo = new THREE.CircleGeometry(1.72, 20)
  scorchGeo.rotateX(-Math.PI / 2)
  const scorchMat = new THREE.MeshBasicMaterial({
    color: '#191412',
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  })
  const scorchMesh = new THREE.InstancedMesh(scorchGeo, scorchMat, MAX_RUIN_SITES)
  scorchMesh.frustumCulled = false
  scorchMesh.count = 0
  group.add(scorchMesh)
  disposables.push(scorchGeo, scorchMat)

  // 2. Fallen Broken Masonry Rubble Blocks around Ruined Fortresses
  const rubbleGeo = new THREE.DodecahedronGeometry(0.24, 0)
  const rubbleMat = new THREE.MeshStandardMaterial({
    color: '#342e2b',
    roughness: 0.94,
    metalness: 0.08,
  })
  const rubbleMesh = new THREE.InstancedMesh(rubbleGeo, rubbleMat, MAX_RUIN_SITES * 4)
  rubbleMesh.frustumCulled = false
  rubbleMesh.count = 0
  group.add(rubbleMesh)
  disposables.push(rubbleGeo, rubbleMat)

  // 3. Active Destruction Ember Glow (only for freshly DESTROYED / DAMAGED states!)
  const emberGeo = new THREE.SphereGeometry(0.32, 7, 6)
  const emberMat = new THREE.MeshBasicMaterial({
    color: '#ff5a14',
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const emberMesh = new THREE.InstancedMesh(emberGeo, emberMat, MAX_RUIN_SITES)
  emberMesh.frustumCulled = false
  emberMesh.count = 0
  group.add(emberMesh)
  disposables.push(emberGeo, emberMat)

  const dummy = new THREE.Object3D()
  let activeRuins = []
  let localClock = 0

  function setRuins(ruins = [], enabled = true) {
    activeRuins = enabled && Array.isArray(ruins) ? ruins.slice(0, MAX_RUIN_SITES) : []
    group.visible = activeRuins.length > 0
    if (!group.visible) {
      scorchMesh.count = 0
      rubbleMesh.count = 0
      emberMesh.count = 0
    }
  }

  function update(dt, dispScale, reducedMotion = false) {
    if (!group.visible || activeRuins.length === 0) return

    const animDt = Math.min(0.05, Math.max(0.001, dt))
    if (!reducedMotion) localClock += animDt

    let scIdx = 0
    let rIdx = 0
    let eIdx = 0

    for (let i = 0; i < activeRuins.length; i++) {
      const site = activeRuins[i]
      const xz = lonLatToXZ(site.lon, site.lat)
      const baseY = sampleSurfaceY(site.lat, site.lon, dispScale) + 0.22
      const dmg = Math.max(0.35, site.damageLevel || 0.7)

      dummy.position.set(xz.x, baseY + 0.02, xz.z)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.setScalar(0.7 + dmg * 0.45)
      dummy.updateMatrix()
      scorchMesh.setMatrixAt(scIdx++, dummy.matrix)

      const rubbleCount = isLow ? 2 : 4
      for (let k = 0; k < rubbleCount; k++) {
        const ang = (k / rubbleCount) * Math.PI * 2 + i * 1.1
        const rad = 1.05 + (k % 2) * 0.42
        dummy.position.set(xz.x + Math.cos(ang) * rad, baseY + 0.1, xz.z + Math.sin(ang) * rad)
        dummy.rotation.set(k * 0.7, ang, i * 0.5)
        dummy.scale.setScalar(0.75 + dmg * 0.45)
        dummy.updateMatrix()
        rubbleMesh.setMatrixAt(rIdx++, dummy.matrix)
      }

      if (site.state === LIFECYCLE_STATES.DESTROYED || site.state === LIFECYCLE_STATES.DAMAGED) {
        const pulse = reducedMotion ? 1 : 0.8 + Math.sin(localClock * 3.8 + i * 1.9) * 0.22
        dummy.position.set(xz.x, baseY + 0.45, xz.z)
        dummy.rotation.set(0, 0, 0)
        dummy.scale.setScalar(pulse * (site.state === LIFECYCLE_STATES.DESTROYED ? 1.2 : 0.75))
        dummy.updateMatrix()
        emberMesh.setMatrixAt(eIdx++, dummy.matrix)
      }
    }

    scorchMesh.count = scIdx
    rubbleMesh.count = rIdx
    emberMesh.count = eIdx
    scorchMesh.instanceMatrix.needsUpdate = true
    rubbleMesh.instanceMatrix.needsUpdate = true
    emberMesh.instanceMatrix.needsUpdate = true
  }

  function dispose() {
    parentGroup.remove(group)
    for (const d of disposables) d.dispose()
  }

  return { setRuins, update, dispose }
}
