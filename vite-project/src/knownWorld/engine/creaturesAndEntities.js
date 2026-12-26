// Living World Entities & Creatures System for "DIVE INTO THE KNOWN WORLD"
// Populates the flat 3D geographical map with authentic, animated Game of Thrones entities:
// 1. Articulated 3D Soaring Dragons (flapping wings, swaying tails, fire-breath bursts & terrain shadows)
//    patrolling Dragonstone, King's Landing, Meereen, Old Valyria & Qarth.
// 2. Sailing Naval Fleets (Royal Galleons, Ironborn Longships, Braavosi Galleys, Trade Cogs)
//    gliding along sea lanes with bobbing wave roll and animated white V-wakes.
// 3. Road Caravans (covered medieval supply wagons) travelling along actual WORLD_ROADS splines.
// 4. Regional Creatures & Entities: Direwolves near Winterfell, Mammoths Beyond the Wall,
//    Dothraki Khalasar riders across the Dothraki Sea, Shivering Sea Whales & Sunset Sea Kraken!

import * as THREE from 'three'
import { WORLD_ROADS, lonLatToXZ } from '../data/knownWorldGeography'
import { sampleSurfaceY } from './heightmapGenerator'

// Sea lane routes (lon, lat) in open water
const NAVAL_ROUTES = [
  {
    name: 'Narrow Sea Crown Fleet',
    sailColor: '#b91c1c',
    speed: 0.024,
    points: [
      [-35.0, 12.6],
      [-28.5, 14.5],
      [-23.5, 19.2],
      [-21.5, 25.5],
      [-26.0, 29.0],
      [-31.2, 22.8],
      [-35.0, 12.6],
    ],
  },
  {
    name: 'Braavosi Purple Galley',
    sailColor: '#7e22ce',
    speed: 0.028,
    points: [
      [-15.8, 30.8],
      [-20.5, 34.0],
      [-25.5, 28.0],
      [-20.2, 21.8],
      [-15.5, 24.5],
      [-15.8, 30.8],
    ],
  },
  {
    name: 'Ironborn Longship Raid',
    sailColor: '#ca8a04',
    speed: 0.032,
    points: [
      [-60.5, 25.5],
      [-64.5, 20.0],
      [-63.0, 11.5],
      [-58.8, 16.5],
      [-60.5, 25.5],
    ],
  },
  {
    name: 'Summer Sea Trade Cog',
    sailColor: '#e0a943',
    speed: 0.02,
    points: [
      [-34.0, -5.5],
      [-16.0, -9.5],
      [4.0, -10.0],
      [14.0, -5.5],
      [-4.0, -4.0],
      [-26.0, -2.5],
      [-34.0, -5.5],
    ],
  },
  {
    name: 'Jade Sea Spice Galleon',
    sailColor: '#0d9488',
    speed: 0.022,
    points: [
      [57.5, -14.0],
      [68.0, -19.5],
      [81.0, -18.5],
      [75.5, -11.5],
      [63.5, -10.5],
      [57.5, -14.0],
    ],
  },
  {
    name: 'Slaver Bay Fleet',
    sailColor: '#c2410c',
    speed: 0.026,
    points: [
      [35.2, -7.8],
      [39.0, -12.5],
      [44.2, -11.8],
      [40.5, -6.5],
      [35.2, -7.8],
    ],
  },
]

