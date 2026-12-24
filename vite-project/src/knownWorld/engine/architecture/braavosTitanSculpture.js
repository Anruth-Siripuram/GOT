// Bespoke Sculpted 3D Monument & Hundred-Isles Archipelago Builder for BRAAVOS
// Based on George R. R. Martin's "A Song of Ice and Fire":
// - Colossal anatomically sculpted granite-and-bronze Warrior Statue (The Titan of Braavos)
//   standing with each foot planted on TWO SEPARATE black-granite islands (including Sellagoro's Shield)
//   spanning a navigable sea channel with Braavosi galleys sailing directly underneath!
// - Complete City of a Hundred Isles across the Great Lagoon: Arsenal & Chequy Port,
//   Canal of Heroes lined with Sealord statues, Long Canal spanned by the Sweetwater River Aqueduct,
//   Green & Black Canals, Iron Bank, House of Black and White, Palace of Truth, Temple of the Moonsingers,
//   Isle of the Gods, Ragman's & Purple Harbors, Fishmarket, Drowned Town & forested outer barrier isles.

import * as THREE from 'three'
import { addPart, addSmokeColumn } from './architecturePrimitives'
import { createTaperedTubeGeometry } from './vaesDothrakSculpture'

function addSubMesh(group, geo, mat, x = 0, y = 0, z = 0, opts = {}) {
  const mesh = new THREE.Mesh(geo, mat)
  mesh.position.set(x, y, z)
  mesh.rotation.set(opts.rx || 0, opts.ry || 0, opts.rz || 0)
  if (opts.scale) mesh.scale.set(opts.scale[0], opts.scale[1], opts.scale[2])
  mesh.castShadow = !opts.noShadow
  mesh.receiveShadow = true
  group.add(mesh)
  return mesh
}

// Build a pine/spruce tree for Sellagoro's Shield & forested outer lagoon barrier islands
function addPineTree(group, m, x, y, z, scale = 1) {
  addSubMesh(group, new THREE.CylinderGeometry(0.015 * scale, 0.024 * scale, 0.14 * scale, 5), m.timber, x, y + 0.07 * scale, z, { noShadow: true })
  addSubMesh(group, new THREE.ConeGeometry(0.09 * scale, 0.22 * scale, 6), m.greenery, x, y + 0.2 * scale, z)
  addSubMesh(group, new THREE.ConeGeometry(0.068 * scale, 0.18 * scale, 6), m.moss, x, y + 0.31 * scale, z)
}

