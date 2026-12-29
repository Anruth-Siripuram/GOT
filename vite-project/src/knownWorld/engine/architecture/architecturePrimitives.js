// Reusable High-Detail Procedural Medieval Architectural Grammar Engine
// Inspired by RuneCharted dioramas & the Game of Thrones opening sequence:
// - True pitched-gable roofs (extruded prisms with eaves & ridge finials), flying buttresses,
//   ribbed domes, multi-arch vaulted bridges with cast-shadow railings & glowing bridge lanterns,
//   covered sky-bridges, catenary suspension bridges, timber switchback stairs, marble colonnades,
//   lighthouse volumetric beacon beams, harbor cranes & multi-deck medieval carracks,
//   multi-tier corbelled towers with machicolations & lancet windows, and spinning brass clockwork bases.

import * as THREE from 'three'

export const HOUSE_BANNER_COLORS = {
  stark: '#cbd5e1',
  lannister: '#b91c1c',
  targaryen: '#991b1b',
  baratheon: '#d4a634',
  tyrell: '#3f7d3a',
  martell: '#d97706',
  arryn: '#3b82f6',
  tully: '#2563eb',
  greyjoy: '#ca8a04',
  hightower: '#e5e7eb',
  bolton: '#7f1d1d',
  frey: '#64748b',
  'nights-watch': '#18181b',
  manderly: '#2dd4bf',
  umber: '#92400e',
  karstark: '#e2e8f0',
  mormont: '#166534',
  dayne: '#a855f7',
  tarly: '#dc2626',
  velaryon: '#38bdf8',
  royce: '#b45309',
  reed: '#4d7c46',
}

// Deterministic seeded pseudo-random helper for procedural modeling variation
function seededHash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

// Procedural toothed clockwork cogwheel ring geometry inspired by the GOT title sequence
export function createCogwheelGeometry(innerR, outerR, teeth = 18, height = 0.05) {
  const shape = new THREE.Shape()
  const toothTip = outerR + Math.max(0.055, (outerR - innerR) * 0.45)
  const segs = teeth * 4
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2
    const phase = i % 4
    const r = phase === 1 || phase === 2 ? toothTip : outerR
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    if (i === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  }
  const hole = new THREE.Path()
  const holeSegs = 24
  for (let i = 0; i <= holeSegs; i++) {
    const a = (i / holeSegs) * Math.PI * 2
    const x = Math.cos(a) * innerR
    const y = Math.sin(a) * innerR
    if (i === 0) hole.moveTo(x, y)
    else hole.lineTo(x, y)
  }
  shape.holes.push(hole)

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments: 1,
  })
  geo.rotateX(-Math.PI / 2)
  geo.translate(0, -height * 0.5, 0)
  return geo
}

// True pitched-gable medieval roof prism (extruded triangle with subtle overhanging eaves!)
export function createGableRoofGeometry(width, height, depth) {
  const hw = width * 0.54
  const shape = new THREE.Shape()
  shape.moveTo(-hw, 0)
  shape.lineTo(hw, 0)
  shape.lineTo(0, height)
  shape.closePath()

  const extDepth = depth * 1.06
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: extDepth,
    bevelEnabled: false,
    curveSegments: 1,
  })
  geo.translate(0, 0, -extDepth * 0.5)
  geo.computeVertexNormals()
  return geo
}

export function addPart(group, geo, mat, x, y, z, stage = 0.2, opts = {}) {
  const mesh = new THREE.Mesh(geo, mat)
  mesh.position.set(x, y, z)
  mesh.rotation.set(opts.rx || 0, opts.ry || 0, opts.rz || 0)
  mesh.castShadow = !opts.noShadow
  mesh.receiveShadow = opts.noReceiveShadow ? false : true
  mesh.userData.baseY = y
  mesh.userData.baseRotX = opts.rx || 0
  mesh.userData.baseRotY = opts.ry || 0
  mesh.userData.stage = stage
  mesh.userData.twist = opts.twist || 0
  mesh.userData.spinSpeed = opts.spinSpeed || 0
  mesh.userData.isGear = Boolean(opts.isGear)
  mesh.userData.isSmoke = Boolean(opts.isSmoke)
  mesh.userData.isBanner = Boolean(opts.isBanner)
  mesh.userData.isTorch = Boolean(opts.isTorch)
  mesh.userData.isDrawbridge = Boolean(opts.isDrawbridge)
  mesh.userData.isElevator = Boolean(opts.isElevator)
  mesh.userData.elevatorSpan = opts.elevatorSpan || 0.7
  mesh.userData.isBeaconBeam = Boolean(opts.isBeaconBeam)
  // 'fine' details smoothly reveal at Close / Architectural Zoom (LOD 2)
  mesh.userData.detailLevel = opts.detailLevel || 'core'
  group.add(mesh)
  return mesh
}

// Sculpted organic bedrock cliff / stepped natural hill foundation that embeds deep into terrain
// eliminating the "flat circular board-game poker chip" look around castles & cities!
export function createSculptedFoundationGeometry(topRadius, bottomRadius, height, radialSegs = 24, seed = 1.7) {
  const geo = new THREE.CylinderGeometry(topRadius, bottomRadius, height, radialSegs, 4)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const r = Math.hypot(x, z)
    if (r < 0.001) continue
    const ang = Math.atan2(z, x)
    const hNorm = (y + height * 0.5) / height // 0 at buried bottom -> 1 at top terrace
    // Irregular natural cliff facets & buttress spurs flaring toward the hillside below
    const rockNoise =
      Math.sin(ang * 5 + seed) * 0.065 +
      Math.cos(ang * 9 - seed * 1.4) * 0.04 +
      Math.sin(ang * 13 + y * 3.2) * 0.022
    const edgeFactor = 1.0 - hNorm * 0.65 // top terrace stays clean for walls; lower cliffs craggy & flared
    const scaleR = 1.0 + rockNoise * edgeFactor
    pos.setXYZ(i, x * scaleR, y, z * scaleR)
  }
  geo.computeVertexNormals()
  return geo
}

