// Master Three.js Planar Orchestrator for "DIVE INTO THE KNOWN WORLD"
// Desktop + Adaptive Mobile Engine:
// - Flat top-down geographical map plane (NO GLOBE)
// - GPU-aware adaptive rendering budgets & dynamic pixel-ratio governor
// - Full multi-touch (pan, pinch zoom, 2-finger drag, tap, double-tap zoom)
// - WebGL context loss recovery & background-tab battery pause
// - Complete 9-Chapter 79-Stop World Tour, Follow-the-Rivers & Follow-the-Roads

import * as THREE from 'three'
import { WORLD_REGIONS, WORLD_SEAS, lonLatToXZ, xzToLonLat } from '../data/knownWorldGeography'
import { KNOWN_WORLD_LOCATIONS } from '../data/knownWorldLocations'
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
    this.displaySettings = { ...DEFAULT_DISPLAY_SETTINGS, ...(options.displaySettings || {}) }
    this.discoveredIds = new Set(options.discoveredIds || [])

    this.disposed = false
    this.contextLost = false
    this.pausedByVisibility = false
    this.rafId = 0
    this.lastTime = performance.now()
    this.telemetryAccum = 0
    this.slowFrameAccum = 0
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
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.renderer.domElement.className = 'kw-canvas'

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

    this.atmosphere = createPlanarAtmosphere(this.scene, this.quality, this.budgets)
    this.atmosphere.initEnvironmentMap(this.renderer)
    this.atmosphere.setLightingMode(this.lightingMode, true)
    this.atmosphere.setDisplaySettings(this.displaySettings)

    this.terrain = createPlanarTerrainWorld(this.scene, this.quality, this.budgets)
    this.atmosphere.bindTerrainHeightMap(this.terrain.heightMap)
    this.terrain.setOverlayMode(this.overlayMode, this.eraId, this.chronologyStep)

    this.landmarks = createPlanarLandmarksLayer(
      this.terrain.worldGroup,
      KNOWN_WORLD_LOCATIONS,
      this.quality,
      this.budgets
    )
    this.landmarks.setLightingMode(this.lightingMode)
    this.landmarks.setDisplaySettings(this.displaySettings)
    this.landmarks.setViewMode(this.viewMode)
    this.weather = createPlanarWeatherSystem(this.scene, this.quality, this.budgets)
    this.weather.setAtmosphereScale(this.displaySettings.atmosphere)
    this.envAnimator = createEnvironmentAnimator(this.scene, this.quality, this.budgets)
    this.creatures = createCreaturesAndEntities(this.scene, this.quality, this.budgets)

    this.cameraRig = createPlanarCameraRig(this.camera, this.renderer.domElement, {
      onTap: (cx, cy) => this.handlePick(cx, cy, false),
      onDoubleTap: (cx, cy) => this.handleDoubleTap(cx, cy),
      onUserInteract: () => this.callbacks.onUserInteract?.(),
      onManualInterrupt: () => {
        this.tour?.handleManualInterrupt()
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

    this.lastTime = performance.now()
    this.loop()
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
        if (hit.object.parent?.visible && hit.object.userData.locationId) {
          return hit.object.userData.locationId
        }
      }
    }

    const hits = this.raycaster.intersectObjects(this.landmarks.pickMeshes, false)
    if (hits.length > 0) {
      return hits[0].object.userData.locationId || null
    }

    // Expanded screen-space touch proximity fallback for coarse fingers on mobile
    if (this.deviceProfile?.isTouch) {
      const tempV = new THREE.Vector3()
      let bestId = null
      let bestPx = 34
      const pool =
        this.cameraRig.state.distance < 34 ? this.landmarks.records : this.landmarks.topRecords
      for (const rec of pool) {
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
    this.cameraRig.zoomBy(0.72)
  }

  zoomOut() {
    this.cameraRig.zoomBy(1.38)
  }

  tiltUp() {
    this.cameraRig.adjustTilt(0.16)
  }

  tiltDown() {
    this.cameraRig.adjustTilt(-0.16)
  }

  rotateLeft() {
    this.cameraRig.adjustYaw(-0.24)
  }

  rotateRight() {
    this.cameraRig.adjustYaw(0.24)
  }

  resetNorth() {
    this.cameraRig.resetNorth()
  }

  toggleExplore360Mode(explicitVal) {
    const next = typeof explicitVal === 'boolean' ? explicitVal : !this.cameraRig.isExplore360Mode()
    if (next) this.tour?.handleManualInterrupt()
    this.cameraRig.setExplore360Mode(next)
    return next
  }

  toggleArchitecturalOrbit() {
    const next = !this.cameraRig.isArchitecturalOrbitActive()
    if (next) this.tour?.handleManualInterrupt()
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
  }

  setDisplaySettings(next = {}) {
    this.displaySettings = { ...this.displaySettings, ...next }
    this.atmosphere?.setDisplaySettings(this.displaySettings)
    this.landmarks?.setDisplaySettings(this.displaySettings)
    this.weather?.setAtmosphereScale(this.displaySettings.atmosphere)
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

  projectVisibleLabels(camState) {
    const w = this.container.clientWidth
    const h = this.container.clientHeight
    if (w < 10 || h < 10) return []

    const isCompact = w < 640
    const labels = []
    const tempV = new THREE.Vector3()
    const maxLabels = isCompact ? 14 : 36

    if (camState.distance > 42) {
      for (const sea of WORLD_SEAS) {
        if (isCompact && sea.id !== 'narrow-sea' && sea.id !== 'sunset-sea' && sea.id !== 'jade-sea' && sea.id !== 'summer-sea') {
          continue
        }
        const xz = lonLatToXZ(sea.lon, sea.lat)
        tempV.set(xz.x, 0.5, xz.z).project(this.camera)
        if (tempV.z > 1 || tempV.z < -1) continue
        const x = (tempV.x * 0.5 + 0.5) * w
        const y = (-tempV.y * 0.5 + 0.5) * h
        if (x < 24 || x > w - 24 || y < 56 || y > h - 84) continue
        labels.push({ id: `sea-${sea.id}`, kind: 'sea', name: sea.name, x, y })
      }
    }

    let landmarkCount = 0
    const selRec = this.selectedId ? this.landmarks.recordsById?.get(this.selectedId) : null
    const activeParentId = selRec ? (selRec.isChild ? selRec.parentRec.loc.id : selRec.loc.id) : null

    for (const rec of this.landmarks.records) {
      const { loc, worldPos } = rec
      const isSelected = loc.id === this.selectedId
      const isDiscovered = !loc.secret || this.discoveredIds.has(loc.id)
      const dist = this.camera.position.distanceTo(worldPos)

      // Progressive L1-L5 label discovery:
      // Nested child landmarks ONLY appear when zoomed into their parent city (L3-L5) or in Atlas View!
      if (rec.isChild) {
        const parentClusterActive = rec.parentRec.loc.id === activeParentId
        const isAtlasActive = this.viewMode === 'atlas' && parentClusterActive
        const showChild =
          rec.anchor.visible &&
          (isSelected || isAtlasActive || (dist < (isCompact ? 22 : 30) && isDiscovered) || (parentClusterActive && dist < 34))
        if (!showChild) continue
      } else {
        const shouldShow =
          isSelected ||
          (this.overlayMode === 'settlements' && isDiscovered && dist < 90) ||
          (loc.featured && isDiscovered && (!isCompact || dist < 120 || loc.detailTier === 'hero-detailed')) ||
          (dist < (isCompact ? 42 : 62) && isDiscovered) ||
          (loc.secret && dist < 32)
        if (!shouldShow) continue
      }

      if (!isSelected && landmarkCount >= maxLabels) continue

      const pScale = rec.isChild
        ? rec.parentRec.currentScale || rec.parentRec.baseScale || 1
        : rec.currentScale || rec.baseScale || 1
      const bounds = rec.archBounds
      let labelY
      if (bounds && rec.animState.progress > 0.35) {
        const baseY = rec.isChild ? rec.parentRec.worldPos.y : rec.worldPos.y
        labelY = baseY + bounds.maxY * pScale + (rec.isChild ? 0.38 : 0.52)
      } else {
        labelY = worldPos.y + (rec.isChild ? 0.72 : rec.animState.progress > 0.35 ? 2.4 : 1.25)
      }
      tempV.set(worldPos.x, labelY, worldPos.z).project(this.camera)
      if (tempV.z > 1 || tempV.z < -1) continue

      const x = (tempV.x * 0.5 + 0.5) * w
      const y = (-tempV.y * 0.5 + 0.5) * h
      if (x < 16 || x > w - 16 || y < 56 || y > h - 84) continue

      landmarkCount += 1
      labels.push({
        id: loc.id,
        kind: rec.isChild ? 'child' : loc.secret ? 'secret' : 'landmark',
        name: loc.name,
        selected: isSelected,
        x,
        y,
      })
    }

    return labels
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
    this.lastTime = now
    const timeSec = now * 0.001

    // Dynamic mobile resolution governor: step down DPR smoothly if sustained frames drop below ~18 FPS
    if (rawDt > 0.056 && this.currentDpr > 0.85) {
      this.slowFrameAccum += rawDt
      if (this.slowFrameAccum > 3.2) {
        this.slowFrameAccum = 0
        this.currentDpr = Math.max(0.85, Number((this.currentDpr - 0.2).toFixed(2)))
        this.renderer.setPixelRatio(this.currentDpr)
      }
    } else if (this.slowFrameAccum > 0) {
      this.slowFrameAccum = Math.max(0, this.slowFrameAccum - rawDt * 0.5)
    }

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

    const dispScale = this.terrain.updateEmergence(
      this.cameraRig.state.distance,
      dt,
      timeSec,
      this.reducedMotion
    )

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
      return sampleSurfaceY(g.lat, g.lon, dispScale)
    })

    const nearestReg = findNearestRegion(focusGeo.lat, focusGeo.lon)
    const regionKey = resolveRegionalLightingKey(
      focusGeo.lat,
      focusGeo.lon,
      nearestReg?.id || null,
      focusGeo.distance < 36 ? this.selectedId : null
    )

    this.atmosphere.update(dt, focusGeo.distance, timeSec, this.reducedMotion, regionKey)
    this.landmarks.update(
      this.camera,
      dispScale,
      this.selectedId,
      this.discoveredIds,
      this.overlayMode,
      timeSec,
      this.reducedMotion
    )
    this.envAnimator.update(dt, timeSec, focusGeo.x, focusGeo.z, focusGeo.distance, this.reducedMotion)
    this.creatures?.update(dt, timeSec, dispScale, focusGeo.distance, this.reducedMotion)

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
    const weatherType =
      activeLoc && focusGeo.distance < 26
        ? activeLoc.weather
        : nearestReg?.weather || 'clear'

    this.weather.update(dt, focusGeo.x, focusGeo.z, focusGeo.distance, weatherType, this.reducedMotion)

    this.renderer.render(this.scene, this.camera)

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
        regionName: nearestReg?.name || 'Open Seas',
        weatherType,
        explore360: this.cameraRig.isExplore360Mode(),
        orbitActive: this.cameraRig.isArchitecturalOrbitActive(),
        viewMode: this.viewMode,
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
    this.cameraRig?.dispose()
    this.creatures?.dispose()
    this.envAnimator?.dispose()
    this.weather?.dispose()
    this.landmarks?.dispose()
    this.terrain?.dispose()
    this.atmosphere?.dispose()
    this.renderer?.dispose()
    if (this.container) this.container.innerHTML = ''
  }
}
