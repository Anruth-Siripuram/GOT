// GPU-Aware & Memory-Conscious Device Capability Profiler for "DIVE INTO THE KNOWN WORLD"
// Distinguishes entry-level phones, mid-range phones, flagship mobile GPUs, tablets & desktops
// and exposes 4 adaptive rendering profiles (Ultra, High, Balanced, Performance) + Auto mode.

export const QUALITY_PROFILE_OPTIONS = [
  { id: 'auto', label: 'Auto', shortLabel: 'Auto', desc: 'Adapts automatically to your GPU & screen' },
  { id: 'ultra', label: 'Ultra', shortLabel: 'Ultra', desc: 'Max terrain mesh, 2K shadows & full FX' },
  { id: 'high', label: 'High', shortLabel: 'High', desc: 'Detailed architecture, soft shadows & rich FX' },
  { id: 'balanced', label: 'Balanced', shortLabel: 'Bal', desc: 'Optimized shadows & smooth historical animations' },
  { id: 'performance', label: 'Performance', shortLabel: 'Perf', desc: 'Lightest GPU load for mobile & battery life' },
]

// Normalize legacy ('low' / 'medium') and new ('performance' / 'balanced' / 'auto') identifiers
export function resolveEffectiveQuality(qualityMode, profile) {
  if (!qualityMode || qualityMode === 'auto') {
    return normalizeEngineQuality(profile?.recommendedQuality || 'high')
  }
  return normalizeEngineQuality(qualityMode)
}

export function normalizeEngineQuality(q) {
  if (q === 'performance' || q === 'low') return 'low'
  if (q === 'balanced' || q === 'medium') return 'medium'
  if (q === 'ultra') return 'ultra'
  return 'high'
}

export function qualityToDisplayLabel(q) {
  const norm = normalizeEngineQuality(q)
  if (norm === 'ultra') return 'Ultra'
  if (norm === 'high') return 'High'
  if (norm === 'medium') return 'Balanced'
  return 'Performance'
}

