// Dedicated Multi-Stage 3D Volcanic Catastrophe Renderer for The Doom of Valyria (102 BC)
// & 114 BC Targaryen Exodus Foreshadowing.
// Strictly delta-time based, GPU-instanced, adaptive on mobile, and cleanly disposed on reset.
// Stages supported:
//   - 'foreshadow'  : Subtle distant caldera glow & ominous ash mist (Daenys the Dreamer, 114 BC)
//   - 'calm-before' : Gentle golden volcanic steam over the Fourteen Flames
//   - 'tremors'     : Growing smoke columns, glowing terrain fissures, falling ash & crimson horizon pulse
//   - 'eruption'    : Coordinated 14-peak volcanic eruption, soaring ash domes, arcing lava bombs,
//                     creeping lava flows & concentric cataclysmic shockwaves
//   - 'destruction' : Tilting/collapsing Valyrian spire fragments, widening lava fields, firestorms & dense ash
//   - 'smoking-sea' : Cooling blackened crust, sulfurous rising steam & eerie dark volcanic shroud

import * as THREE from 'three'
import { lonLatToXZ } from '../../data/knownWorldGeography.js'
import { sampleSurfaceY } from '../../engine/heightmapGenerator.js'

const VALYRIA_GEO = { lat: -11.4, lon: 22.8 }
const VALYRIA_XZ = lonLatToXZ(VALYRIA_GEO.lon, VALYRIA_GEO.lat)

// 14 geographically arranged volcanic vents forming the arc of the Fourteen Flames
const FOURTEEN_VENTS = Array.from({ length: 14 }, (_, i) => {
  const frac = i / 13
  const ang = -Math.PI * 0.85 + frac * Math.PI * 0.72
  const r = 1.85 + (i % 3) * 0.65
  return {
    dx: Math.cos(ang) * r * 1.25,
    dz: Math.sin(ang) * r * 0.85 - 1.15,
    height: 1.05 + ((i * 29) % 7) * 0.14,
    phase: i * 0.43,
  }
})