// Iconic Dragon flight territories
const DRAGON_PATROLS = [
  {
    name: 'Drogon',
    lon: -33.2,
    lat: 16.8,
    radius: 5.4,
    altitude: 3.9,
    speed: 0.44,
    scale: 1.15,
    bodyColor: '#19171a',
    wingColor: '#6e1616',
    breathColor: '#ff7b1c',
  },
  {
    name: 'Rhaegal',
    lon: 43.2,
    lat: -6.4,
    radius: 6.2,
    altitude: 4.3,
    speed: -0.38,
    scale: 1.0,
    bodyColor: '#1d3b27',
    wingColor: '#634f23',
    breathColor: '#ff942e',
  },
  {
    name: 'Viserion',
    lon: 59.5,
    lat: -10.2,
    radius: 5.6,
    altitude: 4.1,
    speed: 0.36,
    scale: 0.96,
    bodyColor: '#cfc2a5',
    wingColor: '#b38b42',
    breathColor: '#ffbe4a',
  },
  {
    name: 'Valyrian Wyrm',
    lon: 22.8,
    lat: -12.0,
    radius: 6.6,
    altitude: 4.6,
    speed: -0.32,
    scale: 1.22,
    bodyColor: '#161419',
    wingColor: '#3a1b19',
    breathColor: '#ff4d1a',
  },
  {
    name: 'Caraxes',
    lon: -37.2,
    lat: 14.2,
    radius: 4.8,
    altitude: 3.6,
    speed: 0.48,
    scale: 0.92,
    bodyColor: '#6e1414',
    wingColor: '#3d0c0c',
    breathColor: '#ff661c',
  },
]

function buildDragonActor(cfg, shared) {
  const root = new THREE.Group()
  const bodyMat = new THREE.MeshStandardMaterial({
    color: cfg.bodyColor,
    roughness: 0.55,
    metalness: 0.22,
  })
  const wingMat = new THREE.MeshStandardMaterial({
    color: cfg.wingColor,
    roughness: 0.68,
    metalness: 0.12,
    side: THREE.DoubleSide,
  })
  const breathMat = new THREE.MeshBasicMaterial({
    color: cfg.breathColor,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  })

  // Torso, elongated neck, horned skull & sweeping tail
  const body = new THREE.Mesh(shared.dragonBodyGeo, bodyMat)
  body.castShadow = true
  const neck = new THREE.Mesh(shared.dragonNeckGeo, bodyMat)
  neck.position.set(0, 0.08, 0.36)
  neck.rotation.x = 0.28
  const head = new THREE.Mesh(shared.dragonHeadGeo, bodyMat)
  head.position.set(0, 0.14, 0.54)
  const tail = new THREE.Mesh(shared.dragonTailGeo, bodyMat)
  tail.position.set(0, -0.02, -0.42)

  // Hinged left & right bat-like leathery wings
  const leftWingPivot = new THREE.Group()
  leftWingPivot.position.set(-0.08, 0.04, 0.06)
  const leftWing = new THREE.Mesh(shared.dragonWingGeo, wingMat)
  leftWing.scale.x = -1
  leftWing.castShadow = true
  leftWingPivot.add(leftWing)

  const rightWingPivot = new THREE.Group()
  rightWingPivot.position.set(0.08, 0.04, 0.06)
  const rightWing = new THREE.Mesh(shared.dragonWingGeo, wingMat)
  rightWing.castShadow = true
  rightWingPivot.add(rightWing)

  // Flame breath cone emitting from dragon maw
  const breath = new THREE.Mesh(shared.breathGeo, breathMat)
  breath.position.set(0, 0.09, 0.92)
  breath.rotation.x = -Math.PI * 0.58

  root.add(body, neck, head, tail, leftWingPivot, rightWingPivot, breath)
  root.scale.setScalar(cfg.scale)

  // Soft ground shadow oval sliding over the landscape below the dragon
  const shadow = new THREE.Mesh(shared.shadowGeo, shared.shadowMat)
  shadow.rotation.x = -Math.PI / 2

  return {
    cfg,
    center: lonLatToXZ(cfg.lon, cfg.lat),
    root,
    shadow,
    leftWingPivot,
    rightWingPivot,
    tail,
    breath,
    breathMat,
    orbitAngle: Math.abs(cfg.lon) * 0.37,
    wingPhase: Math.abs(cfg.lat) * 0.41,
    glidePhase: Math.abs(cfg.lon) * 0.23,
    tailPhase: Math.abs(cfg.lat) * 0.19,
    glideBlend: 0,
    breathLevel: 0,
    materials: [bodyMat, wingMat, breathMat],
  }
}

