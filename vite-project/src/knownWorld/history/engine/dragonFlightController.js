// Authoritative Weighted 3D Dragon Flight Physics & Behavior Controller
// Eliminates fluttering, phase-multiplication snapping, Euler flips & loop teleports.
// Features:
// - Strictly delta-time-integrated phases (wingPhase, glideCycle, pathT) — identical at 30/60/120 FPS
// - 6 smoothly blended flight behaviors: CRUISING, TURNING, DIVING, ATTACKING, CLIMBING, HOVERING
// - Asymmetric heavy wing stroke (powerful downstroke, weighted recovery, delayed outer wingtip)
// - Extended gliding intervals between beats, swept-back wing folding during dives
// - Quaternion-slerped body orientation with aerodynamic banking, torso heave & delayed tail follow-through
// - Smooth C2-continuous closed flight loops (zero teleportation or curvature spikes)

import * as THREE from 'three'
import { xzToLonLat } from '../../data/knownWorldGeography.js'
import { sampleSurfaceY } from '../../engine/heightmapGenerator.js'

export const DRAGON_BEHAVIORS = {
  CRUISING: 'CRUISING',
  TURNING: 'TURNING',
  DIVING: 'DIVING',
  ATTACKING: 'ATTACKING',
  CLIMBING: 'CLIMBING',
  HOVERING: 'HOVERING',
}

function dampVal(current, target, lambda, dt) {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt))
}

// Asymmetric heavy reptile wing stroke curve:
// Downstroke is forceful and decisive; upstroke is slower and weighted against air resistance.
function heavyWingStroke(phase) {
  const s = Math.sin(phase)
  const c = Math.cos(phase)
  // Second harmonic sharpens the downstroke power and softens top-of-stroke recovery
  return s + 0.22 * Math.sin(phase * 2 - 0.55) - 0.08 * c
}

// Build a smooth closed C2-continuous flight path between two points or around a single stronghold.
// Guarantees zero endpoint teleportation and smooth turning radii everywhere.
export function buildSmoothDragonLoop(vA, vB, baseLift = 4.6, orbitRadius = 4.2, lateralSign = 1, isDuel = false) {
  const span = vA.distanceTo(vB)
  const pts = []

  if (span < 1.2) {
    // Wide graceful elliptical / figure-oval patrol or duel circuit around stronghold
    const rx = orbitRadius * (isDuel ? 1.35 : 1.2)
    const rz = orbitRadius * (isDuel ? 1.05 : 0.92)
    const count = 12
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 * lateralSign
      const wobble = isDuel ? Math.sin(ang * 2) * 0.75 : Math.sin(ang * 2) * 0.35
      pts.push(
        new THREE.Vector3(
          vA.x + Math.cos(ang) * (rx + wobble),
          baseLift + Math.sin(ang) * (isDuel ? 0.9 : 0.35),
          vA.z + Math.sin(ang) * (rz - wobble * 0.4)
        )
      )
    }
    return new THREE.CatmullRomCurve3(pts, true, 'centripetal', 0.5)
  }

  // Long-range flight corridor: smooth wide racetrack loop connecting origin -> target -> wide return arc
  const dir = vB.clone().sub(vA)
  const dirNorm = dir.clone().normalize()
  const perp = new THREE.Vector3(-dirNorm.z, 0, dirNorm.x)
  const halfWidth = Math.min(7.5, Math.max(3.2, span * 0.22)) * lateralSign
  const overshoot = Math.min(3.5, Math.max(1.8, span * 0.14))

  const p0 = vA.clone().addScaledVector(perp, halfWidth * 0.55)
  const p1 = vA.clone().lerp(vB, 0.35).addScaledVector(perp, halfWidth)
  const p2 = vA.clone().lerp(vB, 0.75).addScaledVector(perp, halfWidth * 0.85)
  const p3 = vB.clone().addScaledVector(dirNorm, overshoot).addScaledVector(perp, halfWidth * 0.12)
  const p4 = vB.clone().addScaledVector(dirNorm, overshoot * 0.4).addScaledVector(perp, -halfWidth * 0.75)
  const p5 = vA.clone().lerp(vB, 0.65).addScaledVector(perp, -halfWidth)
  const p6 = vA.clone().lerp(vB, 0.25).addScaledVector(perp, -halfWidth * 0.85)
  const p7 = vA.clone().addScaledVector(dirNorm, -overshoot * 0.65).addScaledVector(perp, -halfWidth * 0.15)

  for (const p of [p0, p1, p2, p3, p4, p5, p6, p7]) {
    p.y = baseLift
    pts.push(p)
  }
  return new THREE.CatmullRomCurve3(pts, true, 'centripetal', 0.5)
}

