// Master Realism Context, Tier Matrix, Zoom-Band Controller & Runtime Feature Registry
// Implements RS-100, RS-102, C-6, C-7, C-8, Section 6.5, Section 9.1, NFR-A-02, NFR-O-01.

export const REALISM_LEVELS = ['off', 'low', 'medium', 'high', 'ultra']

export const REALISM_FEATURE_KEYS = [
  'bloom',         // RS-11
  'shadows',       // RS-05 + RS-X6 (PCSS + CSM)
  'ao',            // RS-06 (GTAO + contact AO)
  'haze',          // RS-10 (height haze + sun scatter)
  'godRays',       // RS-10 + RS-X10
  'cracks',        // RS-01 (cliff cracks in heightmap)
  'pom',           // RS-X4 (parallax occlusion mapping)
  'fractalTrees',  // RS-02
  'alphaCards',    // RS-03 + RS-X5
  'procTextures',  // RS-04
  'flowWater',     // RS-08
  'reflections',   // RS-07 (planar lake reflection)
  'ripples',       // RS-X7 (ripple height sim)
  'particles',     // RS-09 (waterfall mist & spray)
  'smoke',         // RS-X8 (volumetric / billboard fire smoke)
  'heatHaze',      // RS-X9
  'clearcoatFlake',// RS-X2
  'motionBlur',    // RS-X11
  'procVariation', // RS-X1
]

// Authoritative per-tier feature defaults (Section 9.1, 9.2, C-8, Appendix A)
export const REALISM_TIER_TABLE = {
  ultra: {
    bloom: 'ultra',
    shadows: 'ultra',
    ao: 'high',
    haze: 'high',
    godRays: 'high',
    cracks: 'high',
    pom: 'ultra',
    fractalTrees: 'ultra',
    alphaCards: 'high',
    procTextures: 'high',
    flowWater: 'high',
    reflections: 'high',
    ripples: 'high',
    particles: 'high',
    smoke: 'ultra',
    heatHaze: 'high',
    clearcoatFlake: 'ultra',
    motionBlur: 'ultra',
    procVariation: 'high',
  },
  high: {
    bloom: 'high',
    shadows: 'high',
    ao: 'high',
    haze: 'high',
    godRays: 'high',
    cracks: 'high',
    pom: 'high',
    fractalTrees: 'high',
    alphaCards: 'high',
    procTextures: 'high',
    flowWater: 'high',
    reflections: 'high',
    ripples: 'high',
    particles: 'high',
    smoke: 'high',
    heatHaze: 'high',
    clearcoatFlake: 'high',
    motionBlur: 'high',
    procVariation: 'high',
  },
  medium: {
    bloom: 'medium',
    shadows: 'medium',
    ao: 'medium',
    haze: 'medium',
    godRays: 'medium',
    cracks: 'medium',
    pom: 'medium',
    fractalTrees: 'medium',
    alphaCards: 'medium',
    procTextures: 'medium',
    flowWater: 'medium',
    reflections: 'medium',
    ripples: 'medium',
    particles: 'medium',
    smoke: 'medium',
    heatHaze: 'off',
    clearcoatFlake: 'off',
    motionBlur: 'off',
    procVariation: 'medium',
  },
  // C-8: Lowest tier keeps existing renderer look plus ONLY quarter-res bloom & lantern glow
  low: {
    bloom: 'low',
    shadows: 'off',
    ao: 'off',
    haze: 'off',
    godRays: 'off',
    cracks: 'low',
    pom: 'off',
    fractalTrees: 'low',
    alphaCards: 'off',
    procTextures: 'low',
    flowWater: 'low',
    reflections: 'off',
    ripples: 'off',
    particles: 'off',
    smoke: 'off',
    heatHaze: 'off',
    clearcoatFlake: 'off',
    motionBlur: 'off',
    procVariation: 'off',
  },
}

