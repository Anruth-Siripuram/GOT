// Multi-State Architectural Builder for Old Valyria & The Fourteen Flames
// Supports 3 authentic historical states on the exact same geographical footprint:
//   1. 'pristine'  — Height of the Valyrian Freehold (c. 700–114 BC): soaring intact dragonlord spires,
//                    gleaming bridges, Targaryen estate, bustling Freehold harbor & simmering Fourteen Flames.
//   2. 'cataclysm' — The Doom of Valyria (102 BC): erupting Fourteen Flames calderas, fracturing spires,
//                    glowing magma rivers splitting the peninsula & towering volcanic smoke plumes.
//   3. 'ruined'    — Post-Doom & Present-Day Explorable Ruins: shattered obsidian towers, collapsed aqueduct,
//                    fallen dragonlord statues, volcanic rubble, sunken harbor & the ominous Smoking Sea.
//
// Child landmark local positions align directly with CITY_CHILD_LOCATIONS in knownWorldLocations.js:
//   - fourteen-flames:        ( 0.04,  0.92, -1.16)
//   - valyria-spires:         ( 0.00,  0.88, -0.06)
//   - targaryen-manor-valyria:(-0.98,  0.46,  0.22)
//   - valyria-dragon-road:    (-0.22,  0.34,  0.64)
//   - valyria-ancient-harbor: ( 0.86,  0.26,  0.86)
//   - smoking-sea:            ( 1.06,  0.18, -0.46)

import * as THREE from 'three'
import {
  addPart,
  addMechanicalBase,
  addDetailedTower,
  addMedievalHall,
  addHarborComplex,
  addCityDistrict,
  addSmokeColumn,
  addFlyingButtressRing,
  createSculptedFoundationGeometry,
} from './architecturePrimitives.js'
import {
  addBrokenTower,
  addCollapsedArch,
  addRubbleField,
  addFallenStatue,
  addVolcanicFissure,
} from './ruinGenerator.js'

// Sculpted Hollow-Crater Volcanic Caldera Peak (eroded basalt slopes + jagged sunken crater rim — NO pointy cone + orange golf ball!)
function createVolcanicCalderaGeometry(baseRadius = 0.54, height = 1.25, seed = 1.0) {
  const profile = [
    new THREE.Vector2(baseRadius * 1.15, 0.0),
    new THREE.Vector2(baseRadius * 0.9, height * 0.25),
    new THREE.Vector2(baseRadius * 0.62, height * 0.58),
    new THREE.Vector2(baseRadius * 0.36, height * 0.88),
    new THREE.Vector2(baseRadius * 0.28, height * 1.0), // Jagged crater rim
    new THREE.Vector2(baseRadius * 0.19, height * 0.86), // Sunken inner caldera bowl
    new THREE.Vector2(0.01, height * 0.82),
  ]
  const geo = new THREE.LatheGeometry(profile, 16)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const r = Math.hypot(x, z)
    if (r < 0.015) continue
    const a = Math.atan2(z, x)
    const hNorm = y / height
    const rib = Math.sin(a * 5 + seed) * 0.14 + Math.cos(a * 8 - seed * 1.3) * 0.08
    const rimJagged = hNorm > 0.78 ? Math.sin(a * 6 + seed * 2) * height * 0.07 : 0
    pos.setXYZ(i, x * (1 + rib), y + rimJagged, z * (1 + rib))
  }
  geo.computeVertexNormals()
  return geo
}

