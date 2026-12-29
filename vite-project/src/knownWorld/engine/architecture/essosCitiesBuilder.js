// Bespoke High-Detail 3D Architectural Builders for Major Essos Cities:
// 1. Meereen — The Great Pyramid City (8-tier Great Pyramid, Noble Pyramids, Daznak's Pit, Skahazadhan harbor)
// 2. Yunkai  — The Yellow City (terraced ochre sandstone Wise Masters' palaces, vaulted loggias, silk bazaars)
// 3. Astapor — The Red City (fortified red-brick grid, Plaza of Pride + Bronze Harpy monument, Unsullied barracks)
// 4. Qarth   — The City of Spires (triple concentric carved walls in red/grey/black stone, ivory palaces,
//              slender eastern spires, Jade Sea harbor, and House of the Undying with blue shade-of-the-evening grove)

import * as THREE from 'three'
import {
  addPart,
  addMechanicalBase,
  addCrenellatedWall,
  addGatehouse,
  addDetailedTower,
  addHarborComplex,
  addSmokeColumn,
  addRibbedDome,
  addColonnadePavilion,
} from './architecturePrimitives.js'

// Helper: Multi-tiered stepped Ghiscari pyramid with cornice rims, corner buttresses,
// optional cardinal stairways, parapet teeth, and summit pavilion/gardens
function addSteppedPyramid(g, m, cx, baseY, cz, opts = {}) {
  const tiers = opts.tiers || 5
  const baseW = opts.baseW || 0.72
  const totalH = opts.totalH || 0.84
  const mats = opts.mats || [m.ghiscariBrick || m.sandstone, m.sandstone]
  const trimMat = opts.trimMat || m.paleMarble
  const stageBase = opts.stage || 0.16
  const tierH = totalH / tiers

  let curY = baseY
  let topW = baseW
  for (let t = 0; t < tiers; t++) {
    const frac = t / tiers
    const w = baseW * (1 - frac * 0.76)
    topW = w
    const mat = mats[t % mats.length]
    const stage = stageBase + frac * 0.48

    // Main stepped ziggurat tier block
    addPart(g, new THREE.BoxGeometry(w, tierH * 1.04, w), mat, cx, curY + tierH * 0.5, cz, stage)

    // Carved stone cornice rim & subtle terrace parapet edging on alternating tiers
    if (opts.detailed || t % 2 === 0 || t === tiers - 1) {
      addPart(
        g,
        new THREE.BoxGeometry(w * 1.03, Math.min(0.024, tierH * 0.17), w * 1.03),
        trimMat,
        cx,
        curY + tierH - 0.006,
        cz,
        stage + 0.04,
        { detailLevel: t === 0 ? 'core' : 'fine', noShadow: true }
      )
    }

    // Recessed shadow colonnade / arched niches on lower-to-mid pyramid faces
    if (opts.detailed && t >= 1 && t < tiers - 1) {
      addPart(
        g,
        new THREE.BoxGeometry(w * 0.62, tierH * 0.42, w * 1.018),
        m.windowDark,
        cx,
        curY + tierH * 0.46,
        cz,
        stage + 0.06,
        { detailLevel: 'fine', noShadow: true }
      )
      addPart(
        g,
        new THREE.BoxGeometry(w * 1.018, tierH * 0.42, w * 0.62),
        m.windowDark,
        cx,
        curY + tierH * 0.46,
        cz,
        stage + 0.06,
        { detailLevel: 'fine', noShadow: true }
      )
    }

    // Corner battered masonry pilasters on monumental pyramids
    if (opts.detailed && t < tiers - 1) {
      const off = w * 0.48
      const pw = Math.max(0.036, w * 0.09)
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          addPart(
            g,
            new THREE.BoxGeometry(pw, tierH * 1.06, pw),
            mats[(t + 1) % mats.length],
            cx + sx * off,
            curY + tierH * 0.5,
            cz + sz * off,
            stage + 0.03,
            { detailLevel: 'fine' }
          )
        }
      }
    }

    // Terraced hanging garden greenery strips on upper ledges of the Great Pyramid
    if (opts.hangingGardens && (t === 2 || t === 4 || t === tiers - 1)) {
      const gOff = w * 0.44
      addPart(
        g,
        new THREE.BoxGeometry(w * 0.58, 0.035, 0.055),
        m.greenery,
        cx,
        curY + tierH + 0.015,
        cz + gOff,
        stage + 0.08,
        { detailLevel: 'fine', noShadow: true }
      )
      addPart(
        g,
        new THREE.BoxGeometry(w * 0.58, 0.035, 0.055),
        m.greenery,
        cx,
        curY + tierH + 0.015,
        cz - gOff,
        stage + 0.08,
        { detailLevel: 'fine', noShadow: true }
      )
    }

    curY += tierH
  }

  // Monumental external stepped stair ramps climbing cleanly INWARD up the cardinal pyramid faces
  if (opts.stairways) {
    const stairW = Math.max(0.09, baseW * 0.14)
    const stepCount = Math.max(4, tiers - 1)
    const dirs = [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ]
    const activeDirs = opts.stairways === 4 ? dirs : dirs.slice(0, 2)
    for (let i = 0; i < activeDirs.length; i++) {
      const [dx, dz] = activeDirs[i]
      // Build genuine stepped stone flight hugging each ziggurat terrace cleanly (zero floating sticks!)
      for (let s = 0; s < stepCount; s++) {
        const frac = s / tiers
        const tierW = baseW * (1 - frac * 0.76)
        const sy = baseY + (s + 0.5) * tierH
        const outDist = tierW * 0.5 + 0.025
        const sx = cx + dx * outDist
        const sz = cz + dz * outDist
        addPart(
          g,
          new THREE.BoxGeometry(dx !== 0 ? 0.075 : stairW, tierH * 1.04, dz !== 0 ? 0.075 : stairW),
          trimMat,
          sx,
          sy,
          sz,
          stageBase + 0.26 + frac * 0.22,
          { detailLevel: 'fine' }
        )
      }
    }
  }

  return { topY: curY, topW }
}