// Sculpted curved medieval ship hull (pointed prow, flared clinker planks, pinched stern — NO boxy bricks!)
export function createMedievalShipHullGeometry(length = 0.34, width = 0.12, height = 0.085) {
  const segs = 10
  const halfL = length * 0.5
  const positions = []
  const indices = []

  // Build 4-point cross-section rings from stern (-halfL) to pointed prow (+halfL)
  // Ring vertices: 0=keel-bottom, 1=starboard-gunwale, 2=deck-center, 3=port-gunwale
  for (let i = 0; i <= segs; i++) {
    const t = i / segs
    const z = -halfL + t * length
    // Smooth medieval carrack/galley beam curve (pinched pointed prow at t=1, fuller stern at t=0)
    const beam = Math.sin(Math.pow(t, 0.72) * Math.PI) * (width * 0.5)
    // Gentle upward sheer curve at bow & stern
    const sheer = Math.pow((t - 0.45) * 1.8, 2) * (height * 0.32)
    const keelY = -height * 0.35 + (t > 0.85 ? (t - 0.85) * height * 1.2 : 0)
    const gunwaleY = height * 0.5 + sheer
    const deckY = height * 0.36 + sheer * 0.75

    positions.push(
      0, keelY, z,
      beam, gunwaleY, z,
      0, deckY, z,
      -beam, gunwaleY, z
    )
  }

  for (let i = 0; i < segs; i++) {
    const a = i * 4
    const b = (i + 1) * 4
    // Starboard hull side (0-1)
    indices.push(a + 0, a + 1, b + 1, a + 0, b + 1, b + 0)
    // Starboard deck (1-2)
    indices.push(a + 1, a + 2, b + 2, a + 1, b + 2, b + 1)
    // Port deck (2-3)
    indices.push(a + 2, a + 3, b + 3, a + 2, b + 3, b + 2)
    // Port hull side (3-0)
    indices.push(a + 3, a + 0, b + 0, a + 3, b + 0, b + 3)
  }
  // Stern transom cap
  indices.push(0, 3, 2, 0, 2, 1)

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

// Curved billowing medieval square sail geometry (concave belly pushed by sea wind!)
export function createBillowedSailGeometry(width = 0.16, height = 0.17) {
  const geo = new THREE.PlaneGeometry(width, height, 6, 6)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const nx = x / (width * 0.5)
    const ny = y / (height * 0.5)
    const belly = (1 - nx * nx * 0.55) * (1 - ny * ny * 0.85) * (width * 0.34)
    pos.setZ(i, belly)
  }
  geo.computeVertexNormals()
  return geo
}

// Grounded Terraced Bedrock & Carved Ashlar Foundation with Subtle Recessed GOT Astrolabe Rim
// Integrates castles organically into mountains/hills instead of hovering as flat brass coasters!
export function addMechanicalBase(g, m, radius = 1.28, stoneMat = null) {
  const topStone = stoneMat || m.granite
  // Deep craggy sculpted natural rock foundation embedding -0.82u into hillside slopes
  addPart(
    g,
    createSculptedFoundationGeometry(radius * 1.05, radius * 1.38, 0.88, 22, radius * 4.1),
    m.erodedGranite || m.darkStone,
    0,
    -0.35,
    0,
    0.0
  )
  // Battered cut-stone retaining plinth anchoring the castle courtyard
  addPart(
    g,
    createSculptedFoundationGeometry(radius * 0.99, radius * 1.1, 0.2, 20, radius * 7.3),
    topStone,
    0,
    0.08,
    0,
    0.02
  )
  // Subtle recessed dark-bronze astrolabe collar tucked neatly into masonry rim (preserves GOT motif without toy coaster look!)
  addPart(
    g,
    createCogwheelGeometry(radius * 0.94, radius * 1.015, 24, 0.032),
    m.brassGear,
    0,
    0.135,
    0,
    0.04,
    { twist: 0.85, spinSpeed: 0.1, isGear: true, detailLevel: 'fine', noShadow: true }
  )
}

// Fortified stone curtain wall with battered base plinth, corbelled wall-walk parapet,
// crenellated merlons (casting soft PCSS shadows onto wall-walk!), buttresses & optional braziers
export function addCrenellatedWall(g, m, x, y, z, length, height, thickness, mat, stage = 0.16, ry = 0, opts = {}) {
  const isZ = Math.abs(Math.sin(ry)) > 0.5
  const w = isZ ? thickness : length
  const d = isZ ? length : thickness

  // Battered stone base skirt for grounded medieval mass
  addPart(
    g,
    new THREE.BoxGeometry(isZ ? thickness * 1.34 : length * 1.02, height * 0.24, isZ ? length * 1.02 : thickness * 1.34),
    m.darkStone,
    x,
    y - height * 0.38,
    z,
    stage - 0.02,
    { detailLevel: 'fine' }
  )
  // Primary curtain masonry body
  addPart(g, new THREE.BoxGeometry(w, height, d), mat, x, y, z, stage)
  // Corbelled parapet cornice overhang along top of curtain wall
  addPart(
    g,
    new THREE.BoxGeometry(isZ ? thickness * 1.32 : length * 1.02, 0.042, isZ ? length * 1.02 : thickness * 1.32),
    mat,
    x,
    y + height * 0.5 - 0.01,
    z,
    stage + 0.08,
    { detailLevel: 'fine' }
  )

  // Fine-LOD crenellation merlons (castShadow = true so battlements shade the wall-walk deck!)
  const merlonCount = Math.max(3, Math.min(9, Math.floor(length / 0.22)))
  const step = length / merlonCount
  for (let i = 0; i < merlonCount; i++) {
    const off = -length * 0.5 + step * (i + 0.5)
    const mx = isZ ? x : x + off
    const mz = isZ ? z + off : z
    addPart(
      g,
      new THREE.BoxGeometry(isZ ? thickness * 1.24 : step * 0.54, 0.072, isZ ? step * 0.54 : thickness * 1.24),
      mat,
      mx,
      y + height * 0.5 + 0.042,
      mz,
      stage + 0.14,
      { detailLevel: 'fine' }
    )
  }

  // Structural stepped stone buttresses reinforcing the wall flanks
  const buttressCount = Math.max(2, Math.min(5, Math.floor(length / 0.56)))
  for (let b = 0; b < buttressCount; b++) {
    const t = buttressCount === 1 ? 0 : (b / (buttressCount - 1) - 0.5) * (length * 0.76)
    const bx = isZ ? x : x + t
    const bz = isZ ? z + t : z
    addPart(
      g,
      new THREE.BoxGeometry(isZ ? thickness * 1.82 : 0.082, height * 0.78, isZ ? 0.082 : thickness * 1.82),
      mat,
      bx,
      y - height * 0.11,
      bz,
      stage + 0.08,
      { detailLevel: 'fine' }
    )
  }

  // Optional wall-walk watch braziers glowing softly at Dusk & Night
  if (opts.braziers) {
    const bOff = length * 0.32
    for (const sgn of [-1, 1]) {
      const bx = isZ ? x : x + sgn * bOff
      const bz = isZ ? z + sgn * bOff : z
      addPart(g, new THREE.CylinderGeometry(0.028, 0.02, 0.05, 6), m.iron || m.darkStone, bx, y + height * 0.5 + 0.06, bz, stage + 0.22, {
        detailLevel: 'fine',
        noShadow: true,
      })
      addPart(g, new THREE.SphereGeometry(0.032, 6, 5), m.torch, bx, y + height * 0.5 + 0.1, bz, stage + 0.24, {
        isTorch: true,
        detailLevel: 'fine',
        noShadow: true,
      })
    }
  }
}

