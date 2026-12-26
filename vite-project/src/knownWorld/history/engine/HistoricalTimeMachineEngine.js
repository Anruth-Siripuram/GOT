// Master Historical Time Machine 3D Coordinator & Cinematic Camera Tour Director
// Attaches cleanly as a non-destructive additive layer inside KnownWorldEngine.
// Supports 3 explicit modes:
//   1. 'cinematic-tour' — Autonomous camera flight, hover, orbit & action sync across scenes
//   2. 'explore'        — Historical free exploration (map updates, zero automated camera)
//   3. 'manual'         — Manual scene tour (user clicks Fly to Scene / plays choreography on demand)
// Synchronized 8-stage Scene Lifecycle:
//   IDLE -> PREPARING -> CAMERA_APPROACH -> SCENE_INTRODUCTION -> ANIMATION_RUNNING
//        -> CAMERA_HOLD -> SCENE_CONCLUSION -> TRANSITIONING -> COMPLETED
// NEVER traps or locks the user's camera: any manual drag/pinch/zoom/keyboard input
// immediately suspends camera automation while keeping historical playback running!

import { lonLatToXZ } from '../../data/knownWorldGeography.js'
import {
  HISTORICAL_EVENTS,
  HISTORICAL_TIMELINE_ERAS,
  getFirstEventIndexForEra,
  getLocationCoordsById,
  resolveTerritoriesForEvent,
  resolveArchitecturalStatesForEvent,
} from '../historicalTimeline.js'
import { resolveSceneChoreography } from '../historicalChoreography.js'
import { createHistoricalTerritoryRenderer } from './HistoricalTerritoryRenderer.js'
import { createHistoricalArmyRenderer } from './HistoricalArmyRenderer.js'
import { createHistoricalSceneManager } from './HistoricalSceneManager.js'
import { createDoomOfValyriaRenderer } from './DoomOfValyriaRenderer.js'
import { createHistoricalWorldStateEngine } from '../worldState/HistoricalWorldStateEngine.js'
import { resolveYearForEvent } from '../worldState/HistoricalWorldTimeline.js'

export const SCENE_PHASES = {
  IDLE: 'IDLE',
  PREPARING: 'PREPARING',
  CAMERA_APPROACH: 'CAMERA_APPROACH',
  SCENE_INTRODUCTION: 'SCENE_INTRODUCTION',
  ANIMATION_RUNNING: 'ANIMATION_RUNNING',
  CAMERA_HOLD: 'CAMERA_HOLD',
  SCENE_CONCLUSION: 'SCENE_CONCLUSION',
  TRANSITIONING: 'TRANSITIONING',
  COMPLETED: 'COMPLETED',
}

export const DEFAULT_TOUR_SETTINGS = {
  speed: 1, // 0.5 | 1 | 2
  sceneDurationScale: 1, // 0.75 (Fast) | 1 (Standard) | 1.35 (Documentary)
  orbitIntensity: 1, // 0 | 0.5 | 1
  cameraIntensity: 1, // 0.5 (Calm) | 1 (Dynamic)
  autoTransitions: true,
}