// Build the Colossal Anatomically Sculpted Armored Warrior — THE TITAN OF BRAAVOS
// Anchored across TWO SEPARATE black-granite islands with a wide navigable sea archway underneath!
function buildTitanStatueAndIslands(m, titanZ) {
  const titan = new THREE.Group()
  titan.userData.baseY = 0
  titan.userData.baseRotX = 0
  titan.userData.baseRotY = 0
  titan.userData.stage = 0.18
  titan.userData.detailLevel = 'core'

  const granite = m.erodedGranite || m.darkStone
  const bronze = m.agedBronze || m.bronze
  const patina = m.patinaBronze || m.copperDome

  // 1. TWO SEPARATE ROCKY BLACK-GRANITE ISLANDS (Sellagoro's Shield West + Eastern Bastion)
  // Wide open navigable sea channel at x = 0 between the islands!
  for (const side of [-1, 1]) {
    const ix = side * 0.94
    // Rugged multi-rock sea-battered granite island foundation
    addSubMesh(titan, new THREE.DodecahedronGeometry(0.58, 1), granite, ix, 0.12, titanZ, { scale: [1.18, 0.62, 1.08], ry: side * 0.6 })
    addSubMesh(titan, new THREE.DodecahedronGeometry(0.42, 0), m.obsidian, ix + side * 0.28, 0.16, titanZ - 0.12, { scale: [1.0, 0.72, 1.1] })
    // Carved stone fortress bastion terrace where each Titan foot rests
    addSubMesh(titan, new THREE.CylinderGeometry(0.32, 0.42, 0.24, 8), granite, side * 0.74, 0.3, titanZ)
    // Soldier pines & black spruce clinging to the outer rocky slopes of both islands
    addPineTree(titan, m, ix + side * 0.34, 0.26, titanZ + 0.24, 0.95)
    addPineTree(titan, m, ix + side * 0.44, 0.24, titanZ - 0.22, 0.82)
    addPineTree(titan, m, ix + side * 0.2, 0.3, titanZ + 0.34, 0.75)
  }

  // 2. COLOSSAL SCULPTED FEET, GREAVES & STRIDING GRANITE-AND-BRONZE LEGS FORMING THE SEA ARCHWAY
  for (const side of [-1, 1]) {
    // Distinct sculpted armored sandal foot planted squarely on each granite island
    addSubMesh(titan, new THREE.BoxGeometry(0.24, 0.11, 0.42), bronze, side * 0.74, 0.44, titanZ + 0.06, { ry: side * -0.14 })
    addSubMesh(titan, new THREE.SphereGeometry(0.11, 8, 6), patina, side * 0.74, 0.46, titanZ + 0.22, { scale: [1.0, 0.65, 1.1] })

    // Sculpted anatomical calf & thigh striding inward over the sea passage (ankle -> knee -> hip)
    const legGeo = createTaperedTubeGeometry(
      [
        new THREE.Vector3(side * 0.74, 0.46, titanZ),
        new THREE.Vector3(side * 0.68, 0.82, titanZ + 0.03),
        new THREE.Vector3(side * 0.56, 1.18, titanZ + 0.04),
        new THREE.Vector3(side * 0.38, 1.54, titanZ),
        new THREE.Vector3(side * 0.24, 1.76, titanZ),
      ],
      (t) => {
        if (t < 0.28) return 0.11 + t * 0.22 // muscular calf swell
        if (t < 0.52) return 0.165 - Math.abs(t - 0.44) * 0.12 // knee joint
        return 0.16 + (t - 0.52) * 0.15 // massive granite thigh
      },
      18,
      10,
      1.05
    )
    addSubMesh(titan, legGeo, granite)

    // Embossed bronze shin greave & sculpted domed knee-cop (poleyn)
    addSubMesh(titan, new THREE.CylinderGeometry(0.145, 0.12, 0.48, 8), patina, side * 0.68, 0.78, titanZ + 0.04, { rz: side * 0.16 })
    addSubMesh(titan, new THREE.SphereGeometry(0.155, 10, 8), bronze, side * 0.56, 1.18, titanZ + 0.08, { scale: [1.0, 1.15, 0.92] })
  }

  // 3. ARMORED BRONZE WAR-SKIRT (PTERUGES) & FORTRESS MURDER-HOLE ARCHWAY AT WAIST
  addSubMesh(titan, new THREE.CylinderGeometry(0.42, 0.5, 0.26, 12), granite, 0, 1.78, titanZ)
  // 10 layered bronze war-skirt lappets encircling the hips
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2
    addSubMesh(
      titan,
      new THREE.BoxGeometry(0.12, 0.34, 0.055),
      i % 2 === 0 ? bronze : patina,
      Math.cos(a) * 0.44,
      1.66,
      titanZ + Math.sin(a) * 0.34,
      { ry: -a + Math.PI / 2, rx: 0.12 }
    )
  }
  // Engraved bronze waist belt with fortress murder-hole gallery slits
  addSubMesh(titan, new THREE.TorusGeometry(0.4, 0.055, 6, 18), bronze, 0, 1.88, titanZ, { rx: Math.PI / 2, scale: [1.05, 0.82, 1.0] })

  // 4. MASSIVE SCULPTED ANATOMICAL ARMORED TORSO (LatheGeometry Cuirass + Pectoral Plates + Pauldrons)
  const torsoProfile = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.36, 0.04), // waist
    new THREE.Vector2(0.39, 0.24), // abs
    new THREE.Vector2(0.48, 0.52), // ribcage
    new THREE.Vector2(0.55, 0.74), // broad muscular chest
    new THREE.Vector2(0.42, 0.86), // collar
    new THREE.Vector2(0.18, 0.92), // neck base
    new THREE.Vector2(0.01, 0.94),
  ]
  const cuirassGeo = new THREE.LatheGeometry(torsoProfile, 14)
  addSubMesh(titan, cuirassGeo, bronze, 0, 1.86, titanZ, { scale: [1.08, 1.0, 0.72] })

  // Sculpted pectoral chest armor plates & engraved central breastplate crest + glowing chest arrow-slits
  for (const side of [-1, 1]) {
    addSubMesh(titan, new THREE.SphereGeometry(0.22, 10, 8), patina, side * 0.22, 2.48, titanZ + 0.22, { scale: [1.08, 0.86, 0.65] })
    // Multi-layered curved bronze shoulder pauldrons
    addSubMesh(titan, new THREE.SphereGeometry(0.25, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), bronze, side * 0.6, 2.58, titanZ, {
      rz: side * -0.45,
      scale: [1.1, 0.95, 1.05],
    })
    addSubMesh(titan, new THREE.TorusGeometry(0.22, 0.032, 6, 14, Math.PI), patina, side * 0.62, 2.5, titanZ, {
      rz: side * -0.5,
      noShadow: true,
    })
  }
  // Fortress murder-hole windows built into the Titan's chest (glowing at night!)
  addSubMesh(titan, new THREE.BoxGeometry(0.28, 0.06, 0.05), m.windowLit, 0, 2.24, titanZ + 0.34, { noShadow: true })

  // 5. ARTICULATED WARRIOR ARMS, GAUNTLETED HANDS, HALF-SHIELD & ICONIC BROKEN BRONZE SWORD
  // Right Arm (East side, x > 0): Raised muscular arm gripping the colossal jagged broken bronze sword!
  const rightArmGeo = createTaperedTubeGeometry(
    [
      new THREE.Vector3(0.58, 2.56, titanZ),
      new THREE.Vector3(0.78, 2.34, titanZ + 0.06),
      new THREE.Vector3(0.88, 2.18, titanZ + 0.16),
      new THREE.Vector3(0.84, 2.52, titanZ + 0.22),
      new THREE.Vector3(0.78, 2.74, titanZ + 0.22),
    ],
    (t) => 0.135 * (1 - t * 0.32),
    16,
    8
  )
  addSubMesh(titan, rightArmGeo, granite)
  addSubMesh(titan, new THREE.SphereGeometry(0.115, 8, 6), bronze, 0.88, 2.18, titanZ + 0.16) // Elbow cop
  addSubMesh(titan, new THREE.SphereGeometry(0.1, 8, 6), bronze, 0.78, 2.75, titanZ + 0.22) // Gauntleted fist

  // Colossal Broken Bronze Sword held aloft by the Titan's right hand (jagged snapped blade per AWOIAF!)
  addSubMesh(titan, new THREE.CylinderGeometry(0.036, 0.04, 0.34, 6), patina, 0.78, 2.66, titanZ + 0.22, { rz: -0.22 }) // Hilt
  addSubMesh(titan, new THREE.BoxGeometry(0.32, 0.065, 0.09), bronze, 0.82, 2.86, titanZ + 0.22, { rz: -0.22 }) // Crossguard
  addSubMesh(titan, new THREE.BoxGeometry(0.14, 0.72, 0.055), bronze, 0.9, 3.22, titanZ + 0.22, { rz: -0.22 }) // Broad broken blade
  addSubMesh(titan, new THREE.ConeGeometry(0.085, 0.24, 4), patina, 0.99, 3.62, titanZ + 0.22, { rz: -0.45 }) // Jagged broken tip

  // Left Arm (West side, x < 0): Muscular arm bracing a monumental bronze defensive half-shield!
  const leftArmGeo = createTaperedTubeGeometry(
    [
      new THREE.Vector3(-0.58, 2.56, titanZ),
      new THREE.Vector3(-0.78, 2.34, titanZ + 0.08),
      new THREE.Vector3(-0.84, 2.12, titanZ + 0.24),
      new THREE.Vector3(-0.68, 2.26, titanZ + 0.34),
    ],
    (t) => 0.135 * (1 - t * 0.3),
    14,
    8
  )
  addSubMesh(titan, leftArmGeo, granite)
  addSubMesh(titan, new THREE.SphereGeometry(0.115, 8, 6), bronze, -0.84, 2.12, titanZ + 0.24)
  // Engraved bronze half-shield braced across the left forearm
  addSubMesh(titan, new THREE.CylinderGeometry(0.34, 0.26, 0.56, 8, 1, false, -Math.PI * 0.45, Math.PI * 0.9), patina, -0.78, 2.24, titanZ + 0.34, {
    ry: -0.55,
  })
  addSubMesh(titan, new THREE.SphereGeometry(0.1, 8, 6), bronze, -0.86, 2.24, titanZ + 0.52, { scale: [1, 1, 0.45] }) // Shield boss

  // 6. SCULPTED WARRIOR HEAD, CRESTED BRONZE HELM & GLOWING LIGHTHOUSE EYES
  addSubMesh(titan, new THREE.CylinderGeometry(0.16, 0.2, 0.2, 10), granite, 0, 2.78, titanZ) // Neck
  // Sculpted stern granite face & bearded visor jaw
  addSubMesh(titan, new THREE.SphereGeometry(0.24, 12, 10), granite, 0, 2.98, titanZ + 0.02, { scale: [0.92, 1.12, 0.98] })
  addSubMesh(titan, new THREE.BoxGeometry(0.2, 0.16, 0.16), patina, 0, 2.86, titanZ + 0.12) // Armored beard-guard / jaw
  addSubMesh(titan, new THREE.BoxGeometry(0.045, 0.16, 0.06), bronze, 0, 2.98, titanZ + 0.23) // Helmet nasal guard

  // Crested Bronze War-Helm Dome, Brow Band, Cheek-Plates & Sweeping Plume Crest!
  addSubMesh(titan, new THREE.SphereGeometry(0.265, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), bronze, 0, 3.02, titanZ, {
    scale: [0.98, 1.08, 1.06],
  })
  addSubMesh(titan, new THREE.TorusGeometry(0.25, 0.028, 6, 18), patina, 0, 3.04, titanZ + 0.02, { rx: Math.PI / 2 })
  // Sweeping helmet crest fin arching front-to-back over the helm
  const crestGeo = createTaperedTubeGeometry(
    [
      new THREE.Vector3(0, 3.24, titanZ + 0.18),
      new THREE.Vector3(0, 3.44, titanZ + 0.02),
      new THREE.Vector3(0, 3.36, titanZ - 0.22),
      new THREE.Vector3(0, 3.12, titanZ - 0.34),
    ],
    (t) => 0.065 * Math.sin(t * Math.PI * 0.85 + 0.2),
    14,
    6,
    0.52
  )
  addSubMesh(titan, crestGeo, patina)

  // Glowing Lighthouse Fire-Eyes gazing out over the Shivering Sea!
  addSubMesh(titan, new THREE.SphereGeometry(0.036, 7, 6), m.beacon, -0.075, 3.0, titanZ + 0.22, { noShadow: true })
  addSubMesh(titan, new THREE.SphereGeometry(0.036, 7, 6), m.beacon, 0.075, 3.0, titanZ + 0.22, { noShadow: true })

  return titan
}

