// Planar Top-Down Quartermaester-Style Camera Controller — NO GLOBE, NO SPHERICAL ORBIT.
// Full Desktop + Mobile Touch Controls:
// - One-finger drag: smooth planar pan across the Known World
// - Two-finger pinch: smooth zoom across 5 progressive 3D levels
// - Two-finger drag: adjust camera position (pan + subtle close-zoom tilt)
// - Single tap: select castles and locations
// - Double tap: zoom straight into a castle or tapped map coordinates
// - Zero accidental mobile page scroll or Safari rubber-banding

import * as THREE from 'three'
import { WORLD_WIDTH, WORLD_DEPTH, lonLatToXZ, xzToLonLat } from '../data/knownWorldGeography'

export function getZoomLevelMeta(distance) {
  if (distance > 125) return { level: 1, name: 'KNOWN WORLD', label: 'The Entire Known World' }
  if (distance > 65) return { level: 2, name: 'CONTINENTS', label: 'Continents & Mountain Relief' }
  if (distance > 32) return { level: 3, name: 'REGIONS', label: 'Regions, Forests & Roads' }
  if (distance > 15) return { level: 4, name: 'CASTLES & CITIES', label: 'Architectural Emergence' }
  return { level: 5, name: 'CLOSE EXPLORATION', label: 'Close Citadel Inspection' }
}

const MAX_X = WORLD_WIDTH * 0.48
const MAX_Z = WORLD_DEPTH * 0.48
const MIN_DIST = 4.6
const MAX_DIST = 210

