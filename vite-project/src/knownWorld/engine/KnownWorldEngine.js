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
import { createPlanarAtmosphere } from './oceanAndAtmosphere'
import { createPlanarTerrainWorld } from './terrainWorld'
import { createPlanarLandmarksLayer } from './landmarkBuilder'
import { createPlanarWeatherSystem } from './weatherEffects'
import { createEnvironmentAnimator } from './environmentAnimator'
import { createPlanarCameraRig, getZoomLevelMeta } from './cameraRig'
import { createCinematicTour } from './cinematicTour'
import { resolveRenderBudgets } from './deviceCapabilities'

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
    this.renderer.setSize(width, height)
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.06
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

    this.camera = new THREE.PerspectiveCamera(36, width / height, 0.25, 650)

    this.atmosphere = createPlanarAtmosphere(this.scene, this.quality, this.budgets)
    this.atmosphere.setLightingMode(this.lightingMode)

    this.terrain = createPlanarTerrainWorld(this.scene, this.quality, this.budgets)
    this.terrain.setOverlayMode(this.overlayMode, this.eraId, this.chronologyStep)

    this.landmarks = createPlanarLandmarksLayer(
      this.terrain.worldGroup,
      KNOWN_WORLD_LOCATIONS,
      this.quality,
      this.budgets
    )
    this.weather = createPlanarWeatherSystem(this.scene, this.quality, this.budgets)
    this.envAnimator = createEnvironmentAnimator(this.scene, this.quality, this.budgets)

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

    this.lastTime = performance.now()
    this.loop()
  }

  handleResize() {
    if (this.disposed || !this.container) return
    const w = Math.max(1, this.container.clientWidth)
    const h = Math.max(1, this.container.clientHeight)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(w, h)
  }

  raycastLandmark(clientX, clientY) {
    const rect = this.renderer.domElement.getBoundingClientRect()
    this.ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1
    this.ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1
    this.raycaster.setFromCamera(this.ndc, this.camera)

    const hits = this.raycaster.intersectObjects(this.landmarks.pickMeshes, false)
    if (hits.length > 0) {
      return hits[0].object.userData.locationId || null
    }

    // Expanded screen-space touch proximity fallback for coarse fingers on mobile
    if (this.deviceProfile?.isTouch) {
      const tempV = new THREE.Vector3()
      let bestId = null
      let bestPx = 34
      for (const rec of this.landmarks.records) {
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
      this.flyToLocation(loc.id, false)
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

    this.cameraRig.flyTo(
      {
        lat: loc.lat,
        lon: loc.lon,
        distance: closeExplore ? 11.8 : 28,
        tilt: closeExplore ? 0.78 : 0.48,
        yaw: closeExplore ? 0.22 : 0.06,
      },
      {
        duration: closeExplore ? 1.85 : 1.45,
        reducedMotion: this.reducedMotion,
        onArrive: () => {
          if (closeExplore) {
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

  setLightingMode(mode) {
    this.lightingMode = mode
    this.atmosphere?.setLightingMode(mode)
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
    for (const rec of this.landmarks.records) {
      const { loc, worldPos } = rec
      const isSelected = loc.id === this.selectedId
      const isDiscovered = !loc.secret || this.discoveredIds.has(loc.id)
      const dist = this.camera.position.distanceTo(worldPos)

      const shouldShow =
        isSelected ||
        (this.overlayMode === 'settlements' && isDiscovered && dist < 90) ||
        (loc.featured && isDiscovered && (!isCompact || dist < 120 || loc.detailTier === 'hero-detailed')) ||
        (dist < (isCompact ? 42 : 62) && isDiscovered) ||
        (loc.secret && dist < 32)

      if (!shouldShow) continue
      if (!isSelected && landmarkCount >= maxLabels) continue

      const liftY = rec.animState.progress > 0.35 ? 2.55 : 1.25
      tempV.set(worldPos.x, worldPos.y + liftY, worldPos.z).project(this.camera)
      if (tempV.z > 1 || tempV.z < -1) continue

      const x = (tempV.x * 0.5 + 0.5) * w
      const y = (-tempV.y * 0.5 + 0.5) * h
      if (x < 16 || x > w - 16 || y < 56 || y > h - 84) continue

      landmarkCount += 1
      labels.push({
        id: loc.id,
        kind: loc.secret ? 'secret' : 'landmark',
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

    this.tour.update(dt)

    const dispScale = this.terrain.updateEmergence(
      this.cameraRig.state.distance,
      dt,
      timeSec,
      this.reducedMotion
    )
    const focusGeo = this.cameraRig.update(dt, 0.7, this.reducedMotion)
    const surfY = sampleSurfaceY(focusGeo.lat, focusGeo.lon, dispScale)
    if (Math.abs(surfY - 0.7) > 0.2) {
      this.cameraRig.update(0, surfY * 0.65, true)
    }

    this.atmosphere.update(dt, focusGeo.distance, timeSec, this.reducedMotion)
    this.landmarks.update(
      this.camera.position,
      dispScale,
      this.selectedId,
      this.discoveredIds,
      this.overlayMode,
      timeSec,
      this.reducedMotion
    )
    this.envAnimator.update(dt, timeSec, focusGeo.x, focusGeo.z, focusGeo.distance, this.reducedMotion)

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

    const nearestReg = findNearestRegion(focusGeo.lat, focusGeo.lon)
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
        labels,
      })
    }
  }

  dispose() {
    this.disposed = true
    if (this.rafId) cancelAnimationFrame(this.rafId)
    document.removeEventListener('visibilitychange', this.onVisibilityChange)
    this.renderer?.domElement?.removeEventListener('webglcontextlost', this.onContextLost)
    this.renderer?.domElement?.removeEventListener('webglcontextrestored', this.onContextRestored)
    this.resizeObserver?.disconnect()
    this.tour?.exitTour(false)
    this.cameraRig?.dispose()
    this.envAnimator?.dispose()
    this.weather?.dispose()
    this.landmarks?.dispose()
    this.terrain?.dispose()
    this.atmosphere?.dispose()
    this.renderer?.dispose()
    if (this.container) this.container.innerHTML = ''
  }
}
