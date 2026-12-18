// Planar Regional 3D Weather & Atmospheric Particle System
// Follows the planar camera target (X, Z) and renders Snow, Blizzard, Volcanic Ash/Embers,
// Coastal Rain, Desert Haze, and Mountain Mist as the visitor zooms into a region.

import * as THREE from 'three'

const WEATHER_PRESETS = {
  snow: { color: '#e6f2fa', size: 0.24, speed: 2.0, opacity: 0.74, drift: 0.65 },
  blizzard: { color: '#d8eeff', size: 0.28, speed: 3.8, opacity: 0.86, drift: 2.2 },
  ash: { color: '#ed7c34', size: 0.22, speed: -1.1, opacity: 0.76, drift: 0.85 },
  rain: { color: '#8ab6d2', size: 0.18, speed: 5.4, opacity: 0.56, drift: 0.4 },
  desert: { color: '#d6b684', size: 0.34, speed: 0.45, opacity: 0.42, drift: 1.9 },
  mist: { color: '#cbd6de', size: 0.42, speed: 0.25, opacity: 0.32, drift: 0.75 },
  clear: { color: '#e8dab8', size: 0.16, speed: 0.18, opacity: 0.1, drift: 0.28 },
}

export function createPlanarWeatherSystem(scene, quality = 'high', budgets = null) {
  const count = budgets?.weatherParticleCount ?? (quality === 'low' ? 180 : quality === 'medium' ? 320 : 540)
  const positions = new Float32Array(count * 3)
  const seeds = new Float32Array(count * 3)

  for (let i = 0; i < count; i++) {
    const h1 = Math.sin(i * 12.9898) * 43758.5453
    const h2 = Math.sin(i * 78.233) * 43758.5453
    const h3 = Math.sin(i * 39.425) * 43758.5453
    const x = ((h1 - Math.floor(h1)) - 0.5) * 32
    const y = (h2 - Math.floor(h2)) * 16 + 0.5
    const z = ((h3 - Math.floor(h3)) - 0.5) * 32
    positions[i * 3] = x
    positions[i * 3 + 1] = y
    positions[i * 3 + 2] = z
    seeds[i * 3] = x
    seeds[i * 3 + 1] = y
    seeds[i * 3 + 2] = z
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))

  const mat = new THREE.PointsMaterial({
    color: '#e6f2fa',
    size: 0.24,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })

  const points = new THREE.Points(geo, mat)
  points.frustumCulled = false
  scene.add(points)

  let currentWeather = 'clear'

  function update(dt, focusX, focusZ, distance, weatherType, reducedMotion) {
    if (weatherType && weatherType !== currentWeather) {
      currentWeather = WEATHER_PRESETS[weatherType] ? weatherType : 'clear'
      const p = WEATHER_PRESETS[currentWeather]
      mat.color.set(p.color)
      mat.size = p.size
    }

    const preset = WEATHER_PRESETS[currentWeather] || WEATHER_PRESETS.clear
    // Regional atmosphere fades in smoothly at Zoom Levels 3–5 (distance < 52)
    const visibility = THREE.MathUtils.clamp((54 - distance) / 34, 0, 1)
    mat.opacity = visibility * preset.opacity
    points.visible = mat.opacity > 0.02
    if (!points.visible) return

    points.position.set(focusX, 0, focusZ)
    if (reducedMotion) return

    const posAttr = geo.attributes.position
    const arr = posAttr.array
    for (let i = 0; i < count; i++) {
      let x = arr[i * 3] + preset.drift * dt * (0.65 + (i % 5) * 0.14)
      let y = arr[i * 3 + 1] - preset.speed * dt * (0.7 + (i % 4) * 0.18)
      let z = arr[i * 3 + 2] + Math.sin(seeds[i * 3] + y * 0.4) * dt * 0.55

      if (y < 0.3) y = 16.5
      if (y > 16.8) y = 0.5
      if (x > 16) x = -16
      if (x < -16) x = 16
      if (z > 16) z = -16
      if (z < -16) z = 16

      arr[i * 3] = x
      arr[i * 3 + 1] = y
      arr[i * 3 + 2] = z
    }
    posAttr.needsUpdate = true
  }

  function dispose() {
    geo.dispose()
    mat.dispose()
  }

  return { update, dispose }
}