export function detectDeviceProfile() {
  if (typeof window === 'undefined') {
    return {
      webglSupported: true,
      webglVersion: 2,
      isTouch: false,
      isMobile: false,
      isTablet: false,
      isFoldable: false,
      isUltrawide: false,
      isIOS: false,
      isSafari: false,
      tier: 'desktop',
      realismTier: 'high',
      recommendedQuality: 'high',
      maxDpr: 1.75,
      maxTextureSize: 4096,
      gpuRenderer: 'Unknown',
      deviceMemory: 8,
      cores: 8,
      supportsFullscreen: false,
    }
  }

  const width = window.innerWidth
  const height = window.innerHeight
  const shortSide = Math.min(width, height)
  const longSide = Math.max(width, height)
  const isTouch =
    window.matchMedia?.('(pointer: coarse)').matches ||
    'ontouchstart' in window ||
    (navigator.maxTouchPoints || 0) > 0

  const ua = navigator.userAgent || ''
  const isIOS =
    /iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1)
  const isSafari = /Safari/i.test(ua) && !/Chrome|CriOS|Edg|FxiOS|Firefox/i.test(ua)
  const isMobileUA = /Android|iPhone|iPod|Mobile/i.test(ua)
  const isTabletUA = /iPad|Tablet/i.test(ua) || (isTouch && shortSide >= 680 && shortSide <= 1120)
  const isFoldable = isTouch && shortSide >= 280 && shortSide <= 740 && Math.abs(width - height) < 180
  const isMobile = (isMobileUA && !isTabletUA) || (isTouch && shortSide < 680) || width < 768
  const isTablet = !isMobile && (isTabletUA || (isTouch && width <= 1200))
  const isUltrawide = !isMobile && !isTablet && width / Math.max(1, height) >= 2.05

  const deviceMemory = typeof navigator.deviceMemory === 'number' ? navigator.deviceMemory : isMobile ? 4 : 8
  const cores = typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : isMobile ? 4 : 8
  const dpr = window.devicePixelRatio || 1

  let webglSupported = false
  let webglVersion = 0
  let maxTextureSize = 2048
  let gpuRenderer = 'Standard WebGL'

  try {
    const canvas = document.createElement('canvas')
    const gl2 = canvas.getContext('webgl2', { powerPreference: isMobile ? 'default' : 'high-performance' })
    const gl = gl2 || canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
    if (gl) {
      webglSupported = true
      webglVersion = gl2 ? 2 : 1
      maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048
      const dbg = gl.getExtension('WEBGL_debug_renderer_info')
      if (dbg) {
        gpuRenderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || gpuRenderer)
      }
      // Explicitly release probe context so we don't waste a WebGL slot on mobile browsers
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  } catch {
    webglSupported = false
  }

  const rendererLower = gpuRenderer.toLowerCase()
  const isSoftwareGpu = /swiftshader|llvmpipe|software|angle.*basic/i.test(rendererLower)
  const isDedicatedDesktopGpu =
    /nvidia|geforce|rtx|gtx|radeon\s?(rx|pro|vii)|apple\s?m[1-9]/i.test(rendererLower)
  const isFlagshipMobileGpu =
    /apple\s?(a1[4-9]|m\d|gpu)/i.test(rendererLower) ||
    /adreno\s?\(tm\)\s?(6[4-9]\d|7\d\d|8\d\d)/i.test(rendererLower) ||
    /mali-g(7[7-9]|71\d|72\d|9\d\d)|immortalis/i.test(rendererLower) ||
    /xclipse/i.test(rendererLower)
  const isEntryMobileGpu =
    /adreno\s?\(tm\)\s?(3\d\d|4\d\d|50\d|51\d|610)/i.test(rendererLower) ||
    /mali-(t\d+|g5[12]|g3\d|4\d\d)/i.test(rendererLower) ||
    /powervr/i.test(rendererLower)

  let tier
  let recommendedQuality
  let maxDpr

  if (!webglSupported || isSoftwareGpu) {
    tier = isMobile ? 'mobile-low' : 'laptop'
    recommendedQuality = 'low'
    maxDpr = 1
  } else if (isMobile) {
    if (isEntryMobileGpu || deviceMemory <= 3 || cores <= 4 || maxTextureSize < 4096 || webglVersion === 1) {
      tier = 'mobile-low'
      recommendedQuality = 'low'
      maxDpr = 1.05
    } else if (isFlagshipMobileGpu || (deviceMemory >= 6 && cores >= 6 && dpr >= 2.5)) {
      tier = 'mobile-high'
      recommendedQuality = 'high'
      maxDpr = 1.5
    } else {
      tier = 'mobile-mid'
      recommendedQuality = 'medium'
      maxDpr = 1.25
    }
  } else if (isTablet) {
    tier = 'tablet'
    recommendedQuality = deviceMemory >= 6 || isFlagshipMobileGpu ? 'high' : 'medium'
    maxDpr = 1.5
  } else if (isDedicatedDesktopGpu || (deviceMemory >= 8 && cores >= 8 && maxTextureSize >= 8192 && longSide >= 1440)) {
    tier = 'desktop-high'
    recommendedQuality = 'high'
    maxDpr = isUltrawide ? 1.6 : 1.75
  } else {
    tier = 'laptop'
    recommendedQuality = deviceMemory >= 8 && cores >= 6 && maxTextureSize >= 8192 ? 'high' : 'medium'
    maxDpr = 1.5
  }

  // iOS Safari (iPhone) does not support Fullscreen API on arbitrary elements
  const supportsFullscreen = Boolean(
    !isIOS &&
      (document.documentElement?.requestFullscreen || document.documentElement?.webkitRequestFullscreen)
  )

  return {
    webglSupported,
    webglVersion,
    isTouch,
    isMobile,
    isTablet,
    isFoldable,
    isUltrawide,
    isIOS,
    isSafari,
    tier,
    realismTier:
      tier === 'desktop-high'
        ? 'high'
        : tier === 'laptop' || tier === 'tablet' || tier === 'mobile-high'
          ? 'medium'
          : 'low',
    recommendedQuality,
    maxDpr,
    maxTextureSize,
    gpuRenderer,
    deviceMemory,
    cores,
    supportsFullscreen,
  }
}

