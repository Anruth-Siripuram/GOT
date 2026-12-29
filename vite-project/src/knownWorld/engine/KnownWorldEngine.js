// Master Three.js Planar Orchestrator for "DIVE INTO THE KNOWN WORLD"
// Desktop + Adaptive Mobile Engine:
// - Flat top-down geographical map plane (NO GLOBE)
// - GPU-aware adaptive rendering budgets & dynamic pixel-ratio governor
// - Full multi-touch (pan, pinch zoom, 2-finger drag, tap, double-tap zoom)
// - WebGL context loss recovery & background-tab battery pause
// - Complete 9-Chapter 79-Stop World Tour, Follow-the-Rivers & Follow-the-Roads

import * as THREE from 'three'
import { WORLD_CONTINENTS, WORLD_REGIONS, WORLD_SEAS, lonLatToXZ, xzToLonLat } from '../data/knownWorldGeography'
import { KNOWN_WORLD_LOCATIONS } from '../data/knownWorldLocations'
import {
  buildMultiScaleClustersAndLabels,
  getLocationScaleTier,
  resolveMultiScaleZoom,
  resolveRegionForLocation,
} from './multiScaleClusterer'
import { sampleSurfaceY } from './heightmapGenerator'
import {
  createPlanarAtmosphere,
  DEFAULT_DISPLAY_SETTINGS,
  resolveRegionalLightingKey,
} from './oceanAndAtmosphere'
import { createPlanarTerrainWorld } from './terrainWorld'
import { createPlanarLandmarksLayer } from './landmarkBuilder'
import { createPlanarWeatherSystem } from './weatherEffects'
import { createEnvironmentAnimator } from './environmentAnimator'
import { createCreaturesAndEntities } from './creaturesAndEntities'
import { createPlanarCameraRig, getZoomLevelMeta } from './cameraRig'
import { createCinematicTour } from './cinematicTour'
import { resolveRenderBudgets } from './deviceCapabilities'
import { createHistoricalTimeMachineEngine } from '../history/engine/HistoricalTimeMachineEngine'
import { createRealismContext } from './realism/index'
import { createRenderPipeline } from './realism/postFx/renderPipeline'
import { createGlowRegistry } from './realism/glow/glowRegistry'
import { createBloomPassController } from './realism/postFx/bloomPass'
import { createAoPassController } from './realism/postFx/aoPass'
import { createHazeLightPassController } from './realism/postFx/hazeLightPass'
import { createGodRaysPassController } from './realism/postFx/godRaysPass'
import { createHeatHazePassController } from './realism/postFx/heatHazePass'
import { createMotionBlurPassController } from './realism/postFx/motionBlurPass'
import { createFxaaPassController } from './realism/postFx/fxaaPass'
import { createShadowCascades } from './realism/shadows/cascades'
import { createRippleSimulator } from './realism/water/rippleSim'
import { disposeProceduralTextureCache } from './realism/materials/proceduralTextures'
import { createPerfTelemetry } from './realism/perfTelemetry'

const EMPTY_ARRAY = []

function computeResponsiveFov(aspect) {
  // Desktop, laptop & ultrawide keep crisp 36° cinematic FOV;
  // narrow portrait tablets/phones gently widen FOV up to 44° so wide landmarks never crop horizontally.
  if (aspect >= 1.2) return 36
  if (aspect <= 0.52) return 44
  const t = (1.2 - aspect) / (1.2 - 0.52)
  return 36 + t * 8
}

function findNearestRegion(lat, lon) {
  let best = WORLD_REGIONS[0]
  let bestD = Infinity
  for (const reg of WORLD_REGIONS) {
    const d = Math.hypot(reg.lat - lat, reg.lon - lon)
    if (d < bestD) {
      bestD = d
      best = reg
    }
  }
  return bestD < 26 ? best : null
}

export class KnownWorldEngine {
  constructor(container, options = {}) {
    this.container = container
    this.quality = options.quality || 'high'
    this.deviceProfile = options.deviceProfile || null
    this.budgets = resolveRenderBudgets(this.quality, this.deviceProfile)
    this.reducedMotion = Boolean(options.reducedMotion)
    this.callbacks = options.callbacks || {}

    this.selectedId = options.initialSelectedId || null
    this.overlayMode = options.overlayMode || 'physical'
    this.eraId = options.eraId || 'five-kings'
    this.chronologyStep = options.chronologyStep ?? 5
    this.lightingMode = options.lightingMode || 'day'
    this.viewMode = options.viewMode || 'explore'
    this.hudMode = options.hudMode || 'full'
    this.focusedRegionId = null
    this.showRegionBorders = Boolean(options.showRegionBorders)
    this.renderFeatures = options.renderFeatures || null
    this.displaySettings = { ...DEFAULT_DISPLAY_SETTINGS, ...(options.displaySettings || {}) }
    this.discoveredIds = new Set(options.discoveredIds || [])

    this.disposed = false
    this.contextLost = false
    this.pausedByVisibility = false
    this.rafId = 0
    this.lastTime = performance.now()
    this.telemetryAccum = 0
    this.slowFrameAccum = 0
    this.fastFrameAccum = 0
    this.smoothedFrameMs = 16.7
    this.currentDpr = Math.min(window.devicePixelRatio || 1, this.budgets.maxDpr)
    this.raycaster = new THREE.Raycaster()
    this.ndc = new THREE.Vector2()
    this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.4)
    this.planeHit = new THREE.Vector3()
    // Smoothly interpolated UI panel insets so open drawers/sheets never obscure focused landmarks
    this.targetInsets = { left: 0, right: 0, bottom: 0 }
    this.liveInsets = { left: 0, right: 0, bottom: 0 }
    this.lastWidth = 0
    this.lastHeight = 0