// Twin-tower fortified medieval gatehouse with pointed arch portal, iron portcullis grating,
// murder-hole machicolation balcony, conical turrets & drawbridge with cast-shadow railings!
export function addGatehouse(g, m, x, y, z, mat, stage = 0.3, opts = {}) {
  const s = opts.scale || 1
  const ry = opts.ry || 0
  const ironMat = m.iron || m.obsidian
  // Main gatehouse block + overhanging machicolation gallery
  addPart(g, new THREE.BoxGeometry(0.46 * s, 0.46 * s, 0.28 * s), mat, x, y + 0.16 * s, z, stage, { ry })
  addPart(g, new THREE.BoxGeometry(0.5 * s, 0.08 * s, 0.34 * s), mat, x, y + 0.41 * s, z, stage + 0.12, {
    ry,
    detailLevel: 'fine',
  })

  // Flanking battered drum towers with corbelled crowns & pointed slate spires + finials
  const dx = Math.cos(ry) * 0.23 * s
  const dz = -Math.sin(ry) * 0.23 * s
  for (const sgn of [-1, 1]) {
    const tx = x + sgn * dx
    const tz = z + sgn * dz
    addPart(g, new THREE.CylinderGeometry(0.115 * s, 0.14 * s, 0.62 * s, 9), mat, tx, y + 0.24 * s, tz, stage + 0.06)
    addPart(g, new THREE.CylinderGeometry(0.135 * s, 0.118 * s, 0.075 * s, 9), mat, tx, y + 0.55 * s, tz, stage + 0.14, {
      detailLevel: 'fine',
    })
    addPart(g, new THREE.ConeGeometry(0.145 * s, 0.22 * s, 9), m.roofSlate, tx, y + 0.68 * s, tz, stage + 0.18, {
      detailLevel: 'fine',
    })
    addPart(g, new THREE.CylinderGeometry(0.007 * s, 0.012 * s, 0.1 * s, 4), m.brassGear, tx, y + 0.82 * s, tz, stage + 0.22, {
      detailLevel: 'fine',
      noShadow: true,
    })
  }

  // Recessed gothic gate archway, iron portcullis vertical bars & arch lintel
  const fx = Math.sin(ry) * 0.142 * s
  const fz = Math.cos(ry) * 0.142 * s
  addPart(g, new THREE.BoxGeometry(0.18 * s, 0.24 * s, 0.045 * s), m.windowDark, x + fx, y + 0.05 * s, z + fz, stage + 0.12, {
    ry,
    detailLevel: 'fine',
    noShadow: true,
  })
  // Iron portcullis crossbar + vertical teeth
  addPart(g, new THREE.BoxGeometry(0.18 * s, 0.022 * s, 0.055 * s), ironMat, x + fx, y + 0.14 * s, z + fz, stage + 0.15, {
    ry,
    detailLevel: 'fine',
    noShadow: true,
  })
  for (const barOff of [-0.055, 0, 0.055]) {
    const bx = x + fx + Math.cos(ry) * barOff * s
    const bz = z + fz - Math.sin(ry) * barOff * s
    addPart(g, new THREE.BoxGeometry(0.014 * s, 0.12 * s, 0.052 * s), ironMat, bx, y + 0.11 * s, bz, stage + 0.16, {
      ry,
      detailLevel: 'fine',
      noShadow: true,
    })
  }

  // Twin warm flickering gatehouse braziers
  addPart(g, new THREE.SphereGeometry(0.034 * s, 6, 6), m.torch, x - dx * 0.72 + fx, y + 0.19 * s, z - dz * 0.72 + fz, 0.78, {
    isTorch: true,
    detailLevel: 'fine',
    noShadow: true,
  })
  addPart(g, new THREE.SphereGeometry(0.034 * s, 6, 6), m.torch, x + dx * 0.72 + fx, y + 0.19 * s, z + dz * 0.72 + fz, 0.78, {
    isTorch: true,
    detailLevel: 'fine',
    noShadow: true,
  })

  if (opts.drawbridge) {
    // Timber drawbridge deck + flanking timber railings (RS-05: railings cast soft PCSS shadows onto deck!)
    const dbx = x + fx * 2.25
    const dbz = z + fz * 2.25
    addPart(g, new THREE.BoxGeometry(0.26 * s, 0.044, 0.4 * s), m.timber, dbx, y - 0.05 * s, dbz, 0.62, {
      ry,
      isDrawbridge: true,
      detailLevel: 'fine',
    })
    for (const side of [-1, 1]) {
      const rx = dbx + Math.cos(ry) * side * 0.115 * s
      const rz = dbz - Math.sin(ry) * side * 0.115 * s
      addPart(g, new THREE.BoxGeometry(0.022 * s, 0.075 * s, 0.38 * s), m.timber, rx, y - 0.005 * s, rz, 0.66, {
        ry,
        detailLevel: 'fine',
      })
    }
  }
}

