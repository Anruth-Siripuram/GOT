// Upgraded GPU-Instanced Historical Army, Naval Fleet & Weighted 3D Dragon Simulator
// All animations use strictly delta-time-integrated incremental phases (zero timeSec * variableFreq jumps):
// - Dragons driven by authoritative dragonFlightController (6 blended behaviors, heavy wing strokes,
//   gliding intervals, dive wing-folding, quaternion-slerped banking, C2-continuous closed flight loops)
// - Armies with smooth formations, gradual retreat turning (zero 180° snaps) & deliberate march cadence
// - Naval fleets with gentle ocean swell, wind-reactive sails, wakes & smooth fire plumes
// - 100% pooled GPU InstancedMesh rendering (zero per-frame geometry allocations)

import * as THREE from 'three'
import { lonLatToXZ, xzToLonLat } from '../../data/knownWorldGeography.js'
import { sampleSurfaceY } from '../../engine/heightmapGenerator.js'
import { FACTIONS } from '../historicalTerritories.js'
import { getLocationCoordsById } from '../historicalTimeline.js'
import {
  buildSmoothDragonLoop,
  createDragonFlightActor,
} from './dragonFlightController.js'

const MAX_ARMY_UNITS = 220
const MAX_FLEET_SHIPS = 42
const MAX_DUST_PUFFS = 64
const MAX_ARCHER_ARROWS = 48
const MAX_DRAGON_EMBERS = 72

function disposeGroupResources(obj) {
  obj.traverse((child) => {
    if (child.isMesh || child.isLine) {
      child.geometry?.dispose?.()
      if (Array.isArray(child.material)) child.material.forEach((m) => m?.dispose?.())
      else child.material?.dispose?.()
    }
  })
}

