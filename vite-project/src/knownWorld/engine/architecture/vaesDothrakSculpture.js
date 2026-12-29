// Bespoke Sculpted 3D Monument & Urban Landscape Builder for VAES DOTHRAK
// Based on George R. R. Martin's "A Song of Ice and Fire":
// - Two enormous anatomically sculpted rearing bronze stallions whose hooves meet overhead
//   forming the monumental pointed arch of the Horse Gate directly over the Godsway.
// - Sprawling, unwalled steppe city framed by the Mother of Mountains & Womb of the World lake:
//   The Godsway lined with stolen monuments from conquered realms, Western & Eastern Markets,
//   Dosh Khaleen compound, woven-grass manses, roofless log halls, marble-faced stepped pyramids,
//   wooden watchtowers, ornamental hedges, animal pens & khalasar camps.

import * as THREE from 'three'
import { addPart, addSmokeColumn } from './architecturePrimitives.js'

// Reusable Organic Variable-Radius Lofted Tube Mesh along a 3D CatmullRomCurve3
// Enables sculpted equine necks, barrels, articulated limbs, flowing tails, and warrior anatomy.
export function createTaperedTubeGeometry(points, radiusFn, tubularSegs = 20, radialSegs = 10, scaleB = 1.0) {
  const curve = new THREE.CatmullRomCurve3(points)
  const frames = curve.computeFrenetFrames(tubularSegs, false)
  const positions = []
  const uvs = []
  const indices = []

  const p = new THREE.Vector3()
  const v = new THREE.Vector3()

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs
    curve.getPointAt(t, p)
    const N = frames.normals[i]
    const B = frames.binormals[i]
    const r = Math.max(0.004, radiusFn(t))

    for (let j = 0; j <= radialSegs; j++) {
      const a = (j / radialSegs) * Math.PI * 2
      const cosA = Math.cos(a)
      const sinA = Math.sin(a) * scaleB
      v.copy(p)
        .addScaledVector(N, cosA * r)
        .addScaledVector(B, sinA * r)
      positions.push(v.x, v.y, v.z)
      uvs.push(j / radialSegs, t * 2)
    }
  }

  const stride = radialSegs + 1
  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j
      const b = (i + 1) * stride + j
      const c = (i + 1) * stride + (j + 1)
      const d = i * stride + (j + 1)
      // Outward CCW winding: (d - a) x (b - a) = B x T = +N (ensures front-face normals & lighting face outward!)
      indices.push(a, d, b, b, d, c)
    }
  }

  // Close start & end caps cleanly
  const startCenterIdx = positions.length / 3
  curve.getPointAt(0, p)
  positions.push(p.x, p.y, p.z)
  uvs.push(0.5, 0)
  for (let j = 0; j < radialSegs; j++) {
    indices.push(startCenterIdx, j + 1, j)
  }

  const endCenterIdx = positions.length / 3
  curve.getPointAt(1, p)
  positions.push(p.x, p.y, p.z)
  uvs.push(0.5, 1)
  const lastRing = tubularSegs * stride
  for (let j = 0; j < radialSegs; j++) {
    indices.push(endCenterIdx, lastRing + j, lastRing + j + 1)
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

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

// Build ONE anatomically sculpted rearing monumental bronze stallion (`side = -1` West, `+1` East)
function buildBronzeStallion(m, side, gateZ) {
  const horse = new THREE.Group()
  horse.userData.baseY = 0
  horse.userData.baseRotX = 0
  horse.userData.baseRotY = 0
  horse.userData.stage = 0.22
  horse.userData.detailLevel = 'core'

  const s = side // -1 = West pedestal facing +X; +1 = East pedestal facing -X
  const bronzeMain = m.agedBronze || m.bronze
  const bronzePatina = m.patinaBronze || m.bronze
  const stonePlinth = m.sandstone

  // 1. Monumental Carved Stone & Inscribed Bronze Pedestal flanking the Godsway
  addSubMesh(horse, new THREE.BoxGeometry(0.68, 0.22, 0.72), m.darkStone, s * 1.18, 0.11, gateZ)
  addSubMesh(horse, new THREE.BoxGeometry(0.56, 0.18, 0.6), stonePlinth, s * 1.18, 0.28, gateZ)
  // Engraved bronze inscription band & corner patina plaques around pedestal
  addSubMesh(horse, new THREE.BoxGeometry(0.6, 0.055, 0.64), bronzeMain, s * 1.18, 0.28, gateZ)
  addSubMesh(horse, new THREE.BoxGeometry(0.5, 0.06, 0.54), bronzePatina, s * 1.18, 0.39, gateZ)

  // 2. Sculpted Muscular Torso: Croup/Hindquarters -> Waist -> Deep Rib Barrel -> Broad Chest -> Withers
  const torsoGeo = createTaperedTubeGeometry(
    [
      new THREE.Vector3(s * 1.38, 0.84, gateZ),
      new THREE.Vector3(s * 1.18, 1.0, gateZ),
      new THREE.Vector3(s * 0.96, 1.2, gateZ),
      new THREE.Vector3(s * 0.74, 1.44, gateZ),
      new THREE.Vector3(s * 0.64, 1.56, gateZ),
    ],
    (t) => {
      // Croup swell -> tucked flank -> powerful muscular chest -> shoulder taper
      if (t < 0.25) return 0.14 + Math.sin((t / 0.25) * Math.PI * 0.5) * 0.09
      if (t < 0.55) return 0.23 - Math.sin(((t - 0.25) / 0.3) * Math.PI) * 0.035
      if (t < 0.85) return 0.21 + Math.sin(((t - 0.55) / 0.3) * Math.PI) * 0.045
      return 0.21 - ((t - 0.85) / 0.15) * 0.065
    },
    22,
    12,
    0.86
  )
  addSubMesh(horse, torsoGeo, bronzeMain)

  // Smoothly blended anatomical shoulder & haunch contours + engraved Dothraki bronze breastcollar
  addSubMesh(horse, new THREE.SphereGeometry(0.165, 14, 12), bronzeMain, s * 1.24, 0.96, gateZ, { scale: [1.18, 0.88, 0.76] })
  addSubMesh(horse, new THREE.SphereGeometry(0.175, 14, 12), bronzeMain, s * 0.76, 1.44, gateZ, { scale: [1.08, 1.04, 0.8] })
  addSubMesh(horse, new THREE.TorusGeometry(0.195, 0.022, 7, 20), bronzePatina, s * 0.7, 1.5, gateZ, {
    ry: Math.PI / 2,
    rx: 0.42 * s,
    noShadow: true,
  })

  // 3. Elongated Muscular Arched Equine Neck
  const neckGeo = createTaperedTubeGeometry(
    [
      new THREE.Vector3(s * 0.71, 1.48, gateZ),
      new THREE.Vector3(s * 0.64, 1.72, gateZ),
      new THREE.Vector3(s * 0.54, 1.94, gateZ),
      new THREE.Vector3(s * 0.42, 2.02, gateZ),
    ],
    (t) => 0.165 * (1 - t * 0.44),
    18,
    10,
    0.78
  )
  addSubMesh(horse, neckGeo, bronzeMain)

  // 4. Anatomically Recognisable Sculpted Horse Head (Cranium, Cheekbone, Tapered Muzzle, Nostrils, Eyes & Ears)
  const headGeo = createTaperedTubeGeometry(
    [
      new THREE.Vector3(s * 0.44, 2.03, gateZ),
      new THREE.Vector3(s * 0.33, 1.94, gateZ),
      new THREE.Vector3(s * 0.24, 1.81, gateZ),
      new THREE.Vector3(s * 0.18, 1.69, gateZ),
    ],
    (t) => {
      if (t < 0.28) return 0.105 + t * 0.08
      return Math.max(0.048, 0.125 * (1 - (t - 0.28) * 0.82))
    },
    14,
    10,
    0.76
  )
  addSubMesh(horse, headGeo, bronzeMain)

  // Sculpted equine jaw / jowl bulge
  addSubMesh(horse, new THREE.SphereGeometry(0.088, 10, 8), bronzeMain, s * 0.37, 1.92, gateZ, { scale: [1.05, 0.92, 0.82] })
  // Flaring nostrils & defined brow / eyes on both sides of the horse head
  for (const zOff of [-0.048, 0.048]) {
    addSubMesh(horse, new THREE.SphereGeometry(0.022, 7, 6), bronzePatina, s * 0.32, 1.94, gateZ + zOff * 1.25, { noShadow: true })
    addSubMesh(horse, new THREE.SphereGeometry(0.015, 6, 5), m.goldStone, s * 0.31, 1.945, gateZ + zOff * 1.4, { noShadow: true })
    addSubMesh(horse, new THREE.SphereGeometry(0.018, 6, 5), m.obsidian, s * 0.19, 1.72, gateZ + zOff * 0.72, { noShadow: true })
    // Two pointed swept-back equine ears at the Poll
    addSubMesh(horse, new THREE.ConeGeometry(0.024, 0.11, 6), bronzeMain, s * 0.46, 2.11, gateZ + zOff * 0.95, {
      rz: s * -0.42,
      rx: zOff > 0 ? 0.16 : -0.16,
    })
  }

  // 5. Layered Wind-Swept Sculpted Bronze Mane Cascading Along the Neck Crest
  const maneSpots = [
    [0.49, 2.04, 0.11],
    [0.57, 1.97, 0.13],
    [0.64, 1.88, 0.14],
    [0.7, 1.77, 0.14],
    [0.74, 1.66, 0.13],
    [0.78, 1.55, 0.11],
  ]
  for (let i = 0; i < maneSpots.length; i++) {
    const [mx, my, mLen] = maneSpots[i]
    addSubMesh(
      horse,
      new THREE.ConeGeometry(0.042, mLen * 1.55, 5),
      i % 2 === 0 ? bronzePatina : bronzeMain,
      s * (mx + 0.04),
      my,
      gateZ,
      { rz: s * -1.05, scale: [1.0, 1.0, 0.45] }
    )
  }

  // 6. Flowing Sculpted Bronze Horsetail Sweeping Downward from the Croup
  const tailGeo = createTaperedTubeGeometry(
    [
      new THREE.Vector3(s * 1.42, 0.9, gateZ),
      new THREE.Vector3(s * 1.58, 0.82, gateZ),
      new THREE.Vector3(s * 1.72, 0.58, gateZ),
      new THREE.Vector3(s * 1.8, 0.34, gateZ),
      new THREE.Vector3(s * 1.84, 0.16, gateZ),
    ],
    (t) => 0.042 + Math.sin(t * Math.PI) * 0.055 * (1 - t * 0.4),
    16,
    8,
    0.78
  )
  addSubMesh(horse, tailGeo, bronzePatina)

  // 7. Two Anatomically Articulated Rear Legs Planted Firmly on the Pedestal (Hip -> Stifle -> Hock -> Cannon -> Hoof)
  for (let legIdx = 0; legIdx < 2; legIdx++) {
    const zOff = legIdx === 0 ? -0.115 : 0.115
    const strideShift = legIdx === 0 ? 0.06 : -0.08
    const rearLegGeo = createTaperedTubeGeometry(
      [
        new THREE.Vector3(s * 1.28, 0.92, gateZ + zOff),
        new THREE.Vector3(s * (1.16 + strideShift * 0.4), 0.72, gateZ + zOff * 1.05),
        new THREE.Vector3(s * (1.33 + strideShift * 0.7), 0.54, gateZ + zOff * 1.02),
        new THREE.Vector3(s * (1.23 + strideShift), 0.39, gateZ + zOff),
        new THREE.Vector3(s * (1.18 + strideShift), 0.41, gateZ + zOff),
      ],
      (t) => {
        if (t < 0.35) return 0.115 * (1 - t * 0.8)
        if (t < 0.72) return 0.072 - (t - 0.35) * 0.05
        return 0.05 + (t - 0.72) * 0.04
      },
      16,
      8
    )
    addSubMesh(horse, rearLegGeo, bronzeMain)
    // Distinct flared sculpted rear hoof anchored on the pedestal top
    addSubMesh(horse, new THREE.CylinderGeometry(0.05, 0.068, 0.075, 8), bronzePatina, s * (1.17 + strideShift), 0.43, gateZ + zOff)
  }

  // 8. Two Raised Forelegs Arching Overhead so West & East Hooves MEET to Form the Pointed Arch!
  // Outer heroic foreleg arches highest to meet the opposite stallion's hoof cleanly at x = 0, y = 2.42!
  const highForeGeo = createTaperedTubeGeometry(
    [
      new THREE.Vector3(s * 0.72, 1.48, gateZ - 0.085),
      new THREE.Vector3(s * 0.54, 1.66, gateZ - 0.08),
      new THREE.Vector3(s * 0.36, 1.94, gateZ - 0.065),
      new THREE.Vector3(s * 0.18, 2.22, gateZ - 0.04),
      new THREE.Vector3(s * 0.035, 2.4, gateZ - 0.02),
    ],
    (t) => {
      if (t < 0.32) return 0.105 * (1 - t * 0.75)
      if (t < 0.75) return 0.072 - (t - 0.32) * 0.055
      return 0.048
    },
    18,
    8
  )
  addSubMesh(horse, highForeGeo, bronzeMain)
  // Raised meeting bronze hoof forming the pointed apex of the Horse Gate!
  addSubMesh(horse, new THREE.CylinderGeometry(0.048, 0.064, 0.085, 8), bronzePatina, s * 0.032, 2.42, gateZ - 0.02, {
    rz: s * 0.72,
  })

  // Second foreleg dynamically tucked/arching just below to add realistic rearing depth & power
  const secondForeGeo = createTaperedTubeGeometry(
    [
      new THREE.Vector3(s * 0.74, 1.46, gateZ + 0.095),
      new THREE.Vector3(s * 0.54, 1.64, gateZ + 0.095),
      new THREE.Vector3(s * 0.34, 1.88, gateZ + 0.085),
      new THREE.Vector3(s * 0.2, 2.1, gateZ + 0.06),
      new THREE.Vector3(s * 0.09, 2.24, gateZ + 0.04),
    ],
    (t) => {
      if (t < 0.32) return 0.1 * (1 - t * 0.75)
      if (t < 0.75) return 0.068 - (t - 0.32) * 0.05
      return 0.046
    },
    16,
    8
  )
  addSubMesh(horse, secondForeGeo, bronzeMain)
  addSubMesh(horse, new THREE.CylinderGeometry(0.045, 0.06, 0.08, 8), bronzePatina, s * 0.08, 2.26, gateZ + 0.04, {
    rz: s * 0.85,
  })

  return horse
}

// Build a stolen monument/statue from conquered Essosi kingdoms lining the Godsway
function addStolenGodswayMonument(g, m, x, z, variant, side) {
  // Weathered stone plinth
  addPart(g, new THREE.BoxGeometry(0.18, 0.14, 0.18), m.sandstone, x, 0.13, z, 0.34, { detailLevel: 'fine' })
  if (variant === 0) {
    // Winged Valyrian Sphinx statue
    addPart(g, new THREE.BoxGeometry(0.12, 0.09, 0.15), m.obsidian, x, 0.24, z, 0.42, { detailLevel: 'fine' })
    addPart(g, new THREE.ConeGeometry(0.06, 0.16, 4), m.patinaBronze, x, 0.34, z, 0.46, { rz: side * 0.28, detailLevel: 'fine' })
  } else if (variant === 1) {
    // Tall Sarnori King obelisk / idol
    addPart(g, new THREE.CylinderGeometry(0.045, 0.065, 0.28, 7), m.paleMarble, x, 0.34, z, 0.42, { detailLevel: 'fine' })
    addPart(g, new THREE.SphereGeometry(0.05, 7, 6), m.goldStone, x, 0.5, z, 0.48, { detailLevel: 'fine' })
  } else if (variant === 2) {
    // Ghiscari Bronze Harpy pillar
    addPart(g, new THREE.CylinderGeometry(0.04, 0.05, 0.24, 6), m.redStone, x, 0.32, z, 0.42, { detailLevel: 'fine' })
    addPart(g, new THREE.OctahedronGeometry(0.075, 0), m.agedBronze, x, 0.48, z, 0.48, { detailLevel: 'fine' })
  } else {
    // Broken Qohorik / Yi-Tish carved shrine column
    addPart(g, new THREE.BoxGeometry(0.12, 0.22, 0.12), m.erodedGranite, x, 0.31, z, 0.42, { rz: side * 0.08, detailLevel: 'fine' })
    addPart(g, new THREE.ConeGeometry(0.09, 0.12, 4), m.copperDome, x, 0.46, z, 0.48, { ry: Math.PI / 4, detailLevel: 'fine' })
  }
}

// Build a Vaes Dothrak woven-grass manse or roofless log hall
function addWovenManse(g, m, x, z, w, h, d, ry = 0, stage = 0.38) {
  addPart(g, new THREE.BoxGeometry(w, h, d), m.wovenGrass, x, 0.08 + h * 0.5, z, stage, { ry })
  addPart(g, new THREE.ConeGeometry(Math.max(w, d) * 0.72, h * 0.45, 4), m.wovenGrass, x, 0.08 + h + h * 0.22, z, stage + 0.08, {
    ry: ry + Math.PI / 4,
  })
  addPart(g, new THREE.BoxGeometry(w * 0.5, 0.05, d * 1.03), m.windowLit, x, 0.08 + h * 0.55, z, stage + 0.14, {
    ry,
    detailLevel: 'fine',
    noShadow: true,
  })
}

export function buildVaesDothrakArchitecture(g, m) {
  // 1. Expansive Organic Windswept Steppe Grassland Terrain Apron (NO circular stone city disc!)
  addPart(g, new THREE.CylinderGeometry(2.65, 2.95, 0.12, 24), m.steppeGrass, 0, 0.02, -0.05, 0.02, {
    noShadow: true,
  })

  // 2. THE MOTHER OF MOUNTAINS (Towering sacred peak behind Vaes Dothrak, framed through the Horse Gate!)
  addPart(g, new THREE.ConeGeometry(1.18, 2.25, 7), m.erodedGranite, 0.15, 1.12, -1.92, 0.08, { ry: 0.4 })
  addPart(g, new THREE.ConeGeometry(0.78, 1.56, 6), m.granite, -0.78, 0.78, -1.78, 0.1, { ry: 1.1 })
  addPart(g, new THREE.ConeGeometry(0.84, 1.62, 6), m.granite, 0.98, 0.82, -1.74, 0.1, { ry: 2.0 })
  addPart(g, new THREE.ConeGeometry(0.56, 0.72, 7), m.snow, 0.15, 1.94, -1.92, 0.18, { ry: 0.4 })

  // 3. THE WOMB OF THE WORLD — Sacred Shimmering Steppe Lake at the foot of Mother of Mountains
  addPart(g, new THREE.CylinderGeometry(0.62, 0.66, 0.06, 18), m.water, -0.84, 0.075, -1.16, 0.08)
  addPart(g, new THREE.TorusGeometry(0.64, 0.045, 5, 22), m.greenery, -0.84, 0.09, -1.16, 0.14, {
    rx: Math.PI / 2,
    detailLevel: 'fine',
    noShadow: true,
  })

  // 4. THE GODSWAY — Broad Beaten-Earth Processional Avenue Passing Straight Beneath the Horse Gate!
  addPart(g, new THREE.BoxGeometry(0.68, 0.045, 3.65), m.steppeEarth, 0, 0.085, 0.45, 0.06, { noShadow: true })
  // Flanked along both sides by 14 stolen statues & monuments from conquered kingdoms
  const monumentZs = [1.85, 0.86, 0.42, -0.02, -0.44, -0.86, -1.18]
  monumentZs.forEach((mz, idx) => {
    addStolenGodswayMonument(g, m, -0.52, mz, idx % 4, -1)
    addStolenGodswayMonument(g, m, 0.52, mz, (idx + 2) % 4, 1)
  })

  // 5. THE HORSE GATE OF VAES DOTHRAK (z = +1.35) — Two Enormous Anatomically Sculpted Bronze Stallions!
  const gateZ = 1.35
  const westStallion = buildBronzeStallion(m, -1, gateZ)
  const eastStallion = buildBronzeStallion(m, 1, gateZ)
  g.add(westStallion, eastStallion)

  // Ceremonial bronze fire braziers flickering beside the Horse Gate pedestals
  addPart(g, new THREE.SphereGeometry(0.055, 7, 6), m.torch, -0.82, 0.44, gateZ + 0.34, 0.7, {
    isTorch: true,
    detailLevel: 'fine',
    noShadow: true,
  })
  addPart(g, new THREE.SphereGeometry(0.055, 7, 6), m.torch, 0.82, 0.44, gateZ + 0.34, 0.7, {
    isTorch: true,
    detailLevel: 'fine',
    noShadow: true,
  })

  // 6. DOSH KHALEEN COMPOUND & SACRED CITY CENTER (x ~ 0.14, z ~ -0.52)
  // Grand roofless timber-pillared long hall + woven-grass ceremonial manses + marble stepped pavilion
  addPart(g, new THREE.BoxGeometry(0.66, 0.18, 0.48), m.timber, 0.24, 0.17, -0.54, 0.3)
  // Open courtyard floor inside roofless log hall + colonnade posts
  addPart(g, new THREE.BoxGeometry(0.54, 0.05, 0.36), m.steppeEarth, 0.24, 0.11, -0.54, 0.32, { noShadow: true })
  // Grand woven-grass Dosh Khaleen ceremonial dome manse
  addPart(g, new THREE.CylinderGeometry(0.28, 0.34, 0.26, 12), m.wovenGrass, 0.18, 0.21, -0.96, 0.34)
  addPart(g, new THREE.SphereGeometry(0.28, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.54), m.wovenGrass, 0.18, 0.34, -0.96, 0.42)
  // Marble-faced stepped pyramid pavilion brought from conquered eastern artisans
  addPart(g, new THREE.BoxGeometry(0.46, 0.12, 0.46), m.paleMarble, 0.96, 0.14, -0.78, 0.32)
  addPart(g, new THREE.BoxGeometry(0.32, 0.12, 0.32), m.paleMarble, 0.96, 0.26, -0.78, 0.4)
  addPart(g, new THREE.BoxGeometry(0.18, 0.1, 0.18), m.goldStone, 0.96, 0.37, -0.78, 0.46)
  // Sacred Dosh Khaleen hearth fire & rising smoke
  addPart(g, new THREE.SphereGeometry(0.06, 7, 6), m.torch, 0.24, 0.18, -0.54, 0.72, {
    isTorch: true,
    detailLevel: 'fine',
    noShadow: true,
  })
  addSmokeColumn(g, m, 0.24, 0.24, -0.54)

  // 7. WESTERN MARKET (x ~ -1.48, z ~ 0.38) — Woven-grass stalls, silk awnings, pens & khalasar tents
  addWovenManse(g, m, -1.32, 0.56, 0.36, 0.2, 0.28, 0.2, 0.34)
  addWovenManse(g, m, -1.72, 0.22, 0.32, 0.18, 0.26, -0.15, 0.36)
  // Colorful woven-grass & dyed silk market awnings
  const westStalls = [
    [-1.18, 0.18, m.clothRed],
    [-1.44, 0.22, m.clothGold],
    [-1.62, 0.54, m.clothBlue],
    [-1.24, -0.18, m.wovenGrass],
  ]
  westStalls.forEach(([sx, sz, mat], i) => {
    addPart(g, new THREE.BoxGeometry(0.24, 0.12, 0.18), mat, sx, 0.14, sz, 0.42 + i * 0.03, { detailLevel: 'fine' })
  })
  // Wooden watchtower & timber animal pen enclosure
  addPart(g, new THREE.BoxGeometry(0.18, 0.52, 0.18), m.timber, -1.82, 0.34, 0.72, 0.4)
  addPart(g, new THREE.ConeGeometry(0.16, 0.18, 4), m.wovenGrass, -1.82, 0.68, 0.72, 0.48, { ry: Math.PI / 4 })
  // Ornamental green hedge borders & horse corral
  addPart(g, new THREE.BoxGeometry(0.54, 0.08, 0.06), m.greenery, -1.46, 0.11, -0.44, 0.44, { detailLevel: 'fine' })
  addPart(g, new THREE.BoxGeometry(0.06, 0.08, 0.48), m.greenery, -1.72, 0.11, -0.22, 0.44, { detailLevel: 'fine' })

  // 8. EASTERN MARKET (x ~ 1.48, z ~ 0.32) — Caravan yards, marble pavilions, timber halls & felt yurts
  addWovenManse(g, m, 1.36, 0.46, 0.38, 0.22, 0.3, -0.22, 0.34)
  addWovenManse(g, m, 1.72, -0.06, 0.34, 0.2, 0.28, 0.18, 0.36)
  // Carved stone pavilion & stepped marble bazaar dais
  addPart(g, new THREE.CylinderGeometry(0.24, 0.28, 0.22, 8), m.sandstone, 1.24, 0.19, -0.12, 0.38)
  addPart(g, new THREE.SphereGeometry(0.22, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.52), m.terracotta, 1.24, 0.3, -0.12, 0.46)
  // Eastern Jade Sea & Yi Ti trader tents
  const eastStalls = [
    [1.14, 0.74, m.clothGold],
    [1.48, 0.82, m.clothRed],
    [1.76, 0.48, m.clothPurple],
    [1.56, -0.46, m.wovenGrass],
  ]
  eastStalls.forEach(([sx, sz, mat], i) => {
    addPart(g, new THREE.ConeGeometry(0.16, 0.22, 7), mat, sx, 0.19, sz, 0.44 + i * 0.03, { detailLevel: 'fine' })
  })
  // Wooden watchtower & smoking khalasar campfires
  addPart(g, new THREE.BoxGeometry(0.18, 0.5, 0.18), m.timber, 1.84, 0.33, 0.66, 0.42)
  addPart(g, new THREE.ConeGeometry(0.16, 0.18, 4), m.wovenGrass, 1.84, 0.66, 0.66, 0.5, { ry: Math.PI / 4 })
  addSmokeColumn(g, m, 1.48, 0.28, 0.82)
  addSmokeColumn(g, m, -1.44, 0.26, 0.22)

  // Scattered grazing steppe horses & khalasar yurts across the wide open grassy approaches
  const yurts = [
    [-1.96, -0.58],
    [-1.08, 1.62],
    [1.22, 1.72],
    [1.92, -0.82],
    [-0.94, -0.44],
  ]
  yurts.forEach(([yx, yz], i) => {
    addPart(g, new THREE.CylinderGeometry(0.14, 0.16, 0.1, 8), m.wovenGrass, yx, 0.13, yz, 0.5, { detailLevel: 'fine' })
    addPart(g, new THREE.ConeGeometry(0.16, 0.12, 8), i % 2 === 0 ? m.sandstone : m.wovenGrass, yx, 0.23, yz, 0.54, { detailLevel: 'fine' })
  })

  return g
}