export function createPlanarCameraRig(camera, domElement, callbacks = {}) {
  const initial = lonLatToXZ(22, 10)
  const state = {
    x: initial.x,
    y: 0.6,
    z: initial.z,
    distance: 186,
    tilt: 0.04,
    yaw: 0,
  }

  const target = { ...state }
  let activeFlight = null // { start, end, startTime, durationMs, midDist, shouldArc, onArrive }
  let historyStack = []
  let architecturalOrbit = false
  let explore360Mode = false

  // Multi-touch & pointer gesture state
  const pointers = new Map()
  let dragStart = null
  let totalDragDist = 0
  let twoFingerStart = null // { dist, cx, cy, distance, targetX, targetZ, tilt }
  let isTiltDrag = false
  let lastTapTime = 0
  let lastTapX = 0
  let lastTapY = 0
  let hadMultiTouch = false

  function clampState(s) {
    s.x = THREE.MathUtils.clamp(s.x, -MAX_X, MAX_X)
    s.y = THREE.MathUtils.clamp(typeof s.y === 'number' ? s.y : 0.6, 0.1, 14.0)
    s.z = THREE.MathUtils.clamp(s.z, -MAX_Z, MAX_Z)
    s.distance = THREE.MathUtils.clamp(s.distance, MIN_DIST, MAX_DIST)
    // Vertical orbit from aerial overview (0.04) down to dramatic low-angle architectural view (1.18)
    const maxAllowedTilt = s.distance > 125 ? 0.32 : s.distance > 68 ? 0.78 : 1.18
    s.tilt = THREE.MathUtils.clamp(s.tilt, 0.04, maxAllowedTilt)
    // Full unrestricted 360-degree horizontal orbit anywhere below full-world altitude!
    if (s.distance > 135) {
      s.yaw = THREE.MathUtils.clamp(s.yaw, -0.35, 0.35)
    }
  }

  function setExplore360Mode(active) {
    explore360Mode = Boolean(active)
    if (explore360Mode) {
      if (target.distance > 42) target.distance = 14.5
      if (target.tilt < 0.62) target.tilt = 0.84
      clampState(target)
    }
  }

  function isExplore360Mode() {
    return explore360Mode
  }

  function setArchitecturalOrbit(active) {
    architecturalOrbit = Boolean(active)
    if (architecturalOrbit) {
      explore360Mode = true
      if (target.distance > 28) target.distance = 12.5
      if (target.tilt < 0.68) target.tilt = 0.86
      clampState(target)
    }
  }

  function isArchitecturalOrbitActive() {
    return architecturalOrbit
  }

  function cancelFlight(notify = true) {
    if (notify) architecturalOrbit = false
    if (activeFlight) {
      activeFlight = null
      target.x = state.x
      target.y = state.y
      target.z = state.z
      target.distance = state.distance
      target.tilt = state.tilt
      target.yaw = state.yaw
      if (notify) callbacks.onManualInterrupt?.()
    }
  }

  function pushHistory() {
    historyStack.push({ ...target })
    if (historyStack.length > 14) historyStack.shift()
  }

  function flyTo(dest, options = {}) {
    const { duration = 2.0, recordHistory = true, onArrive = null, reducedMotion = false } = options
    if (recordHistory) pushHistory()
    cancelFlight(false)

    let endX = dest.x ?? target.x
    let endZ = dest.z ?? target.z
    if (typeof dest.lat === 'number' && typeof dest.lon === 'number') {
      const xz = lonLatToXZ(dest.lon, dest.lat)
      endX = xz.x
      endZ = xz.z
    }

    const endDist = THREE.MathUtils.clamp(dest.distance ?? target.distance, MIN_DIST, MAX_DIST)
    const endY = typeof dest.y === 'number' ? dest.y : endDist > 60 ? 0.6 : target.y
    const defaultTilt = endDist < 16 ? 0.78 : endDist < 36 ? 0.54 : endDist < 85 ? 0.22 : 0.04
    const endTilt = dest.tilt ?? defaultTilt
    const endYaw = dest.yaw ?? (endDist > 45 ? 0 : state.yaw * 0.4)

    const destClamped = { x: endX, y: endY, z: endZ, distance: endDist, tilt: endTilt, yaw: endYaw }
    clampState(destClamped)

    if (reducedMotion || duration <= 0.05) {
      Object.assign(state, destClamped)
      Object.assign(target, destClamped)
      onArrive?.()
      return
    }

    const planarSpan = Math.hypot(destClamped.x - state.x, destClamped.z - state.z)
    const shouldArc = planarSpan > 26 && Math.min(state.distance, destClamped.distance) < 80
    const midDist = shouldArc
      ? Math.min(MAX_DIST, Math.max(state.distance, destClamped.distance) + planarSpan * 0.36)
      : destClamped.distance

    activeFlight = {
      start: { ...state },
      end: destClamped,
      startTime: performance.now(),
      durationMs: Math.max(600, duration * 1000),
      shouldArc,
      midDist,
      onArrive,
    }
  }

  function returnToPrevious(reducedMotion = false) {
    const prev = historyStack.pop()
    if (prev) {
      flyTo(prev, { duration: 1.35, recordHistory: false, reducedMotion })
      return true
    }
    return false
  }

  function zoomBy(factor) {
    cancelFlight()
    target.distance = THREE.MathUtils.clamp(target.distance * factor, MIN_DIST, MAX_DIST)
    if (target.distance > 95) {
      target.tilt = Math.min(target.tilt, 0.14)
      target.yaw *= 0.65
    } else if (target.distance < 24 && target.tilt < 0.48) {
      target.tilt = Math.min(0.62, target.tilt + 0.08)
    }
    clampState(target)
  }

  function adjustTilt(delta) {
    cancelFlight()
    target.tilt += delta
    clampState(target)
  }

  function adjustYaw(delta) {
    cancelFlight()
    target.yaw += delta
    clampState(target)
  }

  function resetCamera(reducedMotion = false) {
    flyTo(
      { lat: 10, lon: 22, distance: 182, tilt: 0.04, yaw: 0 },
      { duration: 1.4, recordHistory: true, reducedMotion }
    )
  }

  function resetNorth() {
    cancelFlight()
    target.yaw = 0
    target.tilt = target.distance < 28 ? 0.52 : 0.04
    clampState(target)
  }

  function nudgeCinematicTarget(patch = {}) {
    if (activeFlight) return
    if (typeof patch.x === 'number') target.x = patch.x
    if (typeof patch.y === 'number') target.y = patch.y
    if (typeof patch.z === 'number') target.z = patch.z
    if (typeof patch.distance === 'number') target.distance = patch.distance
    if (typeof patch.tilt === 'number') target.tilt = patch.tilt
    if (typeof patch.yaw === 'number') target.yaw = patch.yaw
    clampState(target)
  }

  function isFlying() {
    return Boolean(activeFlight)
  }

  // --- Full Desktop + Multi-Touch Controls ---
  function startSingleDrag(clientX, clientY, isTilt = false) {
    isTiltDrag = isTilt
    dragStart = {
      x: clientX,
      y: clientY,
      targetX: target.x,
      targetZ: target.z,
      tilt: target.tilt,
      yaw: target.yaw,
    }
  }

  function startTwoFingerGesture() {
    const pts = Array.from(pointers.values())
    if (pts.length < 2) return
    const dist = Math.max(12, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y))
    const cx = (pts[0].x + pts[1].x) * 0.5
    const cy = (pts[0].y + pts[1].y) * 0.5
    twoFingerStart = {
      dist,
      cx,
      cy,
      distance: target.distance,
      targetX: target.x,
      targetZ: target.z,
      tilt: target.tilt,
    }
    dragStart = null
    hadMultiTouch = true
  }

  function onPointerDown(e) {
    if (e.pointerType === 'touch') {
      e.preventDefault()
    }
    domElement.setPointerCapture?.(e.pointerId)
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })

    if (pointers.size === 1) {
      hadMultiTouch = false
      totalDragDist = 0
      // In 360° Explore Mode: Left-drag / 1-finger drag ORBITS 360°; Right-drag / Shift+drag PANS!
      // In Atlas Pan Mode: Left-drag / 1-finger drag PANS; Right-drag / Shift+drag ORBITS 360°!
      const isSecondaryPanOrOrbit = e.button === 2 || e.button === 1 || e.shiftKey
      const shouldOrbit = explore360Mode ? !isSecondaryPanOrOrbit : isSecondaryPanOrOrbit
      startSingleDrag(e.clientX, e.clientY, shouldOrbit)
    } else if (pointers.size === 2) {
      cancelFlight()
      startTwoFingerGesture()
    }
  }

  function onPointerMove(e) {
    if (!pointers.has(e.pointerId)) return
    if (e.pointerType === 'touch') {
      e.preventDefault()
    }
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })

    // Two-finger simultaneous pinch-to-zoom + two-finger drag (pan + subtle vertical tilt)
    if (pointers.size >= 2 && twoFingerStart) {
      const pts = Array.from(pointers.values())
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)
      const cx = (pts[0].x + pts[1].x) * 0.5
      const cy = (pts[0].y + pts[1].y) * 0.5
      const dcx = cx - twoFingerStart.cx
      const dcy = cy - twoFingerStart.cy

      if (dist > 12) {
        const ratio = twoFingerStart.dist / dist
        target.distance = THREE.MathUtils.clamp(twoFingerStart.distance * ratio, MIN_DIST, MAX_DIST)
      }

      // Two-finger drag adjusts camera planar position smoothly; gentle tilt when zoomed in
      const unitsPerPx = (target.distance * 0.65) / Math.max(360, domElement.clientHeight)
      const cosY = Math.cos(state.yaw)
      const sinY = Math.sin(state.yaw)
      target.x = twoFingerStart.targetX + (-dcx * cosY - dcy * sinY) * unitsPerPx
      target.z = twoFingerStart.targetZ + (dcx * sinY - dcy * cosY) * unitsPerPx

      // If fingers drag mostly vertically without extreme pinch change, nudge perspective tilt
      const pinchDelta = Math.abs(dist - twoFingerStart.dist)
      if (pinchDelta < 26 && Math.abs(dcy) > 12 && target.distance < 95) {
        target.tilt = twoFingerStart.tilt - dcy * 0.0026
      }

      clampState(target)
      callbacks.onUserInteract?.()
      return
    }

    if (dragStart) {
      const dx = e.clientX - dragStart.x
      const dy = e.clientY - dragStart.y
      totalDragDist = Math.max(totalDragDist, Math.hypot(dx, dy))

      const deadzone = e.pointerType === 'touch' ? 7 : 4
      if (totalDragDist > deadzone) {
        cancelFlight()
        callbacks.onUserInteract?.()
        if (isTiltDrag) {
          // Smooth 360-degree horizontal & vertical orbital rotation around focused landmark
          const rotSpeed = e.pointerType === 'touch' ? 0.0068 : 0.0056
          target.yaw = dragStart.yaw - dx * rotSpeed
          target.tilt = dragStart.tilt + dy * (rotSpeed * 0.85)
          clampState(target)
        } else {
          const unitsPerPx = (target.distance * 0.68) / Math.max(360, domElement.clientHeight)
          const cosY = Math.cos(state.yaw)
          const sinY = Math.sin(state.yaw)
          const moveX = (-dx * cosY - dy * sinY) * unitsPerPx
          const moveZ = (dx * sinY - dy * cosY) * unitsPerPx
          target.x = dragStart.targetX + moveX
          target.z = dragStart.targetZ + moveZ
          clampState(target)
        }
      }
    }
  }

  function onPointerUp(e) {
    const tapTolerance = e.pointerType === 'touch' ? 12 : 6
    const wasTap =
      !hadMultiTouch &&
      pointers.size === 1 &&
      totalDragDist < tapTolerance &&
      (e.button === 0 || e.pointerType === 'touch')

    pointers.delete(e.pointerId)

    // Smooth handoff: if 1 finger remains after a 2-finger pinch/drag, re-anchor cleanly
    if (pointers.size === 1) {
      twoFingerStart = null
      const rem = Array.from(pointers.values())[0]
      startSingleDrag(rem.x, rem.y, explore360Mode)
      return
    }

    if (pointers.size === 0) {
      dragStart = null
      twoFingerStart = null
      isTiltDrag = false

      if (wasTap) {
        const now = performance.now()
        const isDoubleTap =
          now - lastTapTime < 310 &&
          Math.hypot(e.clientX - lastTapX, e.clientY - lastTapY) < 34

        if (isDoubleTap) {
          lastTapTime = 0
          callbacks.onDoubleTap?.(e.clientX, e.clientY)
        } else {
          lastTapTime = now
          lastTapX = e.clientX
          lastTapY = e.clientY
          callbacks.onTap?.(e.clientX, e.clientY)
        }
      }
    }
  }

  function onWheel(e) {
    e.preventDefault()
    cancelFlight()
    callbacks.onUserInteract?.()
    const factor = Math.sign(e.deltaY) > 0 ? 1.15 : 0.87
    zoomBy(factor)
  }

  // Non-passive touchmove prevents accidental iOS Safari / Android Chrome page scroll & pull-to-refresh
  function onTouchMoveGuard(e) {
    e.preventDefault()
  }

  function onContextMenu(e) {
    e.preventDefault()
  }

  // Accessible Desktop Keyboard Controls (WASD / Arrows pan, Q/E 360° rotate, +/- zoom, R reset north)
  function onKeyDown(e) {
    const tag = e.target?.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) {
      return
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return

    const step = Math.max(0.8, target.distance * 0.085)
    const cosY = Math.cos(state.yaw)
    const sinY = Math.sin(state.yaw)
    let handled = true

    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        cancelFlight()
        target.x -= sinY * step
        target.z -= cosY * step
        break
      case 'ArrowDown':
      case 's':
      case 'S':
        cancelFlight()
        target.x += sinY * step
        target.z += cosY * step
        break
      case 'ArrowLeft':
      case 'a':
      case 'A':
        cancelFlight()
        target.x -= cosY * step
        target.z += sinY * step
        break
      case 'ArrowRight':
      case 'd':
      case 'D':
        cancelFlight()
        target.x += cosY * step
        target.z -= sinY * step
        break
      case 'q':
      case 'Q':
        adjustYaw(-0.18)
        break
      case 'e':
      case 'E':
        adjustYaw(0.18)
        break
      case '+':
      case '=':
        zoomBy(0.84)
        break
      case '-':
      case '_':
        zoomBy(1.18)
        break
      case 'r':
      case 'R':
        resetNorth()
        break
      default:
        handled = false
    }

    if (handled) {
      e.preventDefault()
      clampState(target)
      callbacks.onUserInteract?.()
    }
  }

  domElement.addEventListener('pointerdown', onPointerDown)
  domElement.addEventListener('pointermove', onPointerMove)
  domElement.addEventListener('pointerup', onPointerUp)
  domElement.addEventListener('pointercancel', onPointerUp)
  domElement.addEventListener('touchmove', onTouchMoveGuard, { passive: false })
  domElement.addEventListener('wheel', onWheel, { passive: false })
  domElement.addEventListener('contextmenu', onContextMenu)
  window.addEventListener('keydown', onKeyDown)

  const focusPoint = new THREE.Vector3()

  function update(dt, desiredFocusY = 0.6, reducedMotion = false, sampleGroundAtXZ = null) {
    if (activeFlight) {
      const f = activeFlight
      const rawT = Math.min(1, Math.max(0, (performance.now() - f.startTime) / f.durationMs))
      // Smooth cubic ease-in-out with natural acceleration & deceleration
      const ease = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2

      state.x = THREE.MathUtils.lerp(f.start.x, f.end.x, ease)
      state.y = THREE.MathUtils.lerp(f.start.y, f.end.y, ease)
      state.z = THREE.MathUtils.lerp(f.start.z, f.end.z, ease)
      state.tilt = THREE.MathUtils.lerp(f.start.tilt, f.end.tilt, ease)
      state.yaw = THREE.MathUtils.lerp(f.start.yaw, f.end.yaw, ease)

      if (f.shouldArc) {
        // High-altitude parabolic travel arc across distant regions, then smooth descent
        const baseD = THREE.MathUtils.lerp(f.start.distance, f.end.distance, ease)
        const arcLift = Math.max(0, f.midDist - Math.max(f.start.distance, f.end.distance) * 0.85)
        state.distance = Math.min(MAX_DIST, baseD + Math.sin(rawT * Math.PI) * arcLift)
      } else {
        state.distance = THREE.MathUtils.lerp(f.start.distance, f.end.distance, ease)
      }

      clampState(state)
      Object.assign(target, state)

      if (rawT >= 1) {
        const arriveCb = f.onArrive
        activeFlight = null
        arriveCb?.()
      }
    } else {
      if (architecturalOrbit) {
        if (target.distance > 58 || reducedMotion) {
          architecturalOrbit = false
        } else {
          target.yaw += dt * 0.24
        }
      }
      target.y = THREE.MathUtils.clamp(desiredFocusY, 0.1, 14.0)
      const damp = reducedMotion ? 1 : 1 - Math.exp(-9.5 * dt)
      state.x += (target.x - state.x) * damp
      state.y += (target.y - state.y) * damp
      state.z += (target.z - state.z) * damp
      state.distance += (target.distance - state.distance) * damp
      state.tilt += (target.tilt - state.tilt) * damp
      state.yaw += (target.yaw - state.yaw) * damp
      clampState(state)
    }

    focusPoint.set(state.x, state.y, state.z)

    const camHeight = Math.cos(state.tilt) * state.distance
    const camBack = Math.sin(state.tilt) * state.distance
    const offsetX = Math.sin(state.yaw) * camBack
    const offsetZ = Math.cos(state.yaw) * camBack

    const camX = state.x + offsetX
    const camZ = state.z + offsetZ
    let camY = state.y + camHeight

    // Terrain & structure floor collision prevention so camera never clips underground or through cliffs
    const groundAtCam = typeof sampleGroundAtXZ === 'function' ? sampleGroundAtXZ(camX, camZ) : 0.2
    const safeMinY = Math.max(groundAtCam + 0.72, 0.85)
    if (camY < safeMinY) {
      camY = safeMinY
    }

    camera.position.set(camX, camY, camZ)
    camera.up.set(0, 1, 0)
    camera.lookAt(focusPoint)

    const { lat, lon } = xzToLonLat(state.x, state.z)
    return { ...state, lat, lon }
  }

  function dispose() {
    cancelFlight(false)
    domElement.removeEventListener('pointerdown', onPointerDown)
    domElement.removeEventListener('pointermove', onPointerMove)
    domElement.removeEventListener('pointerup', onPointerUp)
    domElement.removeEventListener('pointercancel', onPointerUp)
    domElement.removeEventListener('touchmove', onTouchMoveGuard)
    domElement.removeEventListener('wheel', onWheel)
    domElement.removeEventListener('contextmenu', onContextMenu)
    window.removeEventListener('keydown', onKeyDown)
  }

  return {
    state,
    flyTo,
    returnToPrevious,
    zoomBy,
    adjustTilt,
    adjustYaw,
    resetCamera,
    resetNorth,
    nudgeCinematicTarget,
    isFlying,
    cancelFlight,
    setExplore360Mode,
    isExplore360Mode,
    setArchitecturalOrbit,
    isArchitecturalOrbitActive,
    update,
    dispose,
  }
}