// Multi-tier procedural medieval tower: battered plinth + buttressed stone shaft + moulded string-courses
// + corbelled machicolation gallery + crenellated parapet merlons + framed glowing lancet windows + dormer spire!
export function addDetailedTower(g, m, x, baseY, z, radius, height, bodyMat, roofStyle = 'slate', stage = 0.42, opts = {}) {
  const segs = opts.sides || 14
  const baseH = Math.min(0.24, height * 0.28)

  // 1. Flared battered stone plinth
  addPart(
    g,
    new THREE.CylinderGeometry(radius * 1.05, radius * 1.24, baseH, segs),
    bodyMat,
    x,
    baseY + baseH * 0.5,
    z,
    stage - 0.04,
    { detailLevel: 'fine' }
  )
  // 2. Main tapered stone shaft (unfolds with mechanical helical twist)
  addPart(g, new THREE.CylinderGeometry(radius * 0.9, radius * 1.06, height, segs), bodyMat, x, baseY + height * 0.5, z, stage, {
    twist: opts.twist ?? 0.95,
    rx: opts.rx || 0,
    rz: opts.rz || 0,
  })

  // 3. Mid-shaft stone string-course belt & vertical corner buttresses on major towers
  if (height >= 0.62 && roofStyle !== 'ruined') {
    addPart(
      g,
      new THREE.TorusGeometry(radius * 0.98, Math.max(0.015, radius * 0.1), 5, segs),
      bodyMat,
      x,
      baseY + height * 0.52,
      z,
      stage + 0.08,
      { rx: Math.PI / 2, detailLevel: 'fine', noShadow: true }
    )
    if (radius >= 0.13) {
      for (let b = 0; b < 4; b++) {
        const ba = (b / 4) * Math.PI * 2 + Math.PI / 4
        addPart(
          g,
          new THREE.BoxGeometry(radius * 0.24, height * 0.62, radius * 0.24),
          bodyMat,
          x + Math.cos(ba) * radius * 0.96,
          baseY + height * 0.34,
          z + Math.sin(ba) * radius * 0.96,
          stage + 0.06,
          { ry: -ba, detailLevel: 'fine' }
        )
      }
    }
  }

  // 4. Corbelled machicolation parapet crown + crenellated ring merlons + brass collar trim
  if (roofStyle !== 'ruined') {
    addPart(
      g,
      new THREE.CylinderGeometry(radius * 1.15, radius * 0.94, 0.11, segs),
      bodyMat,
      x,
      baseY + height + 0.045,
      z,
      stage + 0.12,
      { detailLevel: 'fine' }
    )
    addPart(
      g,
      new THREE.TorusGeometry(radius * 1.07, 0.017, 5, 16),
      m.brassGear,
      x,
      baseY + height - 0.008,
      z,
      stage + 0.16,
      { rx: Math.PI / 2, detailLevel: 'fine', noShadow: true }
    )
    // Crown parapet merlons (6-8 carved stone teeth around tower rim)
    const mCount = radius >= 0.16 ? 8 : 6
    for (let k = 0; k < mCount; k++) {
      const ma = (k / mCount) * Math.PI * 2
      addPart(
        g,
        new THREE.BoxGeometry(radius * 0.28, 0.055, radius * 0.18),
        bodyMat,
        x + Math.cos(ma) * radius * 1.06,
        baseY + height + 0.125,
        z + Math.sin(ma) * radius * 1.06,
        stage + 0.16,
        { ry: -ma, detailLevel: 'fine' }
      )
    }
  }

  // 5. Recessed gothic stone window frames + glowing amber lancet glass (brighten at Dusk & Night!)
  if (!opts.noWindows) {
    const winCount = height > 0.72 ? 4 : 3
    for (let w = 0; w < winCount; w++) {
      const ang = (w / winCount) * Math.PI * 2 + (opts.windowAngle || 0.4)
      const hFrac = w % 2 === 0 ? 0.72 : 0.46
      const wx = x + Math.cos(ang) * radius * 0.94
      const wz = z + Math.sin(ang) * radius * 0.94
      const wy = baseY + height * hFrac
      // Dark stone lancet frame surround
      addPart(g, new THREE.BoxGeometry(0.054, 0.135, 0.044), m.windowDark, wx, wy, wz, stage + 0.2, {
        ry: -ang,
        detailLevel: 'fine',
        noShadow: true,
      })
      // Warm HDR glowing window pane inset slightly proud of frame
      addPart(
        g,
        new THREE.BoxGeometry(0.032, 0.105, 0.05),
        m.windowLit,
        x + Math.cos(ang) * radius * 0.96,
        wy,
        z + Math.sin(ang) * radius * 0.96,
        stage + 0.22,
        { ry: -ang, detailLevel: 'fine', noShadow: true }
      )
    }
  }

  // 6. Bespoke architectural crown / roof + brass finial spire
  const topY = baseY + height + 0.1
  if (roofStyle === 'slate' || roofStyle === 'snow') {
    const roofM = roofStyle === 'snow' ? m.snow : m.roofSlate
    const roofH = radius * (roofStyle === 'snow' ? 1.85 : 1.95)
    addPart(g, new THREE.ConeGeometry(radius * 1.24, roofH, segs), roofM, x, topY + roofH * 0.48, z, stage + 0.18)
    // Twin miniature roof dormer gables on prominent castle towers
    if (radius >= 0.13) {
      for (const da of [0.5, 3.64]) {
        addPart(
          g,
          new THREE.BoxGeometry(radius * 0.34, radius * 0.42, radius * 0.34),
          bodyMat,
          x + Math.cos(da) * radius * 0.76,
          topY + roofH * 0.22,
          z + Math.sin(da) * radius * 0.76,
          stage + 0.22,
          { ry: -da, detailLevel: 'fine', noShadow: true }
        )
      }
    }
    addPart(g, new THREE.CylinderGeometry(0.008, 0.015, 0.16, 4), m.brassGear, x, topY + roofH + 0.04, z, stage + 0.24, {
      detailLevel: 'fine',
      noShadow: true,
    })
  } else if (roofStyle === 'terracotta') {
    const roofH = radius * 1.56
    addPart(g, new THREE.ConeGeometry(radius * 1.24, roofH, segs), m.terracotta, x, topY + roofH * 0.48, z, stage + 0.18)
    addPart(g, new THREE.SphereGeometry(radius * 0.16, 6, 6), m.goldStone, x, topY + roofH, z, stage + 0.24, {
      detailLevel: 'fine',
      noShadow: true,
    })
  } else if (roofStyle === 'gold-dome' || roofStyle === 'copper-dome' || roofStyle === 'ribbed-dome') {
    const domeM = roofStyle === 'copper-dome' ? m.copperDome : m.goldStone
    addRibbedDome(g, m, x, topY - 0.02, z, radius * 1.06, domeM, m.brassGear, stage + 0.18, { ribs: 8 })
  } else if (roofStyle === 'battlement') {
    // Flat crenellated watch-deck with central glowing brazier
    addPart(g, new THREE.CylinderGeometry(radius * 1.08, radius * 1.08, 0.04, segs), m.darkStone, x, topY + 0.01, z, stage + 0.16, {
      detailLevel: 'fine',
    })
    addPart(g, new THREE.SphereGeometry(Math.max(0.036, radius * 0.24), 6, 6), m.torch, x, topY + 0.09, z, stage + 0.24, {
      isTorch: true,
      detailLevel: 'fine',
      noShadow: true,
    })
  } else if (roofStyle === 'valyrian-horn') {
    addPart(g, new THREE.ConeGeometry(radius * 0.98, radius * 2.65, 6), m.obsidian, x, topY + radius * 1.24, z, stage + 0.18, {
      rz: 0.16,
    })
    addPart(g, new THREE.ConeGeometry(radius * 0.42, radius * 1.15, 5), m.obsidian, x - radius * 0.55, topY + radius * 0.52, z, stage + 0.22, {
      rz: 0.32,
      detailLevel: 'fine',
    })
  }
}