export function buildValyriaArchitecture(g, m, eraState = 'ruined') {
  const isPristine = eraState === 'pristine'
  const isCataclysm = eraState === 'cataclysm'

  addMechanicalBase(g, m, 2.02, isPristine ? m.darkStone : m.obsidian)

  // Volcanic archipelago foundation vs. intact Freehold peninsula (sculpted jagged basalt cliffs!)
  if (isPristine) {
    addPart(g, createSculptedFoundationGeometry(1.76, 1.94, 0.24, 20, 2.2), m.darkStone, 0, 0.16, 0, 0.06)
    addPart(g, createSculptedFoundationGeometry(1.38, 1.56, 0.12, 18, 4.1), m.sandstone, 0, 0.28, 0.04, 0.1)
  } else {
    // Fractured Smoking Sea straits & sculpted black basalt peninsula islands
    addPart(g, new THREE.CylinderGeometry(1.9, 1.98, 0.08, 24), m.water, 0, 0.11, 0, 0.04)
    addPart(g, createSculptedFoundationGeometry(1.06, 1.28, 0.24, 14, 1.5), m.obsidian, -0.14, 0.18, -0.06, 0.08)
    addPart(g, createSculptedFoundationGeometry(0.62, 0.78, 0.2, 12, 3.3), m.obsidian, -0.96, 0.17, 0.24, 0.1)
    addPart(g, createSculptedFoundationGeometry(0.58, 0.74, 0.18, 12, 5.2), m.obsidian, 0.84, 0.16, 0.84, 0.12)
    addPart(g, createSculptedFoundationGeometry(0.52, 0.7, 0.2, 12, 6.8), m.obsidian, 1.04, 0.16, -0.44, 0.12)
  }

  // =========================================================================
  // 1. THE FOURTEEN FLAMES (sculpted hollow-crater volcanic calderas at local ~0.04, -1.16)
  // =========================================================================
  const peaks = [
    [-0.86, -1.04, 0.44, 0.94],
    [-0.44, -1.24, 0.52, 1.24],
    [0.04, -1.18, 0.62, 1.48],
    [0.54, -1.2, 0.48, 1.18],
    [0.94, -0.98, 0.42, 0.88],
  ]
  peaks.forEach(([px, pz, pr, ph], idx) => {
    const peakMat = isPristine ? m.darkStone : m.obsidian
    addPart(g, createVolcanicCalderaGeometry(pr, ph, idx * 2.1 + 0.7), peakMat, px, 0.12, pz, 0.12 + idx * 0.03)
    // Recessed molten magma pool nested INSIDE the hollow volcanic caldera bowl (no floating orange golf balls!)
    if (isCataclysm || idx === 2 || (!isPristine && idx % 2 === 0)) {
      const poolR = isCataclysm ? pr * 0.28 : isPristine ? pr * 0.16 : pr * 0.22
      addPart(
        g,
        new THREE.CylinderGeometry(poolR, poolR * 0.85, 0.05, 12),
        m.lava,
        px,
        0.12 + ph * 0.86,
        pz,
        0.48 + idx * 0.04,
        { isTorch: true, noShadow: true }
      )
      // Glowing molten lava fissure running down the caldera flank
      if (!isPristine) {
        addPart(
          g,
          new THREE.BoxGeometry(0.045, ph * 0.72, 0.045),
          m.lava,
          px + (idx % 2 === 0 ? 0.04 : -0.04),
          0.14 + ph * 0.44,
          pz + pr * 0.46,
          0.52 + idx * 0.04,
          { rx: 0.46, isTorch: true, detailLevel: 'fine', noShadow: true }
        )
      }
    }
    if (isCataclysm || idx === 2) {
      addSmokeColumn(g, m, px, 0.22 + ph, pz)
    }
  })

  // =========================================================================
  // 2. SPIRES OF THE FORTY DRAGONLORDS (central Valyrian capital at 0, -0.06)
  // =========================================================================
  if (isPristine) {
    // Grand intact fused-black-stone dragonlord towers crowned with gilded domes & dragon-wing flying buttresses
    addPart(g, new THREE.CylinderGeometry(0.68, 0.78, 0.24, 16), m.obsidian, 0, 0.34, -0.06, 0.18)
    addFlyingButtressRing(g, m, 0, 0.42, -0.06, 0.28, 0.72, 6, m.obsidian, 0.28)
    addDetailedTower(g, m, 0, 0.42, -0.06, 0.22, 1.62, m.obsidian, 'gold-dome', 0.3)
    ;[
      [-0.48, -0.34, 1.28],
      [0.52, -0.3, 1.36],
      [-0.44, 0.34, 1.12],
      [0.48, 0.3, 1.18],
    ].forEach(([tx, tz, th], idx) => {
      addDetailedTower(g, m, tx, 0.3, tz, 0.14, th, m.obsidian, 'valyrian-horn', 0.32 + idx * 0.05)
    })
    // Intact high Valyrian sky-bridges linking dragonlord towers
    addPart(g, new THREE.BoxGeometry(0.96, 0.07, 0.11), m.goldStone, 0.02, 1.06, -0.32, 0.56, { detailLevel: 'fine' })
    addPart(g, new THREE.BoxGeometry(0.92, 0.07, 0.11), m.goldStone, 0.02, 0.94, 0.32, 0.58, { detailLevel: 'fine' })
    // Prosperous golden Freehold urban terraces
    addCityDistrict(
      g,
      m,
      [
        [-0.52, 0.32, 0.02, 0.34, 0.26, 0.32],
        [0.54, 0.32, 0.0, 0.34, 0.26, 0.32],
      ],
      m.paleMarble,
      m.goldStone,
      m.terracotta,
      0.26
    )
  } else {
    const dmg = isCataclysm ? 0.52 : 0.72
    // Fractured colossal Dragonlord Spires retaining unmistakable Valyrian horn silhouettes
    addBrokenTower(g, m, 0, 0.24, -0.06, 0.22, 1.56, m.obsidian, 0.26, { damage: dmg * 0.85, tiltSign: 1, seed: 0.4 })
    ;[
      [-0.5, -0.34, 1.24, 1],
      [0.52, -0.28, 1.32, -1],
      [-0.42, 0.34, 1.04, -1],
      [0.46, 0.28, 1.12, 1],
    ].forEach(([tx, tz, th, sign], idx) => {
      addBrokenTower(g, m, tx, 0.2, tz, 0.14, th, m.obsidian, 0.3 + idx * 0.06, {
        damage: dmg,
        tiltSign: sign,
        seed: idx * 1.1,
      })
    })
    // Lava rift tearing straight through the central plaza
    addVolcanicFissure(g, m, 0.02, 0.26, 0.0, 1.48, 0.34, 0.22, true)
    addVolcanicFissure(g, m, -0.22, 0.25, -0.28, 1.12, -0.58, 0.26, true)
    addFallenStatue(g, m, 0.26, 0.24, 0.38, m.obsidian, 0.44, 0.65)
    addRubbleField(g, m, -0.18, 0.22, 0.12, 0.58, m.obsidian, 0.42, 5)
    addSmokeColumn(g, m, 0, 0.92, -0.06)
  }

  // =========================================================================
  // 3. TARGARYEN FREEHOLD ESTATE (western cliff at local -0.98, 0.22)
  // =========================================================================
  if (isPristine) {
    // Intact cliffside dragonlord manor with dragon roost spire & crimson-gold banners
    addMedievalHall(g, m, -0.98, 0.26, 0.22, 0.46, 0.38, 0.42, m.obsidian, m.redStone, 0.34, { chimney: true })
    addDetailedTower(g, m, -1.16, 0.26, 0.06, 0.11, 0.88, m.obsidian, 'valyrian-horn', 0.42)
    addDetailedTower(g, m, -0.82, 0.26, 0.36, 0.09, 0.72, m.paleMarble, 'gold-dome', 0.46)
  } else {
    // Abandoned, scorched estate left empty twelve years before the Doom
    addBrokenTower(g, m, -1.04, 0.22, 0.18, 0.12, 0.82, m.obsidian, 0.34, { damage: 0.65, tiltSign: -1 })
    addCollapsedArch(g, m, -0.88, 0.22, 0.3, 0.46, 0.3, m.darkStone, 0.38, { ry: 0.35 })
    addRubbleField(g, m, -0.96, 0.2, 0.24, 0.34, m.obsidian, 0.42, 3)
  }

  // =========================================================================
  // 4. GREAT VALYRIAN DRAGON ROAD & AQUEDUCT (south-west at local -0.22, 0.64)
  // =========================================================================
  if (isPristine) {
    addPart(g, new THREE.BoxGeometry(1.52, 0.09, 0.22), m.obsidian, -0.22, 0.32, 0.64, 0.2, { ry: 0.12 })
    addPart(g, new THREE.BoxGeometry(1.36, 0.05, 0.12), m.goldStone, -0.22, 0.38, 0.64, 0.28, { ry: 0.12, detailLevel: 'fine' })
  } else {
    addCollapsedArch(g, m, -0.22, 0.2, 0.64, 1.18, 0.34, m.obsidian, 0.26, { ry: 0.12 })
    addPart(g, new THREE.BoxGeometry(0.54, 0.09, 0.2), m.obsidian, 0.32, 0.26, 0.72, 0.3, { ry: 0.14, rz: -0.14 })
    addFallenStatue(g, m, -0.58, 0.2, 0.76, m.darkStone, 0.4, -0.45)
  }

  // =========================================================================
  // 5. ANCIENT HARBOR OF VALYRIA (south-east at local 0.86, 0.86)
  // =========================================================================
  if (isPristine) {
    addHarborComplex(g, m, 0.86, 0.16, 0.86, 1.12, 0.38, 3)
    addDetailedTower(g, m, 1.24, 0.22, 0.64, 0.1, 0.66, m.paleMarble, 'gold-dome', 0.44)
  } else {
    // Sunken broken piers & collapsed harbor lighthouse
    addPart(g, new THREE.BoxGeometry(0.74, 0.08, 0.22), m.obsidian, 0.82, 0.18, 0.86, 0.22, { ry: -0.28, rz: 0.08 })
    addPart(g, new THREE.BoxGeometry(0.46, 0.07, 0.14), m.darkStone, 1.02, 0.15, 1.06, 0.26, { ry: 0.4 })
    addBrokenTower(g, m, 1.16, 0.18, 0.66, 0.1, 0.62, m.obsidian, 0.34, { damage: 0.7, tiltSign: 1 })
  }

  // =========================================================================
  // 6. THE SMOKING SEA STRAIT (east volcanic fissure zone at local 1.06, -0.46)
  // =========================================================================
  if (!isPristine) {
    addVolcanicFissure(g, m, 1.04, 0.18, -0.44, 0.92, -0.62, 0.3, true)
    addPart(g, new THREE.SphereGeometry(isCataclysm ? 0.28 : 0.16, 8, 6), m.lava, 1.08, 0.26, -0.46, 0.44, {
      isTorch: true,
      noShadow: true,
    })
    addSmokeColumn(g, m, 1.04, 0.34, -0.44)
  }

  return g
}
