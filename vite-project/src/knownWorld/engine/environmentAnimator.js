// Living Environmental Animator for the Known World
// Adds soaring ravens/seabirds gliding across regional skies (Zoom Levels 3-5)
// and subtle distant storm lightning over Storm's End, Pyke & Shipbreaker Bay.

import * as THREE from 'three'
import { lonLatToXZ } from '../data/knownWorldGeography'

const STORM_ZONES = [
  lonLatToXZ(-32.2, 7.4),   // Storm's End / Shipbreaker Bay
  lonLatToXZ(-58.6, 23.4),  // Pyke / Iron Islands
  lonLatToXZ(22.8, -11.4),  // Smoking Sea / Valyria
]

export function createEnvironmentAnimator(scene, quality = 'high', budgets = null) {
  const group = new THREE.Group()
  scene.add(group)

  const disposables = []

  // Winged raven / seabird V-silhouette geometry
  const birdCount = budgets?.birdCount ?? (quality === 'low' ? 14 : quality === 'medium' ? 24 : 36)
  const wingGeo = new THREE.BufferGeometry()
  const verts = new Float32Array([
    -0.28, 0.04, -0.05,
    0.0, 0.0, 0.08,
    0.0, 0.0, -0.08,
    0.0, 0.0, 0.08,
    0.28, 0.04, -0.05,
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

  const birds = []
  const birdMesh = new THREE.InstancedMesh(wingGeo, birdMat, Math.max(1, birdCount))
  birdMesh.visible = birdCount > 0
  birdMesh.frustumCulled = false
  if (birdCount > 0) group.add(birdMesh)
  disposables.push(wingGeo, birdMat)

  for (let i = 0; i < birdCount; i++) {
    const angle = (i / birdCount) * Math.PI * 2
    birds.push({
      angle,
      radius: 4 + (i % 7) * 2.4,
      speed: 0.24 + (i % 5) * 0.06,
      altitude: 4.6 + (i % 6) * 0.65,
      flapPhase: i * 1.1,
    })
  }

  // Subtle regional storm lightning flash light (only activates near stormy coasts)
  const lightningLight = new THREE.PointLight('#b8d4ff', 0, 26, 1.5)
  lightningLight.position.set(STORM_ZONES[0].x, 9, STORM_ZONES[0].z)
  group.add(lightningLight)

  const dummy = new THREE.Object3D()
  let nextFlashAt = 3.2
  let flashRemaining = 0

  function update(dt, timeSec, focusX, focusZ, distance, reducedMotion) {
    const showBirds = birdCount > 0 && !reducedMotion && distance < 54 && distance > 4
    birdMesh.visible = showBirds

    if (showBirds) {
      const opacity = THREE.MathUtils.clamp((54 - distance) / 24, 0, 0.76)
      birdMat.opacity = opacity
      for (let i = 0; i < birds.length; i++) {
        const b = birds[i]
        const a = b.angle + timeSec * b.speed
        const bx = focusX + Math.cos(a) * b.radius
        const bz = focusZ + Math.sin(a) * b.radius * 0.85
        const flap = 0.55 + Math.sin(timeSec * 8.5 + b.flapPhase) * 0.45

        dummy.position.set(bx, b.altitude + Math.sin(timeSec * 1.3 + i) * 0.35, bz)
        dummy.rotation.set(0, -a, 0)
        dummy.scale.set(1, flap, 1)
        dummy.updateMatrix()
        birdMesh.setMatrixAt(i, dummy.matrix)
      }
      birdMesh.instanceMatrix.needsUpdate = true
    }

    // Subtle distant storm lightning over Storm's End, Pyke, or Smoking Sea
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
        flashRemaining -= dt
        lightningLight.intensity = Math.max(0, (flashRemaining / 0.16) * 2.8)
      } else if (timeSec >= nextFlashAt) {
        lightningLight.position.set(
          nearestStorm.x + (Math.sin(timeSec * 7) * 4),
          8.5,
          nearestStorm.z + (Math.cos(timeSec * 5) * 4)
        )
        flashRemaining = 0.16
        nextFlashAt = timeSec + 4.5 + (Math.abs(Math.sin(timeSec * 11.3)) * 5.5)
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
    update,
    dispose,
  }
}