// Classical / Sept / Palace Ribbed Dome with Exterior Meridian Ribs, Drum Arcade & Cupola Finial
export function addRibbedDome(g, m, cx, baseY, cz, radius, domeMat, ribMat, stage = 0.48, opts = {}) {
  const ribs = opts.ribs || 8
  addPart(
    g,
    new THREE.SphereGeometry(radius, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
    domeMat,
    cx,
    baseY,
    cz,
    stage
  )
  // Base cornice collar
  addPart(
    g,
    new THREE.TorusGeometry(radius * 1.01, Math.max(0.016, radius * 0.06), 5, 20),
    ribMat || m.brassGear,
    cx,
    baseY + 0.01,
    cz,
    stage + 0.04,
    { rx: Math.PI / 2, detailLevel: 'fine', noShadow: true }
  )
  // Raised meridian dome ribs
  for (let i = 0; i < Math.min(6, Math.floor(ribs / 2)); i++) {
    const a = (i / Math.min(6, Math.floor(ribs / 2))) * Math.PI
    addPart(
      g,
      new THREE.TorusGeometry(radius * 1.015, Math.max(0.011, radius * 0.045), 4, 16, Math.PI),
      ribMat || m.brassGear,
      cx,
      baseY,
      cz,
      stage + 0.06,
      { ry: a, detailLevel: 'fine', noShadow: true }
    )
  }
  // Crown cupola lantern + spire finial
  addPart(
    g,
    new THREE.CylinderGeometry(radius * 0.18, radius * 0.22, radius * 0.28, 8),
    m.paleMarble,
    cx,
    baseY + radius * 1.02,
    cz,
    stage + 0.08,
    { detailLevel: 'fine' }
  )
  addPart(
    g,
    new THREE.CylinderGeometry(0.008, 0.016, Math.max(0.14, radius * 0.45), 4),
    m.brassGear,
    cx,
    baseY + radius * 1.28,
    cz,
    stage + 0.1,
    { detailLevel: 'fine', noShadow: true }
  )
}

// Gothic Flying Buttress Ring (for Great Sept of Baelor, Red Keep Throne Hall, Citadel & Starry Sept)
export function addFlyingButtressRing(g, m, cx, baseY, cz, radius, height, count, mat, stage = 0.42) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2
    const outerR = radius * 1.32
    const midR = radius * 1.12
    // Outer stone pier + pinnacle cap
    addPart(
      g,
      new THREE.BoxGeometry(0.075, height * 0.85, 0.075),
      mat,
      cx + Math.cos(a) * outerR,
      baseY + height * 0.425,
      cz + Math.sin(a) * outerR,
      stage,
      { ry: -a, detailLevel: 'fine' }
    )
    addPart(
      g,
      new THREE.ConeGeometry(0.052, 0.11, 4),
      mat,
      cx + Math.cos(a) * outerR,
      baseY + height * 0.9,
      cz + Math.sin(a) * outerR,
      stage + 0.04,
      { ry: -a + Math.PI / 4, detailLevel: 'fine', noShadow: true }
    )
    // Angled flying stone arch connecting outer pier to upper nave wall
    addPart(
      g,
      new THREE.BoxGeometry(radius * 0.36, 0.045, 0.042),
      mat,
      cx + Math.cos(a) * midR,
      baseY + height * 0.72,
      cz + Math.sin(a) * midR,
      stage + 0.03,
      { ry: -a, rz: 0.48, detailLevel: 'fine' }
    )
  }
}

// True Pitched-Gable Medieval Great Hall / Stone Keep with Extruded Gable Roof, Buttress Pilasters,
// Arched Clerestory Windows, Ridge Crest, Finials, Optional Portico & Twin Hearth Chimneys
export function addMedievalHall(g, m, x, baseY, z, w, h, d, wallMat, roofMat, stage = 0.36, opts = {}) {
  const ry = opts.ry || 0
  const roofH = Math.max(0.18, h * 0.46)

  // Stepped stone foundation plinth
  addPart(g, new THREE.BoxGeometry(w * 1.08, Math.min(0.12, h * 0.22), d * 1.08), m.darkStone, x, baseY + Math.min(0.06, h * 0.11), z, stage - 0.03, {
    ry,
    detailLevel: 'fine',
  })
  // Main stone hall walls
  addPart(g, new THREE.BoxGeometry(w, h, d), wallMat, x, baseY + h * 0.5, z, stage, { ry })

  // Stone buttress pilasters dividing wall bays
  for (const frac of [-0.36, 0, 0.36]) {
    const bx = x + Math.cos(ry) * (w * frac)
    const bz = z - Math.sin(ry) * (w * frac)
    addPart(g, new THREE.BoxGeometry(Math.max(0.045, w * 0.1), h * 0.88, d * 1.09), wallMat, bx, baseY + h * 0.44, bz, stage + 0.05, {
      ry,
      detailLevel: 'fine',
    })
  }

  // True extruded pitched-gable roof with overhanging eaves + brass ridge crest & finials!
  const gableGeo = createGableRoofGeometry(w, roofH, d)
  addPart(g, gableGeo, roofMat, x, baseY + h, z, stage + 0.14, { ry })
  addPart(g, new THREE.BoxGeometry(0.03, 0.038, d * 1.08), m.brassGear, x, baseY + h + roofH + 0.01, z, stage + 0.18, {
    ry,
    detailLevel: 'fine',
    noShadow: true,
  })
  // Gable-end brass finials
  for (const sgn of [-1, 1]) {
    const fx = x + Math.sin(ry) * (sgn * d * 0.5)
    const fz = z + Math.cos(ry) * (sgn * d * 0.5)
    addPart(g, new THREE.CylinderGeometry(0.007, 0.013, 0.11, 4), m.brassGear, fx, baseY + h + roofH + 0.06, fz, stage + 0.2, {
      detailLevel: 'fine',
      noShadow: true,
    })
  }

  // Mullioned glowing clerestory hall windows set in dark arch frames
  addPart(g, new THREE.BoxGeometry(w * 0.72, h * 0.22, d * 1.03), m.windowDark, x, baseY + h * 0.58, z, stage + 0.21, {
    ry,
    detailLevel: 'fine',
    noShadow: true,
  })
  addPart(g, new THREE.BoxGeometry(w * 0.66, h * 0.15, d * 1.05), m.windowLit, x, baseY + h * 0.58, z, stage + 0.24, {
    ry,
    detailLevel: 'fine',
    noShadow: true,
  })
  addPart(g, new THREE.BoxGeometry(w * 1.05, h * 0.15, d * 0.56), m.windowLit, x, baseY + h * 0.58, z, stage + 0.24, {
    ry,
    detailLevel: 'fine',
    noShadow: true,
  })

  if (opts.portico) {
    const px = x + Math.sin(ry) * (d * 0.56)
    const pz = z + Math.cos(ry) * (d * 0.56)
    addPart(g, new THREE.BoxGeometry(w * 0.36, h * 0.44, d * 0.24), wallMat, px, baseY + h * 0.22, pz, stage + 0.1, {
      ry,
      detailLevel: 'fine',
    })
    addPart(g, createGableRoofGeometry(w * 0.38, h * 0.22, d * 0.26), roofMat, px, baseY + h * 0.44, pz, stage + 0.16, {
      ry,
      detailLevel: 'fine',
    })
  }

  if (opts.chimney) {
    const cx = x - Math.cos(ry) * (w * 0.3)
    const cz = z + Math.sin(ry) * (w * 0.3)
    addPart(g, new THREE.BoxGeometry(0.085, h * 0.62, 0.085), m.darkStone, cx, baseY + h + roofH * 0.55, cz, stage + 0.2, {
      ry,
      detailLevel: 'fine',
    })
    addPart(g, new THREE.BoxGeometry(0.11, 0.032, 0.11), m.darkStone, cx, baseY + h + roofH * 0.55 + h * 0.31, cz, stage + 0.22, {
      ry,
      detailLevel: 'fine',
      noShadow: true,
    })
  }
}

