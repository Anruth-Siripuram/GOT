// Living World Environmental Animator for the Known World
// Adds subtle, settlement-proportional inhabited activity (strictly delta-time based & GPU-instanced):
// 1. Soaring ravens & seabirds circling towers and cliffs (Zoom Levels 3-5)
// 2. Small harbor & canal vessels gliding smoothly around major active ports
// 3. Warm settlement hearth/window lights emerging at dusk & night around inhabited cities (absent at ruins!)
// 4. Volcanic embers & sulfurous glow drifting over Old Valyria & the Smoking Sea
// 5. Distant storm lightning over Storm's End, Pyke & the Smoking Sea

import * as THREE from 'three'
import { lonLatToXZ } from '../data/knownWorldGeography'

const STORM_ZONES = [
  lonLatToXZ(-32.2, 7.4),   // Storm's End / Shipbreaker Bay
  lonLatToXZ(-58.6, 23.4),  // Pyke / Iron Islands
  lonLatToXZ(22.8, -11.4),  // Smoking Sea / Valyria
]

// Active coastal ports & canal cities with proportional harbor boat traffic
const LIVING_HARBORS = [
  { name: "King's Landing", ...lonLatToXZ(-36.2, 13.8), radius: 2.35, boats: 3, sailColor: '#b91c1c' },
  { name: 'Oldtown', ...lonLatToXZ(-57.6, -2.5), radius: 2.15, boats: 3, sailColor: '#d4a84b' },
  { name: 'Braavos', ...lonLatToXZ(-15.5, 30.8), radius: 2.4, boats: 3, sailColor: '#7e22ce' },
  { name: 'White Harbor', ...lonLatToXZ(-39.0, 34.4), radius: 1.85, boats: 2, sailColor: '#14b8a6' },
  { name: 'Gulltown', ...lonLatToXZ(-30.4, 26.2), radius: 1.75, boats: 2, sailColor: '#60a5fa' },
  { name: 'Lannisport', ...lonLatToXZ(-56.2, 15.0), radius: 1.9, boats: 2, sailColor: '#dc2626' },
  { name: 'Volantis', ...lonLatToXZ(10.8, -4.6), radius: 2.25, boats: 2, sailColor: '#ea8c3e' },
  { name: 'Sunspear', ...lonLatToXZ(-31.8, -5.8), radius: 1.85, boats: 2, sailColor: '#f59e0b' },
  { name: 'Qarth', ...lonLatToXZ(59.8, -12.6), radius: 2.1, boats: 2, sailColor: '#eab308' },
]

// Inhabited settlements receiving subtle dusk/night warm window & market lantern glow (ruins excluded!)
const INHABITED_LIGHTS = [
  { ...lonLatToXZ(-44.2, 43.2), radius: 1.4, count: 4 },  // Winterfell
  { ...lonLatToXZ(-39.0, 34.4), radius: 1.3, count: 3 },  // White Harbor
  { ...lonLatToXZ(-36.2, 13.8), radius: 2.2, count: 6 },  // King's Landing
  { ...lonLatToXZ(-57.6, -2.5), radius: 2.0, count: 5 },  // Oldtown
  { ...lonLatToXZ(-51.2, 4.8), radius: 1.4, count: 3 },   // Highgarden
  { ...lonLatToXZ(-56.4, 15.8), radius: 1.5, count: 4 },  // Casterly Rock / Lannisport
  { ...lonLatToXZ(-31.8, -5.8), radius: 1.5, count: 4 },  // Sunspear
  { ...lonLatToXZ(-15.5, 30.8), radius: 2.1, count: 5 },  // Braavos
  { ...lonLatToXZ(-17.8, 17.5), radius: 1.4, count: 3 },  // Pentos
  { ...lonLatToXZ(10.8, -4.6), radius: 1.8, count: 4 },   // Volantis
  { ...lonLatToXZ(44.2, -6.2), radius: 1.6, count: 4 },   // Meereen
]

const VALYRIA_CENTER = lonLatToXZ(22.8, -11.4)