// Helper: Sculpted Bronze Harpy Monument (Astapor's Plaza of Pride & Meereen's Great Pyramid apex)
function addBronzeHarpyStatue(g, m, cx, baseY, cz, scale = 1, stage = 0.78) {
  const bronzeMat = m.agedBronze || m.bronze
  // Stepped carved plinth
  addPart(g, new THREE.CylinderGeometry(0.065 * scale, 0.095 * scale, 0.08 * scale, 8), m.darkStone, cx, baseY + 0.04 * scale, cz, stage)
  // Upright winged torso & raised head
  addPart(g, new THREE.CylinderGeometry(0.022 * scale, 0.036 * scale, 0.16 * scale, 7), bronzeMat, cx, baseY + 0.16 * scale, cz, stage + 0.03)
  addPart(g, new THREE.SphereGeometry(0.026 * scale, 7, 6), bronzeMat, cx, baseY + 0.26 * scale, cz, stage + 0.04)
  // Swept outstretched bronze wings (distinct iconic silhouette!)
  for (const sgn of [-1, 1]) {
    addPart(
      g,
      new THREE.BoxGeometry(0.14 * scale, 0.042 * scale, 0.016 * scale),
      bronzeMat,
      cx + sgn * 0.075 * scale,
      baseY + 0.21 * scale,
      cz - 0.01 * scale,
      stage + 0.05,
      { rz: sgn * 0.42, ry: -sgn * 0.18, detailLevel: 'fine' }
    )
    addPart(
      g,
      new THREE.ConeGeometry(0.024 * scale, 0.11 * scale, 4),
      bronzeMat,
      cx + sgn * 0.145 * scale,
      baseY + 0.255 * scale,
      cz - 0.02 * scale,
      stage + 0.06,
      { rz: -sgn * 1.05, detailLevel: 'fine', noShadow: true }
    )
  }
  // Curved scorpion/serpent tail base
  addPart(
    g,
    new THREE.TorusGeometry(0.042 * scale, 0.011 * scale, 5, 10, Math.PI * 1.2),
    bronzeMat,
    cx,
    baseY + 0.1 * scale,
    cz - 0.032 * scale,
    stage + 0.05,
    { rx: 0.4, detailLevel: 'fine', noShadow: true }
  )
}

// Helper: Dense flat-roofed Essos courtyard & terraced bazaar district (NO European pitched roofs!)
function addGhiscariQuarter(g, m, blocks, wallMatA, wallMatB, accentCloth, stageStart = 0.22) {
  for (let i = 0; i < blocks.length; i++) {
    const [bx, baseY, bz, bw, bh, bd] = blocks[i]
    const mat = i % 2 === 0 ? wallMatA : wallMatB
    const st = stageStart + (i % 6) * 0.035

    // Stepped mudbrick/sandstone lower block
    addPart(g, new THREE.BoxGeometry(bw, bh, bd), mat, bx, baseY + bh * 0.5, bz, st)
    // Flat parapet rooftop rim with recessed shaded terrace
    addPart(
      g,
      new THREE.BoxGeometry(bw * 1.04, 0.026, bd * 1.04),
      m.paleMarble,
      bx,
      baseY + bh + 0.012,
      bz,
      st + 0.04,
      { detailLevel: 'fine', noShadow: true }
    )
    // Occasional upper roof loggia / wind-catcher turret or colorful bazaar cloth awning
    if (i % 3 === 0) {
      addPart(
        g,
        new THREE.BoxGeometry(bw * 0.46, bh * 0.42, bd * 0.46),
        wallMatB,
        bx + bw * 0.15,
        baseY + bh + bh * 0.21,
        bz - bd * 0.14,
        st + 0.07,
        { detailLevel: 'fine' }
      )
    } else if (i % 3 === 1 && accentCloth) {
      addPart(
        g,
        new THREE.BoxGeometry(bw * 0.72, 0.016, bd * 0.42),
        accentCloth,
        bx,
        baseY + bh * 0.64,
        bz + bd * 0.62,
        st + 0.09,
        { rx: 0.2, detailLevel: 'fine', noShadow: true }
      )
    }
    // Warm lit window slits at dusk/night
    if (i % 2 === 0) {
      addPart(
        g,
        new THREE.BoxGeometry(bw * 0.58, 0.036, bd * 1.03),
        m.windowLit,
        bx,
        baseY + bh * 0.66,
        bz,
        st + 0.1,
        { detailLevel: 'fine', noShadow: true }
      )
    }
  }
}

