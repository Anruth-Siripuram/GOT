// Master Cinematic World Tour, Follow-the-Rivers & Follow-the-Roads Director
// Dynamically traverses EVERY location in KNOWN_WORLD_LOCATIONS across Chapters I-IX
// with Pause, Resume, Next, Prev, Skip Chapter, Restart Chapter, Restart Tour,
// 4 Duration Paces, Next-Destination Preloading, and Guided River/Road Flights.

import { WORLD_RIVERS, WORLD_ROADS } from '../data/knownWorldGeography'
import { buildCompleteTourManifest, TOUR_PACES } from '../data/tourManifest'

export function createCinematicTour({
  cameraRig,
  landmarks,
  camera,
  onSelectLocation,
  onLocationReveal,
  onTourStateChange,
  onHighlightRoad,
  getReducedMotion,
}) {
  const manifest = buildCompleteTourManifest()

  let mode = 'idle' // 'idle' | 'world-tour' | 'river' | 'road'
  let paused = false
  let completed = false
  let paceId = 'standard'
  let currentIndex = 0
  let visitedIndices = new Set()

  // World-tour phase tracking
  let phase = 'idle' // 'flying' | 'dwelling' | 'idle'
  let dwellElapsed = 0
  let dwellDuration = 5.5
  let orbitStartYaw = 0
  let orbitSweepYaw = 0.4

  // Guided river / road flight tracking
  let activeGuide = null // { kind: 'river'|'road', item, waypointIndex, waitTimer }

  function emitState() {
    const stop = manifest.stops[currentIndex] || manifest.stops[0]
    onTourStateChange?.({
      mode,
      active: mode !== 'idle',
      paused,
      completed,
      paceId,
      currentIndex,
      totalStops: manifest.totalStops,
      visitedCount: visitedIndices.size,
      percent: manifest.totalStops > 0 ? Math.round((visitedIndices.size / manifest.totalStops) * 100) : 0,
      chapter: stop?.chapter || manifest.chapters[0],
      location: stop?.location || null,
      chapters: manifest.chapters,
      guide: activeGuide
        ? {
            kind: activeGuide.kind,
            item: activeGuide.item,
            step: activeGuide.waypointIndex + 1,
            totalSteps: activeGuide.item.path.length,
          }
        : null,
    })
  }

  function preloadNextStop(index) {
    const nextStop = manifest.stops[index + 1]
    if (nextStop) {
      landmarks.preloadLocation(nextStop.location.id)
    }
  }

  function flyToStop(index) {
    if (index >= manifest.totalStops) {
      mode = 'world-tour'
      phase = 'idle'
      paused = false
      completed = true
      cameraRig.cancelFlight(false)
      emitState()
      return
    }

    const prevStop = manifest.stops[currentIndex]
    const safeIdx = Math.max(0, Math.min(manifest.totalStops - 1, index))
    currentIndex = safeIdx
    completed = false
    visitedIndices.add(safeIdx)

    const stop = manifest.stops[safeIdx]
    const pace = TOUR_PACES[paceId] || TOUR_PACES.standard
    const loc = stop.location
    const choreo = stop.choreography
    const reduced = Boolean(getReducedMotion?.())

    // Detect local intra-city camera glide (parent -> child or sibling -> sibling inside same city cluster)
    const isLocalClusterMove =
      Boolean(prevStop && prevStop.location.id !== loc.id) &&
      ((loc.parentId && prevStop.location.id === loc.parentId) ||
        (loc.parentId && prevStop.location.parentId === loc.parentId))

    onSelectLocation?.(loc)
    landmarks.triggerArchitecturalReveal(loc.id, reduced)
    preloadNextStop(safeIdx)

    phase = 'flying'
    dwellElapsed = 0
    dwellDuration = isLocalClusterMove ? Math.max(1.8, pace.dwellSeconds * 0.82) : pace.dwellSeconds
    orbitStartYaw = choreo.startYaw
    orbitSweepYaw = choreo.sweepYaw

    emitState()

    const focus = landmarks.getLandmarkFocusTarget?.(loc.id, {
      closeExplore: true,
      aspect: camera?.aspect || 1.6,
      fov: camera?.fov || 36,
    })

    const destCoords = focus
      ? { x: focus.x, y: focus.y, z: focus.z }
      : { lat: loc.lat, lon: loc.lon, y: 0.9 }
    const destDist = focus
      ? Math.max(focus.distance, choreo.distance * 0.92)
      : choreo.distance
    const destTilt = focus ? focus.tilt : choreo.tilt

    cameraRig.flyTo(
      {
        ...destCoords,
        distance: destDist,
        tilt: destTilt,
        yaw: choreo.startYaw,
      },
      {
        duration: isLocalClusterMove ? Math.max(0.85, pace.flyDuration * 0.56) : pace.flyDuration,
        recordHistory: false,
        reducedMotion: reduced,
        onArrive: () => {
          if (mode !== 'world-tour') return
          onLocationReveal?.(loc)
          phase = 'dwelling'
          dwellElapsed = 0
          emitState()
        },
      }
    )
  }

  function startFullTour(startIndex = 0) {
    activeGuide = null
    onHighlightRoad?.(null)
    mode = 'world-tour'
    paused = false
    completed = false
    if (startIndex === 0) {
      visitedIndices = new Set()
    }
    flyToStop(startIndex)
  }

  function pause() {
    if (mode === 'idle' || completed) return
    paused = true
    cameraRig.cancelFlight(false)
    emitState()
  }

  function resume() {
    if (mode === 'idle') return
    if (completed) {
      restartTour()
      return
    }
    paused = false
    if (mode === 'world-tour') {
      if (phase === 'flying') {
        flyToStop(currentIndex)
      } else {
        emitState()
      }
    } else if (activeGuide) {
      flyToGuideWaypoint(activeGuide.waypointIndex)
    }
  }

  function nextStop() {
    if (mode !== 'world-tour') return
    paused = false
    flyToStop(currentIndex + 1)
  }

  function prevStop() {
    if (mode !== 'world-tour') return
    paused = false
    completed = false
    flyToStop(Math.max(0, currentIndex - 1))
  }

  function jumpToChapter(chapterId) {
    const idx = manifest.chapterStartIndices.get(chapterId)
    if (typeof idx !== 'number') return
    activeGuide = null
    onHighlightRoad?.(null)
    mode = 'world-tour'
    paused = false
    completed = false
    flyToStop(idx)
  }

  function skipChapter() {
    if (mode !== 'world-tour') return
    const currentStop = manifest.stops[currentIndex]
    const nextChapterId = (currentStop?.chapter?.id || 1) + 1
    const nextIdx = manifest.chapterStartIndices.get(nextChapterId)
    if (typeof nextIdx === 'number') {
      paused = false
      flyToStop(nextIdx)
    } else {
      // Past final chapter -> complete tour
      flyToStop(manifest.totalStops)
    }
  }

  function restartChapter() {
    if (mode !== 'world-tour') return
    const currentStop = manifest.stops[currentIndex]
    const chId = currentStop?.chapter?.id || 1
    jumpToChapter(chId)
  }

  function restartTour() {
    visitedIndices = new Set()
    startFullTour(0)
  }

  function setPace(nextPaceId) {
    if (!TOUR_PACES[nextPaceId]) return
    paceId = nextPaceId
    dwellDuration = TOUR_PACES[paceId].dwellSeconds
    emitState()
  }

  function flyToGuideWaypoint(wpIdx) {
    if (!activeGuide) return
    const pts = activeGuide.item.path
    if (wpIdx >= pts.length) {
      // Hold gracefully at river mouth / road destination
      activeGuide.waitTimer = -1
      paused = true
      emitState()
      return
    }
    activeGuide.waypointIndex = wpIdx
    const [lon, lat] = pts[wpIdx]
    const reduced = Boolean(getReducedMotion?.())
    const pace = TOUR_PACES[paceId] || TOUR_PACES.standard
    emitState()

    cameraRig.flyTo(
      {
        lat,
        lon,
        distance: activeGuide.kind === 'river' ? 21 : 23,
        tilt: 0.62,
        yaw: activeGuide.kind === 'river' ? -0.18 : 0.16,
      },
      {
        duration: Math.max(1.1, pace.flyDuration * 0.68),
        recordHistory: false,
        reducedMotion: reduced,
        onArrive: () => {
          if (!activeGuide || paused) return
          activeGuide.waitTimer = Math.max(0.55, pace.dwellSeconds * 0.24)
        },
      }
    )
  }

  function followRiver(riverId) {
    const river = WORLD_RIVERS.find((r) => r.id === riverId)
    if (!river) return
    onHighlightRoad?.(null)
    mode = 'river'
    paused = false
    completed = false
    phase = 'idle'
    activeGuide = { kind: 'river', item: river, waypointIndex: 0, waitTimer: 0 }
    flyToGuideWaypoint(0)
  }

  function followRoad(roadId) {
    const road = WORLD_ROADS.find((r) => r.id === roadId)
    if (!road) return
    onHighlightRoad?.(road.id)
    mode = 'road'
    paused = false
    completed = false
    phase = 'idle'
    activeGuide = { kind: 'road', item: road, waypointIndex: 0, waitTimer: 0 }
    flyToGuideWaypoint(0)
  }

  function exitTour(keepCamera = true) {
    mode = 'idle'
    paused = false
    completed = false
    phase = 'idle'
    activeGuide = null
    onHighlightRoad?.(null)
    if (keepCamera) {
      cameraRig.cancelFlight(false)
    }
    emitState()
  }

  function handleManualInterrupt() {
    if (mode !== 'idle' && !paused) {
      // Smoothly pause rather than destroying progress so user can freely explore & resume anytime
      paused = true
      emitState()
    }
  }

  function update(dt) {
    if (paused || completed || mode === 'idle') return

    if (mode === 'world-tour' && phase === 'dwelling') {
      dwellElapsed += dt
      const reduced = Boolean(getReducedMotion?.())
      if (!reduced && dwellDuration > 0) {
        const t = Math.min(1, dwellElapsed / dwellDuration)
        const smooth = t * t * (3 - 2 * t)
        cameraRig.state.yaw = orbitStartYaw + orbitSweepYaw * smooth
      }
      if (dwellElapsed >= dwellDuration) {
        flyToStop(currentIndex + 1)
      }
      return
    }

    if ((mode === 'river' || mode === 'road') && activeGuide && activeGuide.waitTimer > 0) {
      activeGuide.waitTimer -= dt
      if (activeGuide.waitTimer <= 0) {
        activeGuide.waitTimer = 0
        flyToGuideWaypoint(activeGuide.waypointIndex + 1)
      }
    }
  }

  return {
    manifest,
    startFullTour,
    pause,
    resume,
    nextStop,
    prevStop,
    jumpToChapter,
    skipChapter,
    restartChapter,
    restartTour,
    setPace,
    followRiver,
    followRoad,
    exitTour,
    handleManualInterrupt,
    update,
    isActive: () => mode !== 'idle',
    getState: () => ({
      mode,
      active: mode !== 'idle',
      paused,
      completed,
      paceId,
      currentIndex,
      totalStops: manifest.totalStops,
      visitedCount: visitedIndices.size,
      percent: manifest.totalStops > 0 ? Math.round((visitedIndices.size / manifest.totalStops) * 100) : 0,
      chapter: manifest.stops[currentIndex]?.chapter || manifest.chapters[0],
      location: manifest.stops[currentIndex]?.location || null,
      chapters: manifest.chapters,
      guide: activeGuide
        ? {
            kind: activeGuide.kind,
            item: activeGuide.item,
            step: activeGuide.waypointIndex + 1,
            totalSteps: activeGuide.item.path.length,
          }
        : null,
    }),
  }
}