// Multi-Arch Vaulted Stone Bridge with Cutwater Piers, Cast-Shadow Parapet Railings & Glowing Bridge Lanterns!
export function addArchedStoneBridge(g, m, x, y, z, length, width, height, mat, stage = 0.24, opts = {}) {
  const ry = opts.ry || 0
  const arches = opts.arches || 3
  const cosR = Math.cos(ry)
  const sinR = Math.sin(ry)

  // Stone roadway deck
  addPart(g, new THREE.BoxGeometry(length, 0.085, width), mat, x, y + height, z, stage, { ry })

  // Left & right stone parapet railings (castShadow = true so railings visibly shade bridge deck per RS-05!)
  for (const sgn of [-1, 1]) {
    const rx = x + sinR * (sgn * width * 0.44)
    const rz = z + cosR * (sgn * width * 0.44)
    addPart(g, new THREE.BoxGeometry(length * 0.98, 0.068, 0.028), mat, rx, y + height + 0.072, rz, stage + 0.08, {
      ry,
      detailLevel: 'fine',
    })
  }

  // Cutwater masonry support piers + glowing bridge lantern posts
  const pierCount = arches + 1
  for (let p = 0; p < pierCount; p++) {
    const off = -length * 0.46 + (p / Math.max(1, pierCount - 1)) * length * 0.92
    const px = x + cosR * off
    const pz = z - sinR * off
    addPart(g, new THREE.BoxGeometry(0.095, height, width * 1.14), m.darkStone, px, y + height * 0.5, pz, stage + 0.04, {
      ry,
    })
    // Bridge lantern atop alternating piers (blooms warm gold at Dusk & Night!)
    if (p > 0 && p < pierCount - 1) {
      const lx = px + sinR * (width * 0.45)
      const lz = pz + cosR * (width * 0.45)
      addPart(g, new THREE.CylinderGeometry(0.01, 0.014, 0.12, 4), m.iron || m.brassGear, lx, y + height + 0.14, lz, stage + 0.16, {
        detailLevel: 'fine',
        noShadow: true,
      })
      addPart(g, new THREE.SphereGeometry(0.026, 6, 5), m.beacon, lx, y + height + 0.21, lz, stage + 0.2, {
        isTorch: true,
        detailLevel: 'fine',
        noShadow: true,
      })
    }
  }
}

// Elevated Covered Stone Sky-Bridge Connecting Castle Towers (Winterfell, Eyrie, Red Keep)
export function addCoveredSkyBridge(g, m, x1, y1, z1, x2, y2, z2, wallMat, roofMat, stage = 0.56) {
  const dx = x2 - x1
  const dy = y2 - y1
  const dz = z2 - z1
  const horizLen = Math.hypot(dx, dz)
  const totalLen = Math.hypot(horizLen, dy)
  const mx = (x1 + x2) * 0.5
  const my = (y1 + y2) * 0.5
  const mz = (z1 + z2) * 0.5
  const ry = Math.atan2(-dz, dx)
  const rz = Math.atan2(dy, horizLen)
  addPart(g, new THREE.BoxGeometry(totalLen, 0.11, 0.11), wallMat, mx, my, mz, stage, { ry, rz, detailLevel: 'fine' })
  addPart(g, new THREE.BoxGeometry(totalLen * 1.02, 0.045, 0.14), roofMat, mx, my + 0.072, mz, stage + 0.04, {
    ry,
    rz,
    detailLevel: 'fine',
  })
}

// Catenary Sagging Rope-and-Timber Suspension Bridge (Pyke sea stacks)
export function addSuspensionBridge(g, m, x1, y1, z1, x2, y2, z2, timberMat, stage = 0.62) {
  const segs = 5
  const sag = 0.11
  for (let i = 0; i < segs; i++) {
    const t0 = i / segs
    const t1 = (i + 1) / segs
    const tm = (t0 + t1) * 0.5
    const sx = x1 + (x2 - x1) * tm
    const sz = z1 + (z2 - z1) * tm
    const s0 = Math.sin(t0 * Math.PI) * sag
    const s1 = Math.sin(t1 * Math.PI) * sag
    const sy = y1 + (y2 - y1) * tm - (s0 + s1) * 0.5
    const dx = (x2 - x1) / segs
    const dz = (z2 - z1) / segs
    const dy = (y2 - y1) / segs - (s1 - s0)
    const segLen = Math.hypot(dx, dy, dz) * 1.08
    const ry = Math.atan2(-dz, dx)
    const rz = Math.atan2(dy, Math.hypot(dx, dz))
    addPart(g, new THREE.BoxGeometry(segLen, 0.032, 0.085), timberMat, sx, sy, sz, stage + i * 0.015, {
      ry,
      rz,
      detailLevel: 'fine',
    })
  }
}

// Zigzagging Timber Switchback Cliff / Ice Wall Staircase with Support Struts (Castle Black / The Wall!)
export function addTimberSwitchbackStairs(g, m, x, baseY, z, width, height, flights = 4, mat, stage = 0.34) {
  const flightH = height / flights
  for (let f = 0; f < flights; f++) {
    const dir = f % 2 === 0 ? 1 : -1
    const fy = baseY + (f + 0.5) * flightH
    const tilt = Math.atan2(flightH, width) * dir
    const runLen = Math.hypot(width, flightH)
    addPart(g, new THREE.BoxGeometry(runLen, 0.032, 0.07), mat, x, fy, z, stage + f * 0.03, {
      rz: tilt,
      detailLevel: 'fine',
    })
    // Landing platform at switchback turn
    addPart(
      g,
      new THREE.BoxGeometry(0.1, 0.03, 0.1),
      mat,
      x + dir * (width * 0.5),
      baseY + (f + 1) * flightH,
      z,
      stage + f * 0.03 + 0.01,
      { detailLevel: 'fine', noShadow: true }
    )
  }
}