// Device-specific overrides for Section 9.1 (mobile-high has AO off & no motion blur; mobile-mid has compact set)
// RS-S-14 & RS-S-20: Integrated/laptop GPUs disable 2nd-pass planar Reflector (using RS-07 glossy PMREM fallback),
// heatHaze, motionBlur & raymarched smoke so frame times stay smoothly inside the laptop 50ms p99 budget.
function applyDeviceOverrides(features, profile, isIntegratedGpu = false) {
  const out = { ...features }
  if (!profile && !isIntegratedGpu) return out
  if (profile?.webglVersion === 1) {
    for (const k of REALISM_FEATURE_KEYS) out[k] = 'off'
    return out
  }
  if (isIntegratedGpu && !profile?.isMobile) {
    // Keep ALL 22 realism & shader features genuinely active on laptops/iGPUs using balanced
    // laptop-safe budgets (16-step volumetric smoke, 0.25x every-other-frame planar lake reflections,
    // early-exit heat haze & motion blur, 1024px CSM+PCSS, 0.35x GTAO, depth-3/4 fractal trees)
    if (out.heatHaze === 'ultra' || out.heatHaze === 'high') out.heatHaze = 'medium'
    if (out.motionBlur === 'ultra' || out.motionBlur === 'high') out.motionBlur = 'medium'
    if (out.smoke === 'ultra' || out.smoke === 'high') out.smoke = 'medium'
    if (out.reflections === 'ultra' || out.reflections === 'high') out.reflections = 'medium'
    if (out.shadows === 'ultra' || out.shadows === 'high') out.shadows = 'medium'
    if (out.ao === 'ultra' || out.ao === 'high') out.ao = 'medium'
    if (out.fractalTrees === 'ultra' || out.fractalTrees === 'high') out.fractalTrees = 'medium'
  }
  if (profile?.isMobile) {
    out.motionBlur = 'off' // RS-X11-04: off on mobile
    out.heatHaze = 'off'
    if (profile.tier === 'mobile-high') {
      out.ao = 'off' // Section 9.1: mobile-high AO off
    } else if (profile.tier === 'mobile-mid') {
      out.ao = 'off'
      out.godRays = 'off'
      out.pom = 'off'
      out.reflections = 'off'
      out.ripples = 'off'
      out.smoke = 'off'
      out.particles = 'low'
      out.alphaCards = 'low'
    } else if (profile.tier === 'mobile-low') {
      // C-8: mobile-low allows ONLY bloom & lantern glow (+ flow foam)
      for (const k of REALISM_FEATURE_KEYS) out[k] = 'off'
      out.bloom = 'low'
      out.flowWater = 'low'
    }
  }
  return out
}

export const VISUAL_QUALITY_PRESETS = {
  balanced: {
    label: 'Balanced',
    tier: 'medium',
    desc: 'Smooth frame rate with bloom, flow rivers, shadows & mist',
  },
  cinematic: {
    label: 'Cinematic',
    tier: 'high',
    desc: 'Full HDR bloom, GTAO, PCSS cascades, god rays, reflections & particles',
  },
}

export function resolveTierFromQuality(quality, deviceProfile) {
  if (quality === 'ultra') return 'ultra'
  if (quality === 'high') return 'high'
  if (quality === 'medium' || quality === 'balanced') return 'medium'
  if (quality === 'low' || quality === 'performance') return 'low'
  return deviceProfile?.realismTier || 'high'
}

export function getZoomBand(distance) {
  if (distance >= 90) return 'world'
  if (distance >= 44) return 'regional'
  if (distance >= 26) return 'near'
  return 'close'
}