// Helper: Segmented Carved Curved Defensive Wall Ring with Bastion Towers & Ceremonial Arch Gates
// Replaces primitive torus rings with genuine stone-block medieval/eastern curtain architecture!
function addConcentricCarvedWall(g, m, cx, baseY, cz, radius, height, thickness, mat, opts = {}) {
  const segs = opts.segs || 20
  const towerEvery = opts.towerEvery || 4
  const gapAngles = opts.gapAngles || [] // Angles where harbor/gate portals open
  const stageBase = opts.stage || 0.16
  const trimMat = opts.trimMat || m.paleMarble

  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2
    const a1 = ((i + 1) / segs) * Math.PI * 2
    const aMid = (a0 + a1) * 0.5

    // Skip open harbor break segments
    const inGap = gapAngles.some(([gMin, gMax]) => aMid >= gMin && aMid <= gMax)
    if (inGap) continue

    const chordLen = 2 * radius * Math.sin(Math.PI / segs) * 1.06
    const wx = cx + Math.cos(aMid) * radius
    const wz = cz + Math.sin(aMid) * radius
    const ry = -aMid + Math.PI / 2

    // Main curved curtain masonry segment
    addPart(g, new THREE.BoxGeometry(chordLen, height, thickness), mat, wx, baseY + height * 0.5, wz, stageBase + (i % 5) * 0.02, {
      ry,
    })
    // Carved top cornice parapet ledge
    addPart(
      g,
      new THREE.BoxGeometry(chordLen * 1.02, 0.032, thickness * 1.24),
      trimMat,
      wx,
      baseY + height + 0.014,
      wz,
      stageBase + 0.08,
      { ry, detailLevel: 'fine', noShadow: true }
    )

    // Fortified bastion turret / carved pylon tower at regular intervals
    if (i % towerEvery === 0) {
      const tx = cx + Math.cos(a0) * radius
      const tz = cz + Math.sin(a0) * radius
      addPart(
        g,
        new THREE.CylinderGeometry(thickness * 0.85, thickness * 1.05, height * 1.32, 8),
        mat,
        tx,
        baseY + height * 0.66,
        tz,
        stageBase + 0.1
      )
      if (opts.spireCap) {
        addPart(
          g,
          new THREE.ConeGeometry(thickness * 0.72, height * 0.58, 8),
          opts.spireMat || m.goldStone,
          tx,
          baseY + height * 1.32 + height * 0.28,
          tz,
          stageBase + 0.14,
          { detailLevel: 'fine' }
        )
      }
    }
  }
}