// Build a tall narrow 4-5 storey Braavosi peaked-roof grey-stone canal house
function addBraavosTownhouseCluster(g, m, houses, stage = 0.28) {
  houses.forEach(([x, z, w, h, d, roofKind], i) => {
    const wallMat = i % 3 === 0 ? m.braavosStone : i % 3 === 1 ? m.granite : m.darkStone
    const roofMat = roofKind === 'copper' ? m.copperDome : roofKind === 'terracotta' ? m.terracotta : m.roofSlate
    const baseY = 0.18
    addPart(g, new THREE.BoxGeometry(w, h, d), wallMat, x, baseY + h * 0.5, z, stage + (i % 4) * 0.03)
    // Steep peaked Venetian/Braavosi gable roof
    addPart(g, new THREE.ConeGeometry(Math.max(w, d) * 0.74, Math.min(0.22, h * 0.45), 4), roofMat, x, baseY + h + Math.min(0.11, h * 0.22), z, stage + 0.08, {
      ry: Math.PI / 4,
    })
    if (i % 2 === 0) {
      addPart(g, new THREE.BoxGeometry(w * 0.65, 0.05, d * 1.04), m.windowLit, x, baseY + h * 0.66, z, stage + 0.14, {
        detailLevel: 'fine',
        noShadow: true,
      })
    }
  })
}

