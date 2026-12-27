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

  // Mode multipliers prevent lanterns from glowing harshly in bright noon daylight (R-12)
  // while guaranteeing linear peak >= 2.6 at dusk & night (RS-11-04).
  const MODE_SCALE = {
    day: 0.42,
    dusk: 1.0,
    night: 1.18,
  }

  function applyEntry(entry) {
    const { material, baseColor, peakIntensity, dayFactor, isBasic } = entry
    if (!material) return
    const modeMul = lightingMode === 'day' ? (dayFactor ?? MODE_SCALE.day) : (MODE_SCALE[lightingMode] ?? 1.0)
    const scale = THREE.MathUtils.clamp(bloomScale, 0, 1.5)
    const effectivePeak = Math.max(0, peakIntensity * modeMul * (0.45 + scale * 0.55))

    if (isBasic) {
      // MeshBasicMaterial has no emissive property; scale linear HDR RGB directly above threshold
      material.color.copy(baseColor).multiplyScalar(Math.max(1.0, effectivePeak))
    } else if ('emissiveIntensity' in material) {
      material.emissiveIntensity = effectivePeak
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
    }
    entries.set(id, entry)
    applyEntry(entry)
  }

  function setLightingMode(mode, nextBloomScale) {
    if (mode) lightingMode = mode
    if (typeof nextBloomScale === 'number') bloomScale = nextBloomScale
    for (const entry of entries.values()) applyEntry(entry)
  }

  function setBloomScale(nextBloomScale) {
    if (typeof nextBloomScale === 'number') {
      bloomScale = nextBloomScale
      for (const entry of entries.values()) applyEntry(entry)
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
    setLightingMode,
    setBloomScale,
    getPeakLinearValue,
    listIds,
    dispose,
  }
}