export function createHistoricalArmyRenderer(parentGroup, budgets = null) {
  const group = new THREE.Group()
  group.name = 'historical-armies-and-dragons'
  group.visible = false
  parentGroup.add(group)

  const routesGroup = new THREE.Group()
  const dragonsGroup = new THREE.Group()
  group.add(routesGroup, dragonsGroup)

  const isLowEnd = budgets?.maxParticleScale && budgets.maxParticleScale < 0.6
  const unitsPerArmy = isLowEnd ? 10 : 18
  const shipsPerFleet = isLowEnd ? 4 : 7

  // --- Pooled GPU-Instanced Land Army Meshes ---
  const unitBodyGeo = new THREE.CylinderGeometry(0.11, 0.16, 0.48, 6)
  unitBodyGeo.translate(0, 0.24, 0)
  const unitBodyMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.52,
    metalness: 0.3,
  })
  const unitMesh = new THREE.InstancedMesh(unitBodyGeo, unitBodyMat, MAX_ARMY_UNITS)
  unitMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  unitMesh.frustumCulled = false
  unitMesh.userData.movable = true
  unitMesh.count = 0
  group.add(unitMesh)

  const weaponGeo = new THREE.CylinderGeometry(0.022, 0.028, 0.85, 5)
  weaponGeo.translate(0, 0.55, 0)
  const weaponMat = new THREE.MeshStandardMaterial({
    color: '#cbd5e1',
    roughness: 0.3,
    metalness: 0.72,
  })
  const weaponMesh = new THREE.InstancedMesh(weaponGeo, weaponMat, MAX_ARMY_UNITS)
  weaponMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  weaponMesh.frustumCulled = false
  weaponMesh.count = 0
  group.add(weaponMesh)

  const bannerGeo = new THREE.BoxGeometry(0.06, 0.56, 0.36)
  bannerGeo.translate(0, 0.74, 0)
  const bannerMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    emissive: '#221a0c',
    emissiveIntensity: 0.38,
    roughness: 0.4,
    metalness: 0.22,
  })
  const bannerMesh = new THREE.InstancedMesh(bannerGeo, bannerMat, MAX_ARMY_UNITS)
  bannerMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  bannerMesh.frustumCulled = false
  bannerMesh.count = 0
  group.add(bannerMesh)

  // --- Pooled Marching Dust Plumes ---
  const dustGeo = new THREE.SphereGeometry(0.32, 6, 6)
  const dustMat = new THREE.MeshBasicMaterial({
    color: '#a8967d',
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
  })
  const dustMesh = new THREE.InstancedMesh(dustGeo, dustMat, MAX_DUST_PUFFS)
  dustMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  dustMesh.frustumCulled = false
  dustMesh.count = 0
  group.add(dustMesh)

  // --- Pooled Archer Volley Streaks ---
  const arrowGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.62, 4)
  arrowGeo.rotateX(Math.PI / 2)
  const arrowMat = new THREE.MeshBasicMaterial({
    color: '#fde68a',
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const arrowMesh = new THREE.InstancedMesh(arrowGeo, arrowMat, MAX_ARCHER_ARROWS)
  arrowMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  arrowMesh.frustumCulled = false
  arrowMesh.count = 0
  group.add(arrowMesh)

  // --- Pooled Dragon Fire/Ice Embers ---
  const emberGeo = new THREE.SphereGeometry(0.14, 5, 5)
  const emberMat = new THREE.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.86,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const emberMesh = new THREE.InstancedMesh(emberGeo, emberMat, MAX_DRAGON_EMBERS)
  emberMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  emberMesh.frustumCulled = false
  emberMesh.count = 0
  group.add(emberMesh)

  // --- Pooled Naval Fleet Meshes ---
  const hullGeo = new THREE.BoxGeometry(0.28, 0.16, 0.92)
  hullGeo.translate(0, 0.1, 0)
  const hullMat = new THREE.MeshStandardMaterial({ color: '#4a3520', roughness: 0.78 })
  const hullMesh = new THREE.InstancedMesh(hullGeo, hullMat, MAX_FLEET_SHIPS)
  hullMesh.userData.movable = true
  hullMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  hullMesh.frustumCulled = false
  hullMesh.count = 0
  group.add(hullMesh)

  const sailGeo = new THREE.PlaneGeometry(0.48, 0.58)
  sailGeo.translate(0, 0.48, 0)
  const sailMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    side: THREE.DoubleSide,
    roughness: 0.55,
  })
  const sailMesh = new THREE.InstancedMesh(sailGeo, sailMat, MAX_FLEET_SHIPS)
  sailMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  sailMesh.frustumCulled = false
  sailMesh.count = 0
  group.add(sailMesh)

  const wakeGeo = new THREE.RingGeometry(0.24, 0.52, 12)
  wakeGeo.rotateX(-Math.PI / 2)
  const wakeMat = new THREE.MeshBasicMaterial({
    color: '#93c5fd',
    transparent: true,
    opacity: 0.32,
    side: THREE.DoubleSide,
    depthWrite: false,
  })
  const wakeMesh = new THREE.InstancedMesh(wakeGeo, wakeMat, MAX_FLEET_SHIPS)
  wakeMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  wakeMesh.frustumCulled = false
  wakeMesh.count = 0
  group.add(wakeMesh)

  const shipFireGeo = new THREE.ConeGeometry(0.26, 0.9, 6, 1, true)
  shipFireGeo.translate(0, 0.48, 0)
  const shipFireMat = new THREE.MeshBasicMaterial({
    color: '#ff6b1a',
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const shipFireMesh = new THREE.InstancedMesh(shipFireGeo, shipFireMat, MAX_FLEET_SHIPS)
  shipFireMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  shipFireMesh.frustumCulled = false
  shipFireMesh.count = 0
  group.add(shipFireMesh)

  let activeEvent = null
  let activeChoreography = null
  let activeArmies = []
  let activeFleets = []
  let activeDragons = []
  let routePulses = []
  let localClock = 0 // Strictly incremental clamped-dt simulation clock (zero wall-clock aliasing!)
  let primaryTargetXZ = new THREE.Vector3()
  const primaryDragonPos = new THREE.Vector3()
  let hasPrimaryDragonPos = false
  let lastDragonSnapshots = []

  const dummy = new THREE.Object3D()
  const tmpColor = new THREE.Color()
  const tmpPos = new THREE.Vector3()
  const tmpNext = new THREE.Vector3()

  function buildCurve(fromId, toId, lift = 0.6, orbitRadius = 2.8, lateralSign = 1) {
    const a = getLocationCoordsById(fromId)
    const b = getLocationCoordsById(toId)
    if (!a || !b) return null
    const xzA = lonLatToXZ(a.lon, a.lat)
    const xzB = lonLatToXZ(b.lon, b.lat)
    const vA = new THREE.Vector3(xzA.x, lift, xzA.z)
    const vB = new THREE.Vector3(xzB.x, lift, xzB.z)
    if (vA.distanceTo(vB) < 0.8) {
      const pts = []
      for (let i = 0; i <= 10; i++) {
        const ang = (i / 10) * Math.PI * 2 * lateralSign
        const rMod = orbitRadius * (1 + Math.sin(ang * 2) * 0.12)
        pts.push(new THREE.Vector3(xzA.x + Math.cos(ang) * rMod, lift, xzA.z + Math.sin(ang) * rMod))
      }
      return { curve: new THREE.CatmullRomCurve3(pts, true, 'centripetal', 0.5), circular: true, start: vA, end: vA }
    }
    const mid = vA.clone().add(vB).multiplyScalar(0.5)
    const dir = vB.clone().sub(vA)
    const perp = new THREE.Vector3(-dir.z, 0, dir.x).normalize()
    mid.addScaledVector(perp, Math.min(3.4, dir.length() * 0.1) * lateralSign)
    mid.y = lift + Math.min(6.4, dir.length() * 0.09)
    return { curve: new THREE.QuadraticBezierCurve3(vA, mid, vB), circular: false, start: vA, end: vB }
  }

  function clearSceneEntities() {
    while (routesGroup.children.length > 0) {
      const child = routesGroup.children[0]
      routesGroup.remove(child)
      disposeGroupResources(child)
    }
    while (dragonsGroup.children.length > 0) {
      const child = dragonsGroup.children[0]
      dragonsGroup.remove(child)
      disposeGroupResources(child)
    }
    activeEvent = null
    activeChoreography = null
    activeArmies = []
    activeFleets = []
    activeDragons = []
    routePulses = []
    localClock = 0
    hasPrimaryDragonPos = false
    lastDragonSnapshots = []
    unitMesh.count = 0
    weaponMesh.count = 0
    bannerMesh.count = 0
    dustMesh.count = 0
    arrowMesh.count = 0
    emberMesh.count = 0
    hullMesh.count = 0
    sailMesh.count = 0
    wakeMesh.count = 0
    shipFireMesh.count = 0
  }

  function setEvent(event, choreography = null, enabled = true) {
    clearSceneEntities()
    group.visible = Boolean(enabled && event)
    if (!group.visible) return

    activeEvent = event
    activeChoreography = choreography
    const primaryLoc = getLocationCoordsById(event.locationId)
    if (primaryLoc) {
      const pXZ = lonLatToXZ(primaryLoc.lon, primaryLoc.lat)
      primaryTargetXZ.set(pXZ.x, 0.5, pXZ.z)
    }

    // 1. Glowing geographical route splines + smooth traveling pulse orbs
    for (let i = 0; i < (event.routes || []).length; i++) {
      const r = event.routes[i]
      const isDragon = r.kind === 'dragon'
      const isNaval = r.kind === 'naval'
      const built = buildCurve(
        r.fromId,
        r.toId,
        isDragon ? 4.0 : isNaval ? 0.3 : 0.7,
        isDragon ? 4.2 : 2.6,
        i % 2 === 0 ? 1 : -1
      )
      if (!built) continue
      const tubeGeo = new THREE.TubeGeometry(built.curve, 40, isDragon ? 0.12 : 0.15, 6, false)
      const tubeMat = new THREE.MeshBasicMaterial({
        color: r.color || '#e6c56f',
        transparent: true,
        opacity: isDragon ? 0.48 : 0.7,
        depthWrite: false,
      })
      routesGroup.add(new THREE.Mesh(tubeGeo, tubeMat))

      const pulseMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 8, 8),
        new THREE.MeshBasicMaterial({
          color: r.color || '#ffffff',
          transparent: true,
          opacity: 0.88,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
      routesGroup.add(pulseMesh)
      routePulses.push({
        mesh: pulseMesh,
        curve: built.curve,
        speed: isDragon ? 0.18 : 0.14,
        t: (i * 0.27) % 1,
        isAir: isDragon,
        isNaval,
      })
    }

    // 2. Register GPU-instanced land armies & naval fleets
    const formationStyle = choreography?.formationStyle || 'clash'
    for (let i = 0; i < (event.armies || []).length; i++) {
      const a = event.armies[i]
      const faction = FACTIONS[a.faction] || FACTIONS.independent
      const isFleet = a.kind === 'fleet'
      const built = buildCurve(
        a.fromId,
        a.toId,
        isFleet ? 0.22 : 0.58,
        isFleet ? 3.2 : 2.5,
        i % 2 === 0 ? 1 : -1
      )
      if (!built) continue
      const entry = {
        curve: built.curve,
        circular: built.circular,
        color: faction.color,
        kind: a.kind || 'infantry',
        formation:
          a.kind === 'cavalry'
            ? 'cavalry-wedge'
            : formationStyle === 'shield-wall'
              ? 'shield-wall'
              : formationStyle === 'siege-ring'
                ? 'spear-phalanx'
                : 'column',
        speed: a.kind === 'cavalry' ? 0.12 : isFleet ? 0.095 : 0.085,
        pathT: (i * 0.23) % 0.6,
        smoothedLeadT: 0.12,
        canRetreat: i > 0 && (choreography?.sceneType === 'battle' || choreography?.effects?.dragonDive),
      }
      if (isFleet) activeFleets.push(entry)
      else activeArmies.push(entry)
    }

    // 3. Spawn weighted, smooth C2-loop articulated 3D historical dragons
    const dragonDuel = Boolean(choreography?.effects?.dragonDuel)
    const dragonDive = Boolean(choreography?.effects?.dragonDive)
    const isRoyalCircle = choreography?.effects?.dragonFormation === 'royal-circle'
    for (let i = 0; i < (event.dragons || []).length; i++) {
      const dCfg = event.dragons[i]
      const a = getLocationCoordsById(dCfg.fromId)
      const b = getLocationCoordsById(dCfg.toId)
      if (!a || !b) continue
      const xzA = lonLatToXZ(a.lon, a.lat)
      const xzB = lonLatToXZ(b.lon, b.lat)
      const baseAlt = 4.3 + (i % 3) * 0.9
      const orbitR = dragonDuel ? 4.4 + i * 0.95 : 4.0 + i * 0.75
      const smoothCurve = buildSmoothDragonLoop(
        new THREE.Vector3(xzA.x, baseAlt, xzA.z),
        new THREE.Vector3(xzB.x, baseAlt, xzB.z),
        baseAlt,
        orbitR,
        i % 2 === 0 ? 1 : -1,
        dragonDuel
      )
      const actor = createDragonFlightActor({
        cfg: dCfg,
        curve: smoothCurve,
        index: i,
        baseAlt,
        canDive: dragonDive,
        isDuel: dragonDuel,
        isRoyalCircle,
      })
      dragonsGroup.add(actor.rig.root)
      activeDragons.push(actor)
    }

    shipFireMat.color.set(choreography?.effects?.wildfireBlast ? '#22c55e' : '#ff6b1a')
  }

  function getPrimaryDragonWorldPos() {
    return hasPrimaryDragonPos ? primaryDragonPos : null
  }

  function getDragonTelemetry() {
    return lastDragonSnapshots
  }

  function update(dt, dispScale, _timeSec, reducedMotion = false, phaseInfo = null) {
    if (!group.visible || !activeEvent) return

    // Authoritative clamped animation delta-time (consistent across 30/60/120 FPS)
    const animDt = Math.min(0.05, Math.max(0.001, dt))
    if (!reducedMotion) {
      localClock += animDt
    }
    const sp = typeof phaseInfo?.sceneProgress === 'number' ? phaseInfo.sceneProgress : (localClock * 0.08) % 1
    const fx = activeChoreography?.effects || {}
    const isConcluding = phaseInfo?.phase === 'SCENE_CONCLUSION' || phaseInfo?.phase === 'CAMERA_HOLD'

    const isEngaging = sp >= 0.34 && sp <= 0.82
    const retreatFactor = sp > 0.76 ? THREE.MathUtils.clamp((sp - 0.76) / 0.24, 0, 1) : 0

    // 1. Smoothly advance route pulse orbs via incremental dt
    for (const p of routePulses) {
      if (!reducedMotion) {
        p.t = (p.t + animDt * p.speed) % 1
      }
      p.curve.getPointAt(p.t, tmpPos)
      if (!p.isAir && !p.isNaval) {
        const geo = xzToLonLat(tmpPos.x, tmpPos.z)
        tmpPos.y = sampleSurfaceY(geo.lat, geo.lon, dispScale) + 0.62
      }
      p.mesh.position.copy(tmpPos)
    }

    // 2. Smooth GPU-instanced land army formations (zero 180° flips, zero % 1 teleports!)
    let uIdx = 0
    let dustIdx = 0
    const armyHeads = []
    const smoothLerp = 1 - Math.exp(-4.5 * animDt)

    for (let aIdx = 0; aIdx < activeArmies.length && uIdx < MAX_ARMY_UNITS; aIdx++) {
      const army = activeArmies[aIdx]
      let leadT
      if (army.circular) {
        if (!reducedMotion) army.pathT = (army.pathT + animDt * army.speed) % 1
        leadT = army.pathT
      } else {
        const advanceTarget = THREE.MathUtils.clamp(0.14 + sp * 0.78, 0.08, 0.92)
        const recoil = army.canRetreat ? retreatFactor * 0.18 : 0
        const targetT = THREE.MathUtils.clamp(advanceTarget - recoil, 0.06, 0.92)
        army.smoothedLeadT = THREE.MathUtils.lerp(army.smoothedLeadT, targetT, smoothLerp)
        leadT = army.smoothedLeadT
      }

      army.curve.getPointAt(leadT, tmpPos)
      armyHeads.push(tmpPos.clone())
      tmpColor.set(army.color)

      // Smooth gradual wheeling turn for retreating armies (no instantaneous 180° flip!)
      const retreatTurnAngle = army.canRetreat
        ? THREE.MathUtils.smoothstep(retreatFactor, 0.08, 0.52) * Math.PI
        : 0

      for (let k = 0; k < unitsPerArmy && uIdx < MAX_ARMY_UNITS; k++) {
        const unitSeed = (aIdx * 31 + k * 17) * 0.37
        let row
        let col
        if (army.formation === 'shield-wall') {
          row = Math.floor(k / 5)
          col = (k % 5) - 2
        } else if (army.formation === 'cavalry-wedge') {
          row = Math.floor(Math.sqrt(k))
          col = (k - row * row - row) * 0.62
        } else {
          row = Math.floor(k / 3)
          col = (k % 3) - 1
        }

        const scatter =
          army.canRetreat && retreatFactor > 0.05
            ? retreatFactor * 0.65 * Math.sin(unitSeed * 4.2)
            : isEngaging
              ? Math.sin(localClock * 2.4 + unitSeed) * 0.09
              : 0

        const t = army.circular
          ? (leadT - row * 0.018 + 1) % 1
          : THREE.MathUtils.clamp(leadT - row * 0.018, 0.01, 0.98)
        const tAhead = army.circular
          ? (t + 0.012) % 1
          : Math.min(0.995, t + 0.012)
        army.curve.getPointAt(t, tmpPos)
        army.curve.getPointAt(tAhead, tmpNext)

        const dirX = tmpNext.x - tmpPos.x
        const dirZ = tmpNext.z - tmpPos.z
        const len = Math.hypot(dirX, dirZ) || 1
        const perpX = -dirZ / len
        const perpZ = dirX / len

        const spacing = army.formation === 'shield-wall' ? 0.36 : 0.48
        const wx = tmpPos.x + perpX * (col * spacing + scatter)
        const wz = tmpPos.z + perpZ * (col * spacing + scatter)
        const geo = xzToLonLat(wx, wz)
        const wy = sampleSurfaceY(geo.lat, geo.lon, dispScale) + 0.15

        // Natural weighted stride cadence (deliberate march, not frantic hopping)
        const stepFreq = army.kind === 'cavalry' ? 5.2 : 3.6
        const bob = reducedMotion ? 0 : Math.abs(Math.sin(localClock * stepFreq + unitSeed * 3.1)) * 0.065
        const yawAngle = Math.atan2(dirX, dirZ) + retreatTurnAngle

        dummy.position.set(wx, wy + bob, wz)
        dummy.rotation.set(0, yawAngle, 0)
        const unitScale = army.kind === 'cavalry' ? 1.2 : 1.0
        dummy.scale.set(unitScale, unitScale, unitScale)
        dummy.updateMatrix()

        unitMesh.setMatrixAt(uIdx, dummy.matrix)
        unitMesh.setColorAt(uIdx, tmpColor)

        const tiltFwd = isEngaging ? 0.52 : army.kind === 'cavalry' ? 0.34 : 0.12
        dummy.rotation.set(tiltFwd, yawAngle, 0)
        dummy.scale.set(1, army.kind === 'cavalry' ? 1.25 : 0.95, 1)
        dummy.updateMatrix()
        weaponMesh.setMatrixAt(uIdx, dummy.matrix)

        if (k === 0 || k === 4 || k === 9 || k === 14) {
          const sway = reducedMotion ? 0 : Math.sin(localClock * 2.5 + unitSeed) * 0.14
          dummy.position.set(wx, wy + bob, wz)
          dummy.rotation.set(0, yawAngle + sway, 0)
          dummy.scale.set(1.2, 1.32, 1.2)
        } else {
          dummy.scale.set(0.0001, 0.0001, 0.0001)
        }
        dummy.updateMatrix()
        bannerMesh.setMatrixAt(uIdx, dummy.matrix)
        bannerMesh.setColorAt(uIdx, tmpColor)

        if (fx.dust && !isLowEnd && k % 4 === 0 && dustIdx < MAX_DUST_PUFFS) {
          const dustCyc = reducedMotion ? 0.4 : (localClock * 0.52 + unitSeed) % 1
          const dScale = (0.42 + dustCyc * 1.05) * (1 - dustCyc * 0.65)
          dummy.position.set(
            wx - (dirX / len) * (0.4 + dustCyc * 0.75),
            wy + 0.18 + dustCyc * 0.5,
            wz - (dirZ / len) * (0.4 + dustCyc * 0.75)
          )
          dummy.rotation.set(0, dustCyc * 1.4, 0)
          dummy.scale.setScalar(Math.max(0.01, dScale))
          dummy.updateMatrix()
          dustMesh.setMatrixAt(dustIdx, dummy.matrix)
          dustIdx += 1
        }

        uIdx += 1
      }
    }
    unitMesh.count = uIdx
    weaponMesh.count = uIdx
    bannerMesh.count = uIdx
    dustMesh.count = dustIdx
    unitMesh.instanceMatrix.needsUpdate = true
    weaponMesh.instanceMatrix.needsUpdate = true
    bannerMesh.instanceMatrix.needsUpdate = true
    dustMesh.instanceMatrix.needsUpdate = true
    if (unitMesh.instanceColor) unitMesh.instanceColor.needsUpdate = true
    if (bannerMesh.instanceColor) bannerMesh.instanceColor.needsUpdate = true

    // 3. Smooth arcing archer volleys during engagement
    let arrIdx = 0
    if (fx.archerVolleys && isEngaging && !isConcluding && armyHeads.length > 0 && !reducedMotion) {
      const origin = armyHeads[0]
      const target = armyHeads.length > 1 ? armyHeads[1] : primaryTargetXZ
      const volleyCount = isLowEnd ? 14 : 28
      for (let i = 0; i < volleyCount && arrIdx < MAX_ARCHER_ARROWS; i++) {
        const seed = i * 0.618
        const arcT = (localClock * 0.68 + seed) % 1
        const spreadX = Math.sin(i * 3.7) * 1.05
        const spreadZ = Math.cos(i * 4.3) * 1.05
        const ax = THREE.MathUtils.lerp(origin.x, target.x, arcT) + spreadX
        const az = THREE.MathUtils.lerp(origin.z, target.z, arcT) + spreadZ
        const geo = xzToLonLat(ax, az)
        const baseY = sampleSurfaceY(geo.lat, geo.lon, dispScale) + 0.35
        const parabolaY = Math.sin(arcT * Math.PI) * 2.25

        dummy.position.set(ax, baseY + parabolaY, az)
        const heading = Math.atan2(target.x - origin.x, target.z - origin.z)
        const pitch = (arcT - 0.5) * 1.25
        dummy.rotation.set(pitch, heading, 0)
        dummy.scale.set(1, 1, 1)
        dummy.updateMatrix()
        arrowMesh.setMatrixAt(arrIdx, dummy.matrix)
        arrIdx += 1
      }
    }
    arrowMesh.count = arrIdx
    arrowMesh.instanceMatrix.needsUpdate = true

    // 4. Smooth GPU-instanced naval fleets (natural sea swell, calm wind billow, zero choppy vibration)
    let fIdx = 0
    let fireShipIdx = 0
    for (let i = 0; i < activeFleets.length && fIdx < MAX_FLEET_SHIPS; i++) {
      const fleet = activeFleets[i]
      let leadT
      if (fleet.circular) {
        if (!reducedMotion) fleet.pathT = (fleet.pathT + animDt * fleet.speed) % 1
        leadT = fleet.pathT
      } else {
        const targetT = THREE.MathUtils.clamp(0.1 + sp * 0.82, 0.08, 0.92)
        fleet.smoothedLeadT = THREE.MathUtils.lerp(fleet.smoothedLeadT, targetT, smoothLerp)
        leadT = fleet.smoothedLeadT
      }
      tmpColor.set(fleet.color)

      for (let k = 0; k < shipsPerFleet && fIdx < MAX_FLEET_SHIPS; k++) {
        const t = fleet.circular
          ? (leadT - k * 0.028 + 1) % 1
          : THREE.MathUtils.clamp(leadT - k * 0.028, 0.01, 0.98)
        const tAhead = fleet.circular ? (t + 0.015) % 1 : Math.min(0.995, t + 0.015)
        fleet.curve.getPointAt(t, tmpPos)
        fleet.curve.getPointAt(tAhead, tmpNext)
        const dirX = tmpNext.x - tmpPos.x
        const dirZ = tmpNext.z - tmpPos.z
        const len = Math.hypot(dirX, dirZ) || 1
        const echelonOffset = ((k % 2) * 2 - 1) * (0.48 + Math.floor(k / 2) * 0.24)

        const wx = tmpPos.x + (-dirZ / len) * echelonOffset
        const wz = tmpPos.z + (dirX / len) * echelonOffset
        const yaw = Math.atan2(dirX, dirZ)
        const waveBob = reducedMotion ? 0 : Math.sin(localClock * 1.65 + k * 1.3) * 0.055
        const roll = reducedMotion ? 0 : Math.sin(localClock * 1.45 + k * 1.5) * 0.085
        const pitch = reducedMotion ? 0 : Math.cos(localClock * 1.3 + k * 1.1) * 0.045

        dummy.position.set(wx, 0.24 + waveBob, wz)
        dummy.rotation.set(pitch, yaw, roll)
        dummy.scale.set(1.22, 1.22, 1.22)
        dummy.updateMatrix()
        hullMesh.setMatrixAt(fIdx, dummy.matrix)

        const windFlutter = reducedMotion ? 0 : Math.sin(localClock * 2.2 + k) * 0.06
        dummy.rotation.set(pitch, yaw + windFlutter, roll)
        dummy.scale.set(1.22, 1.22, 1.22)
        dummy.updateMatrix()
        sailMesh.setMatrixAt(fIdx, dummy.matrix)
        sailMesh.setColorAt(fIdx, tmpColor)

        const wakePulse = reducedMotion ? 0.5 : (localClock * 0.65 + k * 0.35) % 1
        dummy.position.set(wx - (dirX / len) * 0.45, 0.16, wz - (dirZ / len) * 0.45)
        dummy.rotation.set(0, yaw, 0)
        dummy.scale.setScalar(0.65 + wakePulse * 0.9)
        dummy.updateMatrix()
        wakeMesh.setMatrixAt(fIdx, dummy.matrix)

        if (fx.burningShips && sp > 0.34 && k % 2 === 0) {
          const ramp = THREE.MathUtils.smoothstep(sp, 0.34, 0.52)
          const flick = reducedMotion ? 1 : 0.86 + Math.sin(localClock * 4.8 + k * 2.1) * 0.14
          dummy.position.set(wx, 0.34, wz)
          dummy.rotation.set(0, yaw, 0)
          dummy.scale.set(0.95, flick * 1.18 * ramp, 0.95)
          dummy.updateMatrix()
          shipFireMesh.setMatrixAt(fireShipIdx, dummy.matrix)
          fireShipIdx += 1
        }

        fIdx += 1
      }
    }
    hullMesh.count = fIdx
    sailMesh.count = fIdx
    wakeMesh.count = fIdx
    shipFireMesh.count = fireShipIdx
    hullMesh.instanceMatrix.needsUpdate = true
    sailMesh.instanceMatrix.needsUpdate = true
    wakeMesh.instanceMatrix.needsUpdate = true
    shipFireMesh.instanceMatrix.needsUpdate = true
    if (sailMesh.instanceColor) sailMesh.instanceColor.needsUpdate = true

    // 5. One authoritative physics update per dragon + smoothly flowing breath embers
    let emberIdx = 0
    hasPrimaryDragonPos = false
    const snaps = []

    for (let dIdx = 0; dIdx < activeDragons.length; dIdx++) {
      const actor = activeDragons[dIdx]
      const res = actor.update(animDt, dispScale, sp, isConcluding, reducedMotion)

      snaps.push({
        behavior: res.behavior,
        x: Number(res.position.x.toFixed(3)),
        y: Number(res.position.y.toFixed(3)),
        z: Number(res.position.z.toFixed(3)),
        wingAngleZ: Number(res.wingAngleZ.toFixed(4)),
        bankAngle: Number(res.bankAngle.toFixed(4)),
        breathLevel: Number(res.breathLevel.toFixed(3)),
      })

      if (dIdx === 0) {
        primaryDragonPos.copy(res.position)
        hasPrimaryDragonPos = true
      }

      if (res.breathLevel > 0.08 && !isLowEnd && !reducedMotion) {
        tmpColor.set(actor.rig.breathColor)
        for (let e = 0; e < 6 && emberIdx < MAX_DRAGON_EMBERS; e++) {
          const eCyc = (localClock * 1.15 + e * 0.166 + dIdx * 0.31) % 1
          const ex = res.position.x + res.forward.x * (1.2 + eCyc * 3.2) + Math.sin(e * 3.7 + localClock * 2.2) * 0.38
          const ez = res.position.z + res.forward.z * (1.2 + eCyc * 3.2) + Math.cos(e * 3.1 + localClock * 2.2) * 0.38
          const ey = Math.max(res.terrainY + 0.25, res.position.y - eCyc * 2.15)
          dummy.position.set(ex, ey, ez)
          dummy.rotation.set(0, 0, 0)
          dummy.scale.setScalar((1 - eCyc * 0.68) * (0.4 + res.breathLevel * 0.75))
          dummy.updateMatrix()
          emberMesh.setMatrixAt(emberIdx, dummy.matrix)
          emberMesh.setColorAt(emberIdx, tmpColor)
          emberIdx += 1
        }
      }
    }
    lastDragonSnapshots = snaps
    emberMesh.count = emberIdx
    emberMesh.instanceMatrix.needsUpdate = true
    if (emberMesh.instanceColor) emberMesh.instanceColor.needsUpdate = true
  }

  function dispose() {
    clearSceneEntities()
    parentGroup.remove(group)
    unitBodyGeo.dispose()
    unitBodyMat.dispose()
    weaponGeo.dispose()
    weaponMat.dispose()
    bannerGeo.dispose()
    bannerMat.dispose()
    dustGeo.dispose()
    dustMat.dispose()
    arrowGeo.dispose()
    arrowMat.dispose()
    emberGeo.dispose()
    emberMat.dispose()
    hullGeo.dispose()
    hullMat.dispose()
    sailGeo.dispose()
    sailMat.dispose()
    wakeGeo.dispose()
    wakeMat.dispose()
    shipFireGeo.dispose()
    shipFireMat.dispose()
  }

  return { setEvent, update, getPrimaryDragonWorldPos, getDragonTelemetry, dispose }
}
