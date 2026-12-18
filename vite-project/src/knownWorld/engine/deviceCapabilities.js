// GPU-Aware & Memory-Conscious Device Capability Profiler for "DIVE INTO THE KNOWN WORLD"
// Distinguishes entry-level phones, mid-range phones, flagship mobile GPUs, tablets & desktops
// so high-end phones get crisp visuals while entry-level devices stay smooth and memory-safe.

export function detectDeviceProfile() {
  if (typeof window === 'undefined') {
    return {
      webglSupported: true,
      webglVersion: 2,
      isTouch: false,
      isMobile: false,
      isTablet: false,
      tier: 'desktop',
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
  const isTouch =
    window.matchMedia?.('(pointer: coarse)').matches ||
    'ontouchstart' in window ||
    (navigator.maxTouchPoints || 0) > 0

  const ua = navigator.userAgent || ''
  const isMobileUA = /Android|iPhone|iPod|Mobile/i.test(ua)
  const isTabletUA = /iPad|Tablet/i.test(ua) || (isTouch && shortSide >= 680 && shortSide <= 1050)
  const isMobile = (isMobileUA && !isTabletUA) || (isTouch && shortSide < 680) || width <= 768
  const isTablet = !isMobile && (isTabletUA || (isTouch && width <= 1180))

  const deviceMemory = typeof navigator.deviceMemory === 'number' ? navigator.deviceMemory : isMobile ? 4 : 8
  const cores = typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : isMobile ? 4 : 8
  const dpr = window.devicePixelRatio || 1

  let webglSupported = false
  let webglVersion = 0
  let maxTextureSize = 2048
  let gpuRenderer = 'Standard WebGL'

  try {
    const canvas = document.createElement('canvas')
    const gl2 = canvas.getContext('webgl2', { powerPreference: 'high-performance' })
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
    tier = isMobile ? 'mobile-low' : 'desktop'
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
  } else {
    tier = 'desktop'
    recommendedQuality = deviceMemory >= 8 && cores >= 6 && maxTextureSize >= 8192 ? 'high' : 'medium'
    maxDpr = 1.75
  }

  const supportsFullscreen = Boolean(
    document.documentElement?.requestFullscreen || document.documentElement?.webkitRequestFullscreen
  )

  return {
    webglSupported,
    webglVersion,
    isTouch,
    isMobile,
    isTablet,
    tier,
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
export function resolveRenderBudgets(quality, profile) {
  const isMobile = Boolean(profile?.isMobile)
  const isLow = quality === 'low'
  const isMed = quality === 'medium'
  const isUltra = quality === 'ultra'

  return {
    // Adaptive DPR: never blow up GPU fill-rate on 3x retina mobile screens
    maxDpr: isMobile
      ? isLow
        ? 1.0
        : isMed
          ? 1.25
          : 1.5
      : isUltra
        ? 2.0
        : isLow
          ? 1.0
          : isMed
            ? 1.35
            : 1.75,
    // Mobile-specific compressed terrain textures & mesh segments
    terrainTexWidth: isMobile
      ? isLow
        ? 576
        : isMed
          ? 768
          : 1024
      : isLow
        ? 896
        : isMed
          ? 1200
          : isUltra
            ? 1792
            : 1536,
    terrainSegmentsX: isMobile
      ? isLow
        ? 96
        : isMed
          ? 136
          : 176
      : isLow
        ? 128
        : isMed
          ? 180
          : isUltra
            ? 320
            : 240,
    cloudTexWidth: isMobile ? (isLow ? 256 : 512) : isLow ? 512 : 1024,
    enableShadows: isMobile ? !isLow && !isMed : !isLow,
    shadowMapSize: isMobile ? 512 : isUltra ? 2048 : isMed ? 512 : 1024,
    simplifiedAtmosphere: isMobile && (isLow || isMed),
    weatherParticleCount: isMobile
      ? isLow
        ? 75
        : isMed
          ? 140
          : 240
      : isLow
        ? 160
        : isMed
          ? 300
          : 520,
    birdCount: isMobile ? (isLow ? 0 : isMed ? 10 : 18) : isLow ? 12 : isMed ? 24 : 36,
    maxLoadedCastles: isMobile ? (isLow ? 6 : isMed ? 10 : 16) : isLow ? 10 : isMed ? 18 : 36,
    enableAntialias: isMobile ? !isLow : !isLow,
  }
}
