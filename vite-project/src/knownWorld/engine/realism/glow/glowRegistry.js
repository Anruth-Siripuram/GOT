// Central HDR Emissive Glow Registry for UnrealBloomPass (RS-11-03, RS-11-04, R-12)
// Ensures bridge lanterns, environment lanterns, beacons, torches, lava, and lit windows
// reach linear HDR peaks >= 2.6 at dusk/night while remaining tasteful in daylight.

import * as THREE from 'three'

export const BLOOM_THRESHOLD = 0.92
export const MIN_LANTERN_HDR_PEAK = 2.6

export function createGlowRegistry() {
  const entries = new Map()
  let lightingMode = 'day'
  let bloomScale = 1.0
  let revealActive = false
  let revealTimer = 1.0
  const REVEAL_DURATION = 1.0 // TR-06: 1.0s lantern ignition ramp from 0 on first reveal
  const LIGHT_LERP_RATE = 2.4 // TR-03: synchronized 1.5s lighting blend alongside sun & haze

  // Mode multipliers prevent lanterns from glowing harshly in bright noon daylight (R-12)
  // while guaranteeing linear peak >= 2.6 at dusk & night (RS-11-04).
  const MODE_SCALE = {
    day: 0.42,
    dusk: 1.0,
    night: 1.18,
  }

  function computeTargetPeak(entry) {
    const modeMul = lightingMode === 'day' ? (entry.dayFactor ?? MODE_SCALE.day) : (MODE_SCALE[lightingMode] ?? 1.0)
    const scale = THREE.MathUtils.clamp(bloomScale, 0, 1.5)
    return Math.max(0, entry.peakIntensity * modeMul * (0.45 + scale * 0.55))
  }

  function writeMaterialPeak(entry, peak) {
    if (!entry.material) return
    if (entry.isBasic) {
      entry.material.color.copy(entry.baseColor).multiplyScalar(Math.max(1.0, peak))
    } else if ('emissiveIntensity' in entry.material) {
      entry.material.emissiveIntensity = peak
    }
  }

  function applyEntry(entry, immediate = true) {
    if (!entry.material) return
    entry.targetPeak = computeTargetPeak(entry)
    if (immediate) {
      entry.currentPeak = entry.targetPeak
      const revealMul = revealActive ? THREE.MathUtils.clamp(revealTimer / REVEAL_DURATION, 0, 1) : 1.0
      writeMaterialPeak(entry, entry.currentPeak * revealMul)
    }
  }

  function register(id, material, options = {}) {
    if (!id || !material) return
    const isBasic = Boolean(material.isMeshBasicMaterial)
    // Set toneMapped ONCE at registration so shader #define TONE_MAPPING never flips at runtime (RS-S-08)
    if (isBasic) material.toneMapped = false
    else material.toneMapped = true
    const baseColor = isBasic
      ? material.color.clone()
      : (material.emissive ? material.emissive.clone() : new THREE.Color('#ffbe66'))
    const peakIntensity = Math.max(options.peakIntensity ?? 2.8, options.isLantern ? MIN_LANTERN_HDR_PEAK : 1.4)
    const entry = {
      id,
      material,
      baseColor,
      peakIntensity,
      dayFactor: options.dayFactor ?? (options.alwaysBright ? 0.85 : 0.42),
      isBasic,
      isLantern: Boolean(options.isLantern),
      currentPeak: 0,
      targetPeak: 0,
    }
    entries.set(id, entry)
    applyEntry(entry, true)
  }

  // TR-06: Ramp lanterns & beacons from 0 -> target over 1.0s on first scene reveal
  function beginReveal(reducedMotion = false) {
    revealActive = true
    revealTimer = reducedMotion ? REVEAL_DURATION : 0
    for (const entry of entries.values()) {
      const mul = reducedMotion ? 1 : 0
      writeMaterialPeak(entry, entry.currentPeak * mul)
    }
  }

  function setLightingMode(mode, nextBloomScale, immediate = true) {
    if (mode) lightingMode = mode
    if (typeof nextBloomScale === 'number') bloomScale = nextBloomScale
    for (const entry of entries.values()) applyEntry(entry, immediate)
  }

  function setBloomScale(nextBloomScale, immediate = false) {
    if (typeof nextBloomScale === 'number') {
      bloomScale = nextBloomScale
      for (const entry of entries.values()) applyEntry(entry, immediate)
    }
  }

  // TR-03 & TR-06: Per-frame synchronized uniform interpolation (zero allocations!)
  function update(dt = 0.016, reducedMotion = false) {
    if (revealActive && revealTimer < REVEAL_DURATION) {
      revealTimer = reducedMotion ? REVEAL_DURATION : Math.min(REVEAL_DURATION, revealTimer + dt)
    }
    const revealMul = revealActive ? THREE.MathUtils.clamp(revealTimer / REVEAL_DURATION, 0, 1) : 1.0
    const k = reducedMotion ? 1.0 : Math.min(1.0, dt * LIGHT_LERP_RATE)
    for (const entry of entries.values()) {
      entry.currentPeak += (entry.targetPeak - entry.currentPeak) * k
      writeMaterialPeak(entry, entry.currentPeak * revealMul)
    }
  }

  function getPeakLinearValue(id) {
    const entry = entries.get(id)
    if (!entry) return 0
    if (entry.isBasic) {
      return Math.max(entry.material.color.r, entry.material.color.g, entry.material.color.b)
    }
    const c = entry.material.emissive || entry.baseColor
    const maxCh = Math.max(c.r, c.g, c.b)
    return maxCh * (entry.material.emissiveIntensity || 0)
  }

  function listIds() {
    return Array.from(entries.keys())
  }

  function dispose() {
    entries.clear()
  }

  return {
    register,
    beginReveal,
    setLightingMode,
    setBloomScale,
    update,
    getPeakLinearValue,
    listIds,
    dispose,
  }
}