// Build a Braavosi moored or passing sailing galley / canal barge
function addBraavosShip(g, m, x, z, ry, isPurple = true, scale = 1.0) {
  addPart(g, new THREE.BoxGeometry(0.14 * scale, 0.06 * scale, 0.34 * scale), m.timber, x, 0.15, z, 0.62, { ry, detailLevel: 'fine' })
  addPart(g, new THREE.CylinderGeometry(0.008 * scale, 0.011 * scale, 0.28 * scale, 4), m.timber, x, 0.28, z, 0.66, { detailLevel: 'fine', noShadow: true })
  addPart(g, new THREE.PlaneGeometry(0.15 * scale, 0.15 * scale), isPurple ? m.clothPurple : m.paleMarble, x, 0.3, z + 0.02, 0.7, {
    ry: ry + Math.PI / 2,
    isBanner: true,
    detailLevel: 'fine',
    noShadow: true,
  })
}

export function buildBraavosArchitecture(g, m) {
  // 1. GREAT LAGOON WATER BASIN & NAVIGABLE SEA ENTRANCE (NO circular castle disc!)
  addPart(g, new THREE.CylinderGeometry(2.74, 2.92, 0.08, 28), m.braavosWater, 0, 0.08, 0.06, 0.02, { noShadow: true })
  // Mainland marshlands along the southern/inner rim
  addPart(g, new THREE.BoxGeometry(3.9, 0.1, 0.65), m.moss, 0, 0.11, -2.06, 0.06, { noShadow: true })

  // 2. THE TITAN OF BRAAVOS + TWO SEPARATE ROCKY GRANITE ISLANDS (z = +1.66 — generous navigable entrance!)
  const titanZ = 1.66
  const titanSculpture = buildTitanStatueAndIslands(m, titanZ)
  titanSculpture.userData.isMonumentGroup = true
  g.add(titanSculpture)

  // Ships visibly sailing DIRECTLY UNDERNEATH THE TITAN through the sea archway into the Great Lagoon!
  addBraavosShip(g, m, -0.06, titanZ + 0.34, 0.08, true, 1.05)
  addBraavosShip(g, m, 0.08, titanZ - 0.42, -0.1, false, 0.95)

  // 3. FORESTED OUTER BARRIER ISLES (Soldier Pines & Black Spruce shielding the Great Lagoon)
  const outerIsles = [
    [-1.92, 0.96, 0.42],
    [-2.04, 0.16, 0.36],
    [1.92, 0.88, 0.4],
    [2.05, 0.08, 0.34],
  ]
  outerIsles.forEach(([ox, oz, rad]) => {
    addPart(g, new THREE.DodecahedronGeometry(rad, 0), m.erodedGranite, ox, 0.12, oz, 0.12, { scale: [1.1, 0.42, 1.0] })
    addPart(g, new THREE.ConeGeometry(0.12, 0.28, 6), m.greenery, ox - 0.08, 0.32, oz, 0.24, { detailLevel: 'fine' })
    addPart(g, new THREE.ConeGeometry(0.1, 0.24, 6), m.moss, ox + 0.1, 0.3, oz - 0.06, 0.26, { detailLevel: 'fine' })
  })

  // 4. INTERCONNECTED ISLANDS OF THE CITY OF A HUNDRED ISLES (Separated by Named Canals!)
  // Island platforms (x, z, w, d) carefully spaced to leave clear navigable waterways:
  // - Canal of Heroes runs vertically around x = -0.14 (z = +0.15..+0.95)
  // - Long Canal runs vertically around x = +0.18 (z = -1.15..+0.35)
  // - Green Canal & Black Canal branch east-west around z = -0.05 and z = -0.78!
  const islands = [
    [-1.28, 0.56, 0.92, 0.72], // Arsenal & Chequy Port Isle
    [-0.58, 0.52, 0.54, 0.68], // West Canal of Heroes Quay
    [0.42, 0.56, 0.58, 0.62],  // East Canal of Heroes Quay
    [1.16, 0.32, 0.76, 0.68],  // Iron Bank Isle
    [-1.18, -0.52, 0.78, 0.66], // House of Black and White Isle
    [-0.44, -0.34, 0.56, 0.64], // Central Merchant Isles (West of Long Canal)
    [0.54, -0.26, 0.52, 0.58],  // Central Isles (East of Long Canal)
    [1.08, -0.82, 0.84, 0.72],  // Isle of the Gods (Temple of Moonsingers & Palace of Truth)
    [-0.78, -1.26, 0.74, 0.52], // Ragman's Harbor & Fishmarket Quay
    [0.18, -1.32, 0.82, 0.48],  // Purple Harbor & Sealord Dockside
  ]
  islands.forEach(([ix, iz, iw, id], idx) => {
    addPart(g, new THREE.BoxGeometry(iw, 0.14, id), m.braavosStone, ix, 0.12, iz, 0.12 + (idx % 4) * 0.03)
  })

  // 5. THE ARSENAL & CHEQUY PORT (local -1.28, 0.56) — Fortified Naval Shipyard & Customs Bastion
  addPart(g, new THREE.BoxGeometry(0.68, 0.28, 0.42), m.erodedGranite, -1.28, 0.32, 0.56, 0.22)
  addPart(g, new THREE.CylinderGeometry(0.18, 0.2, 0.46, 8), m.erodedGranite, -1.54, 0.42, 0.66, 0.3) // Chequy Port Customs Tower
  addPart(g, new THREE.SphereGeometry(0.2, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.55), m.copperDome, -1.24, 0.46, 0.56, 0.36)
  addBraavosShip(g, m, -1.12, 0.98, 0.35, true, 0.9)
  addBraavosShip(g, m, -1.52, 0.96, -0.25, false, 0.85)

  // 6. CANAL OF HEROES (local -0.14, 0.54) — Ceremonial Waterway Lined with Former Sealord Statues!
  for (let s = 0; s < 5; s++) {
    const sz = 0.24 + s * 0.15
    // West & East quay granite pedestals + miniature bronze Sealord statues
    addPart(g, new THREE.BoxGeometry(0.06, 0.08, 0.06), m.braavosStone, -0.34, 0.22, sz, 0.38, { detailLevel: 'fine', noShadow: true })
    addPart(g, new THREE.CylinderGeometry(0.02, 0.025, 0.11, 5), m.patinaBronze, -0.34, 0.31, sz, 0.42, { detailLevel: 'fine', noShadow: true })
    addPart(g, new THREE.BoxGeometry(0.06, 0.08, 0.06), m.braavosStone, 0.15, 0.22, sz, 0.38, { detailLevel: 'fine', noShadow: true })
    addPart(g, new THREE.CylinderGeometry(0.02, 0.025, 0.11, 5), m.agedBronze, 0.15, 0.31, sz, 0.42, { detailLevel: 'fine', noShadow: true })
  }
  // Ornate stone canal bridge & gliding serpent barge in the Canal of Heroes
  addPart(g, new THREE.BoxGeometry(0.56, 0.075, 0.13), m.paleMarble, -0.1, 0.26, 0.56, 0.34)
  addPart(g, new THREE.BoxGeometry(0.08, 0.04, 0.22), m.timber, -0.1, 0.14, 0.38, 0.52, { detailLevel: 'fine', noShadow: true })

  // 7. LONG CANAL & SWEETWATER RIVER AQUEDUCT (local 0.16, -0.24)
  // Iconic multi-arched elevated stone aqueduct visibly spanning OVER the Braavosi canals!
  addPart(g, new THREE.BoxGeometry(1.76, 0.09, 0.11), m.braavosStone, 0.06, 0.54, -0.16, 0.34)
  addPart(g, new THREE.BoxGeometry(1.74, 0.03, 0.06), m.water, 0.06, 0.595, -0.16, 0.38, { detailLevel: 'fine', noShadow: true })
  for (let p = -3; p <= 3; p++) {
    addPart(g, new THREE.BoxGeometry(0.07, 0.36, 0.11), m.braavosStone, 0.06 + p * 0.26, 0.33, -0.16, 0.3, { detailLevel: 'fine' })
  }
  // Additional ornamental arched stone canal bridges across Long, Green & Black canals
  addPart(g, new THREE.BoxGeometry(0.52, 0.07, 0.12), m.paleMarble, 0.1, 0.25, -0.68, 0.36)
  addPart(g, new THREE.BoxGeometry(0.12, 0.07, 0.44), m.braavosStone, -0.58, 0.25, 0.04, 0.36)
  addPart(g, new THREE.BoxGeometry(0.12, 0.07, 0.46), m.braavosStone, 0.54, 0.25, 0.14, 0.36)

  // 8. THE IRON BANK OF BRAAVOS (local 1.16, 0.32) — Monumental Colonnaded Marble Treasury
  addPart(g, new THREE.BoxGeometry(0.56, 0.4, 0.46), m.paleMarble, 1.16, 0.38, 0.32, 0.34)
  addPart(g, new THREE.ConeGeometry(0.42, 0.22, 4), m.roofSlate, 1.16, 0.69, 0.32, 0.44, { ry: Math.PI / 4 })
  // Fluted marble portico columns along the waterfront facade
  for (let c = -2; c <= 2; c++) {
    addPart(g, new THREE.CylinderGeometry(0.024, 0.028, 0.36, 6), m.paleMarble, 1.16 + c * 0.1, 0.37, 0.57, 0.46, { detailLevel: 'fine' })
  }
  addPart(g, new THREE.CylinderGeometry(0.09, 0.11, 0.66, 8), m.braavosStone, 1.44, 0.5, 0.16, 0.48) // Treasury Vault Tower

  // 9. HOUSE OF BLACK AND WHITE (local -1.18, -0.52) — Split Obsidian & Weirwood-White Temple
  addPart(g, new THREE.BoxGeometry(0.28, 0.38, 0.42), m.obsidian, -1.32, 0.38, -0.52, 0.36)
  addPart(g, new THREE.BoxGeometry(0.28, 0.38, 0.42), m.paleMarble, -1.04, 0.38, -0.52, 0.38)
  addPart(g, new THREE.SphereGeometry(0.22, 12, 8, 0, Math.PI, 0, Math.PI * 0.56), m.obsidian, -1.18, 0.56, -0.52, 0.48, { ry: Math.PI / 2 })
  addPart(g, new THREE.SphereGeometry(0.22, 12, 8, 0, Math.PI, 0, Math.PI * 0.56), m.paleMarble, -1.18, 0.56, -0.52, 0.48, { ry: -Math.PI / 2 })

  // 10. ISLE OF THE GODS — TEMPLE OF THE MOONSINGERS & PALACE OF TRUTH (local 1.08, -0.82)
  // Grand gilded-and-marble Temple of the Moonsingers
  addPart(g, new THREE.CylinderGeometry(0.26, 0.3, 0.34, 12), m.paleMarble, 0.98, 0.36, -0.84, 0.38)
  addPart(g, new THREE.SphereGeometry(0.25, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), m.goldStone, 0.98, 0.53, -0.84, 0.48)
  // Copper-patinated Palace of Truth beside it
  addPart(g, new THREE.BoxGeometry(0.32, 0.3, 0.32), m.braavosStone, 1.34, 0.34, -0.78, 0.4)
  addPart(g, new THREE.SphereGeometry(0.16, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), m.copperDome, 1.34, 0.49, -0.78, 0.5)

  // 11. DENSE 4–5 STOREY NARROW GREY-STONE BRAAVOSI TOWNHOUSES ACROSS THE CENTRAL ISLES
  addBraavosTownhouseCluster(
    g,
    m,
    [
      [-0.68, 0.44, 0.18, 0.38, 0.24, 'slate'],
      [-0.46, 0.62, 0.16, 0.44, 0.22, 'terracotta'],
      [-0.64, 0.72, 0.18, 0.32, 0.2, 'slate'],
      [0.36, 0.48, 0.18, 0.42, 0.22, 'copper'],
      [0.56, 0.64, 0.18, 0.36, 0.24, 'slate'],
      [-0.56, -0.26, 0.18, 0.46, 0.24, 'slate'],
      [-0.32, -0.44, 0.18, 0.4, 0.22, 'terracotta'],
      [-0.54, -0.52, 0.16, 0.34, 0.2, 'copper'],
      [0.44, -0.28, 0.18, 0.44, 0.22, 'slate'],
      [0.64, -0.34, 0.16, 0.38, 0.2, 'terracotta'],
      [-0.86, -1.22, 0.22, 0.28, 0.22, 'slate'], // Fishmarket halls
      [-0.56, -1.26, 0.22, 0.26, 0.22, 'terracotta'],
      [0.14, -1.32, 0.24, 0.3, 0.22, 'copper'], // Purple Harbor manses
      [0.42, -1.28, 0.2, 0.28, 0.2, 'slate'],
    ],
    0.26
  )

  // 12. RAGMAN'S HARBOR, PURPLE HARBOR & FISHMARKET VESSELS (local -0.22, -1.26)
  addBraavosShip(g, m, -0.26, -1.06, 1.3, false, 0.85)
  addBraavosShip(g, m, 0.16, -1.04, -1.2, true, 0.92)
  addBraavosShip(g, m, -0.96, -0.92, 0.5, false, 0.8)

  // 13. THE DROWNED TOWN — Half-Submerged Sinking Stone Spires on the Eastern Lagoon Edge!
  ;[
    [1.76, -0.18, 0.42, 0.14],
    [1.92, -0.34, 0.34, -0.18],
    [1.68, -0.46, 0.28, 0.12],
  ].forEach(([dx, dz, dh, tilt]) => {
    addPart(g, new THREE.BoxGeometry(0.14, dh, 0.14), m.erodedGranite, dx, 0.08 + dh * 0.35, dz, 0.44, {
      rz: tilt,
      detailLevel: 'fine',
    })
  })

  // Chimney smoke rising over the Braavosi canal houses & Arsenal smithies
  addSmokeColumn(g, m, -1.28, 0.54, 0.56)
  addSmokeColumn(g, m, -0.46, 0.68, -0.34)

  return g
}