// =========================================================================================
// 1. MEEREEN — THE GREAT PYRAMID CITY (local children: Great Pyramid (0, -0.14), Daznak's Pit (0.68, 0.44))
// =========================================================================================
export function buildMeereenArchitecture(g, m, eraState = null) {
  const brickA = m.ghiscariBrick || m.sandstone
  const brickB = m.ghiscariRedBrick || m.redStone
  const ochre = m.ghiscariYellow || m.sandstone
  const pale = m.paleMarble

  // Grounded terraced bedrock & multicolored Ghiscari city foundation (embeds deeply into coastal terrain)
  addMechanicalBase(g, m, 1.62, brickA)

  // Paved central urban terrace plaza linking the Great Pyramid, Noble Pyramids & Daznak's Pit
  addPart(g, new THREE.CylinderGeometry(1.48, 1.54, 0.07, 24), m.sandstone, 0, 0.175, 0, 0.06)

  // --- THE GREAT PYRAMID OF MEEREEN (exact child alignment: x = 0.0, z = -0.14) ---
  const gp = addSteppedPyramid(g, m, 0.0, 0.2, -0.14, {
    tiers: 8,
    baseW: 1.04,
    totalH: 1.32,
    mats: [brickA, ochre, brickB, m.sandstone],
    trimMat: ochre,
    detailed: true,
    hangingGardens: true,
    stairways: 4,
    stage: 0.12,
  })
  // Summit royal terrace pavilion, hanging garden cypress trees & crowning Harpy monument
  addPart(g, new THREE.BoxGeometry(gp.topW * 0.88, 0.13, gp.topW * 0.88), m.sandstone, 0.0, gp.topY + 0.065, -0.14, 0.68)
  addColonnadePavilion(g, m, 0.0, gp.topY + 0.13, -0.14, gp.topW * 0.36, 0.13, 6, pale, m.goldStone, 0.72)
  // Summit corner braziers & garden foliage
  for (const [gx, gz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const ox = gx * gp.topW * 0.4
    const oz = -0.14 + gz * gp.topW * 0.4
    addPart(g, new THREE.ConeGeometry(0.036, 0.09, 6), m.greenery, ox, gp.topY + 0.05, oz, 0.74, { detailLevel: 'fine', noShadow: true })
    addPart(g, new THREE.SphereGeometry(0.022, 5, 5), m.torch, ox * 0.75, gp.topY + 0.15, -0.14 + gz * gp.topW * 0.3, 0.8, {
      isTorch: true,
      detailLevel: 'fine',
      noShadow: true,
    })
  }
  if (eraState !== 'liberated') {
    addBronzeHarpyStatue(g, m, 0.0, gp.topY + 0.32, -0.14, 0.95, 0.82)
  }

  // --- FOUR DISTINCT NOBLE PYRAMIDS (varied heights, materials & stepped profiles) ---
  addSteppedPyramid(g, m, -0.78, 0.2, -0.54, {
    tiers: 5,
    baseW: 0.46,
    totalH: 0.62,
    mats: [ochre, brickA],
    trimMat: m.sandstone,
    detailed: true,
    stairways: 2,
    stage: 0.24,
  })
  addSteppedPyramid(g, m, 0.74, 0.2, -0.58, {
    tiers: 4,
    baseW: 0.42,
    totalH: 0.54,
    mats: [brickB, brickA],
    trimMat: ochre,
    detailed: true,
    stairways: 2,
    stage: 0.28,
  })
  addSteppedPyramid(g, m, -0.82, 0.2, 0.26, {
    tiers: 4,
    baseW: 0.38,
    totalH: 0.48,
    mats: [m.sandstone, brickA],
    trimMat: ochre,
    stairways: 2,
    stage: 0.3,
  })
  addSteppedPyramid(g, m, -0.18, 0.2, -0.92, {
    tiers: 4,
    baseW: 0.36,
    totalH: 0.44,
    mats: [brickA, brickB],
    trimMat: ochre,
    stage: 0.32,
  })

  // --- DAZNAK'S PIT AMPHITHEATER (exact child alignment: x = 0.68, z = 0.44) ---
  const pitX = 0.68
  const pitZ = 0.44
  // Outer elliptical sandstone colosseum wall + radial buttress arcade
  addPart(g, new THREE.CylinderGeometry(0.42, 0.45, 0.28, 22, 1, true), brickA, pitX, 0.34, pitZ, 0.34)
  addPart(g, new THREE.CylinderGeometry(0.36, 0.38, 0.22, 20, 1, true), ochre, pitX, 0.31, pitZ, 0.36)
  // Stepped interior seating bowl & warm sunken sand fighting floor
  addPart(g, new THREE.TorusGeometry(0.39, 0.052, 6, 22), m.sandstone, pitX, 0.46, pitZ, 0.38, { rx: Math.PI / 2 })
  addPart(g, new THREE.TorusGeometry(0.31, 0.045, 6, 20), brickA, pitX, 0.35, pitZ, 0.4, { rx: Math.PI / 2, detailLevel: 'fine' })
  addPart(g, new THREE.CylinderGeometry(0.27, 0.27, 0.06, 18), m.sandstone, pitX, 0.22, pitZ, 0.32)
  // Royal crimson & gold viewing canopy on the northern rim of Daznak's Pit
  addPart(g, new THREE.BoxGeometry(0.22, 0.08, 0.1), m.clothRed, pitX, 0.54, pitZ - 0.36, 0.46, { detailLevel: 'fine' })
  for (let p = 0; p < 12; p++) {
    const a = (p / 12) * Math.PI * 2
    addPart(
      g,
      new THREE.BoxGeometry(0.036, 0.3, 0.048),
      brickB,
      pitX + Math.cos(a) * 0.44,
      0.34,
      pitZ + Math.sin(a) * 0.44,
      0.42,
      { ry: -a, detailLevel: 'fine' }
    )
  }

  // --- TEMPLE OF THE GRACES (Blue-domed white marble sanctuary south-west of Great Pyramid) ---
  addPart(g, new THREE.CylinderGeometry(0.24, 0.27, 0.22, 10), pale, -0.26, 0.3, 0.62, 0.34)
  addRibbedDome(g, m, -0.26, 0.41, 0.62, 0.21, m.clothBlue, m.goldStone, 0.46, { ribs: 6 })

  // --- DENSE MULTICOLORED GHISCARI RESIDENTIAL, MARKET & MERCHANT DISTRICTS ---
  addGhiscariQuarter(
    g,
    m,
    [
      [-0.54, 0.2, 0.72, 0.24, 0.16, 0.2],
      [-0.02, 0.2, 0.86, 0.26, 0.15, 0.18],
      [0.24, 0.2, 0.68, 0.22, 0.18, 0.2],
      [-0.96, 0.2, -0.14, 0.22, 0.17, 0.24],
      [0.98, 0.2, -0.14, 0.24, 0.18, 0.26],
      [0.36, 0.2, -0.92, 0.26, 0.16, 0.2],
      [-0.58, 0.2, -0.98, 0.22, 0.15, 0.18],
      [0.14, 0.2, 0.48, 0.2, 0.14, 0.18],
    ],
    brickA,
    ochre,
    m.clothRed,
    0.26
  )

  // --- FORTIFIED MULTICOLORED CITY WALLS & STEPPED STONE GATES ---
  addCrenellatedWall(g, m, 0.0, 0.32, -1.26, 1.88, 0.26, 0.12, brickA, 0.16, 0, { braziers: true })
  addCrenellatedWall(g, m, 1.32, 0.32, -0.04, 1.82, 0.26, 0.12, brickB, 0.18, Math.PI / 2)
  addCrenellatedWall(g, m, -1.32, 0.32, -0.16, 1.56, 0.26, 0.12, brickA, 0.18, Math.PI / 2)
  addCrenellatedWall(g, m, 0.32, 0.32, 1.12, 1.54, 0.24, 0.12, brickA, 0.2, 0)
  // Grand Northern Skahazadhan River Gate & Southern Merchant Gatehouse
  addGatehouse(g, m, 0.0, 0.24, -1.26, brickB, 0.34, { scale: 0.74, ry: Math.PI })
  addGatehouse(g, m, 0.22, 0.24, 1.12, brickA, 0.36, { scale: 0.72, ry: 0 })
  // Corner square Ghiscari bastion watchtowers
  ;[[-1.26, -1.2], [1.26, -1.16], [1.26, 1.04], [-1.26, 0.64]].forEach(([tx, tz], i) => {
    addDetailedTower(g, m, tx, 0.18, tz, 0.11, 0.46, i % 2 === 0 ? brickB : ochre, 'battlement', 0.36 + i * 0.03, { sides: 4 })
  })

  // --- SKAHAZADHAN RIVER MOUTH & COASTAL SLAVER'S BAY HARBOR ---
  // River delta channel flowing along the north wall into Slaver's Bay
  addPart(g, new THREE.BoxGeometry(2.2, 0.07, 0.22), m.water, -0.16, 0.145, -1.44, 0.08)
  // Western/Southern Maritime Harbor with quays, piers & curved-hull galleys
  addHarborComplex(g, m, -0.78, 0.14, 1.16, 1.08, 0.38, 2)

  // --- FERTILE IRRIGATED AGRICULTURAL GARDENS OUTSIDE EASTERN WALL ---
  for (let a = 0; a < 3; a++) {
    addPart(
      g,
      new THREE.BoxGeometry(0.18, 0.04, 0.36),
      m.greenery,
      1.48,
      0.16,
      -0.55 + a * 0.52,
      0.44,
      { detailLevel: 'fine', noShadow: true }
    )
  }

  if (eraState === 'damaged' || eraState === 'ruined') {
    addSmokeColumn(g, m, 0.22, 0.72, 0.18)
  }
  return g
}

// =========================================================================================
// 2. YUNKAI — THE YELLOW CITY (Warm golden-ochre sandstone palaces, vaulted courtyards, silk bazaars)
// =========================================================================================
export function buildYunkaiArchitecture(g, m, eraState = null) {
  const yellow = m.ghiscariYellow || m.sandstone
  const ochre = m.sandstone
  const pale = m.paleMarble
  const gold = m.goldStone

  // Grounded golden-sandstone foundation & warm ochre urban plateau (kept distinct & compact so it never clips Meereen/Astapor)
  addMechanicalBase(g, m, 1.34, yellow)
  addPart(g, new THREE.CylinderGeometry(1.22, 1.28, 0.07, 22), ochre, 0, 0.17, 0, 0.06)

  // --- ORNATE YELLOW-SANDSTONE PERIMETER WALLS & DOMED WATCHTOWERS ---
  addConcentricCarvedWall(g, m, 0, 0.18, -0.06, 1.08, 0.25, 0.1, yellow, {
    segs: 18,
    towerEvery: 3,
    trimMat: pale,
    gapAngles: [[Math.PI * 0.34, Math.PI * 0.66]], // Open to coastal harbor in south
    stage: 0.14,
  })
  // Twin arched Yellow Caravan Gates (east inland road & north Meereen road)
  addGatehouse(g, m, 0.0, 0.22, -1.08, yellow, 0.3, { scale: 0.68, ry: Math.PI })
  addGatehouse(g, m, 1.06, 0.22, -0.06, yellow, 0.32, { scale: 0.64, ry: -Math.PI / 2 })

  // --- SPRAWLING TERRACED WISE MASTERS' PALACE COMPOUNDS (Varied heights & vaulted courtyards — NOT a single pyramid!) ---
  // North-West Grand Yellow Pavilion Estate (stepped terraced villa + pillared loggia + gilded dome)
  addPart(g, new THREE.BoxGeometry(0.58, 0.28, 0.52), yellow, -0.34, 0.32, -0.34, 0.22)
  addPart(g, new THREE.BoxGeometry(0.42, 0.24, 0.38), pale, -0.34, 0.56, -0.34, 0.34)
  addRibbedDome(g, m, -0.34, 0.68, -0.34, 0.17, gold, m.brassGear, 0.46, { ribs: 8 })
  addDetailedTower(g, m, -0.66, 0.2, -0.58, 0.095, 0.68, yellow, 'gold-dome', 0.42)

  // North-East Wise Masters' Terraced Ziggurat Manse (broad stepped ochre palace with shaded garden terrace)
  addSteppedPyramid(g, m, 0.42, 0.2, -0.38, {
    tiers: 4,
    baseW: 0.56,
    totalH: 0.56,
    mats: [yellow, pale],
    trimMat: gold,
    detailed: true,
    hangingGardens: true,
    stairways: 2,
    stage: 0.26,
  })
  addDetailedTower(g, m, 0.72, 0.2, -0.18, 0.09, 0.62, ochre, 'gold-dome', 0.44)

  // Western Courtyard Villa with Pillared Pavilion & Shaded Silk Loggias
  addPart(g, new THREE.BoxGeometry(0.46, 0.24, 0.48), ochre, -0.54, 0.3, 0.26, 0.28)
  addColonnadePavilion(g, m, -0.54, 0.42, 0.26, 0.17, 0.16, 6, pale, gold, 0.46)
  addPart(g, new THREE.BoxGeometry(0.24, 0.02, 0.28), m.clothPurple, -0.26, 0.32, 0.26, 0.48, { detailLevel: 'fine', noShadow: true })

  // Eastern Slaver Guild Hall & Vaulted Caravan Barracks
  addPart(g, new THREE.BoxGeometry(0.44, 0.26, 0.44), yellow, 0.5, 0.31, 0.24, 0.3)
  addPart(g, new THREE.BoxGeometry(0.32, 0.18, 0.32), ochre, 0.5, 0.52, 0.24, 0.38)
  addPart(g, new THREE.SphereGeometry(0.14, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.52), m.terracotta, 0.5, 0.61, 0.24, 0.46)

  // --- CENTRAL GRAND SILK BAZAAR PLAZA & TIERED OASIS FOUNTAIN ---
  addPart(g, new THREE.CylinderGeometry(0.28, 0.31, 0.05, 16), pale, 0.0, 0.22, 0.14, 0.22)
  addPart(g, new THREE.CylinderGeometry(0.13, 0.15, 0.06, 12), m.water, 0.0, 0.26, 0.14, 0.28)
  addColonnadePavilion(g, m, 0.0, 0.26, 0.14, 0.12, 0.18, 6, pale, gold, 0.48)
  // Silk market awnings framing the central bazaar plaza
  ;[[-0.18, 0.44, m.clothGold], [0.18, 0.44, m.clothPurple], [0.02, -0.14, m.clothBlue]].forEach(([ax, az, cm], idx) => {
    addPart(g, new THREE.BoxGeometry(0.2, 0.09, 0.15), yellow, ax, 0.25, az, 0.36 + idx * 0.03, { detailLevel: 'fine' })
    addPart(g, new THREE.BoxGeometry(0.23, 0.022, 0.18), cm, ax, 0.31, az, 0.42 + idx * 0.03, { detailLevel: 'fine', noShadow: true })
  })

  // --- COMPACT YELLOW-STONE COASTAL DOCKS & MERCHANT WAREHOUSES ---
  addHarborComplex(g, m, 0.0, 0.14, 0.96, 1.06, 0.34, 2)
  addGhiscariQuarter(
    g,
    m,
    [
      [-0.78, 0.2, 0.72, 0.2, 0.14, 0.18],
      [0.78, 0.2, 0.72, 0.2, 0.14, 0.18],
      [0.02, 0.2, -0.78, 0.24, 0.15, 0.18],
    ],
    yellow,
    ochre,
    m.clothGold,
    0.34
  )

  if (eraState === 'damaged' || eraState === 'ruined') {
    addSmokeColumn(g, m, -0.2, 0.65, -0.1)
  }
  return g
}

// =========================================================================================
// 3. ASTAPOR — THE RED CITY (Severe red-brick fortifications, Plaza of Pride + Harpy, Unsullied barracks)
// =========================================================================================
export function buildAstaporArchitecture(g, m, eraState = null) {
  const redBrick = m.ghiscariRedBrick || m.redStone
  const terracotta = m.terracotta
  const darkBrick = m.darkStone
  const sandstone = m.sandstone

  // Grounded deep red-brick fortified base
  addMechanicalBase(g, m, 1.38, redBrick)
  addPart(g, new THREE.BoxGeometry(2.12, 0.08, 1.98), redBrick, 0, 0.17, -0.06, 0.06)

  // --- MASSIVE RED-BRICK DEFENSIVE WALLS, SQUARE BASTIONS & FORTIFIED HARPY GATE ---
  addCrenellatedWall(g, m, 0.0, 0.34, -1.02, 2.02, 0.32, 0.14, redBrick, 0.14, 0, { braziers: true })
  addCrenellatedWall(g, m, -1.04, 0.34, -0.08, 1.88, 0.32, 0.14, redBrick, 0.16, Math.PI / 2, { braziers: true })
  addCrenellatedWall(g, m, 1.04, 0.34, -0.08, 1.88, 0.32, 0.14, redBrick, 0.16, Math.PI / 2, { braziers: true })
  addCrenellatedWall(g, m, -0.58, 0.34, 0.86, 0.88, 0.3, 0.14, redBrick, 0.18, 0)
  addCrenellatedWall(g, m, 0.58, 0.34, 0.86, 0.88, 0.3, 0.14, redBrick, 0.18, 0)

  // Heavy square red-brick corner siege towers
  ;[[-1.02, -1.0], [1.02, -1.0], [-1.02, 0.84], [1.02, 0.84]].forEach(([tx, tz], i) => {
    addDetailedTower(g, m, tx, 0.18, tz, 0.13, 0.56, i % 2 === 0 ? redBrick : terracotta, 'battlement', 0.28 + i * 0.04, {
      sides: 4,
    })
  })
  // Southern Fortified Harpy Gatehouse opening onto the Plaza of Pride
  addGatehouse(g, m, 0.0, 0.24, 0.86, redBrick, 0.32, { scale: 0.8, ry: 0 })

  // --- PLAZA OF PRIDE & PLAZA OF PUNISHMENT (Monumental Central Paved Red-Brick Square + Bronze Harpy) ---
  addPart(g, new THREE.BoxGeometry(0.92, 0.04, 0.72), sandstone, 0.0, 0.22, 0.2, 0.2)
  // Low stepped red-brick viewing stands framing the parade plaza
  addPart(g, new THREE.BoxGeometry(0.92, 0.12, 0.1), terracotta, 0.0, 0.28, -0.18, 0.26, { detailLevel: 'fine' })
  // Monumental central sculpted Bronze Harpy Fountain & Pedestal
  addPart(g, new THREE.CylinderGeometry(0.22, 0.26, 0.08, 12), darkBrick, 0.0, 0.26, 0.2, 0.3)
  addPart(g, new THREE.CylinderGeometry(0.16, 0.18, 0.05, 10), m.water, 0.0, 0.31, 0.2, 0.34)
  addBronzeHarpyStatue(g, m, 0.0, 0.31, 0.2, 1.15, 0.56)

  // --- THREE SEVERE GOOD MASTERS' RED-BRICK ZIGGURATS (Northern Inner Citadel — Martial & Compact) ---
  addSteppedPyramid(g, m, 0.0, 0.2, -0.58, {
    tiers: 5,
    baseW: 0.58,
    totalH: 0.74,
    mats: [redBrick, terracotta, darkBrick],
    trimMat: sandstone,
    detailed: true,
    stairways: 2,
    stage: 0.24,
  })
  addSteppedPyramid(g, m, -0.62, 0.2, -0.58, {
    tiers: 4,
    baseW: 0.42,
    totalH: 0.5,
    mats: [terracotta, redBrick],
    trimMat: darkBrick,
    stage: 0.28,
  })
  addSteppedPyramid(g, m, 0.62, 0.2, -0.56, {
    tiers: 4,
    baseW: 0.42,
    totalH: 0.52,
    mats: [redBrick, darkBrick],
    trimMat: terracotta,
    stage: 0.3,
  })

  // --- ORDERLY RED-BRICK UNSULLIED BARRACKS & DRILL QUADRANGLES (East & West Urban Grid) ---
  addGhiscariQuarter(
    g,
    m,
    [
      [-0.68, 0.2, 0.06, 0.34, 0.22, 0.32],
      [-0.68, 0.2, 0.48, 0.34, 0.2, 0.28],
      [0.68, 0.2, 0.06, 0.34, 0.22, 0.32],
      [0.68, 0.2, 0.48, 0.34, 0.2, 0.28],
    ],
    redBrick,
    terracotta,
    m.clothRed,
    0.32
  )

  // --- WORM RIVER COASTAL HARBOR & BRICK WAREHOUSES ---
  addHarborComplex(g, m, 0.0, 0.14, 1.18, 1.32, 0.36, 2)

  // Astapor is historically scorched during Daenerys's Sack of Astapor — subtle smoke when damaged/ruined
  if (eraState === 'damaged' || eraState === 'ruined') {
    addSmokeColumn(g, m, 0.0, 0.76, 0.2)
    addSmokeColumn(g, m, -0.52, 0.62, -0.45)
  }
  return g
}

// =========================================================================================
// 4. QARTH — THE CITY OF SPIRES (Triple carved walls: Red/Grey/Black, Ivory Palaces, Spires,
//            Jade Sea Harbor, and House of the Undying at exact child offset (-0.58, -0.46))
// =========================================================================================
export function buildQarthArchitecture(g, m, eraState = null) {
  const ivory = m.qarthIvory || m.paleMarble
  const blackMarble = m.qarthBlackMarble || m.obsidian
  const redWall = m.redStone
  const greyWall = m.granite
  const gold = m.goldStone
  const copper = m.copperDome

  // Grounded pale limestone coastal foundation & broad sunlit harbor platform
  addMechanicalBase(g, m, 1.62, ivory)
  addPart(g, new THREE.CylinderGeometry(1.48, 1.54, 0.07, 26), m.sandstone, 0, 0.175, -0.06, 0.06)

  // --- TRIPLE MONUMENTAL CONCENTRIC CARVED DEFENSIVE WALLS ---
  // Outer Wall (30ft Red Sandstone, r = 1.28)
  addConcentricCarvedWall(g, m, 0, 0.19, -0.06, 1.28, 0.24, 0.095, redWall, {
    segs: 24,
    towerEvery: 4,
    trimMat: ivory,
    spireCap: true,
    spireMat: copper,
    gapAngles: [[Math.PI * 0.36, Math.PI * 0.64]], // Opens south into Jade Sea Harbor
    stage: 0.12,
  })
  // Middle Wall (40ft Grey Granite, r = 0.96)
  addConcentricCarvedWall(g, m, 0, 0.19, -0.06, 0.96, 0.31, 0.09, greyWall, {
    segs: 20,
    towerEvery: 4,
    trimMat: ivory,
    spireCap: true,
    spireMat: gold,
    gapAngles: [[Math.PI * 0.38, Math.PI * 0.62]],
    stage: 0.22,
  })
  // Inner Wall (50ft Black Marble, r = 0.62)
  addConcentricCarvedWall(g, m, 0, 0.19, -0.06, 0.62, 0.38, 0.085, blackMarble, {
    segs: 16,
    towerEvery: 4,
    trimMat: gold,
    spireCap: true,
    spireMat: gold,
    gapAngles: [[Math.PI * 0.38, Math.PI * 0.62]],
    stage: 0.32,
  })

  // Towering Ceremonial Triple Caravan Gateways on the North-West Red Waste approach
  addGatehouse(g, m, 0.0, 0.22, -1.34, redWall, 0.28, { scale: 0.72, ry: Math.PI })
  addGatehouse(g, m, -1.26, 0.22, -0.06, redWall, 0.3, { scale: 0.68, ry: Math.PI / 2 })
  addGatehouse(g, m, 1.26, 0.22, -0.06, redWall, 0.32, { scale: 0.68, ry: -Math.PI / 2 })

  // --- GRAND INNER CITADEL: HALL OF A THOUSAND THRONES & PUREBORN IVORY PALACES ---
  addPart(g, new THREE.CylinderGeometry(0.46, 0.5, 0.08, 16), ivory, 0.06, 0.22, -0.06, 0.34)
  // Central opulent Pureborn Palace (carved ivory drum + arched colonnade + ribbed gilded dome)
  addPart(g, new THREE.CylinderGeometry(0.28, 0.32, 0.42, 12), ivory, 0.08, 0.44, -0.06, 0.4)
  addRibbedDome(g, m, 0.08, 0.65, -0.06, 0.26, gold, m.brassGear, 0.52, { ribs: 8 })
  // Slender fluted eastern Qartheen spires soaring around the inner palace (signature silhouette!)
  const spires = [
    [0.34, -0.32, 0.075, 1.06, 'gold-dome'],
    [0.38, 0.18, 0.07, 0.92, 'copper-dome'],
    [-0.18, 0.26, 0.068, 0.88, 'gold-dome'],
    [0.06, -0.42, 0.072, 0.98, 'copper-dome'],
    [0.74, -0.36, 0.078, 0.82, 'gold-dome'],
    [0.76, 0.24, 0.074, 0.78, 'copper-dome'],
    [-0.78, 0.26, 0.074, 0.76, 'gold-dome'],
    [0.28, -0.78, 0.07, 0.72, 'copper-dome'],
  ]
  for (let i = 0; i < spires.length; i++) {
    const [sx, sz, sr, sh, style] = spires[i]
    addDetailedTower(g, m, sx, 0.2, sz, sr, sh, ivory, style, 0.46 + i * 0.03, { sides: 10 })
  }

  // Opulent outer-ring merchant palaces, pillared pavilions & sunlit trade plazas between walls
  addColonnadePavilion(g, m, 0.78, 0.22, -0.04, 0.18, 0.22, 8, ivory, copper, 0.48)
  addColonnadePavilion(g, m, 0.04, 0.22, -0.82, 0.18, 0.2, 8, ivory, gold, 0.5)
  addColonnadePavilion(g, m, -0.82, 0.22, 0.04, 0.16, 0.2, 6, ivory, gold, 0.52)
  addGhiscariQuarter(
    g,
    m,
    [
      [0.44, 0.2, 0.52, 0.24, 0.18, 0.2],
      [-0.44, 0.2, 0.52, 0.24, 0.18, 0.2],
      [0.98, 0.2, -0.54, 0.22, 0.16, 0.2],
      [0.98, 0.2, 0.44, 0.22, 0.16, 0.2],
      [-1.02, 0.2, 0.46, 0.22, 0.16, 0.2],
      [0.46, 0.2, -1.04, 0.24, 0.15, 0.18],
    ],
    ivory,
    m.sandstone,
    m.clothPurple,
    0.36
  )

  // --- HOUSE OF THE UNDYING (exact child alignment: x = -0.58, z = -0.46) ---
  // Grim windowless dark-stone labyrinth & monolithic warlock spire ringed by blue-leafed shade-of-the-evening trees!
  const huX = -0.58
  const huZ = -0.46
  // Low windowless dark basalt labyrinth base
  addPart(g, new THREE.BoxGeometry(0.46, 0.24, 0.42), blackMarble, huX, 0.31, huZ, 0.44)
  addPart(g, new THREE.BoxGeometry(0.32, 0.2, 0.3), m.obsidian, huX, 0.5, huZ, 0.48)
  // Brooding windowless warlock tower rising above the labyrinth
  addDetailedTower(g, m, huX, 0.22, huZ, 0.11, 0.9, blackMarble, 'valyrian-horn', 0.54, {
    sides: 8,
    noWindows: true,
  })
  // Subtle eerie amethyst/crimson warlock portal aura at base (restrained, atmospheric)
  addPart(g, new THREE.BoxGeometry(0.09, 0.14, 0.04), m.shadowGlow, huX + 0.16, 0.28, huZ + 0.2, 0.66, {
    detailLevel: 'fine',
    noShadow: true,
  })
  // Grove of gnarled black-bark, deep midnight-blue shade-of-the-evening trees encircling the House of the Undying
  const shadeMat = m.shadeLeaf || m.clothBlue
  const shadeTrees = [
    [-0.26, 0.18],
    [-0.24, -0.2],
    [0.24, -0.22],
    [0.26, 0.12],
    [0.0, -0.28],
    [-0.08, 0.26],
  ]
  for (let t = 0; t < shadeTrees.length; t++) {
    const [tx, tz] = shadeTrees[t]
    addPart(
      g,
      new THREE.CylinderGeometry(0.012, 0.022, 0.14, 5),
      m.obsidian,
      huX + tx,
      0.26,
      huZ + tz,
      0.58,
      { detailLevel: 'fine', noShadow: true }
    )
    addPart(
      g,
      new THREE.ConeGeometry(0.075, 0.13, 7),
      shadeMat,
      huX + tx,
      0.36,
      huZ + tz,
      0.62,
      { ry: t * 0.9, detailLevel: 'fine' }
    )
  }

  // --- INTEGRATED JADE SEA MARITIME HARBOR, BREAKWATERS & SPICE SHIPS ---
  addHarborComplex(g, m, 0.0, 0.14, 1.24, 1.56, 0.44, 3)
  // Twin pale-ivory harbor breakwater beacons framing the entrance to Qarth's port
  for (const sgn of [-1, 1]) {
    addDetailedTower(g, m, sgn * 0.74, 0.16, 1.38, 0.075, 0.36, ivory, 'battlement', 0.56)
  }

  if (eraState === 'damaged' || eraState === 'ruined') {
    addSmokeColumn(g, m, huX, 0.9, huZ)
  }
  return g
}
