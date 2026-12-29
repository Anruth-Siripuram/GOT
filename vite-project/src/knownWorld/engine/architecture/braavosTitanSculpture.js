// Bespoke Monumental Carved-Stone & Weathered Grey Marble Warrior + Hundred-Isles Builder for BRAAVOS
// Based on George R. R. Martin's "A Song of Ice and Fire":
// - Colossal weathered grey-marble, pale-limestone & dark aged-stone Armored Guardian (The Titan of Braavos)
//   standing firmly on TWO SEPARATE craggy coastal stone islands (Sellagoro's Shield & Eastern Bastion)
//   spanning a wide navigable sea archway with curved-hull Braavosi galleys sailing directly underneath!
// - STRICT ANATOMICAL HANDEDNESS (Titan faces +Z toward the Shivering Sea, +Y up):
//     * TITAN'S RIGHT HAND (-X): Raised in a commanding heroic pose gripping a monumental carved greatsword.
//     * TITAN'S LEFT HAND  (+X): Extended in a protective guard stance holding a large sculpted shield with carved emblem.
// - ZERO bronze, copper, or plastic materials on the Titan — 100% chiseled ancient marble & weathered stone.
// - Complete City of a Hundred Isles across the Great Lagoon preserved intact.

import * as THREE from 'three'
import {
  addPart,
  addSmokeColumn,
  addArchedStoneBridge,
  addRibbedDome,
  createGableRoofGeometry,
  createMedievalShipHullGeometry,
  createBillowedSailGeometry,
} from './architecturePrimitives.js'
import { createTaperedTubeGeometry } from './vaesDothrakSculpture.js'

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

// Sculpted craggy coastal basalt & grey-stone sea-cliff island rising naturally out of the lagoon
function createCraggySeaCliffGeometry(radius = 0.72, height = 0.76, seed = 1.0) {
  const geo = new THREE.CylinderGeometry(radius * 0.58, radius * 1.18, height, 20, 6)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const r = Math.hypot(x, z)
    if (r < 0.001) continue
    const a = Math.atan2(z, x)
    const hNorm = (y + height * 0.5) / height
    const crag =
      Math.sin(a * 5 + seed) * 0.14 +
      Math.cos(a * 8 - seed * 1.7) * 0.09 +
      Math.sin(a * 13 + y * 5.2) * 0.045
    const ridge = (1 - hNorm * 0.42) * crag
    pos.setXYZ(i, x * (1 + ridge), y + Math.sin(a * 4 + seed) * 0.03 * hNorm, z * (1 + ridge))
  }
  geo.computeVertexNormals()
  return geo
}