    this.initRendererAndScene()
  }

  initRendererAndScene() {
    const width = Math.max(1, this.container.clientWidth)
    const height = Math.max(1, this.container.clientHeight)

    this.renderer = new THREE.WebGLRenderer({
      antialias: this.budgets.enableAntialias,
      powerPreference: this.deviceProfile?.isMobile ? 'default' : 'high-performance',
      alpha: false,
    })
    this.currentDpr = Math.min(window.devicePixelRatio || 1, this.budgets.maxDpr)
    this.renderer.setPixelRatio(this.currentDpr)
    this.renderer.setSize(width, height, false)
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.0
    this.renderer.shadowMap.enabled = this.budgets.enableShadows
    // Three.js r187 removed PCFSoftShadowMap and silently mutates type -> PCFShadowMap on first shadow pass;
    // setting PCFShadowMap directly guarantees startup compile & runtime share identical shadowMapType=1!
    this.renderer.shadowMap.type = THREE.PCFShadowMap
    // RS-S-15: Manual shadow update cadence (near cascade on texel move, far cascade every 4 frames!)
    this.renderer.shadowMap.autoUpdate = false
    this.renderer.shadowMap.needsUpdate = true
    this.renderer.domElement.className = 'kw-canvas'

    // MS-01 Rolling 600-frame performance telemetry & shader compile tracker
    this.perfTelemetry = createPerfTelemetry(this.renderer, { warmupMs: 5000 })
    if (typeof window !== 'undefined') {
      window.__KNOWN_WORLD_PERF__ = {
        getStats: () => ({
          ...(this.realismContext?.getStats?.() || {}),
          ...(this.perfTelemetry?.computeSnapshot?.() || {}),
        }),
        getCompileEvents: () => this.perfTelemetry?.getCompileEvents?.() || [],
        getProgramKeys: () =>
          (this.renderer?.info?.programs || []).map((p, i) => `${i}|${p?.name || p?.type}|${p?.cacheKey || ''}`),
        startRecording: (label, phase) => this.perfTelemetry?.startRecording?.(label, phase),
        setRecordingPhase: (phase) => this.perfTelemetry?.setRecordingPhase?.(phase),
        stopRecording: () => this.perfTelemetry?.stopRecording?.(),
        markWarmupComplete: () => this.perfTelemetry?.markWarmupComplete?.(),
        resetWindow: () => this.perfTelemetry?.resetWindow?.(),
        panBy: (dx, dz) => this.cameraRig?.panBy?.(dx, dz),
        setCameraTarget: (x, z, dist, tilt, yaw) => {
          if (!this.cameraRig?.flyTo) return
          this.cameraRig.flyTo(
            {
              x: typeof x === 'number' ? x : this.cameraRig.state.x,
              z: typeof z === 'number' ? z : this.cameraRig.state.z,
              distance: typeof dist === 'number' ? dist : this.cameraRig.state.distance,
              tilt: typeof tilt === 'number' ? tilt : this.cameraRig.state.tilt,
              yaw: typeof yaw === 'number' ? yaw : this.cameraRig.state.yaw,
            },
            { duration: 0.2, recordHistory: false, reducedMotion: false }
          )
        },
        flyToLocation: (id) => this.flyToLocation(id),
        focusRegion: (regionId, fly = true) => this.focusRegion(regionId, fly),
        clearRegionalFocus: () => this.clearRegionalFocus(),
        setShowRegionBorders: (vis) => this.setShowRegionBorders(vis),
        flyToZoomLevel: (lvl) => this.flyToZoomLevel(lvl),
        getZoomMeta: () => getZoomLevelMeta(this.cameraRig?.state?.distance ?? 180),
        getLabels: () => this.lastProjectedLabels || [],
        enableHistory: (idx, opts) => this.enableHistory(idx, opts),
        disableHistory: () => this.disableHistory(),
        selectHistoryEventById: (id, opts) => this.selectHistoryEventById(id, opts),
        getHistoryState: () => this.getHistoryState(),
        setHistoryYearForQa: (year) => {
          const snap = this.historyEngine?.worldStateEngine?.applyYear?.(year)
          return snap ? { year: snap.year, wall: snap.structures?.['the-wall'], eastwatch: snap.structures?.eastwatch } : null
        },
        getWallMetrics: () => {
          const w = this.terrain?.continuousWall
          if (!w) return null
          return {
            visible: w.wallGroup.visible,
            sampleCount: w.samples.length,
            first: { x: w.samples[0].x, z: w.samples[0].z, lon: w.samples[0].lon, lat: w.samples[0].lat },
            last: {
              x: w.samples[w.samples.length - 1].x,
              z: w.samples[w.samples.length - 1].z,
              lon: w.samples[w.samples.length - 1].lon,
              lat: w.samples[w.samples.length - 1].lat,
            },
            frustumCulled: w.iceMesh.frustumCulled,
          }
        },
        startTour: () => this.startFullTour(),
        exitTour: () => this.exitTour(),
        setLightingMode: (m) => this.setLightingMode(m),
        applyVisualPreset: (p) => this.applyVisualPreset(p),
        setRenderFeatures: (f) => this.setRenderFeatures(f),
        getGpuInfo: () => {
          const gl = this.renderer?.getContext?.()
          if (!gl) return { renderer: 'unknown', vendor: 'unknown' }
          const ext = gl.getExtension('WEBGL_debug_renderer_info')
          return {
            renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
            vendor: ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR),
          }
        },
      }
    }

    this.onContextLost = (e) => {
      e.preventDefault()
      this.contextLost = true
      if (this.rafId) {
        cancelAnimationFrame(this.rafId)
        this.rafId = 0
      }
      this.callbacks.onContextLost?.()
    }
    this.onContextRestored = () => {
      this.contextLost = false
      this.lastTime = performance.now()
      this.pipeline?.onContextRestored?.()
      this.callbacks.onContextRestored?.()
      if (!this.disposed && !this.pausedByVisibility) {
        this.loop()
      }
    }
    this.renderer.domElement.addEventListener('webglcontextlost', this.onContextLost, false)
    this.renderer.domElement.addEventListener('webglcontextrestored', this.onContextRestored, false)

    this.onVisibilityChange = () => {
      if (document.hidden) {
        this.pausedByVisibility = true
        if (this.rafId) {
          cancelAnimationFrame(this.rafId)
          this.rafId = 0
        }
      } else {
        this.pausedByVisibility = false
        this.lastTime = performance.now()
        if (!this.disposed && !this.contextLost && !this.rafId) {
          this.loop()
        }
      }
    }
    document.addEventListener('visibilitychange', this.onVisibilityChange)

    this.container.innerHTML = ''
    this.container.appendChild(this.renderer.domElement)

    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color('#07111a')
    this.scene.fog = new THREE.FogExp2('#0b1620', 0.0014)

    const initAspect = width / height
    this.lastWidth = width
    this.lastHeight = height
    this.camera = new THREE.PerspectiveCamera(computeResponsiveFov(initAspect), initAspect, 0.25, 650)

    // RS-S-10: Detect integrated GPU BEFORE building realismContext & terrainWorld so iGPU-safe
    // defaults (RS-07 PMREM water fallback, no 2nd-pass Reflector, no raymarched smoke) apply from frame 0!
    const gl = this.renderer.getContext?.()
    const dbgExt = gl?.getExtension?.('WEBGL_debug_renderer_info')
    const gpuStr = dbgExt ? String(gl.getParameter(dbgExt.UNMASKED_RENDERER_WEBGL) || '') : ''
    this.isIntegratedGpu = /intel|uhd|iris|vega|radeon\(tm\)\s*graphics|apple/i.test(gpuStr)
    this.defaultRenderScale = this.deviceProfile?.isMobile
      ? 0.6
      : this.deviceProfile?.isTablet || this.isIntegratedGpu
        ? 0.75
        : 1.0
    this.governorRenderScale = this.defaultRenderScale
    this.governorTargetMs = this.deviceProfile?.isMobile ? 38 : this.isIntegratedGpu ? 28 : 22
    this.governorHighAccum = 0
    this.governorLowAccum = 0

    // SRS v2.0 Phase P0-P5: Realism Context, HDR Glow Registry & Post-Processing Pipeline
    this.realismContext = createRealismContext({
      deviceProfile: this.deviceProfile,
      quality: this.quality,
      renderFeatures: this.renderFeatures,
      reducedMotion: this.reducedMotion,
      isIntegratedGpu: this.isIntegratedGpu,
    })
    this.glowRegistry = createGlowRegistry()
    this.glowRegistry.setLightingMode(this.lightingMode, this.displaySettings.bloom)

    this.atmosphere = createPlanarAtmosphere(this.scene, this.quality, this.budgets)
    this.atmosphere.initEnvironmentMap(this.renderer)
    this.atmosphere.setLightingMode(this.lightingMode, true)
    this.atmosphere.setDisplaySettings(this.displaySettings)

    // RS-X6: Planar Cascaded Shadow Maps with texel snapping
    this.shadowCascades = createShadowCascades({
      scene: this.scene,
      sunLight: this.atmosphere.sunLight,
      realismContext: this.realismContext,
    })

    this.terrain = createPlanarTerrainWorld(
      this.scene,
      this.quality,
      this.budgets,
      this.realismContext,
      this.glowRegistry
    )
    this.atmosphere.bindTerrainHeightMap(this.terrain.heightMap)
    this.terrain.setOverlayMode(this.overlayMode, this.eraId, this.chronologyStep)

    this.landmarks = createPlanarLandmarksLayer(
      this.terrain.worldGroup,
      KNOWN_WORLD_LOCATIONS,
      this.quality,
      this.budgets,
      this.realismContext,
      this.glowRegistry
    )
    this.landmarks.setLightingMode(this.lightingMode)
    this.landmarks.setDisplaySettings(this.displaySettings)
    this.landmarks.setViewMode(this.viewMode)
    this.weather = createPlanarWeatherSystem(this.scene, this.quality, this.budgets)
    this.weather.setAtmosphereScale(this.displaySettings.atmosphere)
    this.envAnimator = createEnvironmentAnimator(this.scene, this.quality, this.budgets, this.glowRegistry)
    this.envAnimator.setLightingMode(this.lightingMode)
    this.creatures = createCreaturesAndEntities(this.scene, this.quality, this.budgets)

    // RS-X7: GPU Ping-Pong Water Ripple Simulator (active when ripples enabled)
    const rParams = this.realismContext.getParams()
    this.rippleSim =
      rParams.ripples.enabled && this.renderer.capabilities?.isWebGL2
        ? createRippleSimulator({
            renderer: this.renderer,
            size: rParams.ripples.size,
            domainSpan: 18,
          })
        : null

    // RS-100: HDR EffectComposer Pipeline with ordered passes (Section 6.3)
    this.pipeline = createRenderPipeline({
      renderer: this.renderer,
      scene: this.scene,
      camera: this.camera,
      realismContext: this.realismContext,
    })
    this.bloomPassCtrl = createBloomPassController(this.realismContext)
    this.bloomPassCtrl.setUserBloomScale(this.displaySettings.bloom)
    this.pipeline.registerPassSlot('ao', createAoPassController(this.realismContext))
    this.pipeline.registerPassSlot('haze', createHazeLightPassController(this.realismContext))
    this.pipeline.registerPassSlot('godRays', createGodRaysPassController(this.realismContext))
    this.pipeline.registerPassSlot('motionBlur', createMotionBlurPassController(this.realismContext))
    this.pipeline.registerPassSlot('heatHaze', createHeatHazePassController(this.realismContext))
    this.pipeline.registerPassSlot('bloom', this.bloomPassCtrl)
    this.pipeline.registerPassSlot('fxaa', createFxaaPassController(this.realismContext))

    this.pipeline.setSize(width, height, this.currentDpr, this.defaultRenderScale)
    this.cameraRig = createPlanarCameraRig(this.camera, this.renderer.domElement, {
      onTap: (cx, cy) => this.handlePick(cx, cy, false),
      onDoubleTap: (cx, cy) => this.handleDoubleTap(cx, cy),
      onUserInteract: () => {
        this.historyEngine?.handleManualCameraInterrupt()
        this.callbacks.onUserInteract?.()
      },
      onManualInterrupt: () => {
        this.tour?.handleManualInterrupt()
        this.historyEngine?.handleManualCameraInterrupt()
      },
    })

    this.historyEngine = createHistoricalTimeMachineEngine({
      worldGroup: this.terrain.worldGroup,
      budgets: this.budgets,
      cameraRig: this.cameraRig,
      landmarks: this.landmarks,
      terrain: this.terrain,
      camera: this.camera,
      getReducedMotion: () => this.reducedMotion,
      onStateChange: (histState) => {
        this.callbacks.onHistoryStateChange?.(histState)
      },
    })

    this.tour = createCinematicTour({
      cameraRig: this.cameraRig,
      landmarks: this.landmarks,
      camera: this.camera,
      onSelectLocation: (loc) => {
        this.selectedId = loc.id
        if (loc.secret && !this.discoveredIds.has(loc.id)) {
          this.discoveredIds.add(loc.id)
          this.callbacks.onDiscover?.(loc)
        }
        this.callbacks.onSelectLocation?.(loc)
      },
      onLocationReveal: (loc) => {
        this.callbacks.onLocationReveal?.(loc)
      },
      onTourStateChange: (tourState) => {
        this.callbacks.onTourStateChange?.(tourState)
        this.callbacks.onTourChange?.(tourState.active)
      },
      onHighlightRoad: (roadId) => {
        this.terrain?.setHighlightedRoad(roadId)
      },
      getReducedMotion: () => this.reducedMotion,
    })

    // Opening flat top-down overview tailored slightly closer on narrow portrait phones
    const isPortraitPhone = width < 520 && height > width
    this.cameraRig.flyTo(
      { lat: 14, lon: isPortraitPhone ? -18 : 14, distance: isPortraitPhone ? 156 : 176, tilt: 0.04, yaw: 0 },
      { duration: this.reducedMotion ? 0 : 1.8, recordHistory: false, reducedMotion: this.reducedMotion }
    )

    this.resizeObserver = new ResizeObserver(() => this.handleResize())
    this.resizeObserver.observe(this.container)

    this.resizeTimer = null
    this.onOrientationOrViewportChange = () => {
      this.handleResize()
      // Delayed second pass for iOS Safari / Android Chrome dynamic address-bar settling
      if (this.resizeTimer) clearTimeout(this.resizeTimer)
      this.resizeTimer = setTimeout(() => {
        this.resizeTimer = null
        this.handleResize()
      }, 180)
    }
    window.addEventListener('resize', this.onOrientationOrViewportChange)
    window.addEventListener('orientationchange', this.onOrientationOrViewportChange)
    window.visualViewport?.addEventListener('resize', this.onOrientationOrViewportChange)

    // RS-S-05 / RS-S-07 / RS-S-08 / TR-10: Prebuild ALL landmarks & synchronously precompile EVERY
    // scene, weather, creature, landmark, shadow-depth & post-FX shader in BOTH srgb-linear (HDR
    // EffectComposer target) and srgb (screen) BEFORE starting the render loop so ZERO shader
    // compiles ever occur after warm-up!
    this.landmarks.preloadAllLandmarks?.()
    const removePrewarm = this.landmarks.attachPrewarmRig?.(this.scene)

    this.camera.position.set(-37, 26, -20)
    this.camera.lookAt(-37, 0.25, -28)
    this.camera.updateMatrixWorld(true)

    const hiddenBeforeCompile = []
    const hiddenLightsBeforeCompile = []
    const culledBeforeCompile = []
    const zeroOpacityMats = []
    const seenOpacityMats = new Set()

    // First record lights whose effective ancestor chain is currently hidden (e.g. DoomOfValyria magmaLight
    // inside historyGroup) so un-hiding meshes for shader precompile NEVER changes NUM_POINT_LIGHTS!
    const isEffectivelyHidden = (node) => {
      let cur = node
      while (cur) {
        if (!cur.visible) return true
        cur = cur.parent
      }
      return false
    }
    this.scene.traverse((obj) => {
      if (obj.isLight && isEffectivelyHidden(obj)) {
        hiddenLightsBeforeCompile.push([obj, obj.visible])
      }
    })

    this.scene.traverse((obj) => {
      if (!obj.isLight && !obj.visible) {
        hiddenBeforeCompile.push(obj)
        obj.visible = true
      }
      if ((obj.isMesh || obj.isPoints || obj.isSprite || obj.isLine) && obj.frustumCulled) {
        culledBeforeCompile.push(obj)
        obj.frustumCulled = false
      }
      const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : []
      for (let i = 0; i < mats.length; i++) {
        const m = mats[i]
        if (m && !seenOpacityMats.has(m) && m.transparent && m.opacity === 0) {
          seenOpacityMats.add(m)
          zeroOpacityMats.push([m, m.opacity])
          m.opacity = 0.5
        }
      }
    })
    for (let i = 0; i < hiddenLightsBeforeCompile.length; i++) {
      hiddenLightsBeforeCompile[i][0].visible = false
    }

    this.terrain.lakeReflectors?.setPrewarm?.(true)
    const hdrTarget = this.pipeline?.getHdrTarget?.() || null
    const startAfterCompile = () => {
      if (this.disposed) return
      try {
        // Compile EVERY object in BOTH srgb-linear (HDR target) and srgb (screen) + shadows + post-FX
        // using the exact runtime light count (numPointLights=3) and shadowMapType (PCFShadowMap=1)!
        if (hdrTarget) {
          this.renderer.setRenderTarget(hdrTarget)
          this.renderer.compile(this.scene, this.camera)
        }
        this.renderer.setRenderTarget(null)
        this.renderer.compile(this.scene, this.camera)
        this.renderer.shadowMap.needsUpdate = true
        this.rippleSim?.step?.(false, true)
        this.pipeline?.precompilePasses?.()
        // Run one real shadow + HDR composer render while all meshes are visible/un-culled so
        // MeshDepthMaterial shadow variants (including alpha-tested leaves/cards) compile at startup!
        this.renderer.shadowMap.needsUpdate = true
        this.renderer.setRenderTarget(null)
        this.renderer.render(this.scene, this.camera)
      } catch {
        // non-fatal
      }
      this.terrain.lakeReflectors?.setPrewarm?.(false)
      for (let i = 0; i < zeroOpacityMats.length; i++) {
        zeroOpacityMats[i][0].opacity = zeroOpacityMats[i][1]
      }
      for (let i = 0; i < hiddenBeforeCompile.length; i++) {
        hiddenBeforeCompile[i].visible = false
      }
      for (let i = 0; i < hiddenLightsBeforeCompile.length; i++) {
        hiddenLightsBeforeCompile[i][0].visible = hiddenLightsBeforeCompile[i][1]
      }
      for (let i = 0; i < culledBeforeCompile.length; i++) {
        culledBeforeCompile[i].frustumCulled = true
      }
      removePrewarm?.()
      // TR-06: Begin 1.0s lantern & beacon ignition ramp on first reveal
      this.glowRegistry?.beginReveal?.(this.reducedMotion)
      this.lastTime = performance.now()
      this.callbacks.onSceneReady?.()
      this.loop()
    }

    // Run precompile after first paint so loading screen renders cleanly before shader compile
    requestAnimationFrame(startAfterCompile)
  }

  setViewportInsets(insets = {}) {
    this.targetInsets.left = Math.max(0, Number(insets.left) || 0)
    this.targetInsets.right = Math.max(0, Number(insets.right) || 0)
    this.targetInsets.bottom = Math.max(0, Number(insets.bottom) || 0)
  }

  applyCameraViewOffset(w, h) {
    // Shift camera optical center gently into the unobstructed map area when sidebars or mobile sheets are open
    const maxShiftX = w * 0.22
    const maxShiftY = h * 0.2
    const rawShiftX = (this.liveInsets.right - this.liveInsets.left) * 0.42
    const rawShiftY = this.liveInsets.bottom * 0.34
    const ox = THREE.MathUtils.clamp(rawShiftX, -maxShiftX, maxShiftX)
    const oy = THREE.MathUtils.clamp(rawShiftY, -maxShiftY, maxShiftY)

    if (Math.abs(ox) < 0.5 && Math.abs(oy) < 0.5) {
      if (this.camera.view && this.camera.view.enabled) {
        this.camera.clearViewOffset()
      }
      return
    }
    this.camera.setViewOffset(w, h, ox, oy, w, h)
  }

  handleResize() {
    if (this.disposed || !this.container) return
    const w = Math.max(1, this.container.clientWidth)
    const h = Math.max(1, this.container.clientHeight)
    const nextDpr = Math.min(window.devicePixelRatio || 1, this.budgets.maxDpr)
    const dprChanged = Math.abs(nextDpr - this.currentDpr) > 0.04
    const sizeChanged = w !== this.lastWidth || h !== this.lastHeight

    if (!sizeChanged && !dprChanged) return

    this.lastWidth = w
    this.lastHeight = h
    if (dprChanged) {
      this.currentDpr = nextDpr
      this.renderer.setPixelRatio(this.currentDpr)
    }

    const aspect = w / h
    this.camera.aspect = aspect
    this.camera.fov = computeResponsiveFov(aspect)
    this.applyCameraViewOffset(w, h)
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(w, h, false)
    this.pipeline?.setSize(w, h, this.currentDpr)
  }

  raycastLandmark(clientX, clientY) {
    const rect = this.renderer.domElement.getBoundingClientRect()
    this.ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1
    this.ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1
    this.raycaster.setFromCamera(this.ndc, this.camera)

    // When zoomed into a city (L3-L5), prioritize precision internal child landmark picking!
    if (this.cameraRig.state.distance < 38 && this.landmarks.childPickMeshes?.length) {
      const childHits = this.raycaster.intersectObjects(this.landmarks.childPickMeshes, false)
      for (const hit of childHits) {
        const hitId = hit.object.userData.locationId
        if (hit.object.parent?.visible && hitId && this.landmarks.isLocationVisibleInCurrentMap?.(hitId)) {
          return hitId
        }
      }
    }

    const hits = this.raycaster.intersectObjects(this.landmarks.pickMeshes, false)
    for (const hit of hits) {
      const hitId = hit.object.userData.locationId
      if (hitId && this.landmarks.isLocationVisibleInCurrentMap?.(hitId)) {
        return hitId
      }
    }

    // Expanded screen-space touch proximity fallback for coarse fingers on mobile
    if (this.deviceProfile?.isTouch) {
      const tempV = new THREE.Vector3()
      let bestId = null
      let bestPx = 38
      const pool =
        this.cameraRig.state.distance < 34 ? this.landmarks.records : this.landmarks.topRecords
      for (const rec of pool) {
        if (!this.landmarks.isLocationVisibleInCurrentMap?.(rec.loc.id)) continue
        if (rec.isChild && !rec.anchor.visible) continue
        tempV.copy(rec.worldPos).project(this.camera)
        if (tempV.z < -1 || tempV.z > 1) continue
        const px = (tempV.x * 0.5 + 0.5) * rect.width + rect.left
        const py = (-tempV.y * 0.5 + 0.5) * rect.height + rect.top
        const d = Math.hypot(px - clientX, py - clientY)
        if (d < bestPx) {
          bestPx = d
          bestId = rec.loc.id
        }
      }
      return bestId
    }
    return null
  }

  handlePick(clientX, clientY, closeExplore = false) {
    const locId = this.raycastLandmark(clientX, clientY)
    if (locId) {
      this.tour?.handleManualInterrupt()
      this.historyEngine?.handleManualCameraInterrupt()
      if (closeExplore) {
        this.flyToLocation(locId, true)
        const loc = KNOWN_WORLD_LOCATIONS.find((l) => l.id === locId)
        if (loc) this.callbacks.onSelectLocation?.(loc)
      } else {
        this.selectLocation(locId, true)
      }
    }
  }

  handleDoubleTap(clientX, clientY) {
    // Double-tapping a castle zooms straight into close 3D exploration;
    // double-tapping open terrain zooms smoothly in centered on that spot.
    const locId = this.raycastLandmark(clientX, clientY)
    if (locId) {
      this.handlePick(clientX, clientY, true)
      return
    }
    const rect = this.renderer.domElement.getBoundingClientRect()
    this.ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1
    this.ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1
    this.raycaster.setFromCamera(this.ndc, this.camera)
    if (this.raycaster.ray.intersectPlane(this.groundPlane, this.planeHit)) {
      const { lat, lon } = xzToLonLat(this.planeHit.x, this.planeHit.z)
      const nextDist = Math.max(10.5, this.cameraRig.state.distance * 0.52)
      this.tour?.handleManualInterrupt()
      this.cameraRig.flyTo(
        { lat, lon, distance: nextDist },
        { duration: 0.95, reducedMotion: this.reducedMotion }
      )
    }
  }

  selectLocation(locId, approachRegion = false) {
    this.selectedId = locId
    const loc = KNOWN_WORLD_LOCATIONS.find((l) => l.id === locId)
    if (!loc) return

    if (loc.secret && !this.discoveredIds.has(loc.id)) {
      this.discoveredIds.add(loc.id)
      this.callbacks.onDiscover?.(loc)
    }

    this.callbacks.onSelectLocation?.(loc)

    if (approachRegion) {
      // Frame the selected landmark's actual 3D structure dead-center on selection
      this.flyToLocation(loc.id, true)
    }
  }

  flyToLocation(locId, closeExplore = true) {
    const loc = KNOWN_WORLD_LOCATIONS.find((l) => l.id === locId)
    if (!loc) return
    this.selectedId = loc.id

    if (loc.secret && !this.discoveredIds.has(loc.id)) {
      this.discoveredIds.add(loc.id)
      this.callbacks.onDiscover?.(loc)
    }

    this.landmarks.triggerArchitecturalReveal(loc.id, this.reducedMotion)

    // Compute exact 3D bounding-box visual focal point (x, y, z) & responsive framing distance
    const focus = this.landmarks.getLandmarkFocusTarget(loc.id, {
      closeExplore: closeExplore || Boolean(loc.parentId),
      aspect: this.camera?.aspect || 1.6,
      fov: this.camera?.fov || 36,
    })

    const targetX = focus ? focus.x : loc.worldPosition?.x
    const targetY = focus ? focus.y : 0.8
    const targetZ = focus ? focus.z : loc.worldPosition?.z
    const planarDist =
      typeof targetX === 'number' && typeof targetZ === 'number'
        ? Math.hypot(targetX - this.cameraRig.state.x, targetZ - this.cameraRig.state.z)
        : 99

    const isChild = Boolean(loc.parentId)
    const isLocalCityHop = planarDist < 14
    const destDist = focus ? focus.distance : isChild ? 8.4 : closeExplore ? 11.2 : 24
    const destTilt = focus ? focus.tilt : isChild ? 0.88 : closeExplore ? 0.84 : 0.54
    const duration = isLocalCityHop ? 1.05 : closeExplore || isChild ? 1.75 : 1.45

    // Give monumental sea/steppe gates (Titan of Braavos, Horse Gate) an immediate dramatic three-quarter reveal!
    const preferredYaw =
      loc.id === 'titan-of-braavos'
        ? 0.56
        : loc.id === 'horse-gate'
          ? 0.22
          : isChild
            ? 0.34
            : closeExplore
              ? 0.28
              : 0.08

    this.cameraRig.flyTo(
      typeof targetX === 'number' && typeof targetZ === 'number'
        ? {
            x: targetX,
            y: targetY,
            z: targetZ,
            distance: destDist,
            tilt: destTilt,
            yaw: preferredYaw,
          }
        : { lat: loc.lat, lon: loc.lon, y: targetY, distance: destDist, tilt: destTilt, yaw: preferredYaw },
      {
        duration,
        reducedMotion: this.reducedMotion,
        onArrive: () => {
          if (closeExplore || isChild) {
            this.callbacks.onLocationReveal?.(loc)
          }
        },
      }
    )
  }

  flyToCoords(target) {
    this.tour?.handleManualInterrupt()
    this.cameraRig.flyTo(target, { duration: 1.5, reducedMotion: this.reducedMotion })
  }

  returnToPreviousView() {
    return this.cameraRig.returnToPrevious(this.reducedMotion)
  }

  resetCamera() {
    this.tour?.exitTour(false)
    this.cameraRig.resetCamera(this.reducedMotion)
  }

  zoomIn() {
    this.historyEngine?.handleManualCameraInterrupt()
    this.cameraRig.zoomBy(0.72)
  }

  zoomOut() {
    this.historyEngine?.handleManualCameraInterrupt()
    this.cameraRig.zoomBy(1.38)
  }

  tiltUp() {
    this.historyEngine?.handleManualCameraInterrupt()
    this.cameraRig.adjustTilt(0.16)
  }

  tiltDown() {
    this.historyEngine?.handleManualCameraInterrupt()
    this.cameraRig.adjustTilt(-0.16)
  }

  rotateLeft() {
    this.historyEngine?.handleManualCameraInterrupt()
    this.cameraRig.adjustYaw(-0.24)
  }

  rotateRight() {
    this.historyEngine?.handleManualCameraInterrupt()
    this.cameraRig.adjustYaw(0.24)
  }

  resetNorth() {
    this.historyEngine?.handleManualCameraInterrupt()
    this.cameraRig.resetNorth()
  }

  toggleExplore360Mode(explicitVal) {
    const next = typeof explicitVal === 'boolean' ? explicitVal : !this.cameraRig.isExplore360Mode()
    if (next) {
      this.tour?.handleManualInterrupt()
      this.historyEngine?.handleManualCameraInterrupt()
    }
    this.cameraRig.setExplore360Mode(next)
    return next
  }

  toggleArchitecturalOrbit() {
    const next = !this.cameraRig.isArchitecturalOrbitActive()
    if (next) {
      this.tour?.handleManualInterrupt()
      this.historyEngine?.handleManualCameraInterrupt()
    }
    this.cameraRig.setArchitecturalOrbit(next)
    return next
  }

  setViewMode(mode) {
    if (!['normal', 'explore', 'architectural', 'atlas'].includes(mode)) return
    this.viewMode = mode
    this.landmarks?.setViewMode(mode)
    this.terrain?.setDecorativeVisibility(mode !== 'architectural')

    // Atlas View elevates cleanly over the active city to reveal all nested landmarks & relative positions
    if (mode === 'atlas' && this.selectedId) {
      const selLoc = KNOWN_WORLD_LOCATIONS.find((l) => l.id === this.selectedId)
      const parentId = selLoc?.parentId || selLoc?.id
      const focus = parentId
        ? this.landmarks.getLandmarkFocusTarget(parentId, {
            closeExplore: true,
            aspect: this.camera?.aspect || 1.6,
            fov: this.camera?.fov || 36,
          })
        : null
      if (focus) {
        this.tour?.handleManualInterrupt()
        this.cameraRig.flyTo(
          { x: focus.x, y: focus.y, z: focus.z, distance: Math.max(19.5, focus.distance * 1.25), tilt: 0.36, yaw: 0 },
          { duration: 1.15, reducedMotion: this.reducedMotion }
        )
      }
    }
  }

  setLightingMode(mode) {
    this.lightingMode = mode
    this.atmosphere?.setLightingMode(mode, false)
    this.landmarks?.setLightingMode(mode)
    this.envAnimator?.setLightingMode?.(mode)
    // TR-03: Synchronized 1.5s emissive lerp alongside sun & haze (immediate = false)
    this.glowRegistry?.setLightingMode(mode, this.displaySettings.bloom, false)
  }

  setDisplaySettings(next = {}) {
    this.displaySettings = { ...this.displaySettings, ...next }
    this.atmosphere?.setDisplaySettings(this.displaySettings)
    this.landmarks?.setDisplaySettings(this.displaySettings)
    this.weather?.setAtmosphereScale(this.displaySettings.atmosphere)
    this.glowRegistry?.setBloomScale(this.displaySettings.bloom)
    this.bloomPassCtrl?.setUserBloomScale(this.displaySettings.bloom)
  }

  setRenderFeatures(patch) {
    if (!patch || !this.realismContext) return
    this.realismContext.setFeatures(patch)
  }

  applyVisualPreset(presetName) {
    this.realismContext?.applyVisualPreset(presetName)
  }

  setOverlayMode(mode, eraId, chronologyStep) {
    this.overlayMode = mode
    if (eraId) this.eraId = eraId
    if (typeof chronologyStep === 'number') this.chronologyStep = chronologyStep
    this.terrain?.setOverlayMode(this.overlayMode, this.eraId, this.chronologyStep)
  }

  setEra(eraId) {
    this.eraId = eraId
    this.terrain?.setOverlayMode(this.overlayMode, this.eraId, this.chronologyStep)
  }

  setChronologyStep(step) {
    this.chronologyStep = step
    this.terrain?.setOverlayMode(this.overlayMode, this.eraId, this.chronologyStep)
  }

  setReducedMotion(flag) {
    this.reducedMotion = Boolean(flag)
    this.realismContext?.setReducedMotion(this.reducedMotion)
  }

  // Complete 9-Chapter World Tour & Guided Rivers/Roads API
  startFullTour(startIndex = 0) {
    this.tour?.startFullTour(startIndex)
  }

  pauseTour() {
    this.tour?.pause()
  }

  resumeTour() {
    this.tour?.resume()
  }

  nextTourStop() {
    this.tour?.nextStop()
  }

  prevTourStop() {
    this.tour?.prevStop()
  }

  jumpToTourChapter(chapterId) {
    this.tour?.jumpToChapter(chapterId)
  }

  skipTourChapter() {
    this.tour?.skipChapter()
  }

  restartTourChapter() {
    this.tour?.restartChapter()
  }

  restartTour() {
    this.tour?.restartTour()
  }

  setTourPace(paceId) {
    this.tour?.setPace(paceId)
  }

  followRiver(riverId) {
    this.tour?.followRiver(riverId)
  }

  followRoad(roadId) {
    this.tour?.followRoad(roadId)
  }

  exitTour() {
    this.tour?.exitTour(true)
  }

  enterFreeExploration() {
    this.tour?.exitTour(true)
  }

  getTourState() {
    return this.tour?.getState() || null
  }

  setCinematicTour(active) {
    if (active) {
      this.startFullTour(0)
    } else {
      this.exitTour()
    }
  }

  // Google Earth-Style Regional Focus, Optional Region Boundaries, Cluster Expansion & Zoom Steps
  focusRegion(regionId, shouldFly = true) {
    const reg = WORLD_REGIONS.find((r) => r.id === regionId)
    if (!reg) {
      this.clearRegionalFocus()
      return null
    }
    this.focusedRegionId = reg.id
    this.landmarks?.setFocusedRegion?.(reg.id)
    this.terrain?.setRegionBorderOptions?.(this.showRegionBorders, reg.id)
    if (shouldFly) {
      this.tour?.handleManualInterrupt()
      this.historyEngine?.handleManualCameraInterrupt()
      const focusDist = Math.max(24, Math.min(44, (reg.distance || 30) * 1.05))
      this.cameraRig.flyTo(
        { lat: reg.lat, lon: reg.lon, distance: focusDist, tilt: 0.42, yaw: 0 },
        { duration: 1.35, reducedMotion: this.reducedMotion }
      )
    }
    return reg
  }

  clearRegionalFocus() {
    this.focusedRegionId = null
    this.landmarks?.setFocusedRegion?.(null)
    this.terrain?.setRegionBorderOptions?.(this.showRegionBorders, null)
  }

  setShowRegionBorders(visible) {
    this.showRegionBorders = Boolean(visible)
    this.terrain?.setRegionBorderOptions?.(this.showRegionBorders, this.focusedRegionId)
  }

  expandCluster(cluster) {
    if (!cluster || typeof cluster.lat !== 'number' || typeof cluster.lon !== 'number') return
    this.tour?.handleManualInterrupt()
    this.historyEngine?.handleManualCameraInterrupt()
    const targetDist = THREE.MathUtils.clamp(cluster.expandDistance || 28, 18, 48)
    const targetTilt = targetDist < 30 ? 0.5 : 0.36
    this.cameraRig.flyTo(
      { lat: cluster.lat, lon: cluster.lon, distance: targetDist, tilt: targetTilt, yaw: 0 },
      { duration: 1.25, reducedMotion: this.reducedMotion }
    )
  }

  flyToZoomLevel(level) {
    const distByLevel = { 1: 168, 2: 86, 3: 42, 4: 20, 5: 9.8 }
    const tiltByLevel = { 1: 0.04, 2: 0.22, 3: 0.48, 4: 0.72, 5: 0.86 }
    const d = distByLevel[level] || 86
    const t = tiltByLevel[level] ?? 0.22
    this.tour?.handleManualInterrupt()
    this.historyEngine?.handleManualCameraInterrupt()
    this.cameraRig.flyTo(
      { x: this.cameraRig.state.x, z: this.cameraRig.state.z, distance: d, tilt: t, yaw: level <= 2 ? 0 : this.cameraRig.state.yaw },
      { duration: 0.95, reducedMotion: this.reducedMotion }
    )
  }

  // Historical Time Machine Additive Layer API (supports Cinematic Historical Tour,
  // Historical Free Exploration & Manual Scene Tour — never locks camera!)
  enableHistory(initialIndex = null, options = {}) {
    this.clearRegionalFocus()
    this.historyEngine?.enable(initialIndex, options)
  }

  startCinematicHistoryTour(startIndex = null) {
    this.tour?.exitTour(false)
    this.clearRegionalFocus()
    this.historyEngine?.startCinematicTour(startIndex)
  }

  resumeCinematicHistoryTour() {
    this.tour?.exitTour(false)
    this.historyEngine?.resumeCinematicTour()
  }

  disableHistory() {
    this.historyEngine?.disable()
  }

  selectHistoryEventIndex(index, options = {}) {
    this.historyEngine?.selectEventIndex(index, options)
  }

  selectHistoryEventById(eventId, options = {}) {
    this.historyEngine?.selectEventById(eventId, options)
  }

  selectHistoryEra(eraId) {
    this.historyEngine?.selectEra(eraId)
  }

  setHistoryMode(mode) {
    if (mode === 'cinematic-tour') this.tour?.exitTour(false)
    this.historyEngine?.setMode(mode)
  }

  toggleHistoryPlay() {
    this.historyEngine?.togglePlay()
  }

  playHistory() {
    this.historyEngine?.play()
  }

  pauseHistory() {
    this.historyEngine?.pause()
  }

  nextHistoryEvent() {
    this.historyEngine?.nextEvent()
  }

  prevHistoryEvent() {
    this.historyEngine?.prevEvent()
  }

  setHistorySpeed(speed) {
    this.historyEngine?.setSpeed(speed)
  }

  updateHistorySettings(patch) {
    this.historyEngine?.updateSettings(patch)
  }

  flyToCurrentHistoryScene() {
    this.historyEngine?.flyToCurrentScene()
  }

  getHistoryState() {
    return this.historyEngine?.getState() || null
  }

  setHudMode(mode) {
    if (mode === 'cinematic' || mode === 'full' || mode === 'clean') {
      this.hudMode = mode
    }
  }

  resolveHistoricalSublabel(loc, histState, isCompact = false) {
    if (!histState?.active) return null
    const worldSnap = histState.worldState || null
    const year = worldSnap?.year ?? 300
    const st = worldSnap?.structures?.[loc.id] || null
    const activeConstruct = worldSnap?.activeConstructions?.find(
      (c) => c.id === loc.id || c.parentId === loc.id
    )

    // Bespoke historically accurate structural state callouts (concise on narrow mobile!)
    if (loc.id === 'kings-landing') {
      const kl = worldSnap?.klSubstructures || {}
      if (kl['kl-aegonfort']?.state === 'UNDER_CONSTRUCTION' || (year >= -2 && year <= 10)) {
        return isCompact ? 'EARLY SETTLEMENT · BUILDING' : 'FOUNDATION / EARLY SETTLEMENT · UNDER CONSTRUCTION'
      }
      if (kl['kl-red-keep']?.state === 'UNDER_CONSTRUCTION') {
        return isCompact ? 'RED KEEP UNDER CONSTRUCTION' : 'RED KEEP RISING · UNDER CONSTRUCTION'
      }
      if (kl['kl-dragonpit']?.state === 'UNDER_CONSTRUCTION') {
        return isCompact ? 'DRAGONPIT RISING' : 'DRAGONPIT RISING · ROYAL CAPITAL'
      }
      if (kl['kl-great-sept']?.state === 'UNDER_CONSTRUCTION') {
        return isCompact ? 'GREAT SEPT RISING' : 'GREAT SEPT RISING · ROYAL CAPITAL'
      }
      if (st?.state === 'DESTROYED' || st?.state === 'RUINED') {
        return isCompact ? 'SCORCHED BY DRAGONFIRE' : 'SCORCHED BY DRAGONFIRE · RUINED CAPITAL'
      }
    }

    if (loc.id === 'harrenhal') {
      if (activeConstruct || st?.state === 'UNDER_CONSTRUCTION') {
        return isCompact ? 'FORTRESS UNDER CONSTRUCTION' : 'MEGA-FORTRESS RISING · UNDER CONSTRUCTION'
      }
      if (st?.state === 'RUINED' || st?.state === 'DESTROYED' || year >= -1) {
        return isCompact ? 'RUINED BY DRAGONFIRE' : 'RUINED BY DRAGONFIRE · POST-CONQUEST STATE'
      }
    }

    if (loc.id === 'valyria' || loc.id === 'fourteen-flames') {
      if (year <= -102.1) return 'VALYRIAN FREEHOLD · ZENITH'
      if (year > -102.1 && year <= -101.5) return isCompact ? 'FOURTEEN FLAMES ERUPTING' : 'THE DOOM · FOURTEEN FLAMES ERUPTING'
      return isCompact ? 'SHATTERED · SMOKING SEA' : 'SHATTERED BY THE DOOM · SMOKING SEA'
    }

    if (loc.id === 'the-wall' || loc.id === 'castle-black') {
      if (activeConstruct || st?.state === 'UNDER_CONSTRUCTION') {
        return isCompact ? 'ICE WALL UNDER CONSTRUCTION' : 'GREAT ICE WALL RISING · UNDER CONSTRUCTION'
      }
      if (year >= 304 && histState.currentEvent?.id?.startsWith('great-war-')) {
        return isCompact ? 'BREACHED · TV CANON' : 'BREACHED AT EASTWATCH · TV CANON'
      }
    }

    if (loc.id === 'dragonstone' && year >= -114 && year <= -100) {
      return isCompact ? 'TARGARYEN EXILE SEAT' : 'TARGARYEN EXILE SEAT · VALYRIAN CITADEL'
    }

    if (loc.id === 'winterfell') {
      if (activeConstruct || st?.state === 'UNDER_CONSTRUCTION') {
        return isCompact ? 'WINTERFELL BUILDING' : 'FOUNDED BY BRAN THE BUILDER · UNDER CONSTRUCTION'
      }
      if (st?.state === 'DAMAGED') return 'SACKED & BURNED · REBUILDING'
    }

    if (activeConstruct) {
      const pct = Math.round((activeConstruct.constructionProgress || 0.4) * 100)
      return `UNDER CONSTRUCTION (${pct}%)`
    }
    if (st && st.state && st.state !== 'COMPLETED' && st.state !== 'NOT_YET_BUILT') {
      return `${st.state.replace(/_/g, ' ')} STATE`
    }

    const cs = histState.currentEvent?.castleStates?.find((c) => c.locationId === loc.id)
    if (cs?.label) return cs.label.toUpperCase()
    return null
  }

  projectVisibleLabels(camState) {
    const w = this.container.clientWidth
    const h = this.container.clientHeight
    if (w < 10 || h < 10) return []

    const histState = this.historyEngine?.getState?.() || null
    const histActive = Boolean(histState?.active)
    const hudMode = this.hudMode || 'full'

    // Clean Cinematic View hides floating map labels completely (minimal corner caption stays visible)
    if (hudMode === 'clean') {
      this.lastProjectedLabels = []
      return []
    }

    const isCompact = w < 640
    const isCinematicHist = histActive && hudMode === 'cinematic'
    const activeSceneLocId = histActive ? histState.currentEvent?.locationId || null : null
    const castleStateIds = new Set(
      histActive ? (histState.currentEvent?.castleStates || []).map((c) => c.locationId) : []
    )
    const zoom = resolveMultiScaleZoom(camState.distance)

    const tempV = new THREE.Vector3()
    const seaItems = []
    const continentItems = []
    const regionItems = []
    const locationItems = []

    // 1. Continental headers at Level 1 (Continental Overview)
    if (zoom.showContinents && !histActive) {
      for (const c of WORLD_CONTINENTS) {
        if (c.id === 'world' || c.id === 'islands') continue
        const xz = lonLatToXZ(c.lon, c.lat)
        tempV.set(xz.x, 1.4, xz.z).project(this.camera)
        if (tempV.z > 1 || tempV.z < -1) continue
        const x = (tempV.x * 0.5 + 0.5) * w
        const y = (-tempV.y * 0.5 + 0.5) * h
        if (x < 40 || x > w - 40 || y < 80 || y > h - 100) continue
        continentItems.push({
          id: `continent-${c.id}`,
          kind: 'continent',
          name: c.name,
          lat: c.lat,
          lon: c.lon,
          expandDistance: c.distance,
          x,
          y,
          priority: 52,
          dist: camState.distance,
          opacity: 0.72,
          scale: 1,
        })
      }
    }

    // 2. Sea labels (Level 1-2; suppressed during close-up Cinematic Historical shots)
    if (camState.distance > (isCinematicHist ? 74 : 46)) {
      for (const sea of WORLD_SEAS) {
        if (isCompact && sea.id !== 'narrow-sea' && sea.id !== 'sunset-sea' && sea.id !== 'jade-sea' && sea.id !== 'summer-sea') {
          continue
        }
        const xz = lonLatToXZ(sea.lon, sea.lat)
        tempV.set(xz.x, 0.5, xz.z).project(this.camera)
        if (tempV.z > 1 || tempV.z < -1) continue
        const x = (tempV.x * 0.5 + 0.5) * w
        const y = (-tempV.y * 0.5 + 0.5) * h
        if (x < 28 || x > w - 28 || y < 64 || y > h - 90) continue
        seaItems.push({
          id: `sea-${sea.id}`,
          kind: 'sea',
          name: sea.name,
          x,
          y,
          priority: 2,
          dist: camState.distance,
          opacity: isCinematicHist ? 0.55 : 0.72,
          scale: 1,
        })
      }
    }

    // 3. Regional headers at Level 2 (clickable to activate Regional Focus & expand settlements!)
    if (zoom.level === 2 && !isCinematicHist) {
      for (const reg of WORLD_REGIONS) {
        const xz = lonLatToXZ(reg.lon, reg.lat)
        tempV.set(xz.x, 1.0, xz.z).project(this.camera)
        if (tempV.z > 1 || tempV.z < -1) continue
        const x = (tempV.x * 0.5 + 0.5) * w
        const y = (-tempV.y * 0.5 + 0.5) * h
        if (x < 44 || x > w - 44 || y < 86 || y > h - 98) continue
        regionItems.push({
          id: `region-${reg.id}`,
          kind: 'region',
          name: reg.name,
          regionId: reg.id,
          lat: reg.lat,
          lon: reg.lon,
          expandDistance: reg.distance,
          x,
          y,
          priority: this.focusedRegionId === reg.id ? 64 : 20,
          dist: camState.distance,
          opacity: this.focusedRegionId === reg.id ? 0.96 : 0.78,
          scale: 1,
        })
      }
    }

    const selRec = this.selectedId ? this.landmarks.recordsById?.get(this.selectedId) : null
    const activeParentId = selRec ? (selRec.isChild ? selRec.parentRec.loc.id : selRec.loc.id) : null

    // 4. All Visible Landmarks & City Children (fed into Smart Multi-Scale Clusterer & Collision Engine)
    for (const rec of this.landmarks.records) {
      const { loc, worldPos } = rec
      if (!this.landmarks.isLocationVisibleInCurrentMap?.(loc.id)) continue
      const isSelected = loc.id === this.selectedId
      const isSceneFocus = Boolean(activeSceneLocId && loc.id === activeSceneLocId)
      const isEventHighlight = isSceneFocus || castleStateIds.has(loc.id)
      const isDiscovered = !loc.secret || this.discoveredIds.has(loc.id)
      const dist = this.camera.position.distanceTo(worldPos)
      const tier = rec.scaleTier ?? getLocationScaleTier(loc)
      const regMeta = rec.regionId ? { id: rec.regionId, name: rec.regionName } : resolveRegionForLocation(loc)
      const regionId = regMeta?.id || null
      const regionName = regMeta?.name || loc.region || ''
      const inFocusedRegion = Boolean(this.focusedRegionId && regionId === this.focusedRegionId)

      if (rec.isChild) {
        const parentClusterActive = rec.parentRec.loc.id === activeParentId || rec.parentRec.loc.id === activeSceneLocId
        const isAtlasActive = this.viewMode === 'atlas' && parentClusterActive
        const showChild =
          rec.anchor.visible &&
          (isSelected ||
            isSceneFocus ||
            isAtlasActive ||
            (!isCinematicHist && zoom.showChildren && dist < (isCompact ? 22 : 30) && isDiscovered) ||
            (parentClusterActive && dist < (isCinematicHist ? 24 : 34)))
        if (!showChild) continue
      } else {
        if (!isDiscovered && !isSelected && !isEventHighlight && dist >= 32) continue
        if (isCinematicHist && !isSelected && !isEventHighlight && !(dist < (isCompact ? 46 : 68) && tier <= 2)) {
          continue
        }
        // At Level 1, pass all discovered sites into the clusterer so nearby minor sites group into clean
        // regional cluster badges while Tier-1 capitals stand out cleanly!
        if (zoom.level === 3 && !isSelected && !isEventHighlight && !inFocusedRegion && dist > (isCompact ? 56 : 74) && tier === 3) {
          continue
        }
      }

      const pScale = rec.isChild
        ? rec.parentRec.currentScale || rec.parentRec.baseScale || 1
        : rec.currentScale || rec.baseScale || 1
      const bounds = rec.archBounds
      let labelY
      if (bounds && rec.animState.progress > 0.35) {
        const baseY = rec.isChild ? rec.parentRec.worldPos.y : rec.worldPos.y
        labelY = baseY + bounds.maxY * pScale + (isSceneFocus ? 0.92 : rec.isChild ? 0.42 : 0.62)
      } else {
        labelY = worldPos.y + (isSceneFocus ? 2.85 : rec.isChild ? 0.78 : rec.animState.progress > 0.35 ? 2.45 : 1.3)
      }
      tempV.set(worldPos.x, labelY, worldPos.z).project(this.camera)
      if (tempV.z > 1 || tempV.z < -1) continue

      const x = (tempV.x * 0.5 + 0.5) * w
      const y = (-tempV.y * 0.5 + 0.5) * h
      if (x < 20 || x > w - 20 || y < 58 || y > h - 78) continue

      const sublabel = isSceneFocus || isEventHighlight || dist < 44
        ? this.resolveHistoricalSublabel(loc, histState, isCompact)
        : null

      const normDist = THREE.MathUtils.clamp((dist - 14) / 100, 0, 1)
      const focusFade = this.focusedRegionId && !inFocusedRegion && !isSelected && !isSceneFocus ? 0.68 : 1.0
      const opacity = isSceneFocus || isSelected
        ? 1
        : Number((THREE.MathUtils.lerp(0.95, isCinematicHist ? 0.54 : 0.72, normDist) * focusFade).toFixed(2))
      const scale = isSceneFocus || isSelected
        ? 1
        : Number(THREE.MathUtils.lerp(0.98, 0.86, normDist).toFixed(2))

      let priority = tier === 1 ? 58 : tier === 2 ? 36 : 18
      if (isSceneFocus) priority = 100
      else if (isSelected) priority = 96
      else if (isEventHighlight) priority = 82
      else if (sublabel) priority = 70
      else if (rec.isChild) priority = 54
      if (inFocusedRegion) priority += 18
      priority -= normDist * 14

      locationItems.push({
        id: loc.id,
        kind: rec.isChild ? 'child' : loc.secret ? 'secret' : 'landmark',
        name: loc.name,
        sublabel: sublabel || undefined,
        tier,
        continent: loc.continent || 'Westeros',
        regionId,
        regionName,
        lat: loc.lat,
        lon: loc.lon,
        selected: isSelected,
        sceneFocus: isSceneFocus,
        isEventHighlight,
        x,
        y,
        opacity,
        scale,
        priority,
        dist,
      })
    }

    const result = buildMultiScaleClustersAndLabels({
      items: locationItems,
      seaItems,
      continentItems,
      regionItems,
      width: w,
      height: h,
      camDistance: camState.distance,
      histActive,
      isCinematicHist,
      hudMode,
      focusedRegionId: this.focusedRegionId,
      isCompact,
    })

    this.lastProjectedLabels = result.labels
    return result.labels
  }

  loop = () => {
    if (this.disposed || this.contextLost || this.pausedByVisibility) return
    this.rafId = requestAnimationFrame(this.loop)

    // Guarantee drawing buffer & camera aspect always stay synced with container dimensions
    if (this.container) {
      const cw = Math.max(1, this.container.clientWidth)
      const ch = Math.max(1, this.container.clientHeight)
      if (cw !== this.lastWidth || ch !== this.lastHeight) {
        this.handleResize()
      }
    }

    const now = performance.now()
    const rawDt = (now - this.lastTime) / 1000
    const dt = Math.min(0.05, Math.max(0.001, rawDt))
    const clockDt = Math.min(0.65, Math.max(0.001, rawDt))
    this.lastTime = now
    const timeSec = now * 0.001
    const rawFrameMs = rawDt * 1000
    this.smoothedFrameMs = this.smoothedFrameMs * 0.92 + Math.min(250, rawFrameMs) * 0.08
    this.perfTelemetry?.recordFrame(rawFrameMs, this.pipeline?.getRenderScale?.() ?? 1.0)

    // RS-S-09 / RS-S-10: Hysteretic render-scale governor (0.60..defaultRenderScale)
    // Lowers scale after 1s of sustained p95 > target; raises only after 3s of headroom; never exceeds default!
    const snap = this.perfTelemetry?.computeSnapshot?.()
    const liveP95 = snap && snap.windowFrames >= 30 ? snap.p95 : this.smoothedFrameMs
    if (liveP95 > this.governorTargetMs && this.governorRenderScale > 0.605) {
      this.governorHighAccum += rawDt
      this.governorLowAccum = 0
      if (this.governorHighAccum >= 1.0) {
        this.governorHighAccum = 0
        this.governorRenderScale = Math.max(0.6, Number((this.governorRenderScale - 0.075).toFixed(3)))
        this.pipeline?.setRenderScale?.(this.governorRenderScale)
      }
    } else if (liveP95 < this.governorTargetMs * 0.78 && this.governorRenderScale < this.defaultRenderScale - 0.02) {
      this.governorLowAccum += rawDt
      this.governorHighAccum = Math.max(0, this.governorHighAccum - rawDt * 0.5)
      if (this.governorLowAccum >= 3.0) {
        this.governorLowAccum = 0
        this.governorRenderScale = Math.min(
          this.defaultRenderScale,
          Number((this.governorRenderScale + 0.05).toFixed(3))
        )
        this.pipeline?.setRenderScale?.(this.governorRenderScale)
      }
    } else {
      this.governorHighAccum = Math.max(0, this.governorHighAccum - rawDt * 0.4)
    }

    // Old DPR throttle replaced by RS-S-09 hysteretic render-scale governor above (zero oscillation!)

    // Smoothly interpolate UI panel viewport insets so open panels never cover the focused landmark
    const insetDamp = this.reducedMotion ? 1 : Math.min(1, dt * 8)
    const insetDelta =
      Math.abs(this.targetInsets.left - this.liveInsets.left) +
      Math.abs(this.targetInsets.right - this.liveInsets.right) +
      Math.abs(this.targetInsets.bottom - this.liveInsets.bottom)
    if (insetDelta > 0.4) {
      this.liveInsets.left += (this.targetInsets.left - this.liveInsets.left) * insetDamp
      this.liveInsets.right += (this.targetInsets.right - this.liveInsets.right) * insetDamp
      this.liveInsets.bottom += (this.targetInsets.bottom - this.liveInsets.bottom) * insetDamp
      if (this.lastWidth > 0 && this.lastHeight > 0) {
        this.applyCameraViewOffset(this.lastWidth, this.lastHeight)
      }
    }

    this.tour.update(dt)

    // Reusable fallback lighting & fire arrays to guarantee zero per-frame allocations (RS-S-18)
    const liveLight = this.atmosphere.getLiveLighting?.()
    const emergenceCtx = this._emergenceCtx || (this._emergenceCtx = {})
    emergenceCtx.camera = this.camera
    emergenceCtx.focusX = this.cameraRig.state.x
    emergenceCtx.focusZ = this.cameraRig.state.z
    emergenceCtx.distance = this.cameraRig.state.distance
    emergenceCtx.dpr = this.currentDpr
    emergenceCtx.sunPos = liveLight?.sunPos || this.atmosphere.sunLight.position
    emergenceCtx.sunColor = liveLight?.sunColor || this.atmosphere.sunLight.color

    const emergenceRes = this.terrain.updateEmergence(
      this.cameraRig.state.distance,
      dt,
      timeSec,
      this.reducedMotion,
      emergenceCtx
    )
    const dispScale = typeof emergenceRes === 'number' ? emergenceRes : emergenceRes.dispScale
    const anyLakeVisible = typeof emergenceRes === 'object' ? Boolean(emergenceRes.anyLakeVisible) : false

    // Compute accurate desired 3D focus height:
    // - When inspecting a selected landmark closely, track its true 3D architectural focal center (x, y, z)
    // - When panning freely across open terrain, track the real terrain surface elevation (never underground!)
    const curGeo = xzToLonLat(this.cameraRig.state.x, this.cameraRig.state.z)
    let desiredFocusY = Math.max(0.25, sampleSurfaceY(curGeo.lat, curGeo.lon, dispScale))

    if (this.selectedId && this.cameraRig.state.distance < 36) {
      const liveFocus = this.landmarks.getLiveFocusPoint(this.selectedId, dispScale)
      if (liveFocus) {
        const dPlanar = Math.hypot(liveFocus.x - this.cameraRig.state.x, liveFocus.z - this.cameraRig.state.z)
        if (dPlanar < 5.5) {
          const blend = THREE.MathUtils.clamp(1 - dPlanar / 5.5, 0, 1)
          desiredFocusY = THREE.MathUtils.lerp(desiredFocusY, liveFocus.y, blend)
        }
      }
    }

    const focusGeo = this.cameraRig.update(dt, desiredFocusY, this.reducedMotion, (cx, cz) => {
      const g = xzToLonLat(cx, cz)
      const groundY = sampleSurfaceY(g.lat, g.lon, dispScale)
      const structY = this.landmarks?.sampleStructureClearanceY?.(cx, cz) || 0
      return Math.max(groundY, structY)
    })

    const nearestReg = findNearestRegion(focusGeo.lat, focusGeo.lon)
    const regionKey = resolveRegionalLightingKey(
      focusGeo.lat,
      focusGeo.lon,
      nearestReg?.id || null,
      focusGeo.distance < 36 ? this.selectedId : null
    )

    this.atmosphere.update(dt, focusGeo.distance, timeSec, this.reducedMotion, regionKey)
    this.glowRegistry?.update?.(dt, this.reducedMotion)
    this.landmarks.update(
      this.camera,
      dispScale,
      this.selectedId,
      this.discoveredIds,
      this.overlayMode,
      timeSec,
      this.reducedMotion,
      focusGeo.distance
    )
    this.envAnimator.update(dt, timeSec, focusGeo.x, focusGeo.z, focusGeo.distance, this.reducedMotion)
    this.creatures?.setSuppressAmbientDragons?.(Boolean(this.historyEngine?.getState?.()?.active))
    this.creatures?.update(dt, timeSec, dispScale, focusGeo.distance, this.reducedMotion)
    this.historyEngine?.update(clockDt, dispScale, timeSec, this.reducedMotion, dt)

    if (focusGeo.distance < 44) {
      for (const rec of this.landmarks.records) {
        if (rec.loc.secret && !this.discoveredIds.has(rec.loc.id)) {
          if (Math.hypot(rec.x - focusGeo.x, rec.z - focusGeo.z) < 16) {
            this.discoveredIds.add(rec.loc.id)
            this.callbacks.onDiscover?.(rec.loc)
          }
        }
      }
    }

    const activeLoc = this.selectedId
      ? KNOWN_WORLD_LOCATIONS.find((l) => l.id === this.selectedId)
      : null
    const histEnv = this.historyEngine?.getEnvironmentHint?.()
    const weatherType =
      histEnv && histEnv.frost >= 0.55 && focusGeo.lat > 20
        ? 'snow'
        : activeLoc && focusGeo.distance < 26
        ? activeLoc.weather
        : nearestReg?.weather || 'clear'

    this.weather.update(
      dt,
      focusGeo.x,
      focusGeo.z,
      focusGeo.distance,
      weatherType,
      this.reducedMotion,
      this.rippleSim && anyLakeVisible ? (rx, rz, st) => this.rippleSim.addImpulse(rx, rz, st) : null
    )

    // SRS v2.0 Section 6.3 frame sequence: zoom band -> ripple sim -> shadow cascades -> HDR EffectComposer!
    this.realismContext?.updateZoomBand(focusGeo.distance)
    if (this.rippleSim) {
      const nearestLake = this.terrain.lakeReflectors?.getNearestVisibleLake?.()
      if (nearestLake) this.rippleSim.setDomainCenter(nearestLake.x, nearestLake.z)
      this.rippleSim.step(this.reducedMotion, anyLakeVisible)
    }
    this.shadowCascades?.update(focusGeo.x, focusGeo.z, focusGeo.distance, liveLight?.sunPos || this.atmosphere.sunLight.position, this.renderer)

    const fireSources = this.terrain.smokeVolumes?.getActiveFireWorldPositions?.() || EMPTY_ARRAY
    if (this.pipeline) {
      const pCtx = this._pipelineCtx || (this._pipelineCtx = {})
      pCtx.camera = this.camera
      pCtx.sunPos = liveLight?.sunPos || this.atmosphere.sunLight.position
      pCtx.sunColor = liveLight?.sunColor || this.atmosphere.sunLight.color
      pCtx.fogColor = liveLight?.fogColor
      pCtx.lightingMode = liveLight?.activeMode || this.lightingMode
      pCtx.atmosphereScale = liveLight?.atmosphereScale ?? this.displaySettings.atmosphere
      pCtx.distance = focusGeo.distance
      pCtx.tilt = focusGeo.tilt
      pCtx.fireSources = fireSources
      this.pipeline.render(dt, pCtx)
    } else {
      this.renderer.render(this.scene, this.camera)
    }

    this.telemetryAccum += dt
    const telemetryInterval = this.deviceProfile?.isMobile ? 0.1 : 0.066
    if (this.telemetryAccum >= telemetryInterval) {
      this.telemetryAccum = 0
      const zoomMeta = getZoomLevelMeta(focusGeo.distance)
      const labels = this.projectVisibleLabels(focusGeo)
      this.callbacks.onFrameUpdate?.({
        lat: focusGeo.lat,
        lon: focusGeo.lon,
        distance: focusGeo.distance,
        zoomMeta,
        regionId: nearestReg?.id || null,
        regionName: nearestReg?.name || 'Open Seas',
        continentName: nearestReg?.continent || (focusGeo.lon < -18 ? 'Westeros' : 'Essos'),
        focusedRegionId: this.focusedRegionId,
        showRegionBorders: this.showRegionBorders,
        weatherType,
        explore360: this.cameraRig.isExplore360Mode(),
        orbitActive: this.cameraRig.isArchitecturalOrbitActive(),
        viewMode: this.viewMode,
        fps: Math.max(1, Math.min(120, Math.round(1000 / Math.max(8, this.smoothedFrameMs)))),
        frameMs: Number(this.smoothedFrameMs.toFixed(1)),
        dpr: this.currentDpr,
        renderStats: {
          ...(this.realismContext?.getStats?.() || {}),
          ...(this.perfTelemetry?.computeSnapshot?.() || {}),
        },
        labels,
      })
    }
  }

  dispose() {
    this.disposed = true
    if (this.rafId) cancelAnimationFrame(this.rafId)
    if (this.resizeTimer) clearTimeout(this.resizeTimer)
    document.removeEventListener('visibilitychange', this.onVisibilityChange)
    window.removeEventListener('resize', this.onOrientationOrViewportChange)
    window.removeEventListener('orientationchange', this.onOrientationOrViewportChange)
    window.visualViewport?.removeEventListener('resize', this.onOrientationOrViewportChange)
    this.renderer?.domElement?.removeEventListener('webglcontextlost', this.onContextLost)
    this.renderer?.domElement?.removeEventListener('webglcontextrestored', this.onContextRestored)
    this.resizeObserver?.disconnect()
    this.tour?.exitTour(false)
    this.historyEngine?.dispose()
    this.cameraRig?.dispose()
    this.creatures?.dispose()
    this.envAnimator?.dispose()
    this.weather?.dispose()
    this.landmarks?.dispose()
    this.terrain?.dispose()
    this.atmosphere?.dispose()
    this.shadowCascades?.dispose?.()
    this.rippleSim?.dispose?.()
    this.pipeline?.dispose?.()
    this.glowRegistry?.dispose?.()
    this.perfTelemetry?.dispose?.()
    if (typeof window !== 'undefined' && window.__KNOWN_WORLD_PERF__) {
      delete window.__KNOWN_WORLD_PERF__
    }
    this.realismContext?.dispose?.()
    disposeProceduralTextureCache()
    this.renderer?.dispose()
    if (this.container) this.container.innerHTML = ''
  }
}
