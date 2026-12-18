// Planar Top-Down Quartermaester-Style Camera Controller — NO GLOBE, NO SPHERICAL ORBIT.
// Full Desktop + Mobile Touch Controls:
// - One-finger drag: smooth planar pan across the Known World
// - Two-finger pinch: smooth zoom across 5 progressive 3D levels
// - Two-finger drag: adjust camera position (pan + subtle close-zoom tilt)
// - Single tap: select castles and locations
// - Double tap: zoom straight into a castle or tapped map coordinates
// - Zero accidental mobile page scroll or Safari rubber-banding

import * as THREE from 'three'
import gsap from 'gsap'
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
const MIN_DIST = 6.2
const MAX_DIST = 210

export function createPlanarCameraRig(camera, domElement, callbacks = {}) {
  const initial = lonLatToXZ(22, 10)
  const state = {
    x: initial.x,
    z: initial.z,
    distance: 186,
    tilt: 0.04,
    yaw: 0,
  }

  const target = { ...state }
  let activeTween = null
  let historyStack = []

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
    s.z = THREE.MathUtils.clamp(s.z, -MAX_Z, MAX_Z)
    s.distance = THREE.MathUtils.clamp(s.distance, MIN_DIST, MAX_DIST)
    const maxAllowedTilt = s.distance > 110 ? 0.24 : s.distance > 45 ? 0.58 : 0.94
    s.tilt = THREE.MathUtils.clamp(s.tilt, 0.02, maxAllowedTilt)
    const maxAllowedYaw = s.distance > 45 ? 0.25 : 1.15
    s.yaw = THREE.MathUtils.clamp(s.yaw, -maxAllowedYaw, maxAllowedYaw)
  }

  function cancelFlight(notify = true) {
    if (activeTween) {
      activeTween.kill()
      activeTween = null
      target.x = state.x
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
    const defaultTilt = endDist < 16 ? 0.78 : endDist < 36 ? 0.54 : endDist < 85 ? 0.22 : 0.04
    const endTilt = dest.tilt ?? defaultTilt
    const endYaw = dest.yaw ?? (endDist > 45 ? 0 : state.yaw * 0.4)

    const destClamped = { x: endX, z: endZ, distance: endDist, tilt: endTilt, yaw: endYaw }
    clampState(destClamped)

    if (reducedMotion || duration <= 0.05) {
      Object.assign(state, destClamped)
      Object.assign(target, destClamped)
      onArrive?.()
      return
    }

    const planarSpan = Math.hypot(destClamped.x - state.x, destClamped.z - state.z)
    const shouldArc = planarSpan > 35 && Math.min(state.distance, destClamped.distance) < 70

    if (shouldArc) {
      const midDist = Math.min(MAX_DIST, Math.max(state.distance, destClamped.distance) + planarSpan * 0.35)
      const tl = gsap.timeline({
        onUpdate: () => {
          target.x = state.x
          target.z = state.z
          target.distance = state.distance
          target.tilt = state.tilt
          target.yaw = state.yaw
        },
        onComplete: () => {
          activeTween = null
          onArrive?.()
        },
      })
      tl.to(state, {
        x: destClamped.x,
        z: destClamped.z,
        tilt: destClamped.tilt,
        yaw: destClamped.yaw,
        duration,
        ease: 'power2.inOut',
      }, 0)
      tl.to(state, {
        distance: midDist,
        duration: duration * 0.42,
        ease: 'power2.out',
      }, 0)
      tl.to(state, {
        distance: destClamped.distance,
        duration: duration * 0.58,
        ease: 'power3.inOut',
      }, duration * 0.42)
      activeTween = tl
    } else {
      activeTween = gsap.to(state, {
        ...destClamped,
        duration: Math.max(0.65, duration),
        ease: 'power3.inOut',
        onUpdate: () => {
          target.x = state.x
          target.z = state.z
          target.distance = state.distance
          target.tilt = state.tilt
          target.yaw = state.yaw
        },
        onComplete: () => {
          activeTween = null
          onArrive?.()
        },
      })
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
      startSingleDrag(e.clientX, e.clientY, e.button === 2 || e.shiftKey)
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
          target.yaw = dragStart.yaw - dx * 0.0045
          target.tilt = dragStart.tilt + dy * 0.0045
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

    // Smooth handoff: if 1 finger remains after a 2-finger pinch/drag, re-anchor single pan cleanly
    if (pointers.size === 1) {
      twoFingerStart = null
      const rem = Array.from(pointers.values())[0]
      startSingleDrag(rem.x, rem.y, false)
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

  domElement.addEventListener('pointerdown', onPointerDown)
  domElement.addEventListener('pointermove', onPointerMove)
  domElement.addEventListener('pointerup', onPointerUp)
  domElement.addEventListener('pointercancel', onPointerUp)
  domElement.addEventListener('touchmove', onTouchMoveGuard, { passive: false })
  domElement.addEventListener('wheel', onWheel, { passive: false })
  domElement.addEventListener('contextmenu', onContextMenu)

  const focusPoint = new THREE.Vector3()

  function update(dt, surfaceY = 0.6, reducedMotion = false) {
    if (!activeTween) {
      const damp = reducedMotion ? 1 : 1 - Math.exp(-9.5 * dt)
      state.x += (target.x - state.x) * damp
      state.z += (target.z - state.z) * damp
      state.distance += (target.distance - state.distance) * damp
      state.tilt += (target.tilt - state.tilt) * damp
      state.yaw += (target.yaw - state.yaw) * damp
      clampState(state)
    }

    focusPoint.set(state.x, surfaceY, state.z)

    const camHeight = Math.cos(state.tilt) * state.distance
    const camBack = Math.sin(state.tilt) * state.distance
    const offsetX = Math.sin(state.yaw) * camBack
    const offsetZ = Math.cos(state.yaw) * camBack

    camera.position.set(state.x + offsetX, surfaceY + camHeight, state.z + offsetZ)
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
    cancelFlight,
    update,
    dispose,
  }
}