export function buildArticulatedDragonRig(cfg) {
  const root = new THREE.Group()
  const scale = (cfg.scale || 1.15) * 0.92
  root.scale.setScalar(scale)

  // Inner body group allows gentle torso heave & pitch relative to root flight orientation
  const bodyGroup = new THREE.Group()
  root.add(bodyGroup)

  const bodyMat = new THREE.MeshStandardMaterial({
    color: cfg.bodyColor || '#19171a',
    roughness: 0.44,
    metalness: 0.28,
  })
  const wingMat = new THREE.MeshStandardMaterial({
    color: cfg.wingColor || '#8b1d1d',
    roughness: 0.56,
    metalness: 0.14,
    side: THREE.DoubleSide,
  })
  const ridgeMat = new THREE.MeshStandardMaterial({
    color: cfg.wingColor || '#b45309',
    roughness: 0.46,
    metalness: 0.34,
  })

  // Heavy muscular chest + tapered hindquarters
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.27, 8, 7), bodyMat)
  chest.scale.set(0.86, 0.76, 1.48)
  chest.position.set(0, 0.02, 0.14)
  bodyGroup.add(chest)

  const body = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.38, 7), bodyMat)
  body.rotation.x = Math.PI / 2
  body.position.set(0, 0, -0.06)
  bodyGroup.add(body)

  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.14, 1.05), ridgeMat)
  spine.position.set(0, 0.16, -0.04)
  bodyGroup.add(spine)

  // Articulated neck + separate head pivot for natural look-ahead & dive posture
  const neckPivot = new THREE.Group()
  neckPivot.position.set(0, 0.07, 0.56)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.145, 0.82, 6), bodyMat)
  neck.rotation.x = Math.PI / 2.25
  neck.position.set(0, 0.08, 0.36)
  neckPivot.add(neck)

  const headPivot = new THREE.Group()
  headPivot.position.set(0, 0.17, 0.76)
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.125, 0.48, 5), bodyMat)
  head.rotation.x = Math.PI / 2
  headPivot.add(head)

  const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.25, 4), ridgeMat)
  hornL.position.set(0.075, 0.09, -0.14)
  hornL.rotation.set(-0.6, 0, -0.28)
  const hornR = hornL.clone()
  hornR.position.x = -0.075
  hornR.rotation.z = 0.28
  headPivot.add(hornL, hornR)
  neckPivot.add(headPivot)
  bodyGroup.add(neckPivot)

  // Two-segment articulated tail for delayed sinusoidal follow-through
  const tailPivot = new THREE.Group()
  tailPivot.position.set(0, 0.01, -0.64)
  const tailBase = new THREE.Mesh(new THREE.ConeGeometry(0.115, 1.18, 5), bodyMat)
  tailBase.rotation.x = -Math.PI / 2
  tailBase.position.set(0, 0, -0.54)
  tailPivot.add(tailBase)

  const tailTipPivot = new THREE.Group()
  tailTipPivot.position.set(0, 0, -1.06)
  const tailTip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.9, 5), bodyMat)
  tailTip.rotation.x = -Math.PI / 2
  tailTip.position.set(0, 0, -0.4)
  tailTipPivot.add(tailTip)
  tailPivot.add(tailTipPivot)
  bodyGroup.add(tailPivot)

  // Sculpted shoulder mounts + 2-segment articulated leathery wings (physically anchored to torso)
  const innerShape = new THREE.Shape()
  innerShape.moveTo(0, 0.14)
  innerShape.lineTo(0.92, 0.36)
  innerShape.lineTo(0.84, -0.48)
  innerShape.lineTo(0.28, -0.36)
  innerShape.lineTo(0, -0.32)
  innerShape.closePath()
  const innerGeo = new THREE.ShapeGeometry(innerShape)
  innerGeo.rotateX(-Math.PI / 2)

  const outerShape = new THREE.Shape()
  outerShape.moveTo(0, 0.28)
  outerShape.lineTo(1.16, 0.42)
  outerShape.lineTo(0.92, -0.18)
  outerShape.lineTo(0.45, -0.46)
  outerShape.lineTo(0, -0.44)
  outerShape.closePath()
  const outerGeo = new THREE.ShapeGeometry(outerShape)
  outerGeo.rotateX(-Math.PI / 2)

  // Leading-edge wing spar bone visually anchors shoulder -> elbow -> wingtip
  const innerSparGeo = new THREE.CylinderGeometry(0.028, 0.042, 0.94, 5)
  innerSparGeo.rotateZ(-Math.PI / 2)
  innerSparGeo.translate(0.46, 0.02, 0.12)

  const outerSparGeo = new THREE.CylinderGeometry(0.016, 0.028, 1.12, 5)
  outerSparGeo.rotateZ(-Math.PI / 2)
  outerSparGeo.translate(0.55, 0.02, 0.14)

  const leftInnerPivot = new THREE.Group()
  leftInnerPivot.position.set(0.14, 0.09, 0.18)
  leftInnerPivot.add(new THREE.Mesh(innerGeo, wingMat), new THREE.Mesh(innerSparGeo, bodyMat))
  const leftOuterPivot = new THREE.Group()
  leftOuterPivot.position.set(0.86, 0, -0.04)
  leftOuterPivot.add(new THREE.Mesh(outerGeo, wingMat), new THREE.Mesh(outerSparGeo, bodyMat))
  leftInnerPivot.add(leftOuterPivot)
  bodyGroup.add(leftInnerPivot)

  const rightInnerPivot = new THREE.Group()
  rightInnerPivot.position.set(-0.14, 0.09, 0.18)
  const rightInnerWing = new THREE.Mesh(innerGeo, wingMat)
  rightInnerWing.scale.x = -1
  const rightInnerSpar = new THREE.Mesh(innerSparGeo, bodyMat)
  rightInnerSpar.scale.x = -1
  rightInnerPivot.add(rightInnerWing, rightInnerSpar)
  const rightOuterPivot = new THREE.Group()
  rightOuterPivot.position.set(-0.86, 0, -0.04)
  const rightOuterWing = new THREE.Mesh(outerGeo, wingMat)
  rightOuterWing.scale.x = -1
  const rightOuterSpar = new THREE.Mesh(outerSparGeo, bodyMat)
  rightOuterSpar.scale.x = -1
  rightOuterPivot.add(rightOuterWing, rightOuterSpar)
  rightInnerPivot.add(rightOuterPivot)
  bodyGroup.add(rightInnerPivot)

  // Smooth volumetric fire/ice breath cone attached to head pivot
  let breathMesh = null
  if (cfg.breathColor) {
    const breathGeo = new THREE.ConeGeometry(0.44, 3.0, 10, 1, true)
    breathGeo.rotateX(-Math.PI / 2)
    breathGeo.translate(0, 0, 1.55)
    const breathMat = new THREE.MeshBasicMaterial({
      color: cfg.breathColor,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    breathMesh = new THREE.Mesh(breathGeo, breathMat)
    breathMesh.position.set(0, -0.02, 0.24)
    breathMesh.visible = false
    headPivot.add(breathMesh)
  }

  return {
    root,
    bodyGroup,
    neckPivot,
    headPivot,
    tailPivot,
    tailTipPivot,
    leftInnerPivot,
    leftOuterPivot,
    rightInnerPivot,
    rightOuterPivot,
    breathMesh,
    breathColor: cfg.breathColor || '#ff6b1a',
  }
}

export function createDragonFlightActor({
  cfg,
  curve,
  index = 0,
  baseAlt = 4.4,
  canDive = false,
  isDuel = false,
  isRoyalCircle = false,
}) {
  const rig = buildArticulatedDragonRig(cfg)
  const curveLen = Math.max(8, curve.getLength())
  // Heavy, majestic world-unit travel speed (~2.4 to 3.4 world units/sec depending on size)
  const sizeWeight = THREE.MathUtils.clamp(cfg.scale || 1.15, 0.85, 1.55)
  const cruiseWorldSpeed = 3.15 / Math.pow(sizeWeight, 0.22)
  const basePathSpeed = cruiseWorldSpeed / curveLen

  // Larger dragons (Balerion, Vhagar) have slower, heavier wingbeats (~2.0 rad/s) than nimble Caraxes (~2.7 rad/s)
  const baseWingFreq = 2.65 / Math.pow(sizeWeight, 0.28)

  // Authoritative incremental state (NEVER multiplied by raw wall-clock timeSec!)
  const state = {
    pathT: (index * 0.37) % 1,
    wingPhase: index * 2.1,
    glideCycle: index * 1.4,
    tailPhase: index * 1.7,
    breathLevel: 0,
    behavior: DRAGON_BEHAVIORS.CRUISING,

    // Smoothly damped flight variables (zero snapping)
    currentSpeed: basePathSpeed,
    currentWingFreq: baseWingFreq,
    wingAmp: 0.44,
    wingFold: 0, // 0 = full spread, 1 = swept back for dive
    wingSweep: 0, // Y-axis sweep back during dives/glides
    glideBlend: 0, // 0 = flapping, 1 = gliding
    bankAngle: 0,
    pitchAngle: 0,
    altOffset: 0,
    prevY: baseAlt,
    initialized: false,

    // Smoothed world position & orientation for rock-solid camera tracking
    smoothPos: new THREE.Vector3(),
    forwardDir: new THREE.Vector3(0, 0, 1),
  }

  // Reusable math scratch objects (zero per-frame GC allocations!)
  const tmpPrev = new THREE.Vector3()
  const tmpPos = new THREE.Vector3()
  const tmpNext = new THREE.Vector3()
  const tmpTan1 = new THREE.Vector3()
  const tmpTan2 = new THREE.Vector3()
  const lookMat = new THREE.Matrix4()
  const targetQuat = new THREE.Quaternion()
  const bankQuat = new THREE.Quaternion()
  const zAxis = new THREE.Vector3(0, 0, 1)
  const upVec = new THREE.Vector3(0, 1, 0)

  function update(dt, dispScale, sceneProgress, isConcluding, reducedMotion) {
    // Strictly clamp animation dt to prevent giant post-tab-switch or low-FPS jumps
    const animDt = Math.min(0.05, Math.max(0.001, dt))

    // 1. Determine desired flight behavior smoothly from scene chronology & curvature
    const inDiveApproach = canDive && !isConcluding && sceneProgress >= 0.26 && sceneProgress < 0.44
    const inAttackPass = canDive && !isConcluding && sceneProgress >= 0.44 && sceneProgress < 0.68
    const inClimbRecovery = canDive && !isConcluding && sceneProgress >= 0.68 && sceneProgress < 0.84
    const inDuelClimb = isDuel && !canDive && Math.sin(state.glideCycle * 0.75) > 0.35

    // Smooth bell curves for dive & attack intensity (zero step discontinuities!)
    const diveIntensity = inDiveApproach
      ? Math.sin(((sceneProgress - 0.26) / 0.18) * Math.PI * 0.5)
      : inAttackPass
        ? Math.cos(((sceneProgress - 0.44) / 0.24) * Math.PI * 0.5) * 0.85
        : 0
    const attackIntensity = inAttackPass
      ? Math.sin(((sceneProgress - 0.44) / 0.24) * Math.PI)
      : isDuel && !isConcluding && sceneProgress >= 0.32 && sceneProgress <= 0.76
        ? Math.max(0, Math.sin(state.glideCycle * 1.15 - 0.4)) * 0.85
        : 0
    const climbIntensity = inClimbRecovery
      ? Math.sin(((sceneProgress - 0.68) / 0.16) * Math.PI)
      : inDuelClimb
        ? 0.6
        : 0

    // 2. Smooth speed modulation & delta-time path integration (ZERO phase multiplication!)
    const desiredSpeedMul =
      1.0 + diveIntensity * 0.48 + attackIntensity * 0.18 - climbIntensity * 0.16 - (isRoyalCircle ? 0.18 : 0)
    const desiredPathSpeed = basePathSpeed * desiredSpeedMul
    state.currentSpeed = dampVal(state.currentSpeed, desiredPathSpeed, 2.6, animDt)

    if (!reducedMotion) {
      state.pathT = (state.pathT + animDt * state.currentSpeed) % 1
      state.glideCycle += animDt * 0.42
      state.tailPhase += animDt * 1.65
    }

    // 3. Sample smooth closed C2 curve around current pathT
    const step = 0.014
    curve.getPointAt((state.pathT - step + 1) % 1, tmpPrev)
    curve.getPointAt(state.pathT, tmpPos)
    curve.getPointAt((state.pathT + step) % 1, tmpNext)

    // Compute true normalized turn curvature (signed yaw rate) for aerodynamic banking
    tmpTan1.subVectors(tmpPos, tmpPrev)
    tmpTan1.y = 0
    if (tmpTan1.lengthSq() > 1e-6) tmpTan1.normalize()
    tmpTan2.subVectors(tmpNext, tmpPos)
    tmpTan2.y = 0
    if (tmpTan2.lengthSq() > 1e-6) tmpTan2.normalize()
    const signedTurn = THREE.MathUtils.clamp(tmpTan1.x * tmpTan2.z - tmpTan1.z * tmpTan2.x, -0.35, 0.35)
    const isTurning = Math.abs(signedTurn) > 0.035

    // Classify dominant active behavior label (for telemetry/debugging/audits)
    if (attackIntensity > 0.32) state.behavior = DRAGON_BEHAVIORS.ATTACKING
    else if (diveIntensity > 0.28) state.behavior = DRAGON_BEHAVIORS.DIVING
    else if (climbIntensity > 0.32) state.behavior = DRAGON_BEHAVIORS.CLIMBING
    else if (isRoyalCircle && !isTurning) state.behavior = DRAGON_BEHAVIORS.HOVERING
    else if (isTurning) state.behavior = DRAGON_BEHAVIORS.TURNING
    else state.behavior = DRAGON_BEHAVIORS.CRUISING

    // 4. Smooth altitude profile (gliding thermal float + deliberate dive drop + climb lift)
    const geo = xzToLonLat(tmpPos.x, tmpPos.z)
    const terrainY = sampleSurfaceY(geo.lat, geo.lon, dispScale)
    const thermalDrift = reducedMotion ? 0 : Math.sin(state.glideCycle * 0.9) * 0.32
    const duelAltitudeWave = isDuel && !reducedMotion ? Math.sin(state.glideCycle * 0.72 + index * Math.PI) * 0.95 : 0
    const targetAltOffset = -diveIntensity * 1.85 + climbIntensity * 1.15 + duelAltitudeWave + thermalDrift
    state.altOffset = dampVal(state.altOffset, targetAltOffset, 2.2, animDt)

    const targetY = Math.max(terrainY + 1.55, terrainY + baseAlt + state.altOffset)
    if (!state.initialized) {
      state.smoothPos.set(tmpPos.x, targetY, tmpPos.z)
      state.prevY = targetY
      state.initialized = true
    } else {
      const posDamp = 1 - Math.exp(-7.5 * animDt)
      state.smoothPos.x = THREE.MathUtils.lerp(state.smoothPos.x, tmpPos.x, posDamp)
      state.smoothPos.y = THREE.MathUtils.lerp(state.smoothPos.y, targetY, 1 - Math.exp(-4.5 * animDt))
      state.smoothPos.z = THREE.MathUtils.lerp(state.smoothPos.z, tmpPos.z, posDamp)
    }

    // Derive vertical climb/dive rate cleanly from actual smoothed altitude change
    const verticalVel = (state.smoothPos.y - state.prevY) / animDt
    state.prevY = state.smoothPos.y

    // 5. Natural Gliding vs. Heavy Wingbeats + Dive Folding
    // During cruising, alternate 3–4 slow powerful flaps with calm 2.5–3.5s soaring glides!
    const cruiseGlideWave = Math.sin(state.glideCycle * 0.78)
    const desiredGlide =
      reducedMotion
        ? 0.85
        : climbIntensity > 0.25
          ? 0.05 // Climbing requires strong wing strokes
          : diveIntensity > 0.3
            ? 0.92 // Diving tucks and glides smoothly
            : cruiseGlideWave > 0.18
              ? THREE.MathUtils.smoothstep(cruiseGlideWave, 0.18, 0.72)
              : 0.0

    state.glideBlend = dampVal(state.glideBlend, desiredGlide, 1.8, animDt)

    // Wing frequency changes slowly and smoothly — integrated incrementally via animDt!
    const desiredFreq =
      baseWingFreq * (1.0 + climbIntensity * 0.22 + attackIntensity * 0.12 - state.glideBlend * 0.32)
    state.currentWingFreq = dampVal(state.currentWingFreq, desiredFreq, 2.0, animDt)
    if (!reducedMotion) {
      state.wingPhase += animDt * state.currentWingFreq
    }

    // Wing flap amplitude drops gently during gliding and diving (never toggles abruptly!)
    const desiredAmp =
      (0.46 + climbIntensity * 0.14 + (isRoyalCircle ? 0.08 : 0)) * (1 - state.glideBlend * 0.82) * (1 - diveIntensity * 0.7)
    state.wingAmp = dampVal(state.wingAmp, desiredAmp, 2.4, animDt)

    // Wings sweep backward smoothly during dives and slight dihedral lift during glides
    const desiredSweep = diveIntensity * 0.48 + state.glideBlend * 0.12
    state.wingSweep = dampVal(state.wingSweep, desiredSweep, 2.5, animDt)
    const desiredFold = diveIntensity * 0.42
    state.wingFold = dampVal(state.wingFold, desiredFold, 2.5, animDt)

    // 6. Compute smooth wing joint rotations relative to anatomical shoulder rest pose
    const innerStroke = heavyWingStroke(state.wingPhase)
    // Outer wing lags ~0.68 rad behind inner wing for organic heavy membrane flexion
    const outerStroke = heavyWingStroke(state.wingPhase - 0.68)

    const glideDihedral = state.glideBlend * 0.14 - state.wingFold * 0.22
    const innerAngleZ = glideDihedral + innerStroke * state.wingAmp
    const outerAngleZ = -state.wingFold * 0.36 + outerStroke * (state.wingAmp * 0.72)
    // Slight forward/back rowing sweep during stroke + dive tuck
    const strokeSweepY = -Math.cos(state.wingPhase) * state.wingAmp * 0.18 - state.wingSweep

    rig.leftInnerPivot.rotation.set(0, strokeSweepY, innerAngleZ)
    rig.leftOuterPivot.rotation.set(0, -state.wingFold * 0.25, outerAngleZ)
    rig.rightInnerPivot.rotation.set(0, -strokeSweepY, -innerAngleZ)
    rig.rightOuterPivot.rotation.set(0, state.wingFold * 0.25, -outerAngleZ)

    // 7. Body aerodynamics: subtle torso heave coupled to wing downstroke + pitch & tail inertia
    const torsoHeave = reducedMotion ? 0 : -Math.sin(state.wingPhase - 0.35) * state.wingAmp * 0.16
    rig.bodyGroup.position.y = torsoHeave

    // Pitch responds smoothly to actual climb/dive vertical velocity (capped for realism)
    const desiredPitch = THREE.MathUtils.clamp(-verticalVel * 0.11 + diveIntensity * 0.22 - climbIntensity * 0.14, -0.34, 0.36)
    state.pitchAngle = dampVal(state.pitchAngle, desiredPitch, 3.0, animDt)
    rig.bodyGroup.rotation.x = state.pitchAngle

    // Smooth aerodynamic banking into turns (NEVER raw unfiltered cross product!)
    const desiredBank = reducedMotion ? 0 : THREE.MathUtils.clamp(signedTurn * 4.2, -0.46, 0.46)
    state.bankAngle = dampVal(state.bankAngle, desiredBank, 2.8, animDt)

    // Delayed tail counter-sway & subtle vertical balance
    if (!reducedMotion) {
      const tailTurnBias = -state.bankAngle * 0.38
      rig.tailPivot.rotation.y = tailTurnBias + Math.sin(state.tailPhase) * 0.14
      rig.tailTipPivot.rotation.y = tailTurnBias * 0.6 + Math.sin(state.tailPhase - 0.85) * 0.22
      rig.tailPivot.rotation.x = -state.pitchAngle * 0.35 + Math.cos(state.wingPhase - 0.6) * state.wingAmp * 0.12
      rig.neckPivot.rotation.x = -state.pitchAngle * 0.25 + attackIntensity * 0.14 + Math.sin(state.tailPhase * 0.7) * 0.04
      rig.neckPivot.rotation.y = -state.bankAngle * 0.28
      rig.headPivot.rotation.x = attackIntensity * 0.12
    }

    // 8. Authoritative Quaternion-Slerped Root Orientation (zero Euler snapping / gimbal jitter!)
    const lookTarget = tmpNext.clone()
    lookTarget.y = state.smoothPos.y + THREE.MathUtils.clamp(verticalVel * 0.2, -0.6, 0.6)
    state.forwardDir.subVectors(lookTarget, state.smoothPos)
    if (state.forwardDir.lengthSq() > 1e-6) {
      state.forwardDir.normalize()
      // Build stable look-at rotation matrix facing +Z toward lookTarget
      lookMat.lookAt(lookTarget, state.smoothPos, upVec)
      targetQuat.setFromRotationMatrix(lookMat)
      bankQuat.setFromAxisAngle(zAxis, state.bankAngle)
      targetQuat.multiply(bankQuat)

      if (!rig.root.userData.quatInit) {
        rig.root.quaternion.copy(targetQuat)
        rig.root.userData.quatInit = true
      } else {
        rig.root.quaternion.slerp(targetQuat, 1 - Math.exp(-4.6 * animDt))
      }
    }

    rig.root.position.copy(state.smoothPos)

    // 9. Smoothly ramped dragon fire/ice breath (zero abrupt visibility pop!)
    const desiredBreath =
      rig.breathMesh && !isConcluding && !reducedMotion
        ? attackIntensity > 0.18
          ? attackIntensity
          : 0
        : reducedMotion && rig.breathMesh && attackIntensity > 0.2
          ? 0.45
          : 0

    state.breathLevel = dampVal(state.breathLevel, desiredBreath, 3.8, animDt)
    if (rig.breathMesh) {
      const b = state.breathLevel
      rig.breathMesh.visible = b > 0.02
      if (rig.breathMesh.visible) {
        const flicker = reducedMotion ? 1 : 0.92 + Math.sin(state.tailPhase * 4.2) * 0.08
        rig.breathMesh.scale.set(0.55 + b * 0.65, 0.55 + b * 0.65, (0.35 + b * 1.15) * flicker)
        rig.breathMesh.material.opacity = Math.min(0.84, b * 0.88)
      }
    }

    return {
      position: state.smoothPos,
      forward: state.forwardDir,
      terrainY,
      breathLevel: state.breathLevel,
      behavior: state.behavior,
      wingAngleZ: innerAngleZ,
      bankAngle: state.bankAngle,
    }
  }

  return {
    rig,
    state,
    update,
  }
}