export function createEnvironmentAnimator(scene, quality = 'high', budgets = null, glowRegistry = null) {
  const group = new THREE.Group()
  scene.add(group)

  const disposables = []
  const isLow = quality === 'low' || budgets?.simplifiedAtmosphere

  // 1. Winged raven / seabird V-silhouette instanced flock
  const birdCount = budgets?.birdCount ?? (isLow ? 14 : quality === 'medium' ? 24 : 36)
  const wingGeo = new THREE.BufferGeometry()
  const verts = new Float32Array([
    -0.26, 0.04, -0.05,
    0.0, 0.0, 0.08,
    0.0, 0.0, -0.08,
    0.0, 0.0, 0.08,
    0.26, 0.04, -0.05,
    0.0, 0.0, -0.08,
  ])
  wingGeo.setAttribute('position', new THREE.BufferAttribute(verts, 3))
  wingGeo.computeVertexNormals()
  const birdMat = new THREE.MeshBasicMaterial({
    color: '#1b1d22',
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.72,
  })
  const birdMesh = new THREE.InstancedMesh(wingGeo, birdMat, Math.max(1, birdCount))
  birdMesh.visible = birdCount > 0
  birdMesh.frustumCulled = false
  if (birdCount > 0) group.add(birdMesh)
  disposables.push(wingGeo, birdMat)

  const birds = []
  for (let i = 0; i < birdCount; i++) {
    birds.push({
      angle: (i / Math.max(1, birdCount)) * Math.PI * 2,
      radius: 4 + (i % 7) * 2.4,
      speed: 0.22 + (i % 5) * 0.05,
      altitude: 4.6 + (i % 6) * 0.65,
      flapPhase: i * 1.1,
    })
  }

  // 2. Pooled Harbor & Canal Boats gliding smoothly near living port cities
  const harborBoats = []
  for (const h of LIVING_HARBORS) {
    const count = isLow ? 1 : h.boats
    for (let k = 0; k < count; k++) {
      harborBoats.push({
        cx: h.x,
        cz: h.z,
        radius: h.radius + (k % 2) * 0.45,
        angle: (k / count) * Math.PI * 2 + h.x * 0.2,
        speed: (k % 2 === 0 ? 1 : -1) * (0.16 + (k % 3) * 0.04),
        sailColor: h.sailColor,
      })
    }
  }
  const boatHullGeo = new THREE.BoxGeometry(0.11, 0.06, 0.28)
  const boatHullMat = new THREE.MeshStandardMaterial({ color: '#4d331d', roughness: 0.85 })
  const boatHullMesh = new THREE.InstancedMesh(boatHullGeo, boatHullMat, Math.max(1, harborBoats.length))
  boatHullMesh.frustumCulled = false
  const boatSailGeo = new THREE.PlaneGeometry(0.16, 0.2)
  boatSailGeo.translate(0, 0.14, 0)
  const boatSailMat = new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide, roughness: 0.6 })
  const boatSailMesh = new THREE.InstancedMesh(boatSailGeo, boatSailMat, Math.max(1, harborBoats.length))
  boatSailMesh.frustumCulled = false
  group.add(boatHullMesh, boatSailMesh)
  disposables.push(boatHullGeo, boatHullMat, boatSailGeo, boatSailMat)

  const tmpColor = new THREE.Color()
  for (let i = 0; i < harborBoats.length; i++) {
    tmpColor.set(harborBoats[i].sailColor)
    boatSailMesh.setColorAt(i, tmpColor)
  }
  if (boatSailMesh.instanceColor) boatSailMesh.instanceColor.needsUpdate = true

  // 3. Subtle Dusk/Night Settlement Hearth & Lantern Lights
  const lightDots = []
  for (const city of INHABITED_LIGHTS) {
    const count = isLow ? Math.max(2, Math.floor(city.count * 0.5)) : city.count
    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2 + city.x * 0.17
      const r = city.radius * (0.45 + ((k * 37) % 10) * 0.055)
      lightDots.push({
        x: city.x + Math.cos(a) * r,
        z: city.z + Math.sin(a) * r,
        phase: k * 1.7 + city.z * 0.3,
      })
    }
  }
  const lanternGeo = new THREE.SphereGeometry(0.085, 6, 5)
  const lanternMat = new THREE.MeshBasicMaterial({
    color: '#ffbe66',
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  // RS-11-04: Environment lanterns use HDR linear color >= 2.6 so they bloom cleanly at dusk & night!
  glowRegistry?.register('env-lanterns', lanternMat, {
    isLantern: true,
    peakIntensity: 2.9,
    dayFactor: 0.4,
  })
  const lanternMesh = new THREE.InstancedMesh(lanternGeo, lanternMat, Math.max(1, lightDots.length))
  lanternMesh.frustumCulled = false
  group.add(lanternMesh)
  disposables.push(lanternGeo, lanternMat)

  // 4. Residual Volcanic Embers drifting gently above the Ruins of Old Valyria / Smoking Sea
  const emberCount = isLow ? 10 : 24
  const emberGeo = new THREE.SphereGeometry(0.08, 5, 5)
  const emberMat = new THREE.MeshBasicMaterial({
    color: '#ff6b22',
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const emberMesh = new THREE.InstancedMesh(emberGeo, emberMat, emberCount)
  emberMesh.frustumCulled = false
  group.add(emberMesh)
  disposables.push(emberGeo, emberMat)

  // 5. Subtle regional storm lightning flash light
  const lightningLight = new THREE.PointLight('#b8d4ff', 0, 26, 1.5)
  lightningLight.position.set(STORM_ZONES[0].x, 9, STORM_ZONES[0].z)
  group.add(lightningLight)

  const dummy = new THREE.Object3D()
  let localClock = 0
  let nextFlashAt = 3.2
  let flashRemaining = 0
  let lightingMode = 'day'

  function setLightingMode(mode) {
    lightingMode = mode || 'day'
  }

  function update(dt, _timeSec, focusX, focusZ, distance, reducedMotion) {
    const animDt = Math.min(0.05, Math.max(0.001, dt))
    if (!reducedMotion) {
      localClock += animDt
    }

    // 1. Soaring regional ravens / seabirds
    const showBirds = birdCount > 0 && !reducedMotion && distance < 54 && distance > 4
    birdMesh.visible = showBirds
    if (showBirds) {
      birdMat.opacity = THREE.MathUtils.clamp((54 - distance) / 24, 0, 0.74)
      for (let i = 0; i < birds.length; i++) {
        const b = birds[i]
        b.angle += animDt * b.speed
        const bx = focusX + Math.cos(b.angle) * b.radius
        const bz = focusZ + Math.sin(b.angle) * b.radius * 0.85
        const flap = 0.62 + Math.sin(localClock * 4.8 + b.flapPhase) * 0.34
        dummy.position.set(bx, b.altitude + Math.sin(localClock * 1.1 + i) * 0.3, bz)
        dummy.rotation.set(0, -b.angle, 0)
        dummy.scale.set(1, flap, 1)
        dummy.updateMatrix()
        birdMesh.setMatrixAt(i, dummy.matrix)
      }
      birdMesh.instanceMatrix.needsUpdate = true
    }

    // 2. Active Harbor & Canal Boats (visible when approaching living ports)
    const showBoats = distance < 64
    boatHullMesh.visible = showBoats
    boatSailMesh.visible = showBoats
    if (showBoats) {
      for (let i = 0; i < harborBoats.length; i++) {
        const b = harborBoats[i]
        if (!reducedMotion) b.angle += animDt * b.speed
        const bx = b.cx + Math.cos(b.angle) * b.radius
        const bz = b.cz + Math.sin(b.angle) * b.radius * 0.82
        const heading = Math.atan2(-Math.sin(b.angle) * b.speed, Math.cos(b.angle) * b.speed * 0.82)
        const bob = reducedMotion ? 0 : Math.sin(localClock * 1.7 + i) * 0.02
        const roll = reducedMotion ? 0 : Math.sin(localClock * 1.5 + i * 1.3) * 0.08
        dummy.position.set(bx, 0.2 + bob, bz)
        dummy.rotation.set(0, heading, roll)
        dummy.scale.set(1, 1, 1)
        dummy.updateMatrix()
        boatHullMesh.setMatrixAt(i, dummy.matrix)
        boatSailMesh.setMatrixAt(i, dummy.matrix)
      }
      boatHullMesh.instanceMatrix.needsUpdate = true
      boatSailMesh.instanceMatrix.needsUpdate = true
    }

    // 3. Warm Inhabited City Lights (dusk & night glow, muted in bright daylight)
    const nightBoost = lightingMode === 'night' ? 0.9 : lightingMode === 'dusk' ? 0.52 : 0.0
    const showLights = nightBoost > 0.05 && distance < 90
    lanternMesh.visible = showLights
    if (showLights) {
      lanternMat.opacity = nightBoost * THREE.MathUtils.clamp((90 - distance) / 36, 0.2, 1)
      for (let i = 0; i < lightDots.length; i++) {
        const l = lightDots[i]
        const pulse = reducedMotion ? 1 : 0.82 + Math.sin(localClock * 2.6 + l.phase) * 0.18
        dummy.position.set(l.x, 0.56, l.z)
        dummy.rotation.set(0, 0, 0)
        dummy.scale.setScalar(pulse)
        dummy.updateMatrix()
        lanternMesh.setMatrixAt(i, dummy.matrix)
      }
      lanternMesh.instanceMatrix.needsUpdate = true
    }

    // 4. Residual Volcanic Embers over Old Valyria / Smoking Sea when camera is nearby
    const distToValyria = Math.hypot(focusX - VALYRIA_CENTER.x, focusZ - VALYRIA_CENTER.z)
    const showEmbers = !reducedMotion && distToValyria < 26 && distance < 58
    emberMesh.visible = showEmbers
    if (showEmbers) {
      for (let i = 0; i < emberCount; i++) {
        const cyc = (localClock * 0.22 + i / emberCount) % 1
        const ang = i * 2.399 + localClock * 0.25
        const rad = 0.6 + (i % 7) * 0.42
        const ex = VALYRIA_CENTER.x + Math.cos(ang) * rad
        const ez = VALYRIA_CENTER.z + Math.sin(ang) * rad
        const ey = 0.65 + cyc * 3.8
        dummy.position.set(ex, ey, ez)
        dummy.rotation.set(0, 0, 0)
        dummy.scale.setScalar(Math.sin(cyc * Math.PI) * 1.15)
        dummy.updateMatrix()
        emberMesh.setMatrixAt(i, dummy.matrix)
      }
      emberMesh.instanceMatrix.needsUpdate = true
    }

    // 5. Subtle distant storm lightning over Storm's End, Pyke, or Smoking Sea
    if (reducedMotion || distance > 58) {
      lightningLight.intensity = 0
      return
    }

    let nearestStorm = null
    let nearestDist = Infinity
    for (const sz of STORM_ZONES) {
      const d = Math.hypot(sz.x - focusX, sz.z - focusZ)
      if (d < nearestDist) {
        nearestDist = d
        nearestStorm = sz
      }
    }

    if (nearestStorm && nearestDist < 22) {
      if (flashRemaining > 0) {
        flashRemaining -= animDt
        lightningLight.intensity = Math.max(0, (flashRemaining / 0.16) * 2.6)
      } else if (localClock >= nextFlashAt) {
        lightningLight.position.set(
          nearestStorm.x + Math.sin(localClock * 4.2) * 3.6,
          8.5,
          nearestStorm.z + Math.cos(localClock * 3.4) * 3.6
        )
        flashRemaining = 0.16
        nextFlashAt = localClock + 4.8 + Math.abs(Math.sin(localClock * 5.7)) * 5.5
      } else {
        lightningLight.intensity = 0
      }
    } else {
      lightningLight.intensity = 0
    }
  }

  function dispose() {
    for (const d of disposables) d.dispose()
  }

  return {
    setLightingMode,
    update,
    dispose,
  }
}