// Sculpted Heroic Carved-Marble Muscle Cuirass (broad shoulders, chiseled pectorals, athletic taper & back relief)
function createSculptedStoneCuirassGeometry() {
  const rings = 16
  const radial = 22
  const height = 1.24
  const positions = []
  const uvs = []
  const indices = []

  for (let r = 0; r <= rings; r++) {
    const v = r / rings
    const y = v * height
    let rx
    let rz
    if (v < 0.16) {
      const t = v / 0.16
      rx = 0.42 + t * 0.03
      rz = 0.29 + t * 0.02
    } else if (v < 0.64) {
      const t = (v - 0.16) / 0.48
      rx = 0.45 + Math.sin(t * Math.PI * 0.55) * 0.24 // Broad monumental warrior shoulders (~0.69 half-width!)
      rz = 0.31 + Math.sin(t * Math.PI * 0.6) * 0.12
    } else if (v < 0.86) {
      const t = (v - 0.64) / 0.22
      rx = 0.68 - t * 0.18
      rz = 0.42 - t * 0.11
    } else {
      const t = (v - 0.86) / 0.14
      rx = 0.5 * (1 - t * 0.58)
      rz = 0.31 * (1 - t * 0.48)
    }

    for (let s = 0; s <= radial; s++) {
      const u = s / radial
      const ang = u * Math.PI * 2
      const sinA = Math.sin(ang) // +1 front (+Z), -1 back (-Z)
      const cosA = Math.cos(ang) // ±1 sides (±X)

      let px = cosA * rx
      let pz = sinA * rz

      // Chiseled classical pectoral armor planes & vertical sternal ridge on front chest (+Z)
      if (sinA > 0.12 && v > 0.44 && v < 0.84) {
        const pecV = Math.sin(((v - 0.44) / 0.4) * Math.PI)
        const sideLobe = Math.sin(Math.min(1, Math.abs(cosA) * 1.35) * Math.PI)
        const sternalGroove = Math.exp(-cosA * cosA * 24) * 0.038
        pz += (pecV * sideLobe * 0.08 - sternalGroove * pecV) * sinA
      }
      // Subtle sculpted abdominal block plates on lower torso
      if (sinA > 0.18 && v > 0.1 && v < 0.44) {
        const abWave = Math.sin(((v - 0.1) / 0.34) * Math.PI * 3) * 0.018
        pz += abWave * Math.max(0, 1 - Math.abs(cosA) * 1.45)
      }
      // Broad carved shoulder-blade armor plates on back (-Z)
      if (sinA < -0.18 && v > 0.48 && v < 0.86) {
        const backV = Math.sin(((v - 0.48) / 0.38) * Math.PI)
        pz -= backV * Math.sin(Math.min(1, Math.abs(cosA) * 1.3) * Math.PI) * 0.05
      }

      positions.push(px, y, pz)
      uvs.push(u * 2.5, v * 2.5)
    }
  }

  const stride = radial + 1
  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < radial; s++) {
      const a = r * stride + s
      const b = a + 1
      const c = (r + 1) * stride + s
      const d = c + 1
      indices.push(a, c, b, b, c, d)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

// Faceted Angular Layered Stone Armor Lame (for shoulder pauldrons & knee poleyns — ZERO bowling-ball spheres!)
function createAngularStonePlateGeometry(widthX = 0.34, depthZ = 0.32, archH = 0.24, bevelFlare = 0.05) {
  const cols = 8
  const rows = 5
  const positions = []
  const uvs = []
  const indices = []

  for (let r = 0; r <= rows; r++) {
    const v = r / rows // 0 top ridge -> 1 lower flared rim
    const y = Math.cos(v * Math.PI * 0.48) * archH
    const rScale = 0.28 + Math.sin(v * Math.PI * 0.5) * (0.72 + bevelFlare)
    for (let c = 0; c <= cols; c++) {
      const u = c / cols
      const a = (u - 0.5) * Math.PI * 1.25
      // Subtle chiseled angular ridge along centerline (u = 0.5)
      const ridgeBoost = Math.max(0, 1 - Math.abs(u - 0.5) * 4) * 0.032
      const px = Math.sin(a) * widthX * rScale
      const pz = (Math.cos(a) - 0.35) * depthZ * rScale + ridgeBoost
      positions.push(px, y, pz)
      uvs.push(u * 1.5, v * 1.5)
    }
  }

  const stride = cols + 1
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = r * stride + c
      const b = a + 1
      const c2 = (r + 1) * stride + c
      const d = c2 + 1
      indices.push(a, b, d, a, d, c2)
      indices.push(a, d, b, a, c2, d)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

// Sculpted Carved Stone Warrior Mantle / Cloak draping cleanly down the Titan's back (adds monumental side & rear silhouette!)
function createCarvedStoneCloakGeometry() {
  const cols = 10
  const rows = 10
  const height = 1.68
  const positions = []
  const uvs = []
  const indices = []

  for (let r = 0; r <= rows; r++) {
    const v = r / rows // 0 = shoulders -> 1 = lower hem
    const y = -v * height
    const halfW = 0.48 + v * 0.28
    const zSweep = -0.34 - v * 0.26 - Math.sin(v * Math.PI) * 0.06
    for (let c = 0; c <= cols; c++) {
      const u = c / cols
      const x = (u - 0.5) * 2 * halfW
      // Deep classical carved stone drapery folds
      const fold = Math.cos((u - 0.5) * Math.PI * 5) * (0.025 + v * 0.045)
      const curveBack = Math.pow((u - 0.5) * 2, 2) * 0.09
      positions.push(x, y, zSweep + fold + curveBack)
      uvs.push(u * 2, v * 2.5)
    }
  }

  const stride = cols + 1
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = r * stride + c
      const b = a + 1
      const c2 = (r + 1) * stride + c
      const d = c2 + 1
      indices.push(a, c2, b, b, c2, d)
      indices.push(a, b, c2, b, d, c2)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

// Monumental Double-Beveled Fullered Greatsword Blade (chiseled central ridge, broad taper, imposing commanding silhouette!)
function createMonumentalSwordBladeGeometry() {
  // 6-ring lofted diamond-section greatsword rising from crossguard (y=0) to commanding tapered tip (y=1.78)
  const rings = [
    { y: 0.0, w: 0.125, d: 0.044 },
    { y: 0.45, w: 0.116, d: 0.04 },
    { y: 0.92, w: 0.104, d: 0.036 },
    { y: 1.34, w: 0.088, d: 0.03 },
    { y: 1.62, w: 0.056, d: 0.02 },
    { y: 1.82, w: 0.008, d: 0.006 },
  ]
  const positions = []
  const uvs = []
  const indices = []

  for (let i = 0; i < rings.length; i++) {
    const { y, w, d } = rings[i]
    const v = i / (rings.length - 1)
    // Crisp 4-point diamond cross-section: 0=left edge, 1=front spine ridge, 2=right edge, 3=back spine ridge
    positions.push(-w, y, 0, 0, y, d, w, y, 0, 0, y, -d)
    uvs.push(0, v * 3, 0.5, v * 3, 1, v * 3, 0.5, v * 3)
  }

  for (let i = 0; i < rings.length - 1; i++) {
    const a = i * 4
    const b = (i + 1) * 4
    for (let k = 0; k < 4; k++) {
      const kn = (k + 1) % 4
      indices.push(a + k, a + kn, b + kn, a + k, b + kn, b + k)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

// Monumental Sculpted Curved Heater / Tower Shield (solid thick carved stone slab with beveled outer contour!)
function createSculptedTitanShieldGeometry(widthArc = Math.PI * 0.58, height = 1.08, radius = 0.54, thickness = 0.08) {
  const cols = 12
  const rows = 10
  const positions = []
  const uvs = []
  const indices = []

  function buildFace(rOff, flip) {
    const startIdx = positions.length / 3
    for (let r = 0; r <= rows; r++) {
      const v = r / rows // 0 bottom point -> 1 broad arched top rim
      const y = (v - 0.5) * height
      // Classic warrior heater/kite silhouette: strong tapered lower V-point, broad armored upper face
      const wScale = v < 0.42 ? 0.16 + Math.pow(v / 0.42, 0.78) * 0.84 : 1.0 - (v - 0.42) * 0.1
      const topArch = v > 0.88 ? Math.cos(((v - 0.88) / 0.12) * Math.PI * 0.5) * 0.04 : 0
      for (let c = 0; c <= cols; c++) {
        const u = c / cols
        const ang = (u - 0.5) * widthArc * wScale
        const curR = radius + rOff
        const px = Math.sin(ang) * curR
        const pz = (Math.cos(ang) - 0.72) * curR + topArch
        positions.push(px, y, pz)
        uvs.push(u * 2, v * 2)
      }
    }
    const stride = cols + 1
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const a = startIdx + r * stride + c
        const b = a + 1
        const c2 = startIdx + (r + 1) * stride + c
        const d = c2 + 1
        if (!flip) indices.push(a, b, d, a, d, c2)
        else indices.push(a, d, b, a, c2, d)
      }
    }
    return startIdx
  }

  const frontStart = buildFace(thickness * 0.5, false)
  const backStart = buildFace(-thickness * 0.5, true)
  const stride = cols + 1

  // Stitch perimeter edges so the carved stone shield has genuine solid stone thickness from side/rear views!
  for (let r = 0; r < rows; r++) {
    // Left edge (c = 0)
    const f0 = frontStart + r * stride
    const f1 = frontStart + (r + 1) * stride
    const b0 = backStart + r * stride
    const b1 = backStart + (r + 1) * stride
    indices.push(f0, f1, b1, f0, b1, b0)
    // Right edge (c = cols)
    const fr0 = frontStart + r * stride + cols
    const fr1 = frontStart + (r + 1) * stride + cols
    const br0 = backStart + r * stride + cols
    const br1 = backStart + (r + 1) * stride + cols
    indices.push(fr0, br1, fr1, fr0, br0, br1)
  }
  for (let c = 0; c < cols; c++) {
    // Top rim (r = rows)
    const ft0 = frontStart + rows * stride + c
    const ft1 = ft0 + 1
    const bt0 = backStart + rows * stride + c
    const bt1 = bt0 + 1
    indices.push(ft0, ft1, bt1, ft0, bt1, bt0)
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

// Sculpted weathered windswept soldier pine clinging to the Titan's granite sea-cliffs
function addPineTree(group, m, x, y, z, scale = 1) {
  addSubMesh(group, new THREE.CylinderGeometry(0.013 * scale, 0.022 * scale, 0.16 * scale, 6), m.timber, x, y + 0.08 * scale, z, { noShadow: true })
  addSubMesh(group, new THREE.ConeGeometry(0.095 * scale, 0.19 * scale, 7), m.greenery, x, y + 0.18 * scale, z)
  addSubMesh(group, new THREE.ConeGeometry(0.074 * scale, 0.17 * scale, 7), m.moss, x, y + 0.28 * scale, z)
  addSubMesh(group, new THREE.ConeGeometry(0.05 * scale, 0.14 * scale, 7), m.greenery, x, y + 0.37 * scale, z)
}

// =================================================================================================
// BUILD THE COLOSSAL CARVED-STONE TITAN OF BRAAVOS
// Faces +Z (outward to the Shivering Sea), +Y Up:
//   - Titan's ANATOMICAL RIGHT = -X  --> Raised Sword Arm holding Monumental Greatsword
//   - Titan's ANATOMICAL LEFT  = +X  --> Protective Shield Arm holding Large Sculpted Shield w/ Emblem
// 100% weathered grey marble, pale limestone & dark aged stone (ZERO bronze/copper/plastic!)
// =================================================================================================
function buildTitanStatueAndIslands(m, titanZ) {
  const titan = new THREE.Group()
  titan.name = 'titan-of-braavos-colossus'
  titan.userData.baseY = 0
  titan.userData.baseRotX = 0
  titan.userData.baseRotY = 0
  titan.userData.stage = 0.18
  titan.userData.detailLevel = 'core'
  titan.userData.facing = [0, 0, 1]

  const marble = m.titanMarble || m.braavosStone || m.granite
  const limestone = m.titanLimestone || m.paleMarble
  const darkStone = m.titanDarkStone || m.erodedGranite || m.darkStone
  const bladeStone = m.titanCarvedBlade || darkStone

  // 1. TWO SEPARATE CRAGGY COASTAL STONE ISLANDS & STEPPED FORTRESS FOUNDATIONS
  // Wide navigable harbor archway at x = 0 so Braavosi galleys sail straight beneath the Titan!
  for (const side of [-1, 1]) {
    const ix = side * 1.1
    // Deep natural sea-battered dark-stone cliff massifs rising directly out of the Great Lagoon
    addSubMesh(titan, createCraggySeaCliffGeometry(0.76, 0.8, side * 3.1), darkStone, ix, 0.12, titanZ, { ry: side * 0.45 })
    addSubMesh(titan, createCraggySeaCliffGeometry(0.52, 0.66, side * 7.4), darkStone, ix + side * 0.3, 0.12, titanZ - 0.18, { ry: side * 1.2 })
    // Tiered octagonal carved ashlar fortress bastion pedestals anchoring each colossal foot permanently
    addSubMesh(titan, new THREE.CylinderGeometry(0.42, 0.56, 0.28, 8), darkStone, side * 0.86, 0.36, titanZ, { ry: Math.PI / 8 })
    addSubMesh(titan, new THREE.CylinderGeometry(0.36, 0.44, 0.16, 8), marble, side * 0.86, 0.54, titanZ, { ry: Math.PI / 8 })
    // Recessed dark coastal fortress casemate embrasures carved into the stone bastion piers
    addSubMesh(titan, new THREE.BoxGeometry(0.13, 0.08, 0.045), m.windowDark, side * 0.86, 0.38, titanZ + 0.46, { noShadow: true })
    addSubMesh(titan, new THREE.BoxGeometry(0.055, 0.05, 0.05), m.windowLit, side * 0.86, 0.38, titanZ + 0.465, { noShadow: true })
    // Windswept soldier pines clinging to the outer rocky flanks
    addPineTree(titan, m, ix + side * 0.44, 0.32, titanZ + 0.24, 0.94)
    addPineTree(titan, m, ix + side * 0.52, 0.28, titanZ - 0.26, 0.82)
    addPineTree(titan, m, ix + side * 0.24, 0.38, titanZ + 0.4, 0.74)
  }

  // 2. COLOSSAL CARVED-STONE FEET, FLUTED MARBLE GREAVES, FACETED KNEE GUARDS & STRIDING LEGS
  for (const side of [-1, 1]) {
    const fx = side * 0.86
    // Multi-layered carved armored stone sabaton foot planted firmly on the stepped bastion pedestal
    addSubMesh(titan, new THREE.BoxGeometry(0.28, 0.13, 0.38), darkStone, fx, 0.66, titanZ + 0.02, { ry: side * -0.18 })
    addSubMesh(titan, createAngularStonePlateGeometry(0.16, 0.24, 0.11, 0.04), marble, fx + side * -0.02, 0.63, titanZ + 0.22, {
      ry: side * -0.18,
    })
    // Chiseled ankle collar cuff
    addSubMesh(titan, new THREE.CylinderGeometry(0.145, 0.175, 0.16, 10), limestone, fx, 0.76, titanZ, { rz: side * 0.14 })

    // Muscular sculpted stone leg striding inward across the sea channel (ankle -> calf -> knee -> massive thigh -> hip)
    const legGeo = createTaperedTubeGeometry(
      [
        new THREE.Vector3(fx, 0.72, titanZ),
        new THREE.Vector3(side * 0.78, 1.18, titanZ + 0.04),
        new THREE.Vector3(side * 0.64, 1.66, titanZ + 0.06),
        new THREE.Vector3(side * 0.44, 2.12, titanZ + 0.02),
        new THREE.Vector3(side * 0.26, 2.42, titanZ),
      ],
      (t) => {
        if (t < 0.34) return 0.14 + Math.sin((t / 0.34) * Math.PI * 0.65) * 0.075 // muscular stone calf
        if (t < 0.54) return 0.195 - Math.abs(t - 0.46) * 0.1 // knee articulation
        return 0.195 + (t - 0.54) * 0.18 // colossal granite & marble thigh
      },
      24,
      14,
      1.04
    )
    addSubMesh(titan, legGeo, darkStone)

    // Fluted weathered-marble shin greave armor + sharp chiseled shin ridge keel
    addSubMesh(titan, new THREE.CylinderGeometry(0.175, 0.142, 0.74, 10), marble, side * 0.77, 1.15, titanZ + 0.055, {
      rz: side * 0.21,
    })
    addSubMesh(titan, new THREE.BoxGeometry(0.044, 0.7, 0.075), limestone, side * 0.77, 1.15, titanZ + 0.185, {
      rz: side * 0.21,
    })

    // Layered beveled stone knee guard (poleyn) with chiseled side flanges (NO round spheres!)
    addSubMesh(titan, createAngularStonePlateGeometry(0.21, 0.19, 0.19, 0.05), limestone, side * 0.64, 1.66, titanZ + 0.1, {
      rx: Math.PI * 0.44,
      ry: side * -0.16,
    })
    addSubMesh(titan, new THREE.BoxGeometry(0.24, 0.05, 0.12), marble, side * 0.64, 1.78, titanZ + 0.16, {
      ry: side * -0.16,
    })

    // Fluted carved-marble thigh cuisse armor wrapping the upper leg
    addSubMesh(titan, new THREE.CylinderGeometry(0.245, 0.205, 0.52, 10), marble, side * 0.47, 2.06, titanZ + 0.02, {
      rz: side * 0.36,
    })
  }

  // 3. MONUMENTAL CARVED STONE WAIST FORTRESS & DOUBLE-TIERED PTERUGES WAR-SKIRT
  addSubMesh(titan, new THREE.CylinderGeometry(0.49, 0.56, 0.3, 14), darkStone, 0, 2.42, titanZ)
  // 16 overlapping tapered carved-marble & pale-limestone armor war-skirt lappets
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2
    const lx = Math.cos(a) * 0.52
    const lz = titanZ + Math.sin(a) * 0.39
    addSubMesh(
      titan,
      new THREE.BoxGeometry(0.115, 0.48, 0.056),
      i % 2 === 0 ? marble : limestone,
      lx,
      2.22,
      lz,
      { ry: -a + Math.PI / 2, rx: 0.16 }
    )
    // Carved stone lower border relief on each lappet
    addSubMesh(
      titan,
      new THREE.BoxGeometry(0.095, 0.044, 0.068),
      darkStone,
      lx * 1.03,
      2.01,
      titanZ + Math.sin(a) * 0.415,
      { ry: -a + Math.PI / 2, noShadow: true }
    )
  }
  // Heavy chiseled stone war-belt + carved central Braavosi crest buckle
  addSubMesh(titan, new THREE.TorusGeometry(0.47, 0.068, 6, 20), limestone, 0, 2.52, titanZ, {
    rx: Math.PI / 2,
    scale: [1.06, 0.78, 1.0],
  })
  addSubMesh(titan, new THREE.BoxGeometry(0.22, 0.17, 0.085), limestone, 0, 2.52, titanZ + 0.37)
  addSubMesh(titan, new THREE.BoxGeometry(0.12, 0.09, 0.1), darkStone, 0, 2.52, titanZ + 0.38, { noShadow: true })

  // 4. BROAD HEROIC CARVED-MARBLE MUSCLE CUIRASS, CARVED RELIEF TRIM, BACK CLOAK & ANGULAR STONE PAULDRONS
  addSubMesh(titan, createSculptedStoneCuirassGeometry(), marble, 0, 2.52, titanZ)

  // Chiseled V-chevron chest relief crest & stone collar gorget
  addSubMesh(titan, new THREE.TorusGeometry(0.27, 0.052, 6, 16), limestone, 0, 3.6, titanZ, {
    rx: Math.PI / 2,
    scale: [1.16, 0.88, 1.0],
  })
  addSubMesh(titan, new THREE.BoxGeometry(0.44, 0.075, 0.065), limestone, -0.14, 3.36, titanZ + 0.4, { rz: -0.34 })
  addSubMesh(titan, new THREE.BoxGeometry(0.44, 0.075, 0.065), limestone, 0.14, 3.36, titanZ + 0.4, { rz: 0.34 })
  // Subtle recessed dark fortress murder-hole slits carved deeply into the stone midriff
  for (const sx of [-0.15, 0, 0.15]) {
    addSubMesh(titan, new THREE.BoxGeometry(0.04, 0.09, 0.04), m.windowDark, sx, 2.94, titanZ + 0.4, { noShadow: true })
  }
  // Sculpted weathered-marble warrior mantle/cloak cascading down the Titan's back (crisp carved folds from rear & side!)
  addSubMesh(titan, createCarvedStoneCloakGeometry(), marble, 0, 3.54, titanZ)

  // 3-Tier Angular Faceted Layered Stone Shoulder Pauldrons (ZERO smooth spheres!)
  for (const side of [-1, 1]) {
    addSubMesh(titan, createAngularStonePlateGeometry(0.36, 0.34, 0.25, 0.06), marble, side * 0.72, 3.5, titanZ, {
      ry: side * Math.PI * 0.5,
      rz: side * -0.44,
    })
    addSubMesh(titan, createAngularStonePlateGeometry(0.32, 0.3, 0.2, 0.05), limestone, side * 0.84, 3.32, titanZ + 0.01, {
      ry: side * Math.PI * 0.5,
      rz: side * -0.6,
    })
    addSubMesh(titan, createAngularStonePlateGeometry(0.26, 0.26, 0.16, 0.04), darkStone, side * 0.92, 3.15, titanZ + 0.02, {
      ry: side * Math.PI * 0.5,
      rz: side * -0.72,
    })
  }

  // =================================================================================================
  // 5A. TITAN'S ANATOMICAL RIGHT ARM (-X) — COMMANDING RAISED SWORD ARM + MONUMENTAL CARVED GREATSWORD
  // =================================================================================================
  const rightArmGroup = new THREE.Group()
  rightArmGroup.name = 'titan-right-arm-sword'
  rightArmGroup.userData.titanPart = 'right-hand-sword'
  titan.add(rightArmGroup)

  const rightArmGeo = createTaperedTubeGeometry(
    [
      new THREE.Vector3(-0.72, 3.42, titanZ), // Right shoulder (-X)
      new THREE.Vector3(-0.98, 3.16, titanZ + 0.08), // Muscular upper bicep
      new THREE.Vector3(-1.14, 2.94, titanZ + 0.22), // Strong bent elbow
      new THREE.Vector3(-1.08, 3.4, titanZ + 0.32), // Forearm angled powerfully upward
      new THREE.Vector3(-0.98, 3.74, titanZ + 0.34), // Right wrist & fist gripping sword hilt
    ],
    (t) => 0.168 * (1 - t * 0.32),
    20,
    12
  )
  addSubMesh(rightArmGroup, rightArmGeo, darkStone)
  // Faceted angular elbow couter plate, fluted marble forearm vambrace & sculpted curled stone gauntlet fist
  addSubMesh(rightArmGroup, createAngularStonePlateGeometry(0.15, 0.15, 0.13, 0.04), limestone, -1.16, 2.92, titanZ + 0.2, {
    rx: -0.5,
    rz: 0.78,
  })
  addSubMesh(rightArmGroup, new THREE.CylinderGeometry(0.12, 0.145, 0.44, 10), marble, -1.04, 3.4, titanZ + 0.31, { rz: -0.22 })
  // Sculpted stone gauntlet hand + thumb ridge wrapping firmly around the greatsword hilt
  addSubMesh(rightArmGroup, new THREE.BoxGeometry(0.17, 0.18, 0.17), limestone, -0.98, 3.74, titanZ + 0.34, { rz: 0.18 })
  addSubMesh(rightArmGroup, new THREE.BoxGeometry(0.08, 0.12, 0.19), marble, -0.91, 3.77, titanZ + 0.36, { rz: 0.18 })

  // Monumental Carved Greatsword anchored directly inside the Titan's RIGHT hand (-X)!
  const swordTilt = 0.18 // Tilts majestically outward to the Titan's right (-X) for commanding silhouette!
  const swordGroup = new THREE.Group()
  swordGroup.name = 'titan-right-hand-sword'
  swordGroup.userData.titanPart = 'right-hand-sword'
  swordGroup.position.set(-0.98, 3.74, titanZ + 0.34)
  swordGroup.rotation.set(0.06, 0.12, swordTilt)
  rightArmGroup.add(swordGroup)

  // Chiseled stone hilt grip + heavy faceted octagonal pommel below the right fist
  addSubMesh(swordGroup, new THREE.CylinderGeometry(0.044, 0.05, 0.46, 8), darkStone, 0, -0.1, 0)
  addSubMesh(swordGroup, new THREE.OctahedronGeometry(0.088, 0), limestone, 0, -0.35, 0)
  // Broad architectural winged crossguard with carved quillon tips
  addSubMesh(swordGroup, new THREE.BoxGeometry(0.56, 0.095, 0.13), limestone, 0, 0.14, 0)
  addSubMesh(swordGroup, new THREE.BoxGeometry(0.14, 0.14, 0.15), marble, 0, 0.15, 0) // Central guard escutcheon
  addSubMesh(swordGroup, new THREE.ConeGeometry(0.062, 0.14, 4), marble, -0.32, 0.14, 0, { rz: Math.PI / 2 })
  addSubMesh(swordGroup, new THREE.ConeGeometry(0.062, 0.14, 4), marble, 0.32, 0.14, 0, { rz: -Math.PI / 2 })
  // Commanding double-beveled fullered monumental greatsword blade rising high above the harbor!
  addSubMesh(swordGroup, createMonumentalSwordBladeGeometry(), bladeStone, 0, 0.18, 0)
  // Subtle carved marble fuller inlay strip along lower blade
  addSubMesh(swordGroup, new THREE.BoxGeometry(0.032, 1.15, 0.072), limestone, 0, 0.78, 0)

  // =================================================================================================
  // 5B. TITAN'S ANATOMICAL LEFT ARM (+X) — PROTECTIVE SHIELD ARM + SCULPTED SHIELD WITH CARVED EMBLEM
  // =================================================================================================
  const leftArmGroup = new THREE.Group()
  leftArmGroup.name = 'titan-left-arm-shield'
  leftArmGroup.userData.titanPart = 'left-hand-shield'
  titan.add(leftArmGroup)

  const leftArmGeo = createTaperedTubeGeometry(
    [
      new THREE.Vector3(0.72, 3.42, titanZ), // Left shoulder (+X)
      new THREE.Vector3(0.98, 3.16, titanZ + 0.12), // Muscular left bicep
      new THREE.Vector3(1.1, 2.88, titanZ + 0.34), // Bent protective elbow
      new THREE.Vector3(0.92, 3.04, titanZ + 0.56), // Forearm braced solidly behind shield grip!
    ],
    (t) => 0.168 * (1 - t * 0.3),
    18,
    12
  )
  addSubMesh(leftArmGroup, leftArmGeo, darkStone)
  addSubMesh(leftArmGroup, createAngularStonePlateGeometry(0.15, 0.15, 0.13, 0.04), limestone, 1.13, 2.86, titanZ + 0.32, {
    rx: -0.5,
    rz: -0.78,
  })
  addSubMesh(leftArmGroup, new THREE.CylinderGeometry(0.12, 0.145, 0.4, 10), marble, 1.0, 2.98, titanZ + 0.45, {
    rx: 0.85,
    rz: 0.48,
  })
  // Left stone gauntlet gripping the interior shield handle bar
  addSubMesh(leftArmGroup, new THREE.BoxGeometry(0.16, 0.16, 0.16), limestone, 0.91, 3.04, titanZ + 0.57)

  // Monumental Sculpted Curved Stone Shield with Raised Rim & Carved Relief Emblem (TITAN'S LEFT HAND, +X!)
  const shieldGroup = new THREE.Group()
  shieldGroup.name = 'titan-left-hand-shield'
  shieldGroup.userData.titanPart = 'left-hand-shield'
  shieldGroup.position.set(0.96, 3.02, titanZ + 0.62)
  // Angled outward & forward in a heroic defensive guard stance readable from front, side & overview!
  shieldGroup.rotation.set(-0.08, 0.52, -0.06)
  leftArmGroup.add(shieldGroup)

  // Heavy solid carved grey-marble curved heater shield body
  addSubMesh(shieldGroup, createSculptedTitanShieldGeometry(Math.PI * 0.62, 1.14, 0.56, 0.09), marble, 0, 0, 0)
  // Raised carved pale-limestone rim molding & structural cross-ribs on outer shield face
  addSubMesh(shieldGroup, new THREE.BoxGeometry(0.068, 0.98, 0.065), limestone, 0, 0.02, 0.19)
  addSubMesh(shieldGroup, new THREE.BoxGeometry(0.64, 0.068, 0.065), limestone, 0, 0.14, 0.175)
  addSubMesh(shieldGroup, new THREE.BoxGeometry(0.68, 0.078, 0.06), darkStone, 0, 0.52, 0.15) // Heavy upper rim bar
  // Prominent Carved Stone Emblem: 8-pointed Braavosi Sea-Star / Sentinel Relief + Faceted Central Boss!
  for (let r = 0; r < 4; r++) {
    addSubMesh(shieldGroup, new THREE.BoxGeometry(0.055, 0.44, 0.055), limestone, 0, 0.14, 0.215, {
      rz: (r * Math.PI) / 4,
    })
  }
  addSubMesh(shieldGroup, new THREE.CylinderGeometry(0.14, 0.17, 0.075, 8), darkStone, 0, 0.14, 0.215, { rx: Math.PI / 2 })
  addSubMesh(shieldGroup, new THREE.OctahedronGeometry(0.115, 0), limestone, 0, 0.14, 0.255, { scale: [1, 1, 0.52] })

  // 6. IMPOSING SCULPTED STONE WAR-HELM, STERN CHISELED VISAGE & TALL FLUTED LIMESTONE CREST
  // Heavy sculpted granite neck column
  addSubMesh(titan, new THREE.CylinderGeometry(0.18, 0.24, 0.28, 14), darkStone, 0, 3.74, titanZ)
  // Sculpted angular stern stone head & bearded chin-guard
  addSubMesh(titan, new THREE.CylinderGeometry(0.24, 0.21, 0.44, 12), darkStone, 0, 4.02, titanZ + 0.02, {
    scale: [0.94, 1.0, 1.04],
  })
  addSubMesh(titan, new THREE.BoxGeometry(0.22, 0.18, 0.18), marble, 0, 3.84, titanZ + 0.12) // Chiseled bearded chin-guard
  // Swept angular Corinthian carved-marble cheek-plates framing the shadowed stone visage
  for (const side of [-1, 1]) {
    addSubMesh(titan, new THREE.BoxGeometry(0.088, 0.3, 0.21), marble, side * 0.215, 3.96, titanZ + 0.11, {
      ry: side * 0.34,
      rz: side * 0.12,
    })
  }
  // Heavy chiseled brow diadem + sharp sculpted marble nasal guard
  addSubMesh(titan, new THREE.TorusGeometry(0.285, 0.038, 6, 18), limestone, 0, 4.12, titanZ + 0.03, { rx: Math.PI / 2 })
  addSubMesh(titan, new THREE.BoxGeometry(0.05, 0.21, 0.075), limestone, 0, 4.03, titanZ + 0.27)
  // Vaulted faceted marble war-helm dome + rear flared stone nape-guard
  addSubMesh(titan, new THREE.SphereGeometry(0.31, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), marble, 0, 4.1, titanZ, {
    scale: [0.96, 1.12, 1.08],
  })
  addSubMesh(titan, new THREE.CylinderGeometry(0.26, 0.33, 0.22, 12, 1, true, Math.PI * 0.62, Math.PI * 0.76), darkStone, 0, 3.89, titanZ - 0.05)

  // Tall Imposing Sweeping Fluted Carved-Limestone War-Helm Crest arching front-to-back!
  const crestSpineGeo = createTaperedTubeGeometry(
    [
      new THREE.Vector3(0, 4.38, titanZ + 0.24),
      new THREE.Vector3(0, 4.62, titanZ + 0.02),
      new THREE.Vector3(0, 4.54, titanZ - 0.26),
      new THREE.Vector3(0, 4.2, titanZ - 0.44),
    ],
    (t) => 0.055 * Math.sin(t * Math.PI * 0.85 + 0.18),
    16,
    8,
    0.45
  )
  addSubMesh(titan, crestSpineGeo, darkStone)
  const plumeCrestGeo = createTaperedTubeGeometry(
    [
      new THREE.Vector3(0, 4.44, titanZ + 0.28),
      new THREE.Vector3(0, 4.82, titanZ + 0.04),
      new THREE.Vector3(0, 4.72, titanZ - 0.28),
      new THREE.Vector3(0, 4.28, titanZ - 0.5),
    ],
    (t) => 0.13 * Math.sin(t * Math.PI * 0.88 + 0.12),
    18,
    8,
    0.3
  )
  addSubMesh(titan, plumeCrestGeo, limestone)

  // Deeply shadowed eye sockets with subtle warm harbor watch-fire embers recessed beneath the heavy stone brow
  addSubMesh(titan, new THREE.BoxGeometry(0.22, 0.06, 0.045), m.windowDark, 0, 4.05, titanZ + 0.24, { noShadow: true })
  addSubMesh(titan, new THREE.SphereGeometry(0.028, 7, 6), m.beacon, -0.075, 4.05, titanZ + 0.252, { noShadow: true })
  addSubMesh(titan, new THREE.SphereGeometry(0.028, 7, 6), m.beacon, 0.075, 4.05, titanZ + 0.252, { noShadow: true })

  return titan
}

// Tall narrow 4-5 storey Braavosi peaked-gable grey-stone canal townhouses (true extruded gable roofs + chimneys!)
function addBraavosTownhouseCluster(g, m, houses, stage = 0.28) {
  houses.forEach(([x, z, w, h, d, roofKind], i) => {
    const wallMat = i % 3 === 0 ? m.braavosStone : i % 3 === 1 ? m.granite : m.darkStone
    const roofMat = roofKind === 'copper' ? m.copperDome : roofKind === 'terracotta' ? m.terracotta : m.roofSlate
    const baseY = 0.18
    const ry = i % 2 === 0 ? 0 : Math.PI / 2
    addPart(g, new THREE.BoxGeometry(w, h, d), wallMat, x, baseY + h * 0.5, z, stage + (i % 4) * 0.03)
    const rH = Math.min(0.2, h * 0.44)
    addPart(g, createGableRoofGeometry(w, rH, d), roofMat, x, baseY + h, z, stage + 0.08, { ry })
    addPart(g, new THREE.BoxGeometry(0.038, rH * 0.85, 0.038), m.darkStone, x + w * 0.22, baseY + h + rH * 0.45, z, stage + 0.11, {
      detailLevel: 'fine',
      noShadow: true,
    })
    if (i % 2 === 0) {
      addPart(g, new THREE.BoxGeometry(w * 0.65, 0.045, d * 1.04), m.windowLit, x, baseY + h * 0.66, z, stage + 0.14, {
        detailLevel: 'fine',
        noShadow: true,
      })
    }
  })
}

// Sculpted curved-hull Braavosi sailing galley with billowed purple or white sails!
function addBraavosShip(g, m, x, z, ry, isPurple = true, scale = 1.0) {
  const hullGeo = createMedievalShipHullGeometry(0.36 * scale, 0.125 * scale, 0.088 * scale)
  const sailGeo = createBillowedSailGeometry(0.16 * scale, 0.17 * scale)
  addPart(g, hullGeo, m.timber, x, 0.15, z, 0.62, { ry, detailLevel: 'fine' })
  addPart(g, new THREE.CylinderGeometry(0.008 * scale, 0.011 * scale, 0.3 * scale, 5), m.timber, x, 0.29, z, 0.66, {
    detailLevel: 'fine',
    noShadow: true,
  })
  addPart(g, new THREE.CylinderGeometry(0.006 * scale, 0.006 * scale, 0.18 * scale, 4), m.timber, x, 0.37, z, 0.68, {
    rz: Math.PI / 2,
    ry,
    detailLevel: 'fine',
    noShadow: true,
  })
  addPart(g, sailGeo, isPurple ? m.clothPurple : m.paleMarble, x + Math.sin(ry) * 0.025 * scale, 0.29, z + Math.cos(ry) * 0.025 * scale, 0.7, {
    ry,
    isBanner: true,
    detailLevel: 'fine',
    noShadow: true,
  })
}

export function buildBraavosArchitecture(g, m) {
  // 1. GREAT LAGOON WATER BASIN & NAVIGABLE SEA ENTRANCE (NO circular castle disc!)
  addPart(g, new THREE.CylinderGeometry(2.84, 3.02, 0.08, 32), m.braavosWater, 0, 0.08, 0.06, 0.02, { noShadow: true })
  // Mainland marshlands along the southern/inner rim
  addPart(g, new THREE.BoxGeometry(3.9, 0.1, 0.65), m.moss, 0, 0.11, -2.06, 0.06, { noShadow: true })

  // 2. THE MONUMENTAL CARVED-STONE TITAN OF BRAAVOS + TWO SEPARATE CRAGGY STONE ISLANDS (z = +1.72)
  const titanZ = 1.72
  const titanSculpture = buildTitanStatueAndIslands(m, titanZ)
  titanSculpture.userData.isMonumentGroup = true
  g.add(titanSculpture)

  // Curved-hull Braavosi galleys visibly sailing DIRECTLY UNDERNEATH THE TITAN through the sea archway!
  addBraavosShip(g, m, -0.06, titanZ + 0.38, 0.08, true, 1.05)
  addBraavosShip(g, m, 0.08, titanZ - 0.44, -0.1, false, 0.95)

  // 3. FORESTED OUTER BARRIER ISLES (Craggy coastal rocks & soldier pines shielding the Great Lagoon)
  const outerIsles = [
    [-1.98, 0.96, 0.42],
    [-2.08, 0.16, 0.36],
    [1.98, 0.88, 0.4],
    [2.08, 0.08, 0.34],
  ]
  outerIsles.forEach(([ox, oz, rad], idx) => {
    addPart(g, createCraggySeaCliffGeometry(rad, 0.3, idx * 2.3 + 1), m.erodedGranite, ox, 0.14, oz, 0.12)
    addPart(g, new THREE.ConeGeometry(0.11, 0.26, 7), m.greenery, ox - 0.08, 0.34, oz, 0.24, { detailLevel: 'fine' })
    addPart(g, new THREE.ConeGeometry(0.09, 0.22, 7), m.moss, ox + 0.1, 0.32, oz - 0.06, 0.26, { detailLevel: 'fine' })
  })

  // 4. INTERCONNECTED ISLANDS OF THE CITY OF A HUNDRED ISLES (Separated by Named Canals!)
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
    addPart(g, new THREE.BoxGeometry(iw, 0.16, id), m.braavosStone, ix, 0.12, iz, 0.12 + (idx % 4) * 0.03)
  })

  // 5. THE ARSENAL & CHEQUY PORT (local -1.28, 0.56) — Fortified Naval Shipyard & Customs Bastion
  addPart(g, new THREE.BoxGeometry(0.68, 0.28, 0.42), m.erodedGranite, -1.28, 0.32, 0.56, 0.22)
  addPart(g, new THREE.CylinderGeometry(0.18, 0.2, 0.48, 12), m.erodedGranite, -1.54, 0.42, 0.66, 0.3)
  addRibbedDome(g, m, -1.24, 0.46, 0.56, 0.2, m.copperDome, m.agedBronze, 0.36, { ribs: 6 })
  addBraavosShip(g, m, -1.12, 0.98, 0.35, true, 0.9)
  addBraavosShip(g, m, -1.52, 0.96, -0.25, false, 0.85)

  // 6. CANAL OF HEROES (local -0.14, 0.54) — Ceremonial Waterway Lined with Former Sealord Statues!
  for (let s = 0; s < 5; s++) {
    const sz = 0.24 + s * 0.15
    addPart(g, new THREE.BoxGeometry(0.06, 0.08, 0.06), m.braavosStone, -0.34, 0.22, sz, 0.38, { detailLevel: 'fine', noShadow: true })
    addPart(g, new THREE.CylinderGeometry(0.02, 0.025, 0.12, 6), m.titanMarble || m.braavosStone, -0.34, 0.32, sz, 0.42, { detailLevel: 'fine', noShadow: true })
    addPart(g, new THREE.BoxGeometry(0.06, 0.08, 0.06), m.braavosStone, 0.15, 0.22, sz, 0.38, { detailLevel: 'fine', noShadow: true })
    addPart(g, new THREE.CylinderGeometry(0.02, 0.025, 0.12, 6), m.titanLimestone || m.paleMarble, 0.15, 0.32, sz, 0.42, { detailLevel: 'fine', noShadow: true })
  }
  addArchedStoneBridge(g, m, -0.1, 0.14, 0.56, 0.56, 0.13, 0.14, m.paleMarble, 0.34, { arches: 2 })
  addPart(g, createMedievalShipHullGeometry(0.24, 0.075, 0.045), m.timber, -0.1, 0.14, 0.36, 0.52, { detailLevel: 'fine', noShadow: true })

  // 7. LONG CANAL & SWEETWATER RIVER AQUEDUCT (local 0.16, -0.24)
  addPart(g, new THREE.BoxGeometry(1.76, 0.09, 0.11), m.braavosStone, 0.06, 0.54, -0.16, 0.34)
  addPart(g, new THREE.BoxGeometry(1.74, 0.03, 0.06), m.water, 0.06, 0.595, -0.16, 0.38, { detailLevel: 'fine', noShadow: true })
  for (let p = -3; p <= 3; p++) {
    addPart(g, new THREE.BoxGeometry(0.075, 0.36, 0.115), m.braavosStone, 0.06 + p * 0.26, 0.33, -0.16, 0.3, { detailLevel: 'fine' })
  }
  addArchedStoneBridge(g, m, 0.1, 0.14, -0.68, 0.52, 0.12, 0.12, m.paleMarble, 0.36, { arches: 2 })
  addArchedStoneBridge(g, m, -0.58, 0.14, 0.04, 0.44, 0.12, 0.12, m.braavosStone, 0.36, { ry: Math.PI / 2, arches: 2 })
  addArchedStoneBridge(g, m, 0.54, 0.14, 0.14, 0.46, 0.12, 0.12, m.braavosStone, 0.36, { ry: Math.PI / 2, arches: 2 })

  // 8. THE IRON BANK OF BRAAVOS (local 1.16, 0.32) — Monumental Colonnaded Marble Treasury
  addPart(g, new THREE.BoxGeometry(0.58, 0.42, 0.48), m.paleMarble, 1.16, 0.39, 0.32, 0.34)
  addPart(g, createGableRoofGeometry(0.6, 0.2, 0.5), m.roofSlate, 1.16, 0.6, 0.32, 0.44)
  for (let c = -2; c <= 2; c++) {
    addPart(g, new THREE.CylinderGeometry(0.025, 0.03, 0.38, 8), m.paleMarble, 1.16 + c * 0.105, 0.38, 0.58, 0.46, { detailLevel: 'fine' })
  }
  addPart(g, new THREE.CylinderGeometry(0.095, 0.115, 0.68, 12), m.braavosStone, 1.44, 0.5, 0.16, 0.48)

  // 9. HOUSE OF BLACK AND WHITE (local -1.18, -0.52) — Split Obsidian & Weirwood-White Temple
  addPart(g, new THREE.BoxGeometry(0.28, 0.38, 0.42), m.obsidian, -1.32, 0.38, -0.52, 0.36)
  addPart(g, new THREE.BoxGeometry(0.28, 0.38, 0.42), m.paleMarble, -1.04, 0.38, -0.52, 0.38)
  addPart(g, new THREE.SphereGeometry(0.22, 14, 10, 0, Math.PI, 0, Math.PI * 0.56), m.obsidian, -1.18, 0.56, -0.52, 0.48, { ry: Math.PI / 2 })
  addPart(g, new THREE.SphereGeometry(0.22, 14, 10, 0, Math.PI, 0, Math.PI * 0.56), m.paleMarble, -1.18, 0.56, -0.52, 0.48, { ry: -Math.PI / 2 })

  // 10. ISLE OF THE GODS — TEMPLE OF THE MOONSINGERS & PALACE OF TRUTH (local 1.08, -0.82)
  addPart(g, new THREE.CylinderGeometry(0.26, 0.3, 0.34, 14), m.paleMarble, 0.98, 0.36, -0.84, 0.38)
  addRibbedDome(g, m, 0.98, 0.53, -0.84, 0.25, m.goldStone, m.brassGear, 0.48, { ribs: 8 })
  addPart(g, new THREE.BoxGeometry(0.32, 0.3, 0.32), m.braavosStone, 1.34, 0.34, -0.78, 0.4)
  addRibbedDome(g, m, 1.34, 0.49, -0.78, 0.16, m.copperDome, m.agedBronze, 0.5, { ribs: 6 })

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
      [-0.86, -1.22, 0.22, 0.28, 0.22, 'slate'],
      [-0.56, -1.26, 0.22, 0.26, 0.22, 'terracotta'],
      [0.14, -1.32, 0.24, 0.3, 0.22, 'copper'],
      [0.42, -1.28, 0.2, 0.28, 0.2, 'slate'],
    ],
    0.26
  )

  // 12. RAGMAN'S HARBOR, PURPLE HARBOR & FISHMARKET VESSELS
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

  addSmokeColumn(g, m, -1.28, 0.54, 0.56)
  addSmokeColumn(g, m, -0.46, 0.68, -0.34)

  return g
}