function buildShipActor(route, shared, tOffset) {
  const root = new THREE.Group()
  const sailMat = new THREE.MeshStandardMaterial({
    color: route.sailColor,
    roughness: 0.72,
    side: THREE.DoubleSide,
  })

  const hull = new THREE.Mesh(shared.shipHullGeo, shared.hullMat)
  hull.castShadow = true
  const prow = new THREE.Mesh(shared.shipProwGeo, shared.hullMat)
  prow.position.set(0, 0.04, 0.24)
  const mast = new THREE.Mesh(shared.shipMastGeo, shared.hullMat)
  mast.position.set(0, 0.22, 0.02)
  const sail = new THREE.Mesh(shared.shipSailGeo, sailMat)
  sail.position.set(0, 0.24, 0.05)

  // White foaming V-wake trailing behind the stern
  const wake = new THREE.Mesh(shared.wakeGeo, shared.wakeMat)
  wake.rotation.x = -Math.PI / 2
  wake.position.set(0, -0.02, -0.44)

  root.add(hull, prow, mast, sail, wake)

  const pts = route.points.map(([lon, lat]) => {
    const xz = lonLatToXZ(lon, lat)
    return new THREE.Vector3(xz.x, 0.22, xz.z)
  })
  const curve = new THREE.CatmullRomCurve3(pts, true)

  return {
    root,
    sail,
    wake,
    curve,
    speed: route.speed,
    t: tOffset,
    materials: [sailMat],
  }
}