// Open Pillared Marble Colonnade Pavilion (Highgarden, Sunspear Water Gardens, Lys, Pentos)
export function addColonnadePavilion(g, m, cx, baseY, cz, radius, height, cols, stoneMat, roofMat, stage = 0.46) {
  addPart(g, new THREE.CylinderGeometry(radius * 1.08, radius * 1.14, 0.06, cols), stoneMat, cx, baseY + 0.03, cz, stage, {
    detailLevel: 'fine',
  })
  for (let i = 0; i < cols; i++) {
    const a = (i / cols) * Math.PI * 2
    addPart(
      g,
      new THREE.CylinderGeometry(0.022, 0.026, height, 6),
      stoneMat,
      cx + Math.cos(a) * radius * 0.85,
      baseY + 0.06 + height * 0.5,
      cz + Math.sin(a) * radius * 0.85,
      stage + 0.04,
      { detailLevel: 'fine' }
    )
  }
  addPart(
    g,
    new THREE.SphereGeometry(radius * 0.96, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.54),
    roofMat,
    cx,
    baseY + 0.06 + height,
    cz,
    stage + 0.08,
    { detailLevel: 'fine' }
  )
}

// RuneCharted-Inspired Volumetric Lighthouse / Beacon Light Beam Cone (Hightower, Wall, Titan of Braavos)
export function addBeaconLightBeam(g, m, x, y, z, colorHex = '#48e59a', length = 2.6, radius = 0.48, stage = 0.8, opts = {}) {
  const beamMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: opts.opacity ?? 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  })
  const coneGeo = new THREE.ConeGeometry(radius, length, 14, 1, true)
  // Orient apex right at the beacon lantern and sweep outward horizontally/slightly downward
  coneGeo.translate(0, -length * 0.5, 0)
  coneGeo.rotateZ(Math.PI / 2 - (opts.pitch ?? 0.24))
  addPart(g, coneGeo, beamMat, x, y, z, stage, {
    ry: opts.ry ?? 0.5,
    spinSpeed: opts.spinSpeed ?? 0.22,
    isGear: true,
    isBeaconBeam: true,
    detailLevel: 'fine',
    noShadow: true,
    noReceiveShadow: true,
  })
  return beamMat
}

// Dense Procedural Medieval Urban District: multi-height jettied townhouses with true pitched gable roofs,
// stone chimneys, glowing window tiers & warm street-corner lantern posts
export function addCityDistrict(g, m, blocks, wallMat, roofMatA, roofMatB, stageStart = 0.24) {
  blocks.forEach(([bx, baseY, bz, bw, bh, bd], i) => {
    const roofM = i % 2 === 0 ? roofMatA : roofMatB
    const hVar = seededHash(bx * 17.3 + bz * 31.1 + i)
    const ry = hVar > 0.5 ? Math.PI / 2 : 0
    // Ground stone story
    addPart(g, new THREE.BoxGeometry(bw, bh * 0.55, bd), m.darkStone, bx, baseY + bh * 0.275, bz, stageStart + (i % 5) * 0.04)
    // Slightly overhanging upper half-timbered/plaster jetty floor
    addPart(g, new THREE.BoxGeometry(bw * 1.06, bh * 0.5, bd * 1.06), wallMat, bx, baseY + bh * 0.76, bz, stageStart + (i % 5) * 0.04 + 0.03)
    // True pitched gable roof prism
    const rH = Math.min(0.18, bh * 0.54)
    addPart(g, createGableRoofGeometry(bw, rH, bd), roofM, bx, baseY + bh, bz, stageStart + 0.12, {
      ry,
      detailLevel: 'fine',
    })
    // Chimney stack on alternating townhouses
    if (i % 2 === 0) {
      addPart(g, new THREE.BoxGeometry(0.042, rH * 0.9, 0.042), m.darkStone, bx + bw * 0.24, baseY + bh + rH * 0.45, bz, stageStart + 0.16, {
        detailLevel: 'fine',
        noShadow: true,
      })
      addPart(g, new THREE.BoxGeometry(bw * 0.72, 0.048, bd * 1.1), m.windowLit, bx, baseY + bh * 0.74, bz, stageStart + 0.2, {
        detailLevel: 'fine',
        noShadow: true,
      })
    } else if (i % 3 === 1) {
      // Glowing street lantern between townhouses
      addPart(g, new THREE.SphereGeometry(0.022, 5, 5), m.torch, bx + bw * 0.58, baseY + 0.12, bz + bd * 0.54, stageStart + 0.22, {
        isTorch: true,
        detailLevel: 'fine',
        noShadow: true,
      })
    }
  })
}

// Harbor Complex: water basin, vaulted stone seawall quay, timber piers with cast-shadow railings,
// pivoting wooden cargo crane, dockside warehouse & detailed multi-deck medieval carracks/galleys!
export function addHarborComplex(g, m, x, y, z, width = 1.5, depth = 0.42, shipCount = 2) {
  addPart(g, new THREE.BoxGeometry(width, 0.08, depth), m.water, x, y, z, 0.06)
  // Heavy stone seawall quay + stone bollards
  addPart(g, new THREE.BoxGeometry(width * 0.92, 0.17, 0.16), m.sandstone, x, y + 0.065, z - depth * 0.45, 0.14)
  // Dockside stone-and-timber harbor crane (authentic medieval silhouette!)
  const craneX = x - width * 0.34
  const craneZ = z - depth * 0.42
  addPart(g, new THREE.CylinderGeometry(0.024, 0.032, 0.26, 6), m.timber, craneX, y + 0.24, craneZ, 0.32, {
    detailLevel: 'fine',
  })
  addPart(g, new THREE.BoxGeometry(0.22, 0.024, 0.024), m.timber, craneX + 0.08, y + 0.34, craneZ + 0.06, 0.36, {
    ry: -0.42,
    rz: 0.36,
    detailLevel: 'fine',
  })

  // Timber piers jutting into harbor with wooden side railings (casting shadows onto piers!)
  const pierCount = Math.max(2, Math.min(3, shipCount))
  for (let p = 0; p < pierCount; p++) {
    const px = x - width * 0.3 + (p / Math.max(1, pierCount - 1)) * width * 0.6
    addPart(g, new THREE.BoxGeometry(0.095, 0.065, depth * 0.72), m.timber, px, y + 0.042, z, 0.28, { detailLevel: 'fine' })
    // Pier edge railing & warm pier-end harbor lantern
    addPart(g, new THREE.BoxGeometry(0.016, 0.042, depth * 0.68), m.timber, px + 0.042, y + 0.088, z, 0.32, {
      detailLevel: 'fine',
    })
    addPart(g, new THREE.SphereGeometry(0.022, 5, 5), m.torch, px, y + 0.12, z + depth * 0.34, 0.72, {
      isTorch: true,
      detailLevel: 'fine',
      noShadow: true,
    })
  }

  // Detailed curved-hull medieval carracks / galleys (pointed prow, flared planks, sterncastle, yardarm & billowed sail)
  const hullGeo = createMedievalShipHullGeometry(0.32, 0.115, 0.082)
  const sailGeo = createBillowedSailGeometry(0.14, 0.15)
  for (let i = 0; i < shipCount; i++) {
    const sx = x - width * 0.24 + i * 0.34
    const sz = z + depth * 0.22
    const ry = Math.PI * 0.5 + 0.22 * (i % 2 ? 1 : -1)
    addPart(g, hullGeo.clone(), m.timber, sx, y + 0.052, sz, 0.68, {
      ry,
      detailLevel: 'fine',
    })
    // Raised sterncastle deck & bowsprit spar
    const dirX = Math.sin(ry)
    const dirZ = Math.cos(ry)
    addPart(g, new THREE.BoxGeometry(0.082, 0.058, 0.085), m.timber, sx - dirX * 0.09, y + 0.095, sz - dirZ * 0.09, 0.7, {
      ry,
      detailLevel: 'fine',
      noShadow: true,
    })
    // Main mast + horizontal yardarm + curved billowing canvas sail
    addPart(g, new THREE.CylinderGeometry(0.008, 0.012, 0.29, 5), m.timber, sx, y + 0.19, sz, 0.72, {
      detailLevel: 'fine',
      noShadow: true,
    })
    addPart(g, new THREE.CylinderGeometry(0.006, 0.006, 0.16, 4), m.timber, sx, y + 0.265, sz, 0.74, {
      rz: Math.PI / 2,
      ry,
      detailLevel: 'fine',
      noShadow: true,
    })
    addPart(g, sailGeo.clone(), m.paleMarble, sx + dirX * 0.025, y + 0.195, sz + dirZ * 0.025, 0.76, {
      ry,
      isBanner: true,
      detailLevel: 'fine',
      noShadow: true,
    })
  }
  hullGeo.dispose()
  sailGeo.dispose()
}