// Compute adaptive rendering budgets for any (quality, deviceProfile) pair
// Preserves all 134 geographical locations, monuments, historical stages & storytelling on every tier.
export function resolveRenderBudgets(qualityInput, profile) {
  const quality = normalizeEngineQuality(qualityInput)
  const isMobile = Boolean(profile?.isMobile)
  const isTablet = Boolean(profile?.isTablet)
  const isLaptop = profile?.tier === 'laptop'
  const isLow = quality === 'low'
  const isMed = quality === 'medium'
  const isUltra = quality === 'ultra'

  const maxTexCap = profile?.maxTextureSize && profile.maxTextureSize < 2048 ? 1024 : 2048

  const rawTerrainTex = isMobile
    ? isLow
      ? 576
      : isMed
        ? 768
        : 1024
    : isTablet || isLaptop
      ? isLow
        ? 768
        : isMed
          ? 1024
          : isUltra
            ? 1536
            : 1280
      : isLow
        ? 896
        : isMed
          ? 1200
          : isUltra
            ? 1792
            : 1536

  // Authoritative particle & historical FX scale consumed by DoomOfValyriaRenderer,
  // HistoricalArmyRenderer, HistoricalSceneManager, HistoricalConstructionSystem & HistoricalDestructionSystem!
  const maxParticleScale = isMobile
    ? isLow
      ? 0.4
      : isMed
        ? 0.56
        : 0.78
    : isTablet || isLaptop
      ? isLow
        ? 0.48
        : isMed
          ? 0.68
          : isUltra
            ? 1.0
            : 0.86
      : isLow
        ? 0.52
        : isMed
          ? 0.74
          : isUltra
            ? 1.0
            : 0.9

  return {
    qualityProfileName: qualityToDisplayLabel(quality).toLowerCase(),
    maxParticleScale,
    // Adaptive DPR: prevents GPU fill-rate stalls on 3x retina mobile or 4K/ultrawide displays
    maxDpr: isMobile
      ? isLow
        ? 1.0
        : isMed
          ? 1.25
          : 1.5
      : isTablet || isLaptop
        ? isLow
          ? 1.0
          : isMed
            ? 1.3
            : isUltra
              ? 1.75
              : 1.5
        : isUltra
          ? 2.0
          : isLow
            ? 1.0
            : isMed
              ? 1.35
              : 1.75,
    terrainTexWidth: Math.min(maxTexCap, rawTerrainTex),
    terrainSegmentsX: isMobile
      ? isLow
        ? 96
        : isMed
          ? 136
          : 176
      : isTablet || isLaptop
        ? isLow
          ? 112
          : isMed
            ? 160
            : isUltra
              ? 256
              : 208
        : isLow
          ? 128
          : isMed
            ? 180
            : isUltra
              ? 320
              : 240,
    cloudTexWidth: isMobile ? (isLow ? 256 : 512) : isTablet ? 512 : isLow ? 512 : 1024,
    enableShadows: isMobile ? !isLow && !isMed : !isLow,
    shadowMapSize: isMobile ? 512 : isTablet || isLaptop ? (isUltra ? 1024 : 512) : isUltra ? 2048 : isMed ? 512 : 1024,
    simplifiedAtmosphere: (isMobile && (isLow || isMed)) || profile?.webglVersion === 1,
    weatherParticleCount: isMobile
      ? isLow
        ? 75
        : isMed
          ? 140
          : 220
      : isTablet || isLaptop
        ? isLow
          ? 120
          : isMed
            ? 220
            : 320
        : isLow
          ? 160
          : isMed
            ? 280
            : 380,
    birdCount: isMobile ? (isLow ? 0 : isMed ? 10 : 18) : isTablet ? (isLow ? 0 : 18) : isLow ? 12 : isMed ? 24 : 36,
    maxLoadedCastles: isMobile ? (isLow ? 6 : isMed ? 10 : 16) : isTablet ? (isLow ? 10 : 18) : isLow ? 10 : isMed ? 18 : 36,
    enableAntialias: !isLow,
  }
}