export function createHistoricalTimeMachineEngine({
  worldGroup,
  budgets,
  cameraRig = null,
  landmarks = null,
  terrain = null,
  camera = null,
  getReducedMotion = () => false,
  onStateChange,
}) {
  const territoryRenderer = createHistoricalTerritoryRenderer(worldGroup)
  const armyRenderer = createHistoricalArmyRenderer(worldGroup, budgets)
  const sceneManager = createHistoricalSceneManager(worldGroup, budgets)
  const doomRenderer = createDoomOfValyriaRenderer(worldGroup, budgets)
  const worldStateEngine = createHistoricalWorldStateEngine({
    worldGroup,
    landmarks,
    terrain,
    budgets,
  })

  const state = {
    active: false, // Off by default so the normal map opens untouched
    mode: 'explore', // 'cinematic-tour' | 'explore' | 'manual'
    playing: false,
    cameraSuspended: false, // True when user manually moves camera during cinematic-tour
    phase: SCENE_PHASES.IDLE,
    eventIndex: 0,
    phaseProgress: 0, // 0..1 within current phase
    sceneProgress: 0, // 0..1 across full active animation choreography
    settings: { ...DEFAULT_TOUR_SETTINGS },
  }

  let currentChoreography = null
  let phaseElapsed = 0
  let totalSceneElapsed = 0
  let approachBasePose = null // { x, y, z, distance, tilt, yaw }
  let routeTargetXZ = null
  let journeyEndpoints = null // { startXZ, endXZ, cruiseDistance } for continuous continental journeys (Valyria -> Dragonstone)
  let dampedDragonLook = null // { x, z } smoothly damped for zero-jitter camera tracking
  let flightToken = 0 // Guards against stale callbacks after scrub/skip
  let lastProgressEmit = 0

  function getCurrentEvent() {
    return HISTORICAL_EVENTS[state.eventIndex] || HISTORICAL_EVENTS[0]
  }

  function getNextEvent() {
    return HISTORICAL_EVENTS[state.eventIndex + 1] || null
  }

  function buildSnapshot() {
    const ev = getCurrentEvent()
    const nextEv = getNextEvent()
    const choreo = currentChoreography || resolveSceneChoreography(ev, nextEv)
    const worldSnap = worldStateEngine.getSnapshot()
    return {
      active: state.active,
      mode: state.mode,
      playing: state.playing,
      cameraSuspended: state.cameraSuspended,
      phase: state.phase,
      speed: state.settings.speed,
      settings: { ...state.settings },
      eventIndex: state.eventIndex,
      totalEvents: HISTORICAL_EVENTS.length,
      eraId: ev.eraId,
      eraIndex: ev.era?.index || 1,
      totalEras: HISTORICAL_TIMELINE_ERAS.length,
      currentEvent: ev,
      nextEvent: nextEv,
      choreography: choreo,
      phaseProgress: state.phaseProgress,
      progressInEvent: state.sceneProgress,
      sceneProgress: state.sceneProgress,
      year: worldSnap?.year ?? resolveYearForEvent(ev),
      worldState: worldSnap,
    }
  }

  function emit() {
    onStateChange?.(buildSnapshot())
  }

  function resolveFocusPose(event, choreo) {
    const loc = getLocationCoordsById(event.locationId)
    const fallbackXZ = loc ? lonLatToXZ(loc.lon, loc.lat) : { x: 0, z: 0 }
    const aspect = camera?.aspect || 1.6
    const fov = camera?.fov || 36
    const isNarrow = aspect < 0.85

    const focus = landmarks?.getLandmarkFocusTarget?.(event.locationId, {
      closeExplore: choreo.sceneType === 'coronation' || choreo.sceneType === 'siege',
      aspect,
      fov,
    })

    const x = focus ? focus.x : fallbackXZ.x
    const y = focus ? focus.y : 0.85
    const z = focus ? focus.z : fallbackXZ.z

    // Adapt viewing distance gracefully on narrow portrait phones so battles/castles never crop
    const narrowPad = isNarrow ? 1.24 : 1.0
    const baseDist = Math.max(focus ? focus.distance * 1.15 : 14, choreo.camera.approachDistance * narrowPad)
    const actionDist = Math.max(focus ? focus.distance * 0.96 : 11, choreo.camera.actionDistance * narrowPad)

    return {
      x,
      y,
      z,
      approachDistance: baseDist,
      actionDistance: actionDist,
      tilt: choreo.camera.tilt,
      actionTilt: choreo.camera.actionTilt,
      startYaw: choreo.camera.startYaw || 0,
      orbitYaw: choreo.camera.orbitYaw || 0.45,
    }
  }

  function resolveRouteDriftTarget(event) {
    const r = (event.routes || [])[0] || (event.armies || [])[0]
    if (!r?.toId) return null
    const dest = getLocationCoordsById(r.toId)
    if (!dest) return null
    return lonLatToXZ(dest.lon, dest.lat)
  }

  function clearRenderers() {
    territoryRenderer.setState(null, null, false)
    armyRenderer.setEvent(null, null, false)
    sceneManager.setEvent(null, null, false)
    doomRenderer.setStage(null)
    worldStateEngine.deactivate()
  }

  function prepareAndLaunchScene({ flyCamera = false, startPlayback = false } = {}) {
    flightToken += 1
    const token = flightToken
    const ev = getCurrentEvent()
    const nextEv = getNextEvent()
    currentChoreography = resolveSceneChoreography(ev, nextEv)

    state.phase = SCENE_PHASES.PREPARING
    phaseElapsed = 0
    totalSceneElapsed = 0
    state.phaseProgress = 0
    state.sceneProgress = 0

    // Preload current & next destination architectural assets
    landmarks?.preloadLocation?.(ev.locationId)
    if (nextEv?.locationId) {
      landmarks?.preloadLocation?.(nextEv.locationId)
    }

    // Initialize clean deterministic world state for this event's exact historical year
    // (pure function of year -> 100% reversible when scrubbing backwards or forwards!)
    const territories = resolveTerritoriesForEvent(ev)
    const eventYear = resolveYearForEvent(ev)
    const archStates = resolveArchitecturalStatesForEvent(ev)
    worldStateEngine.applyYear(eventYear, archStates)
    territoryRenderer.setState(territories, ev.environmentEffect, true)
    armyRenderer.setEvent(ev, currentChoreography, true)
    sceneManager.setEvent(ev, currentChoreography, true)
    doomRenderer.setStage(ev.doomStage || null)

    approachBasePose = resolveFocusPose(ev, currentChoreography)
    routeTargetXZ = resolveRouteDriftTarget(ev)
    if (currentChoreography.camera.journeyFromId && currentChoreography.camera.journeyToId) {
      const fromLoc = getLocationCoordsById(currentChoreography.camera.journeyFromId)
      const toLoc = getLocationCoordsById(currentChoreography.camera.journeyToId)
      if (fromLoc && toLoc) {
        landmarks?.preloadLocation?.(toLoc.id)
        journeyEndpoints = {
          startXZ: lonLatToXZ(fromLoc.lon, fromLoc.lat),
          endXZ: lonLatToXZ(toLoc.lon, toLoc.lat),
          cruiseDistance: currentChoreography.camera.journeyCruiseDistance || 64,
        }
      } else {
        journeyEndpoints = null
      }
    } else {
      journeyEndpoints = null
    }
    dampedDragonLook = { x: approachBasePose.x, z: approachBasePose.z }

    if (startPlayback) {
      state.playing = true
    }

    // Decide whether to fly the camera automatically
    const shouldFly =
      Boolean(flyCamera) &&
      Boolean(cameraRig) &&
      !state.cameraSuspended

    if (shouldFly) {
      state.phase = SCENE_PHASES.CAMERA_APPROACH
      emit()
      executeCameraApproach(ev, currentChoreography, approachBasePose, token)
    } else {
      state.phase = state.playing ? SCENE_PHASES.SCENE_INTRODUCTION : SCENE_PHASES.ANIMATION_RUNNING
      emit()
    }
  }

  function executeCameraApproach(ev, choreo, pose, token) {
    if (!cameraRig) {
      state.phase = SCENE_PHASES.SCENE_INTRODUCTION
      phaseElapsed = 0
      emit()
      return
    }

    const reduced = Boolean(getReducedMotion?.())
    const planarSpan = Math.hypot(pose.x - cameraRig.state.x, pose.z - cameraRig.state.z)
    const speedFactor = state.settings.speed || 1
    const intensity = state.settings.cameraIntensity || 1

    // Nearby scenes (< 26 world units): shorter smooth local glide
    // Distant scenes (>= 26 world units): graceful high-altitude continental arc (handled inside cameraRig.flyTo)
    const rawDuration =
      planarSpan < 10
        ? 1.15
        : planarSpan < 26
          ? 1.75
          : Math.min(3.5, 2.25 + planarSpan * 0.015)

    const duration = Math.max(0.75, rawDuration / Math.sqrt(speedFactor))
    const approachYaw = pose.startYaw * intensity

    landmarks?.triggerArchitecturalReveal?.(ev.locationId, reduced)

    cameraRig.flyTo(
      {
        x: pose.x,
        y: pose.y,
        z: pose.z,
        distance: pose.approachDistance,
        tilt: pose.tilt,
        yaw: approachYaw,
      },
      {
        duration,
        recordHistory: false,
        reducedMotion: reduced,
        onArrive: () => {
          if (token !== flightToken || !state.active) return
          if (state.cameraSuspended) return
          state.phase = SCENE_PHASES.SCENE_INTRODUCTION
          phaseElapsed = 0
          state.phaseProgress = 0
          emit()
        },
      }
    )
  }

  function advancePhase(nextPhase) {
    state.phase = nextPhase
    phaseElapsed = 0
    state.phaseProgress = 0
    emit()
  }

  // --- Public Control API ---

  function enable(initialIndex = null, options = {}) {
    state.active = true
    if (typeof initialIndex === 'number' && initialIndex >= 0 && initialIndex < HISTORICAL_EVENTS.length) {
      state.eventIndex = initialIndex
    }
    if (options.mode) {
      state.mode = ['cinematic-tour', 'explore', 'manual'].includes(options.mode) ? options.mode : 'explore'
    }
    state.cameraSuspended = false
    const isTour = state.mode === 'cinematic-tour'
    prepareAndLaunchScene({
      flyCamera: isTour || Boolean(options.flyCamera),
      startPlayback: isTour,
    })
  }

  function startCinematicTour(startIndex = null) {
    state.active = true
    state.mode = 'cinematic-tour'
    state.cameraSuspended = false
    if (typeof startIndex === 'number' && startIndex >= 0 && startIndex < HISTORICAL_EVENTS.length) {
      state.eventIndex = startIndex
    }
    prepareAndLaunchScene({ flyCamera: true, startPlayback: true })
  }

  function disable() {
    flightToken += 1
    cameraRig?.cancelFlight?.(false)
    state.active = false
    state.playing = false
    state.cameraSuspended = false
    state.mode = 'explore'
    state.phase = SCENE_PHASES.IDLE
    phaseElapsed = 0
    totalSceneElapsed = 0
    state.phaseProgress = 0
    state.sceneProgress = 0
    currentChoreography = null
    clearRenderers()
    emit()
  }

  function selectEventIndex(index, options = {}) {
    const clamped = Math.max(0, Math.min(HISTORICAL_EVENTS.length - 1, Number(index) || 0))
    state.active = true
    state.eventIndex = clamped
    const shouldFly =
      typeof options.flyCamera === 'boolean'
        ? options.flyCamera
        : state.mode === 'cinematic-tour' && !state.cameraSuspended
    if (shouldFly) {
      state.cameraSuspended = false
    }
    prepareAndLaunchScene({
      flyCamera: shouldFly,
      startPlayback: state.mode === 'cinematic-tour' ? state.playing : Boolean(options.startPlayback),
    })
  }

  function selectEventById(eventId, options = {}) {
    const idx = HISTORICAL_EVENTS.findIndex((e) => e.id === eventId)
    if (idx >= 0) selectEventIndex(idx, options)
  }

  function selectEra(eraId) {
    const idx = getFirstEventIndexForEra(eraId)
    selectEventIndex(idx)
  }

  function setMode(nextMode) {
    const valid = ['cinematic-tour', 'explore', 'manual']
    // Backwards-compatible alias: 'playback' maps to 'cinematic-tour'
    const normalized = nextMode === 'playback' ? 'cinematic-tour' : valid.includes(nextMode) ? nextMode : 'explore'
    state.mode = normalized
    state.active = true

    if (normalized === 'cinematic-tour') {
      state.cameraSuspended = false
      prepareAndLaunchScene({ flyCamera: true, startPlayback: true })
    } else if (normalized === 'manual') {
      flightToken += 1
      cameraRig?.cancelFlight?.(false)
      state.cameraSuspended = false
      state.playing = true
      if (state.phase === SCENE_PHASES.IDLE || state.phase === SCENE_PHASES.COMPLETED) {
        prepareAndLaunchScene({ flyCamera: false, startPlayback: true })
      } else {
        emit()
      }
    } else {
      // 'explore' — Historical Free Exploration
      flightToken += 1
      cameraRig?.cancelFlight?.(false)
      state.cameraSuspended = false
      state.playing = false
      state.phase = SCENE_PHASES.ANIMATION_RUNNING
      emit()
    }
  }

  function play() {
    state.active = true
    if (state.mode === 'explore') {
      state.mode = 'cinematic-tour'
      state.cameraSuspended = false
      prepareAndLaunchScene({ flyCamera: true, startPlayback: true })
      return
    }
    if (state.phase === SCENE_PHASES.COMPLETED) {
      state.eventIndex = 0
      state.cameraSuspended = false
      prepareAndLaunchScene({ flyCamera: state.mode === 'cinematic-tour', startPlayback: true })
      return
    }
    state.playing = true
    if (state.phase === SCENE_PHASES.CAMERA_APPROACH && !state.cameraSuspended && !cameraRig?.isFlying?.()) {
      prepareAndLaunchScene({ flyCamera: true, startPlayback: true })
      return
    }
    emit()
  }

  function pause() {
    state.playing = false
    if (state.phase === SCENE_PHASES.CAMERA_APPROACH) {
      flightToken += 1
      cameraRig?.cancelFlight?.(false)
    }
    emit()
  }

  function togglePlay() {
    if (state.playing) pause()
    else play()
  }

  function nextEvent() {
    const next = (state.eventIndex + 1) % HISTORICAL_EVENTS.length
    selectEventIndex(next, {
      flyCamera: state.mode === 'cinematic-tour' && !state.cameraSuspended,
    })
  }

  function prevEvent() {
    const prev = (state.eventIndex - 1 + HISTORICAL_EVENTS.length) % HISTORICAL_EVENTS.length
    selectEventIndex(prev, {
      flyCamera: state.mode === 'cinematic-tour' && !state.cameraSuspended,
    })
  }

  function setSpeed(nextSpeed) {
    const allowed = [0.5, 1, 2]
    state.settings.speed = allowed.includes(nextSpeed) ? nextSpeed : 1
    emit()
  }

  function updateSettings(patch = {}) {
    if (typeof patch.speed === 'number' && [0.5, 1, 2].includes(patch.speed)) {
      state.settings.speed = patch.speed
    }
    if (typeof patch.sceneDurationScale === 'number') {
      state.settings.sceneDurationScale = Math.max(0.5, Math.min(2, patch.sceneDurationScale))
    }
    if (typeof patch.orbitIntensity === 'number') {
      state.settings.orbitIntensity = Math.max(0, Math.min(1.5, patch.orbitIntensity))
    }
    if (typeof patch.cameraIntensity === 'number') {
      state.settings.cameraIntensity = Math.max(0.25, Math.min(1.5, patch.cameraIntensity))
    }
    if (typeof patch.autoTransitions === 'boolean') {
      state.settings.autoTransitions = patch.autoTransitions
    }
    emit()
  }

  // Explicit "Fly to Scene" works in EVERY mode (Manual Scene Tour, Explore, or Cinematic Tour)
  function flyToCurrentScene() {
    if (!state.active) return
    state.cameraSuspended = false
    prepareAndLaunchScene({
      flyCamera: true,
      startPlayback: state.mode === 'cinematic-tour' ? state.playing : true,
    })
  }

  // User moved camera manually -> suspend ONLY camera automation while keeping 3D history playback alive!
  function handleManualCameraInterrupt() {
    if (!state.active) return
    if (state.mode !== 'cinematic-tour') return
    if (state.cameraSuspended) return

    flightToken += 1
    state.cameraSuspended = true
    if (state.phase === SCENE_PHASES.CAMERA_APPROACH) {
      state.phase = SCENE_PHASES.ANIMATION_RUNNING
      phaseElapsed = 0
    }
    emit()
  }

  // Resume autonomous camera guidance cleanly from wherever the user is looking
  function resumeCinematicTour() {
    if (!state.active) {
      startCinematicTour(state.eventIndex)
      return
    }
    state.mode = 'cinematic-tour'
    state.cameraSuspended = false
    state.playing = true
    prepareAndLaunchScene({ flyCamera: true, startPlayback: true })
  }

  function getEnvironmentHint() {
    if (!state.active) return null
    const ev = getCurrentEvent()
    return ev?.environmentEffect || null
  }

  function getState() {
    return buildSnapshot()
  }

  function driveCinematicCamera(dt, reducedMotion) {
    if (
      !cameraRig ||
      state.mode !== 'cinematic-tour' ||
      state.cameraSuspended ||
      !approachBasePose ||
      !currentChoreography ||
      reducedMotion
    ) {
      return
    }

    const orbitScale = state.settings.orbitIntensity
    const camIntensity = state.settings.cameraIntensity
    const p = approachBasePose
    const c = currentChoreography

    if (state.phase === SCENE_PHASES.SCENE_INTRODUCTION) {
      // Gentle settle-in hover while the cinematic title card introduces the location
      const t = state.phaseProgress
      const ease = t * t * (3 - 2 * t)
      cameraRig.nudgeCinematicTarget({
        x: p.x,
        y: p.y,
        z: p.z,
        distance: p.approachDistance - (p.approachDistance - p.actionDistance) * 0.2 * ease * camIntensity,
        tilt: p.tilt + (p.actionTilt - p.tilt) * 0.2 * ease * camIntensity,
        yaw: p.startYaw * camIntensity + p.orbitYaw * 0.1 * ease * orbitScale,
      })
    } else if (state.phase === SCENE_PHASES.ANIMATION_RUNNING) {
      const t = state.phaseProgress
      const smooth = t * t * (3 - 2 * t)
      let lookX = p.x
      let lookZ = p.z
      let targetDist = p.approachDistance + (p.actionDistance - p.approachDistance) * (0.2 + 0.8 * smooth) * camIntensity
      let targetTilt = p.tilt + (p.actionTilt - p.tilt) * (0.2 + 0.8 * smooth) * camIntensity
      let targetYaw = p.startYaw * camIntensity + p.orbitYaw * (0.1 + 0.78 * smooth) * orbitScale

      if (journeyEndpoints) {
        // Continuous continental journey (e.g. 114 BC Exodus or 102 BC Doom -> Surviving Dragonstone):
        // rise smoothly over the sea, track the voyage across the map, then descend cleanly onto the destination!
        lookX = journeyEndpoints.startXZ.x + (journeyEndpoints.endXZ.x - journeyEndpoints.startXZ.x) * smooth
        lookZ = journeyEndpoints.startXZ.z + (journeyEndpoints.endXZ.z - journeyEndpoints.startXZ.z) * smooth
        const arcBump = Math.sin(t * Math.PI) * Math.max(0, journeyEndpoints.cruiseDistance - p.approachDistance)
        targetDist = p.approachDistance + (p.actionDistance - p.approachDistance) * smooth + arcBump
        targetTilt = p.tilt + (p.actionTilt - p.tilt) * smooth - Math.sin(t * Math.PI) * 0.24
      } else if (c.camera.trackDragon && camIntensity > 0.3) {
        const dPos = armyRenderer.getPrimaryDragonWorldPos?.()
        if (dPos) {
          const trackDamp = 1 - Math.exp(-2.4 * Math.min(0.05, Math.max(0.001, dt)))
          if (!dampedDragonLook) dampedDragonLook = { x: p.x, z: p.z }
          dampedDragonLook.x += (dPos.x - dampedDragonLook.x) * trackDamp
          dampedDragonLook.z += (dPos.z - dampedDragonLook.z) * trackDamp
          const blend = 0.24 * camIntensity * Math.sin(t * Math.PI)
          lookX = p.x + (dampedDragonLook.x - p.x) * blend
          lookZ = p.z + (dampedDragonLook.z - p.z) * blend
        }
      } else if (c.camera.trackRoute && routeTargetXZ && camIntensity > 0.3) {
        // Migration/invasion scenes: glide gradually along the geographical corridor
        const blend = 0.32 * camIntensity * smooth
        lookX = p.x + (routeTargetXZ.x - p.x) * blend
        lookZ = p.z + (routeTargetXZ.z - p.z) * blend
      }

      cameraRig.nudgeCinematicTarget({
        x: lookX,
        y: p.y,
        z: lookZ,
        distance: targetDist,
        tilt: targetTilt,
        yaw: targetYaw,
      })
    } else if (state.phase === SCENE_PHASES.CAMERA_HOLD) {
      const t = state.phaseProgress
      const holdX = journeyEndpoints ? journeyEndpoints.endXZ.x : p.x
      const holdZ = journeyEndpoints ? journeyEndpoints.endXZ.z : p.z
      const targetYaw = p.startYaw * camIntensity + p.orbitYaw * (0.88 + 0.12 * t) * orbitScale
      cameraRig.nudgeCinematicTarget({
        x: holdX,
        y: p.y,
        z: holdZ,
        distance: p.actionDistance,
        tilt: p.actionTilt,
        yaw: targetYaw,
      })
    } else if (state.phase === SCENE_PHASES.SCENE_CONCLUSION) {
      const t = state.phaseProgress
      const ease = t * t * (3 - 2 * t)
      const endX = journeyEndpoints ? journeyEndpoints.endXZ.x : p.x
      const endZ = journeyEndpoints ? journeyEndpoints.endXZ.z : p.z
      const pullFactor = c.effects?.pullbackOnConclusion ? 1.28 : 1.08
      const endDist = p.actionDistance * (1 + (pullFactor - 1) * ease * camIntensity)
      const endTilt = p.actionTilt - 0.12 * ease * camIntensity
      cameraRig.nudgeCinematicTarget({
        x: endX,
        y: p.y,
        z: endZ,
        distance: endDist,
        tilt: endTilt,
      })
    }
  }

  function update(clockDt, dispScale, timeSec, reducedMotion = false, animDtOverride = null) {
    if (!state.active) return

    // Separate timeline pacing dt (clockDt) from strictly clamped physics animation dt (animDt <= 0.05s)
    const dt = Math.max(0.001, clockDt)
    const animDt = Math.min(0.05, Math.max(0.001, typeof animDtOverride === 'number' ? animDtOverride : dt))

    const choreo = currentChoreography || resolveSceneChoreography(getCurrentEvent(), getNextEvent())
    const speed = state.settings.speed || 1
    const durScale = state.settings.sceneDurationScale || 1
    const introDur = (choreo.timings.intro * durScale) / speed
    const actionDur = (choreo.timings.action * durScale) / speed
    const holdDur = (choreo.timings.hold * durScale) / speed
    const concludeDur = (choreo.timings.conclusion * durScale) / speed
    const totalCycle = introDur + actionDur + holdDur + concludeDur

    if (state.playing && (state.mode === 'cinematic-tour' || state.mode === 'manual')) {
      if (state.phase === SCENE_PHASES.CAMERA_APPROACH) {
        if (!cameraRig?.isFlying?.()) {
          advancePhase(SCENE_PHASES.SCENE_INTRODUCTION)
        }
      } else if (state.phase === SCENE_PHASES.SCENE_INTRODUCTION) {
        phaseElapsed += dt
        totalSceneElapsed += dt
        state.phaseProgress = Math.min(1, phaseElapsed / Math.max(0.25, introDur))
        state.sceneProgress = Math.min(1, totalSceneElapsed / totalCycle)
        if (phaseElapsed >= introDur) {
          advancePhase(SCENE_PHASES.ANIMATION_RUNNING)
        }
      } else if (state.phase === SCENE_PHASES.ANIMATION_RUNNING) {
        phaseElapsed += dt
        totalSceneElapsed += dt
        state.phaseProgress = Math.min(1, phaseElapsed / Math.max(0.5, actionDur))
        state.sceneProgress = Math.min(1, totalSceneElapsed / totalCycle)
        if (phaseElapsed >= actionDur) {
          advancePhase(SCENE_PHASES.CAMERA_HOLD)
        }
      } else if (state.phase === SCENE_PHASES.CAMERA_HOLD) {
        phaseElapsed += dt
        totalSceneElapsed += dt
        state.phaseProgress = Math.min(1, phaseElapsed / Math.max(0.25, holdDur))
        state.sceneProgress = Math.min(1, totalSceneElapsed / totalCycle)
        if (phaseElapsed >= holdDur) {
          advancePhase(SCENE_PHASES.SCENE_CONCLUSION)
        }
      } else if (state.phase === SCENE_PHASES.SCENE_CONCLUSION) {
        phaseElapsed += dt
        totalSceneElapsed += dt
        state.phaseProgress = Math.min(1, phaseElapsed / Math.max(0.25, concludeDur))
        state.sceneProgress = Math.min(1, totalSceneElapsed / totalCycle)
        if (phaseElapsed >= concludeDur) {
          if (state.mode === 'cinematic-tour' && state.settings.autoTransitions) {
            if (state.eventIndex < HISTORICAL_EVENTS.length - 1) {
              advancePhase(SCENE_PHASES.TRANSITIONING)
              state.eventIndex += 1
              prepareAndLaunchScene({
                flyCamera: !state.cameraSuspended,
                startPlayback: true,
              })
            } else {
              state.playing = false
              advancePhase(SCENE_PHASES.COMPLETED)
            }
          } else {
            totalSceneElapsed = 0
            state.sceneProgress = 0
            advancePhase(SCENE_PHASES.ANIMATION_RUNNING)
          }
        }
      }

      driveCinematicCamera(animDt, reducedMotion)

      lastProgressEmit += dt
      if (lastProgressEmit >= 0.16) {
        lastProgressEmit = 0
        emit()
      }
    } else if (state.mode === 'explore') {
      const loopDur = Math.max(8, choreo.timings.action)
      state.sceneProgress = (state.sceneProgress + animDt / loopDur) % 1
    }

    const animPhaseInfo = {
      phase: state.phase,
      phaseProgress: state.phaseProgress,
      sceneProgress: state.sceneProgress,
      choreography: choreo,
    }

    territoryRenderer.update(animDt, dispScale, timeSec, reducedMotion)
    armyRenderer.update(animDt, dispScale, timeSec, reducedMotion, animPhaseInfo)
    sceneManager.update(animDt, dispScale, timeSec, reducedMotion, animPhaseInfo)
    doomRenderer.update(animDt, dispScale, reducedMotion, animPhaseInfo)
    worldStateEngine.update(animDt, dispScale, reducedMotion)
  }

  function setYear(year) {
    state.active = true
    worldStateEngine.applyYear(year, null)
    emit()
  }

  function getWorldState() {
    return worldStateEngine.getSnapshot()
  }

  function getDragonTelemetry() {
    return armyRenderer.getDragonTelemetry?.() || []
  }

  function dispose() {
    flightToken += 1
    territoryRenderer.dispose()
    armyRenderer.dispose()
    sceneManager.dispose()
    doomRenderer.dispose()
    worldStateEngine.dispose()
  }

  return {
    enable,
    startCinematicTour,
    disable,
    selectEventIndex,
    selectEventById,
    selectEra,
    setYear,
    getWorldState,
    setMode,
    play,
    pause,
    togglePlay,
    nextEvent,
    prevEvent,
    setSpeed,
    updateSettings,
    flyToCurrentScene,
    handleManualCameraInterrupt,
    resumeCinematicTour,
    getCurrentEvent,
    getEnvironmentHint,
    getState,
    getDragonTelemetry,
    update,
    dispose,
  }
}