export function createCreaturesAndEntities(scene, quality = 'high', budgets = null) {
  const group = new THREE.Group()
  scene.add(group)

  const disposables = []
  const isLow = quality === 'low' || budgets?.simplifiedAtmosphere

  // --- Shared Procedural Geometries & Materials ---
  const wingShape = new THREE.Shape()
  wingShape.moveTo(0, 0)
  wingShape.lineTo(0.45, 0.24)
  wingShape.lineTo(0.95, 0.1)
  wingShape.lineTo(0.72, -0.18)
  wingShape.lineTo(0.42, -0.12)
  wingShape.lineTo(0.24, -0.26)
  wingShape.lineTo(0, -0.14)
  wingShape.closePath()
  const dragonWingGeo = new THREE.ShapeGeometry(wingShape)
  dragonWingGeo.rotateX(-Math.PI / 2)

  const dragonBodyGeo = new THREE.ConeGeometry(0.11, 0.56, 6)
  dragonBodyGeo.rotateX(Math.PI / 2)
  const dragonNeckGeo = new THREE.CylinderGeometry(0.036, 0.06, 0.34, 6)
  dragonNeckGeo.rotateX(Math.PI / 2)
  const dragonHeadGeo = new THREE.ConeGeometry(0.06, 0.18, 5)
  dragonHeadGeo.rotateX(Math.PI / 2)
  const dragonTailGeo = new THREE.ConeGeometry(0.045, 0.58, 5)
  dragonTailGeo.rotateX(-Math.PI / 2)
  const breathGeo = new THREE.ConeGeometry(0.18, 0.72, 7, 1, true)
  const shadowGeo = new THREE.CircleGeometry(0.65, 14)
  const shadowMat = new THREE.MeshBasicMaterial({
    color: '#040608',
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
  })

  const shipHullGeo = new THREE.BoxGeometry(0.16, 0.08, 0.44)
  const shipProwGeo = new THREE.ConeGeometry(0.08, 0.16, 4)
  shipProwGeo.rotateX(Math.PI / 2)
  const shipMastGeo = new THREE.CylinderGeometry(0.011, 0.014, 0.42, 5)
  const shipSailGeo = new THREE.PlaneGeometry(0.24, 0.24)
  const wakeGeo = new THREE.ConeGeometry(0.2, 0.62, 3)
  const hullMat = new THREE.MeshStandardMaterial({ color: '#4d331d', roughness: 0.88 })
  const wakeMat = new THREE.MeshBasicMaterial({
    color: '#d8effa',
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
    depthWrite: false,
  })

  const shared = {
    dragonWingGeo,
    dragonBodyGeo,
    dragonNeckGeo,
    dragonHeadGeo,
    dragonTailGeo,
    breathGeo,
    shadowGeo,
    shadowMat,
    shipHullGeo,
    shipProwGeo,
    shipMastGeo,
    shipSailGeo,
    wakeGeo,
    hullMat,
    wakeMat,
  }
  disposables.push(
    dragonWingGeo,
    dragonBodyGeo,
    dragonNeckGeo,
    dragonHeadGeo,
    dragonTailGeo,
    breathGeo,
    shadowGeo,
    shadowMat,
    shipHullGeo,
    shipProwGeo,
    shipMastGeo,
    shipSailGeo,
    wakeGeo,
    hullMat,
    wakeMat
  )

  // 1. Spawn Soaring 3D Dragons
  const dragonCount = isLow ? 3 : DRAGON_PATROLS.length
  const dragons = []
  for (let i = 0; i < dragonCount; i++) {
    const actor = buildDragonActor(DRAGON_PATROLS[i], shared)
    group.add(actor.root, actor.shadow)
    dragons.push(actor)
  }

  // 2. Spawn Sailing Naval Fleets across Seas
  const ships = []
  const shipsPerRoute = isLow ? 1 : 2
  for (const route of NAVAL_ROUTES) {
    for (let s = 0; s < shipsPerRoute; s++) {
      const ship = buildShipActor(route, shared, s / shipsPerRoute)
      group.add(ship.root)
      ships.push(ship)
    }
  }

  // 3. Spawn Road Caravans moving along actual WORLD_ROADS splines
  const caravanWagonGeo = new THREE.BoxGeometry(0.11, 0.08, 0.18)
  const caravanTopGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.17, 6, 1, false, 0, Math.PI)
  caravanTopGeo.rotateZ(Math.PI / 2)
  caravanTopGeo.rotateY(Math.PI / 2)
  const wagonWoodMat = new THREE.MeshStandardMaterial({ color: '#5c4028', roughness: 0.9 })
  const wagonClothMat = new THREE.MeshStandardMaterial({ color: '#d8ccb2', roughness: 0.85 })
  disposables.push(caravanWagonGeo, caravanTopGeo, wagonWoodMat, wagonClothMat)

  const caravans = []
  const caravanRoadIds = ['kingsroad', 'roseroad', 'goldroad', 'valyrian-roads', 'dothraki-caravan']
  const activeRoads = WORLD_ROADS.filter((r) => caravanRoadIds.includes(r.id))
  for (const road of activeRoads) {
    const ctrl = road.path.map(([lon, lat]) => {
      const xz = lonLatToXZ(lon, lat)
      return new THREE.Vector3(xz.x, 0.4, xz.z)
    })
    if (ctrl.length < 2) continue
    const curve = new THREE.CatmullRomCurve3(ctrl)
    const count = isLow ? 1 : 2
    for (let c = 0; c < count; c++) {
      const wagon = new THREE.Group()
      const base = new THREE.Mesh(caravanWagonGeo, wagonWoodMat)
      const hood = new THREE.Mesh(caravanTopGeo, wagonClothMat)
      hood.position.y = 0.045
      wagon.add(base, hood)
      group.add(wagon)
      caravans.push({
        mesh: wagon,
        curve,
        road,
        t: (c * 0.47 + 0.15) % 1,
        dir: c % 2 === 0 ? 1 : -1,
        speed: 0.011 + c * 0.003,
      })
    }
  }

  // 4. Regional Land Creatures & Iconic Entities
  // 4A. Direwolf Pack prowling Wolfswood near Winterfell
  const wolfBodyGeo = new THREE.BoxGeometry(0.09, 0.07, 0.22)
  const wolfMat = new THREE.MeshStandardMaterial({ color: '#8d969e', roughness: 0.9 })
  const whiteWolfMat = new THREE.MeshStandardMaterial({ color: '#e8edf2', roughness: 0.85 }) // Ghost!
  disposables.push(wolfBodyGeo, wolfMat, whiteWolfMat)
  const wolfCenter = lonLatToXZ(-45.5, 44.5)
  const wolves = []
  const wolfTotal = isLow ? 3 : 6
  for (let i = 0; i < wolfTotal; i++) {
    const m = new THREE.Mesh(wolfBodyGeo, i === 0 ? whiteWolfMat : wolfMat)
    m.castShadow = true
    group.add(m)
    wolves.push({
      mesh: m,
      angle: (i / wolfTotal) * Math.PI * 2,
      radius: 1.8 + (i % 3) * 0.85,
      speed: 0.24 + (i % 2) * 0.05,
      latBase: 44.5,
      lonBase: -45.5,
    })
  }

  // 4B. Northern Mammoths patrolling Beyond the Wall (Haunted Forest)
  const mammothBodyGeo = new THREE.SphereGeometry(0.16, 8, 6)
  const mammothTuskGeo = new THREE.ConeGeometry(0.025, 0.18, 4)
  const mammothMat = new THREE.MeshStandardMaterial({ color: '#4f3a2c', roughness: 0.95 })
  const tuskMat = new THREE.MeshStandardMaterial({ color: '#e8e0cf', roughness: 0.65 })
  disposables.push(mammothBodyGeo, mammothTuskGeo, mammothMat, tuskMat)
  const mammothCenter = lonLatToXZ(-42.5, 56.4)
  const mammoths = []
  const mammothTotal = isLow ? 2 : 4
  for (let i = 0; i < mammothTotal; i++) {
    const mg = new THREE.Group()
    const body = new THREE.Mesh(mammothBodyGeo, mammothMat)
    body.scale.set(0.95, 1.0, 1.25)
    const tL = new THREE.Mesh(mammothTuskGeo, tuskMat)
    tL.position.set(-0.07, -0.02, 0.2)
    tL.rotation.x = 1.15
    const tR = new THREE.Mesh(mammothTuskGeo, tuskMat)
    tR.position.set(0.07, -0.02, 0.2)
    tR.rotation.x = 1.15
    mg.add(body, tL, tR)
    group.add(mg)
    mammoths.push({
      mesh: mg,
      angle: (i / mammothTotal) * Math.PI * 2,
      radius: 2.2 + i * 0.75,
      speed: 0.08 + i * 0.015,
    })
  }

  // 4C. Dothraki Khalasar Riders sweeping across the Dothraki Sea
  const riderGeo = new THREE.ConeGeometry(0.06, 0.18, 5)
  const riderMat = new THREE.MeshStandardMaterial({ color: '#8f5830', roughness: 0.85 })
  disposables.push(riderGeo, riderMat)
  const dothrakiCenter = lonLatToXZ(50.2, 13.5)
  const riders = []
  const riderTotal = isLow ? 5 : 10
  for (let i = 0; i < riderTotal; i++) {
    const r = new THREE.Mesh(riderGeo, riderMat)
    group.add(r)
    riders.push({
      mesh: r,
      offsetAng: (i / riderTotal) * 0.85,
      radius: 4.5 + (i % 3) * 0.9,
      phase: i * 0.9,
    })
  }

  // 5. Iconic Sea Creatures: Sunset Sea Kraken (near Iron Islands) & Shivering Sea Whales
  const krakenGroup = new THREE.Group()
  const krakenPos = lonLatToXZ(-66.5, 22.0)
  krakenGroup.position.set(krakenPos.x, 0.16, krakenPos.z)
  const krakenMat = new THREE.MeshStandardMaterial({ color: '#1b2733', roughness: 0.42, metalness: 0.18 })
  const tentacleGeo = new THREE.ConeGeometry(0.11, 1.05, 6)
  const swirlRingGeo = new THREE.RingGeometry(0.85, 1.35, 24)
  swirlRingGeo.rotateX(-Math.PI / 2)
  disposables.push(krakenMat, tentacleGeo, swirlRingGeo)

  const krakenTentacles = []
  for (let t = 0; t < 6; t++) {
    const a = (t / 6) * Math.PI * 2
    const tent = new THREE.Mesh(tentacleGeo, krakenMat)
    tent.position.set(Math.cos(a) * 0.62, 0.18, Math.sin(a) * 0.62)
    tent.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45)
    krakenGroup.add(tent)
    krakenTentacles.push({ mesh: tent, baseAngle: a })
  }
  const krakenFoam = new THREE.Mesh(swirlRingGeo, wakeMat)
  krakenFoam.position.y = 0.04
  krakenGroup.add(krakenFoam)
  group.add(krakenGroup)

  // Shivering Sea Whale Pod breaching gently
  const whaleGeo = new THREE.SphereGeometry(0.24, 10, 8)
  const whaleMat = new THREE.MeshStandardMaterial({ color: '#273f54', roughness: 0.32, metalness: 0.15 })
  disposables.push(whaleGeo, whaleMat)
  const whaleOrigin = lonLatToXZ(12.0, 42.0)
  const whales = []
  for (let w = 0; w < 2; w++) {
    const wg = new THREE.Group()
    const body = new THREE.Mesh(whaleGeo, whaleMat)
    body.scale.set(0.65, 0.52, 1.95)
    const ring = new THREE.Mesh(swirlRingGeo, wakeMat)
    ring.scale.setScalar(0.55)
    ring.position.y = 0.02
    wg.add(body, ring)
    group.add(wg)
    whales.push({ group: wg, body, ring, offset: w * 3.1 })
  }

  const tmpPos = new THREE.Vector3()
  const tmpNext = new THREE.Vector3()
  let suppressAmbientDragons = false

  function setSuppressAmbientDragons(flag) {
    suppressAmbientDragons = Boolean(flag)
  }

  function update(dt, timeSec, dispScale, distance, reducedMotion) {
    const animDt = Math.min(0.05, Math.max(0.001, dt))

    // 1. Update Soaring Ambient 3D Dragons (slow heavy strokes + extended gliding + zero fluttering!)
    const showDragons = distance < 165 && !suppressAmbientDragons
    for (let i = 0; i < dragons.length; i++) {
      const d = dragons[i]
      d.root.visible = showDragons
      d.shadow.visible = showDragons && distance < 95
      if (!showDragons) continue

      if (!reducedMotion) {
        d.orbitAngle += animDt * d.cfg.speed * 0.72
        d.glidePhase += animDt * 0.38
        d.tailPhase += animDt * 1.5
      }

      const a = d.orbitAngle
      const dx = d.center.x + Math.cos(a) * d.cfg.radius
      const dz = d.center.z + Math.sin(a) * d.cfg.radius * 0.78
      const nextA = a + 0.06 * Math.sign(d.cfg.speed)
      const nx = d.center.x + Math.cos(nextA) * d.cfg.radius
      const nz = d.center.z + Math.sin(nextA) * d.cfg.radius * 0.78

      // Smooth gliding periods alternating with slow, weighted reptile wing strokes (~2.4 rad/s)
      const glideWave = Math.sin(d.glidePhase)
      const targetGlide = reducedMotion ? 0.85 : glideWave > 0.15 ? THREE.MathUtils.smoothstep(glideWave, 0.15, 0.72) : 0
      d.glideBlend = THREE.MathUtils.lerp(d.glideBlend, targetGlide, 1 - Math.exp(-1.8 * animDt))

      const wingFreq = (2.45 / Math.pow(d.cfg.scale, 0.25)) * (1 - d.glideBlend * 0.3)
      if (!reducedMotion) {
        d.wingPhase += animDt * wingFreq
      }
      const stroke = Math.sin(d.wingPhase) + 0.2 * Math.sin(d.wingPhase * 2 - 0.5)
      const wingAmp = 0.44 * (1 - d.glideBlend * 0.8)
      const flap = d.glideBlend * 0.12 + stroke * wingAmp

      // Subtle torso heave coupled to wing downstroke + gentle thermal float
      const heave = reducedMotion ? 0 : -Math.sin(d.wingPhase - 0.35) * wingAmp * 0.14 + Math.sin(d.glidePhase * 0.8) * 0.22
      const dy = d.cfg.altitude + dispScale * 0.35 + heave
      d.root.position.set(dx, dy, dz)

      const heading = Math.atan2(nx - dx, nz - dz)
      const bank = Math.sign(d.cfg.speed) * -0.26
      d.root.rotation.set(0, heading, bank)

      d.leftWingPivot.rotation.z = flap
      d.rightWingPivot.rotation.z = -flap
      d.tail.rotation.y = reducedMotion ? 0 : Math.sin(d.tailPhase) * 0.16

      // Smoothly ramped fire-breath glow (no harsh toggling)
      const breathWave = Math.sin(d.glidePhase * 0.75 + i * 1.3)
      const targetBreath = !reducedMotion && distance < 72 && breathWave > 0.86 ? (breathWave - 0.86) / 0.14 : 0
      d.breathLevel = THREE.MathUtils.lerp(d.breathLevel, targetBreath, 1 - Math.exp(-3.5 * animDt))
      d.breathMat.opacity = d.breathLevel * 0.78
      d.breath.visible = d.breathLevel > 0.02
      if (d.breath.visible) {
        d.breath.scale.set(0.65 + d.breathLevel * 0.45, 0.65 + d.breathLevel * 0.55, 0.65 + d.breathLevel * 0.45)
      }

      d.shadow.position.set(dx + 0.45, 0.32 + dispScale * 0.22, dz + 0.45)
      d.shadow.rotation.z = -heading
    }

    // 2. Update Sailing Fleets & Trailing Wakes
    const showShips = distance < 148
    for (let i = 0; i < ships.length; i++) {
      const s = ships[i]
      s.root.visible = showShips
      if (!showShips) continue

      if (!reducedMotion) {
        s.t = (s.t + dt * s.speed) % 1
      }
      s.curve.getPointAt(s.t, tmpPos)
      s.curve.getPointAt((s.t + 0.01) % 1, tmpNext)
      const waveBob = reducedMotion ? 0 : Math.sin(timeSec * 2.4 + i * 1.7) * 0.025
      s.root.position.set(tmpPos.x, 0.22 + waveBob, tmpPos.z)
      const heading = Math.atan2(tmpNext.x - tmpPos.x, tmpNext.z - tmpPos.z)
      const roll = reducedMotion ? 0 : Math.sin(timeSec * 2.1 + i) * 0.09
      s.root.rotation.set(0, heading, roll)

      const wakePulse = 0.88 + Math.sin(timeSec * 4.5 + i) * 0.16
      s.wake.scale.set(wakePulse, wakePulse, 1)
    }

    // 3. Update Road Caravans (visible at Region -> Close zoom)
    const showLandEntities = distance < 68
    for (let i = 0; i < caravans.length; i++) {
      const c = caravans[i]
      c.mesh.visible = showLandEntities
      if (!showLandEntities) continue

      if (!reducedMotion) {
        c.t += dt * c.speed * c.dir
        if (c.t > 0.96) {
          c.t = 0.96
          c.dir = -1
        } else if (c.t < 0.04) {
          c.t = 0.04
          c.dir = 1
        }
      }
      c.curve.getPointAt(c.t, tmpPos)
      c.curve.getPointAt(THREE.MathUtils.clamp(c.t + 0.015 * c.dir, 0, 1), tmpNext)
      const baseH = 0.22 + dispScale * 0.24
      c.mesh.position.set(tmpPos.x, baseH, tmpPos.z)
      c.mesh.rotation.y = Math.atan2(tmpNext.x - tmpPos.x, tmpNext.z - tmpPos.z)
    }

    // 4. Update Direwolves, Mammoths & Dothraki Khalasar
    for (let i = 0; i < wolves.length; i++) {
      const w = wolves[i]
      w.mesh.visible = showLandEntities
      if (!showLandEntities) continue
      const a = w.angle + (reducedMotion ? 0 : timeSec * w.speed)
      const wx = wolfCenter.x + Math.cos(a) * w.radius
      const wz = wolfCenter.z + Math.sin(a) * w.radius * 0.72
      const wy = Math.max(0.28, sampleSurfaceY(w.latBase, w.lonBase, dispScale) + 0.06)
      const hop = reducedMotion ? 0 : Math.abs(Math.sin(timeSec * 7.5 + i)) * 0.045
      w.mesh.position.set(wx, wy + hop, wz)
      w.mesh.rotation.y = -a
    }

    for (let i = 0; i < mammoths.length; i++) {
      const m = mammoths[i]
      m.mesh.visible = showLandEntities
      if (!showLandEntities) continue
      const a = m.angle + (reducedMotion ? 0 : timeSec * m.speed)
      const mx = mammothCenter.x + Math.cos(a) * m.radius
      const mz = mammothCenter.z + Math.sin(a) * m.radius * 0.65
      const my = Math.max(0.32, sampleSurfaceY(56.4, -42.5, dispScale) + 0.14)
      m.mesh.position.set(mx, my, mz)
      m.mesh.rotation.y = -a
    }

    for (let i = 0; i < riders.length; i++) {
      const r = riders[i]
      r.mesh.visible = showLandEntities
      if (!showLandEntities) continue
      const a = (reducedMotion ? 0 : timeSec * 0.26) + r.offsetAng
      const rx = dothrakiCenter.x + Math.cos(a) * r.radius
      const rz = dothrakiCenter.z + Math.sin(a) * r.radius * 0.58
      const ry = Math.max(0.3, sampleSurfaceY(13.5, 50.2, dispScale) + 0.1)
      const gallop = reducedMotion ? 0 : Math.abs(Math.sin(timeSec * 9.5 + r.phase)) * 0.05
      r.mesh.position.set(rx, ry + gallop, rz)
      r.mesh.rotation.y = -a
    }

    // 5. Update Sunset Sea Kraken & Shivering Sea Whale Pod
    const showSeaBeasts = distance < 118
    krakenGroup.visible = showSeaBeasts
    if (showSeaBeasts && !reducedMotion) {
      const emerge = Math.sin(timeSec * 0.55) * 0.5 + 0.5
      krakenGroup.rotation.y = timeSec * 0.18
      krakenFoam.scale.setScalar(0.85 + emerge * 0.35)
      for (let t = 0; t < krakenTentacles.length; t++) {
        const kt = krakenTentacles[t]
        const wave = Math.sin(timeSec * 2.2 + t * 1.1)
        kt.mesh.position.y = -0.18 + emerge * 0.45 + wave * 0.08
        kt.mesh.rotation.x = Math.sin(kt.baseAngle) * (0.35 + wave * 0.22)
      }
    }

    for (let w = 0; w < whales.length; w++) {
      const wh = whales[w]
      wh.group.visible = showSeaBeasts
      if (!showSeaBeasts) continue
      const a = (reducedMotion ? 0 : timeSec * 0.14) + wh.offset
      const wx = whaleOrigin.x + Math.cos(a) * 5.2
      const wz = whaleOrigin.z + Math.sin(a) * 3.1
      const breach = reducedMotion ? 0.06 : Math.sin(timeSec * 1.15 + wh.offset)
      wh.group.position.set(wx, 0.16, wz)
      wh.group.rotation.y = -a
      wh.body.position.y = breach * 0.14 - 0.03
      wh.body.rotation.x = Math.cos(timeSec * 1.15 + wh.offset) * 0.28
      wh.ring.scale.setScalar(0.5 + Math.max(0, breach) * 0.45)
    }
  }

  function dispose() {
    for (const d of dragons) {
      for (const m of d.materials) m.dispose()
    }
    for (const s of ships) {
      for (const m of s.materials) m.dispose()
    }
    for (const d of disposables) d.dispose?.()
  }

  return {
    setSuppressAmbientDragons,
    update,
    dispose,
  }
}