export function createDoomOfValyriaRenderer(parentGroup, budgets = null) {
  const group = new THREE.Group()
  group.name = 'doom-of-valyria-cataclysm'
  group.visible = false
  parentGroup.add(group)

  const isLow = budgets?.maxParticleScale && budgets.maxParticleScale < 0.6
  const disposables = []

  // 1. Fourteen Flames Magma Plumes (14 instanced erupting flame cones)
  const plumeGeo = new THREE.ConeGeometry(0.42, 2.4, 8, 1, true)
  plumeGeo.translate(0, 1.2, 0)
  const plumeMat = new THREE.MeshBasicMaterial({
    color: '#ff5214',
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const plumeMesh = new THREE.InstancedMesh(plumeGeo, plumeMat, 14)
  plumeMesh.frustumCulled = false
  group.add(plumeMesh)
  disposables.push(plumeGeo, plumeMat)

  // 2. Layered Volumetric-Style Ash Cloud Domes & Rising Volcanic Smoke
  const ashCount = isLow ? 16 : 34
  const ashGeo = new THREE.SphereGeometry(0.95, 8, 7)
  const ashMat = new THREE.MeshStandardMaterial({
    color: '#231c1a',
    emissive: '#47150a',
    emissiveIntensity: 0.35,
    roughness: 0.95,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  })
  const ashMesh = new THREE.InstancedMesh(ashGeo, ashMat, ashCount)
  ashMesh.frustumCulled = false
  group.add(ashMesh)
  disposables.push(ashGeo, ashMat)

  // 3. Ballistic Volcanic Debris & Glowing Lava Bombs Arcing Outward
  const debrisCount = isLow ? 22 : 52
  const debrisGeo = new THREE.DodecahedronGeometry(0.14, 0)
  const debrisMat = new THREE.MeshBasicMaterial({
    color: '#ff7b24',
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const debrisMesh = new THREE.InstancedMesh(debrisGeo, debrisMat, debrisCount)
  debrisMesh.frustumCulled = false
  group.add(debrisMesh)
  disposables.push(debrisGeo, debrisMat)

  // 4. Spreading Molten Lava Rivers & Peninsula Fissures
  const lavaFlowCount = 10
  const lavaFlowGeo = new THREE.BoxGeometry(0.22, 0.08, 1.8)
  const lavaFlowMat = new THREE.MeshBasicMaterial({
    color: '#ff4800',
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const lavaFlowMesh = new THREE.InstancedMesh(lavaFlowGeo, lavaFlowMat, lavaFlowCount)
  lavaFlowMesh.frustumCulled = false
  group.add(lavaFlowMesh)
  disposables.push(lavaFlowGeo, lavaFlowMat)

  // 5. Collapsing Obsidian Spire Fragments (Stage 4: Destruction of Valyria)
  const spireCount = 8
  const spireGeo = new THREE.ConeGeometry(0.18, 1.45, 5)
  spireGeo.translate(0, 0.72, 0)
  const spireMat = new THREE.MeshStandardMaterial({
    color: '#1b181d',
    emissive: '#7c2d12',
    emissiveIntensity: 0.4,
    roughness: 0.72,
  })
  const spireMesh = new THREE.InstancedMesh(spireGeo, spireMat, spireCount)
  spireMesh.frustumCulled = false
  group.add(spireMesh)
  disposables.push(spireGeo, spireMat)

  // 6. Fiery Eruption Shockwave Ring + Smoking Sea Sulfurous Veil
  const shockGeo = new THREE.RingGeometry(1.4, 2.35, 36)
  shockGeo.rotateX(-Math.PI / 2)
  const shockMat = new THREE.MeshBasicMaterial({
    color: '#ff661c',
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const shockRing = new THREE.Mesh(shockGeo, shockMat)
  group.add(shockRing)
  disposables.push(shockGeo, shockMat)

  const seaVeilGeo = new THREE.CircleGeometry(6.8, 32)
  seaVeilGeo.rotateX(-Math.PI / 2)
  const seaVeilMat = new THREE.MeshBasicMaterial({
    color: '#1d191b',
    transparent: true,
    opacity: 0,
    depthWrite: false,
  })
  const seaVeil = new THREE.Mesh(seaVeilGeo, seaVeilMat)
  group.add(seaVeil)
  disposables.push(seaVeilGeo, seaVeilMat)

  // 7. Dynamic Volcanic Sky Illumination PointLight
  const magmaLight = new THREE.PointLight('#ff5a14', 0, 26, 1.4)
  magmaLight.position.set(VALYRIA_XZ.x, 4.5, VALYRIA_XZ.z - 0.8)
  group.add(magmaLight)

  const dummy = new THREE.Object3D()
  let activeStage = null // null | 'foreshadow' | 'calm-before' | 'tremors' | 'eruption' | 'destruction' | 'smoking-sea'
  let localClock = 0

  function setStage(stage) {
    activeStage = stage || null
    group.visible = Boolean(activeStage)
    if (!group.visible) {
      magmaLight.intensity = 0
    }
  }

  function update(dt, dispScale, reducedMotion = false, phaseInfo = null) {
    if (!group.visible || !activeStage) return

    const animDt = Math.min(0.05, Math.max(0.001, dt))
    if (!reducedMotion) {
      localClock += animDt
    }
    const sp = typeof phaseInfo?.sceneProgress === 'number' ? phaseInfo.sceneProgress : 0.5
    const baseY = sampleSurfaceY(VALYRIA_GEO.lat, VALYRIA_GEO.lon, dispScale) + 0.35

    const isForeshadow = activeStage === 'foreshadow'
    const isCalm = activeStage === 'calm-before'
    const isTremors = activeStage === 'tremors'
    const isEruption = activeStage === 'eruption'
    const isDestruction = activeStage === 'destruction'
    const isSmokingSea = activeStage === 'smoking-sea'

    // Stage intensity profiles
    const eruptionPower = isEruption
      ? 0.45 + Math.sin(Math.min(1, sp * 1.15) * Math.PI * 0.5) * 0.85
      : isDestruction
        ? 0.95
        : isTremors
          ? 0.28 + sp * 0.38
          : isForeshadow
            ? 0.22
            : isCalm
              ? 0.1
              : 0.16

    // 1. Fourteen Flames Plumes
    const showPlumes = isTremors || isEruption || isDestruction || isForeshadow
    plumeMesh.visible = showPlumes
    if (showPlumes) {
      plumeMat.opacity = isEruption || isDestruction ? 0.88 : isTremors ? 0.55 : 0.32
      for (let i = 0; i < FOURTEEN_VENTS.length; i++) {
        const v = FOURTEEN_VENTS[i]
        const wave = reducedMotion ? 1 : 0.82 + Math.sin(localClock * 4.4 + v.phase * 3) * 0.18
        // Sequential wave across the 14 peaks during eruption!
        const seqGate = isEruption ? THREE.MathUtils.smoothstep(sp, i * 0.035, i * 0.035 + 0.22) : 1
        const hScale = Math.max(0.05, eruptionPower * wave * seqGate * (isEruption ? 1.85 : isDestruction ? 1.35 : 0.65))
        dummy.position.set(VALYRIA_XZ.x + v.dx, baseY + v.height * 0.45, VALYRIA_XZ.z + v.dz)
        dummy.rotation.set(0, v.phase, 0)
        dummy.scale.set(0.65 + eruptionPower * 0.55, hScale, 0.65 + eruptionPower * 0.55)
        dummy.updateMatrix()
        plumeMesh.setMatrixAt(i, dummy.matrix)
      }
      plumeMesh.instanceMatrix.needsUpdate = true
    }

    // 2. Layered Volumetric Ash Cloud Domes & Sulfurous Smoke
    ashMesh.visible = true
    ashMat.opacity = isEruption || isDestruction ? 0.64 : isSmokingSea ? 0.52 : isTremors ? 0.42 : 0.24
    ashMat.emissiveIntensity = isEruption ? 0.62 : isDestruction ? 0.52 : isTremors ? 0.3 : 0.08
    for (let i = 0; i < ashCount; i++) {
      const cyc = reducedMotion ? (i / ashCount) : (localClock * (isEruption ? 0.22 : 0.12) + i / ashCount) % 1
      const vent = FOURTEEN_VENTS[i % FOURTEEN_VENTS.length]
      const spread = (isSmokingSea ? 2.4 : 1.45) + cyc * (isEruption || isDestruction ? 4.4 : 2.6)
      const ang = i * 2.399 + localClock * 0.08
      const ax = VALYRIA_XZ.x + vent.dx * 0.65 + Math.cos(ang) * spread * 0.55
      const az = VALYRIA_XZ.z + vent.dz * 0.65 + Math.sin(ang) * spread * 0.55
      const ay = baseY + 0.9 + cyc * (isEruption || isDestruction ? 5.6 : isSmokingSea ? 2.6 : 3.4)
      const s = (0.55 + cyc * 1.45) * (isCalm ? 0.55 : isEruption || isDestruction ? 1.25 : 0.85)
      dummy.position.set(ax, ay, az)
      dummy.rotation.set(cyc, ang, 0)
      dummy.scale.set(s * 1.25, s * 0.72, s * 1.25)
      dummy.updateMatrix()
      ashMesh.setMatrixAt(i, dummy.matrix)
    }
    ashMesh.instanceMatrix.needsUpdate = true

    // 3. Ballistic Volcanic Debris & Lava Bombs (Stage 3 & 4)
    const showDebris = (isEruption || isDestruction) && !reducedMotion
    debrisMesh.visible = showDebris
    if (showDebris) {
      for (let i = 0; i < debrisCount; i++) {
        const cyc = (localClock * 0.58 + (i * 0.137)) % 1
        const vent = FOURTEEN_VENTS[i % FOURTEEN_VENTS.length]
        const ang = i * 1.91
        const distOut = cyc * (2.6 + (i % 4) * 0.95)
        const bx = VALYRIA_XZ.x + vent.dx + Math.cos(ang) * distOut
        const bz = VALYRIA_XZ.z + vent.dz + Math.sin(ang) * distOut
        const by = baseY + 0.85 + Math.sin(cyc * Math.PI) * (3.6 + (i % 3) * 1.1)
        dummy.position.set(bx, by, bz)
        dummy.rotation.set(localClock * 2.2 + i, localClock * 1.6, i)
        dummy.scale.setScalar((1 - cyc * 0.45) * 1.1)
        dummy.updateMatrix()
        debrisMesh.setMatrixAt(i, dummy.matrix)
      }
      debrisMesh.instanceMatrix.needsUpdate = true
    }

    // 4. Spreading Molten Lava Rivers across the Peninsula
    const showLava = isTremors || isEruption || isDestruction || isSmokingSea
    lavaFlowMesh.visible = showLava
    if (showLava) {
      lavaFlowMat.opacity = isEruption || isDestruction ? 0.88 : isTremors ? 0.52 : 0.34
      for (let i = 0; i < lavaFlowCount; i++) {
        const ang = (i / lavaFlowCount) * Math.PI * 2 + 0.35
        const creep = isEruption ? 0.35 + sp * 0.95 : isDestruction ? 1.18 : isTremors ? 0.3 + sp * 0.35 : 0.85
        const dist = 0.75 + creep * 1.15
        dummy.position.set(VALYRIA_XZ.x + Math.cos(ang) * dist, baseY + 0.08, VALYRIA_XZ.z + Math.sin(ang) * dist)
        dummy.rotation.set(0, -ang + Math.PI * 0.5, 0)
        dummy.scale.set(0.8 + creep * 0.45, 1, creep * 1.25)
        dummy.updateMatrix()
        lavaFlowMesh.setMatrixAt(i, dummy.matrix)
      }
      lavaFlowMesh.instanceMatrix.needsUpdate = true
    }

    // 5. Collapsing Obsidian Spire Fragments (Stage 4: Destruction)
    spireMesh.visible = isDestruction
    if (isDestruction) {
      for (let i = 0; i < spireCount; i++) {
        const ang = (i / spireCount) * Math.PI * 2 + 0.25
        const r = 0.9 + (i % 3) * 0.55
        const collapseT = THREE.MathUtils.smoothstep(sp, i * 0.07, Math.min(1, i * 0.07 + 0.48))
        const sinkY = baseY + 0.2 - collapseT * 0.65
        dummy.position.set(VALYRIA_XZ.x + Math.cos(ang) * r, sinkY, VALYRIA_XZ.z + Math.sin(ang) * r)
        dummy.rotation.set(collapseT * 0.75 * Math.cos(ang), ang, collapseT * 0.75 * Math.sin(ang))
        dummy.scale.set(1, Math.max(0.25, 1 - collapseT * 0.42), 1)
        dummy.updateMatrix()
        spireMesh.setMatrixAt(i, dummy.matrix)
      }
      spireMesh.instanceMatrix.needsUpdate = true
    }

    // 6. Fiery Eruption Shockwave Ring + Smoking Sea Dark Shroud
    shockRing.visible = isEruption || isDestruction
    if (shockRing.visible) {
      const cyc = reducedMotion ? 0.45 : (localClock * 0.42) % 1
      shockRing.position.set(VALYRIA_XZ.x, baseY + 0.32, VALYRIA_XZ.z - 0.35)
      const sc = 0.8 + cyc * 3.4
      shockRing.scale.set(sc, sc, sc)
      shockMat.opacity = (1 - cyc) * (isEruption ? 0.78 : 0.52)
    }

    seaVeil.visible = isSmokingSea || isDestruction || isForeshadow
    if (seaVeil.visible) {
      seaVeil.position.set(VALYRIA_XZ.x, baseY - 0.08, VALYRIA_XZ.z)
      seaVeilMat.opacity = isSmokingSea ? 0.42 : isDestruction ? 0.34 : 0.22
    }

    // 7. Dynamic Volcanic Sky Glow
    const pulse = reducedMotion ? 1 : 0.88 + Math.sin(localClock * 3.8) * 0.12
    magmaLight.position.set(VALYRIA_XZ.x, baseY + 4.4, VALYRIA_XZ.z - 0.8)
    magmaLight.intensity = eruptionPower * 4.2 * pulse
  }

  function dispose() {
    parentGroup.remove(group)
    for (const d of disposables) d.dispose()
  }

  return { setStage, update, dispose }
}