// Sculpted Branching Procedural Weirwood Heart Tree (flared pale roots, twisted white trunk,
// 5 crooked boughs & natural multi-layered dark-crimson foliage tiers — NO red blob!)
export function addWeirwoodTree(g, m, x, y, z, scale = 1, stage = 0.56) {
  // Flared ancient root buttresses gripping the godswood earth
  for (let r = 0; r < 4; r++) {
    const a = (r / 4) * Math.PI * 2 + 0.4
    addPart(
      g,
      new THREE.CylinderGeometry(0.014 * scale, 0.032 * scale, 0.16 * scale, 5),
      m.weirwoodBark,
      x + Math.cos(a) * 0.055 * scale,
      y + 0.045 * scale,
      z + Math.sin(a) * 0.055 * scale,
      stage,
      { rx: Math.sin(a) * 0.65, rz: -Math.cos(a) * 0.65, detailLevel: 'fine' }
    )
  }
  // Gnarled pale-white main trunk
  addPart(g, new THREE.CylinderGeometry(0.042 * scale, 0.082 * scale, 0.3 * scale, 8), m.weirwoodBark, x, y + 0.15 * scale, z, stage)
  // 5 spreading crooked pale branches reaching outward under layered foliage sprays
  const limbs = [
    [0.11, 0.26, 0.05, 0.62, 0.22, 0.14],
    [-0.1, 0.28, -0.05, -0.58, -0.26, 0.13],
    [0.03, 0.29, -0.1, 0.18, -0.62, 0.12],
    [-0.06, 0.27, 0.09, -0.32, 0.58, 0.12],
    [0.01, 0.34, 0.0, 0.08, -0.06, 0.15],
  ]
  for (let i = 0; i < limbs.length; i++) {
    const [lx, ly, lz, rz, rx, canopyR] = limbs[i]
    addPart(
      g,
      new THREE.CylinderGeometry(0.014 * scale, 0.032 * scale, 0.22 * scale, 5),
      m.weirwoodBark,
      x + lx * 0.68 * scale,
      y + ly * scale,
      z + lz * 0.68 * scale,
      stage + 0.04,
      { rx, rz, detailLevel: 'fine' }
    )
    // Flattened organic multi-faceted crimson foliage bough cluster (not a giant round ball!)
    const leafGeo = new THREE.ConeGeometry(canopyR * scale, canopyR * 0.68 * scale, 7)
    leafGeo.scale(1.15, 0.72, 1.0)
    addPart(
      g,
      leafGeo,
      m.weirwoodLeaf,
      x + lx * 1.18 * scale,
      y + (ly + 0.08) * scale,
      z + lz * 1.18 * scale,
      stage + 0.1 + i * 0.02,
      { ry: i * 1.1, detailLevel: i === 4 ? 'core' : 'fine' }
    )
  }
}

export function addBannerAndTorch(g, m, x, y, z, houseId) {
  const flagColor = HOUSE_BANNER_COLORS[houseId] || '#c9a84c'
  const flagMat = new THREE.MeshStandardMaterial({ color: flagColor, roughness: 0.72, side: THREE.DoubleSide })
  addPart(g, new THREE.CylinderGeometry(0.013, 0.015, 0.38, 5), m.brassGear, x, y + 0.19, z, 0.78, {
    detailLevel: 'fine',
    noShadow: true,
  })
  addPart(g, new THREE.PlaneGeometry(0.22, 0.13), flagMat, x + 0.11, y + 0.3, z, 0.82, {
    isBanner: true,
    detailLevel: 'fine',
    noShadow: true,
  })
  addPart(g, new THREE.SphereGeometry(0.046, 6, 6), m.torch, x, y + 0.045, z + 0.06, 0.84, {
    isTorch: true,
    detailLevel: 'fine',
    noShadow: true,
  })
  return flagMat
}

export function addSmokeColumn(g, m, x, y, z) {
  for (let i = 0; i < 3; i++) {
    addPart(
      g,
      new THREE.SphereGeometry(0.072 + i * 0.028, 7, 6),
      m.smoke,
      x + (i % 2 ? 0.045 : -0.035),
      y + 0.12 + i * 0.18,
      z,
      0.86,
      { isSmoke: true, detailLevel: 'fine', noShadow: true }
    )
  }
}

// Spinning miniature brass armillary / astrolabe clockwork accent (Oldtown Citadel, Red Keep)
export function addClockworkArmillary(g, m, x, y, z, radius = 0.28, stage = 0.66) {
  addPart(g, new THREE.TorusGeometry(radius, 0.018, 6, 24), m.brassGear, x, y, z, stage, {
    rx: 0.55,
    spinSpeed: 0.65,
    isGear: true,
    detailLevel: 'fine',
    noShadow: true,
  })
  addPart(g, new THREE.TorusGeometry(radius * 0.74, 0.015, 6, 20), m.goldStone, x, y, z, stage + 0.04, {
    rx: -0.75,
    rz: 0.42,
    spinSpeed: -0.92,
    isGear: true,
    detailLevel: 'fine',
    noShadow: true,
  })
}