// Appendix A numeric budgets derived purely from resolved feature levels (C-6)
export function getRealismParameters(features, profile) {
  const isMobile = Boolean(profile?.isMobile)
  const levelVal = (k) => features[k] || 'off'
  const lv = (k, map) => map[levelVal(k)] ?? map.off

  return {
    bloom: {
      enabled: levelVal('bloom') !== 'off',
      threshold: 0.92,
      strength: lv('bloom', { ultra: 0.58, high: 0.55, medium: 0.35, low: 0.25, off: 0 }),
      radius: 0.45,
      resScale: levelVal('bloom') === 'low' ? 0.25 : isMobile ? 0.5 : 1.0,
    },
    ao: {
      enabled: levelVal('ao') !== 'off' && !isMobile,
      strength: lv('ao', { ultra: 0.35, high: 0.35, medium: 0.25, low: 0, off: 0 }),
      radius: 1.2,
      resScale: levelVal('ao') === 'medium' ? 0.25 : 0.5,
      samples: levelVal('ao') === 'medium' ? 8 : 14,
    },
    shadows: {
      enabled: levelVal('shadows') !== 'off',
      cascades: lv('shadows', { ultra: 3, high: 3, medium: 2, low: 1, off: 1 }),
      nearMapSize: lv('shadows', { ultra: 2048, high: 2048, medium: 1024, low: 512, off: 512 }),
      farMapSize: lv('shadows', { ultra: 1024, high: 1024, medium: 1024, low: 512, off: 512 }),
      lambda: 0.6,
      pcssBlockerSamples: lv('shadows', { ultra: 16, high: 16, medium: 10, low: 0, off: 0 }),
      pcssPcfSamples: lv('shadows', { ultra: 25, high: 25, medium: 12, low: 0, off: 0 }),
      sunAngularDeg: 0.53,
    },
    haze: {
      enabled: levelVal('haze') !== 'off',
      densityK: 0.12,
      hgG: 0.6,
    },
    godRays: {
      enabled: levelVal('godRays') !== 'off',
      samples: lv('godRays', { ultra: 48, high: 48, medium: 24, low: 0, off: 0 }),
      resScale: levelVal('godRays') === 'medium' ? 0.5 : 0.5,
    },
    cracks: {
      enabled: levelVal('cracks') !== 'off',
      depth: 0.06,
      slopeThreshold: 0.55,
    },
    pom: {
      enabled: levelVal('pom') !== 'off',
      steps: lv('pom', { ultra: 32, high: 16, medium: 8, low: 0, off: 0 }),
      depthScale: 0.04,
      maxDistance: 60,
    },
    fractalTrees: {
      enabled: levelVal('fractalTrees') !== 'off',
      depth: lv('fractalTrees', { ultra: 6, high: 5, medium: 4, low: 3, off: 3 }),
      lod1Dist: 60,
      lod2Dist: 120,
    },
    alphaCards: {
      enabled: levelVal('alphaCards') !== 'off',
      budget: lv('alphaCards', { ultra: 6000, high: 6000, medium: 3000, low: 1500, off: 0 }),
    },
    procTextures: {
      enabled: levelVal('procTextures') !== 'off',
      size: isMobile || levelVal('procTextures') === 'medium' ? 256 : 512,
    },
    flowWater: {
      enabled: levelVal('flowWater') !== 'off',
      foamOnly: levelVal('flowWater') === 'low',
      width: 512,
      height: 256,
    },
    reflections: {
      enabled: levelVal('reflections') !== 'off',
      resScale: levelVal('reflections') === 'medium' ? 0.28 : 0.5,
      everyOtherFrame: levelVal('reflections') === 'medium',
      maxDistance: levelVal('reflections') === 'medium' ? 76 : 90,
    },
    ripples: {
      enabled: levelVal('ripples') !== 'off',
      size: lv('ripples', { ultra: 256, high: 256, medium: 128, low: 0, off: 0 }),
    },
    particles: {
      enabled: levelVal('particles') !== 'off',
      sprayPerEmitter: lv('particles', { ultra: 200, high: 200, medium: 110, low: 24, off: 0 }),
      mistPerFall: lv('particles', { ultra: 16, high: 14, medium: 10, low: 0, off: 0 }),
    },
    smoke: {
      enabled: levelVal('smoke') !== 'off',
      volumetric: levelVal('smoke') === 'medium' || levelVal('smoke') === 'high' || levelVal('smoke') === 'ultra',
      steps: lv('smoke', { ultra: 48, high: 32, medium: 16, low: 0, off: 0 }),
    },
    heatHaze: {
      enabled: levelVal('heatHaze') !== 'off',
      maxPx1080: levelVal('heatHaze') === 'medium' ? 5 : 7,
      maxRadius: 42,
    },
    clearcoatFlake: {
      enabled: levelVal('clearcoatFlake') !== 'off',
      sparkle: levelVal('clearcoatFlake') !== 'off' && levelVal('clearcoatFlake') !== 'low',
    },
    motionBlur: {
      enabled: levelVal('motionBlur') !== 'off' && !isMobile,
      samples: lv('motionBlur', { ultra: 16, high: 10, medium: 6, low: 0, off: 0 }),
    },
  }
}

