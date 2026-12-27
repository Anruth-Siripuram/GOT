// Planar Regional 3D Weather & Atmospheric Particle System
// Follows the planar camera target (X, Z) and renders Snow, Blizzard, Volcanic Ash/Embers,
// Coastal Rain, Desert Haze, and Mountain Mist as the visitor zooms into a region.

import * as THREE from 'three'

const WEATHER_PRESETS = {
  snow: { color: '#cedee8', size: 0.18, speed: 1.9, opacity: 0.42, drift: 0.58 },
  blizzard: { color: '#c4dae8', size: 0.21, speed: 3.4, opacity: 0.48, drift: 1.8 },
  ash: { color: '#d46c2e', size: 0.17, speed: -1.0, opacity: 0.46, drift: 0.78 },
  rain: { color: '#7ea8c4', size: 0.15, speed: 5.2, opacity: 0.42, drift: 0.36 },
  desert: { color: '#c4a474', size: 0.24, speed: 0.42, opacity: 0.26, drift: 1.6 },
  mist: { color: '#b4c2cc', size: 0.3, speed: 0.22, opacity: 0.2, drift: 0.65 },
  clear: { color: '#d8caa8', size: 0.14, speed: 0.16, opacity: 0.07, drift: 0.24 },
}

function createSoftParticleTexture() {
  const c = document.createElement('canvas')
  c.width = 32
  c.height = 32
  const ctx = c.getContext('2d')
  const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15)
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)')
  grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.45)')
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 32, 32)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function createPlanarWeatherSystem(scene, quality = 'high', budgets = null) {
  const rawCount = budgets?.weatherParticleCount ?? (quality === 'low' ? 140 : quality === 'medium' ? 240 : 380)
  const count = Math.min(380, Math.max(80, Math.round(rawCount * 0.75)))
  const positions = new Float32Array(count * 3)
  const seeds = new Float32Array(count * 3)

  for (let i = 0; i < count; i++) {
    const h1 = Math.sin(i * 12.9898) * 43758.5453
    const h2 = Math.sin(i * 78.233) * 43758.5453
    const h3 = Math.sin(i * 39.425) * 43758.5453
    const x = ((h1 - Math.floor(h1)) - 0.5) * 34
    const y = (h2 - Math.floor(h2)) * 16 + 0.8
    const z = ((h3 - Math.floor(h3)) - 0.5) * 34
    positions[i * 3] = x
    positions[i * 3 + 1] = y
    positions[i * 3 + 2] = z
    seeds[i * 3] = x
    seeds[i * 3 + 1] = y
    seeds[i * 3 + 2] = z
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))

  const spriteTex = createSoftParticleTexture()
  const mat = new THREE.PointsMaterial({
    color: '#cedee8',
    map: spriteTex,
    size: 0.18,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.NormalBlending,
  })

  const points = new THREE.Points(geo, mat)
  points.frustumCulled = false
  scene.add(points)

  let currentWeather = 'clear'
  let atmosphereScale = 1.0

  function setAtmosphereScale(scale) {
    atmosphereScale = THREE.MathUtils.clamp(scale, 0, 1.5)
  }

  let rainRippleAccum = 0

  function update(dt, focusX, focusZ, distance, weatherType, reducedMotion, onRainRipple = null) {
    if (weatherType && weatherType !== currentWeather) {
      currentWeather = WEATHER_PRESETS[weatherType] ? weatherType : 'clear'
      const p = WEATHER_PRESETS[currentWeather]
      mat.color.set(p.color)
      mat.size = p.size
    }

    const preset = WEATHER_PRESETS[currentWeather] || WEATHER_PRESETS.clear
    // Regional atmosphere fades in smoothly at mid zoom and thins politely at tight architectural zoom so buildings stay crystal clear
    const farFade = THREE.MathUtils.clamp((52 - distance) / 30, 0, 1)
    const closeThin = THREE.MathUtils.lerp(0.55, 1.0, THREE.MathUtils.clamp((distance - 7.5) / 10, 0, 1))
    mat.opacity = farFade * closeThin * preset.opacity * atmosphereScale
    points.visible = mat.opacity > 0.015
    if (!points.visible) return

    points.position.set(focusX, 0, focusZ)
    if (reducedMotion) return

    // RS-X7-03: Feed subtle raindrop impulses into water ripple simulator during coastal rain
    if (currentWeather === 'rain' && typeof onRainRipple === 'function') {
      rainRippleAccum += dt
      if (rainRippleAccum > 0.14) {
        rainRippleAccum = 0
        const rx = focusX + (Math.sin(points.position.x + dt * 91) * 5.2)
        const rz = focusZ + (Math.cos(points.position.z + dt * 73) * 5.2)
        onRainRipple(rx, rz, 0.18)
      }
    }

    const posAttr = geo.attributes.position
    const arr = posAttr.array
    for (let i = 0; i < count; i++) {
      let x = arr[i * 3] + preset.drift * dt * (0.65 + (i % 5) * 0.14)
      let y = arr[i * 3 + 1] - preset.speed * dt * (0.7 + (i % 4) * 0.18)
      let z = arr[i * 3 + 2] + Math.sin(seeds[i * 3] + y * 0.4) * dt * 0.55

      if (y < 0.6) y = 16.5
      if (y > 16.8) y = 0.8
      if (x > 17) x = -17
      if (x < -17) x = 17
      if (z > 17) z = -17
      if (z < -17) z = 17

      arr[i * 3] = x
      arr[i * 3 + 1] = y
      arr[i * 3 + 2] = z
    }
    posAttr.needsUpdate = true
  }

  function dispose() {
    geo.dispose()
    mat.dispose()
    spriteTex.dispose()
  }

  return { setAtmosphereScale, update, dispose }
}