export function createRealismContext({
  deviceProfile = null,
  quality = 'high',
  renderFeatures = null,
  reducedMotion = false,
  isIntegratedGpu = false,
} = {}) {
  const baseTier = resolveTierFromQuality(quality, deviceProfile)
  const baseTable = REALISM_TIER_TABLE[baseTier] || REALISM_TIER_TABLE.high
  let features = applyDeviceOverrides(baseTable, deviceProfile, isIntegratedGpu)
  if (renderFeatures && typeof renderFeatures === 'object') {
    for (const key of REALISM_FEATURE_KEYS) {
      if (renderFeatures[key] && REALISM_LEVELS.includes(renderFeatures[key])) {
        features[key] = renderFeatures[key]
      }
    }
    if (isIntegratedGpu && !deviceProfile?.isMobile) {
      features = applyDeviceOverrides(features, deviceProfile, true)
    }
  }

  let isReducedMotion = Boolean(reducedMotion)
  let zoomBand = 'world'
  const listeners = new Set()
  const modules = new Map()

  const stats = {
    tier: baseTier,
    pipelineActive: false,
    zoomBand,
    activeCascades: 1,
    cardCount: 0,
    particleCount: 0,
    passTimings: {},
  }

  function isAnyPostPassEnabled() {
    if (deviceProfile?.webglVersion === 1) return false
    return (
      features.bloom !== 'off' ||
      (features.ao !== 'off' && !deviceProfile?.isMobile) ||
      features.haze !== 'off' ||
      features.godRays !== 'off' ||
      features.heatHaze !== 'off' ||
      (features.motionBlur !== 'off' && !deviceProfile?.isMobile && !isReducedMotion)
    )
  }

  function notify() {
    const params = getRealismParameters(features, deviceProfile)
    for (const fn of listeners) fn({ features: { ...features }, params, reducedMotion: isReducedMotion, zoomBand })
  }

  function registerModule(name, mod) {
    modules.set(name, mod)
  }

  function setFeatureLevel(key, level) {
    if (!REALISM_FEATURE_KEYS.includes(key) || !REALISM_LEVELS.includes(level)) return
    if (features[key] === level) return
    features = { ...features, [key]: level }
    const mod = modules.get(key)
    if (mod) {
      if (level === 'off') mod.disable?.()
      else mod.enable?.(level)
    }
    notify()
  }

  function setFeatures(patch = {}) {
    let changed = false
    const next = { ...features }
    for (const [key, level] of Object.entries(patch)) {
      if (REALISM_FEATURE_KEYS.includes(key) && REALISM_LEVELS.includes(level) && next[key] !== level) {
        next[key] = level
        changed = true
      }
    }
    if (!changed) return
    features = next
    for (const [key, mod] of modules.entries()) {
      if (features[key] === 'off') mod.disable?.()
      else mod.enable?.(features[key])
    }
    notify()
  }

  function applyVisualPreset(presetName) {
    const preset = VISUAL_QUALITY_PRESETS[presetName]
    if (!preset) return
    const table = applyDeviceOverrides(
      REALISM_TIER_TABLE[preset.tier] || REALISM_TIER_TABLE.high,
      deviceProfile,
      isIntegratedGpu
    )
    setFeatures(table)
  }

  function setReducedMotion(rm) {
    isReducedMotion = Boolean(rm)
    notify()
  }

  function updateZoomBand(distance) {
    const nextBand = getZoomBand(distance)
    if (nextBand !== zoomBand) {
      zoomBand = nextBand
      stats.zoomBand = nextBand
    }
    return zoomBand
  }

  function subscribe(fn) {
    listeners.add(fn)
    return () => listeners.delete(fn)
  }

  function dispose() {
    listeners.clear()
    modules.clear()
  }

  return {
    getFeatures: () => ({ ...features }),
    getParams: () => getRealismParameters(features, deviceProfile),
    getReducedMotion: () => isReducedMotion,
    getZoomBand: () => zoomBand,
    getStats: () => ({ ...stats, pipelineActive: isAnyPostPassEnabled() }),
    isAnyPostPassEnabled,
    registerModule,
    setFeatureLevel,
    setFeatures,
    applyVisualPreset,
    setReducedMotion,
    updateZoomBand,
    subscribe,
    stats,
    deviceProfile,
    isIntegratedGpu: Boolean(isIntegratedGpu),
    dispose,
  }
}
