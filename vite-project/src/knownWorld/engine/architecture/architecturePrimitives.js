// Reusable High-Detail Medieval Architectural Primitives — GOT Opening Sequence Edition
// Features real toothed clockwork cogwheel bases, stone-buttressed crenellated curtain walls,
// twin-tower gatehouses with portcullises & lowering drawbridges, corbelled buttressed towers
// with glowing arrow-slit windows & finial spires, gable-roofed medieval halls, dense urban
// townhouse districts, harbors with timber piers & sailing galleys, weirwood groves,
// fluttering banners, flickering torches, chimney smoke & living clockwork mechanisms.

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

export function addPart(group, geo, mat, x, y, z, stage = 0.2, opts = {}) {
  const mesh = new THREE.Mesh(geo, mat)
  mesh.position.set(x, y, z)
  mesh.rotation.set(opts.rx || 0, opts.ry || 0, opts.rz || 0)
  mesh.castShadow = !opts.noShadow
  mesh.receiveShadow = true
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
  // 'fine' details smoothly reveal at Close / Architectural Zoom (LOD 2)
  mesh.userData.detailLevel = opts.detailLevel || 'core'
  group.add(mesh)
  return mesh
}

// GOT Opening Sequence Clockwork Turntable Foundation with Interlocking Spinning Brass Gears
export function addMechanicalBase(g, m, radius = 1.28, stoneMat = null) {
  const topStone = stoneMat || m.granite
  // Deep carved masonry foundation skirt embedding cleanly into mountain/hill slopes
  addPart(g, new THREE.CylinderGeometry(radius * 1.09, radius * 1.28, 0.64, 16), m.darkStone, 0, -0.25, 0, 0.0)
  // Bevelled courtyard terrace plinth
  addPart(g, new THREE.CylinderGeometry(radius, radius * 1.1, 0.15, 16), topStone, 0, 0.075, 0, 0.02)

  // Outer toothed antique-brass clockwork gear ring (ratchets during emergence & rotates gently)
  addPart(
    g,
    createCogwheelGeometry(radius * 0.99, radius * 1.11, 20, 0.055),
    m.brassGear,
    0,
    0.14,
    0,
    0.04,
    { twist: 1.35, spinSpeed: 0.18, isGear: true, noShadow: true }
  )

  // Counter-rotating inner recessed bronze gear collar (visible at architectural inspect zoom)
  addPart(
    g,
    createCogwheelGeometry(radius * 0.82, radius * 0.93, 14, 0.036),
    m.bronze,
    0,
    0.16,
    0,
    0.07,
    { twist: -1.65, spinSpeed: -0.28, isGear: true, detailLevel: 'fine', noShadow: true }
  )

  // 4 small interlocking drive pinions meshing around the base rim
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4
    const px = Math.cos(a) * radius * 1.18
    const pz = Math.sin(a) * radius * 1.18
    addPart(
      g,
      createCogwheelGeometry(0.05, 0.14, 8, 0.048),
      m.brassGear,
      px,
      0.135,
      pz,
      0.09,
      { twist: 2.2 * (i % 2 === 0 ? 1 : -1), spinSpeed: -0.62, isGear: true, detailLevel: 'fine', noShadow: true }
    )
  }
}

// Stone curtain wall with merlon battlements (crenellations) & angled exterior stone buttresses
export function addCrenellatedWall(g, m, x, y, z, length, height, thickness, mat, stage = 0.16, ry = 0) {
  const isZ = Math.abs(Math.sin(ry)) > 0.5
  const w = isZ ? thickness : length
  const d = isZ ? length : thickness
  addPart(g, new THREE.BoxGeometry(w, height, d), mat, x, y, z, stage)

  // Fine-LOD crenellation merlons along wall crest
  const merlonCount = Math.max(3, Math.floor(length / 0.22))
  const step = length / merlonCount
  for (let i = 0; i < merlonCount; i++) {
    const off = -length * 0.5 + step * (i + 0.5)
    const mx = isZ ? x : x + off
    const mz = isZ ? z + off : z
    addPart(
      g,
      new THREE.BoxGeometry(isZ ? thickness * 1.14 : step * 0.54, 0.068, isZ ? step * 0.54 : thickness * 1.14),
      mat,
      mx,
      y + height * 0.5 + 0.034,
      mz,
      stage + 0.14,
      { detailLevel: 'fine', noShadow: true }
    )
  }

  // Structural stone buttresses reinforcing the wall flanks (true medieval 3D silhouette)
  const buttressCount = Math.max(2, Math.floor(length / 0.62))
  for (let b = 0; b < buttressCount; b++) {
    const t = buttressCount === 1 ? 0 : (b / (buttressCount - 1) - 0.5) * (length * 0.72)
    const bx = isZ ? x : x + t
    const bz = isZ ? z + t : z
    addPart(
      g,
      new THREE.BoxGeometry(isZ ? thickness * 1.7 : 0.075, height * 0.74, isZ ? 0.075 : thickness * 1.7),
      mat,
      bx,
      y - height * 0.13,
      bz,
      stage + 0.08,
      { detailLevel: 'fine', noShadow: true }
    )
  }
}

// Twin-tower fortified medieval gatehouse with iron portcullis, turret caps & lowering drawbridge
export function addGatehouse(g, m, x, y, z, mat, stage = 0.3, opts = {}) {
  const s = opts.scale || 1
  const ry = opts.ry || 0
  addPart(g, new THREE.BoxGeometry(0.44 * s, 0.44 * s, 0.26 * s), mat, x, y + 0.15 * s, z, stage, { ry })
  // Flanking drum towers with pointed slate caps
  const dx = Math.cos(ry) * 0.22 * s
  const dz = -Math.sin(ry) * 0.22 * s
  addPart(g, new THREE.CylinderGeometry(0.115 * s, 0.132 * s, 0.58 * s, 8), mat, x - dx, y + 0.22 * s, z - dz, stage + 0.06)
  addPart(g, new THREE.CylinderGeometry(0.115 * s, 0.132 * s, 0.58 * s, 8), mat, x + dx, y + 0.22 * s, z + dz, stage + 0.06)
  addPart(g, new THREE.ConeGeometry(0.135 * s, 0.18 * s, 8), m.roofSlate, x - dx, y + 0.59 * s, z - dz, stage + 0.18, { detailLevel: 'fine' })
  addPart(g, new THREE.ConeGeometry(0.135 * s, 0.18 * s, 8), m.roofSlate, x + dx, y + 0.59 * s, z + dz, stage + 0.18, { detailLevel: 'fine' })

  // Recessed dark gate portal & iron portcullis crossbar
  const fx = Math.sin(ry) * 0.135 * s
  const fz = Math.cos(ry) * 0.135 * s
  addPart(g, new THREE.BoxGeometry(0.17 * s, 0.23 * s, 0.04 * s), m.windowDark, x + fx, y + 0.05 * s, z + fz, stage + 0.12, {
    ry,
    detailLevel: 'fine',
    noShadow: true,
  })
  addPart(g, new THREE.BoxGeometry(0.17 * s, 0.025 * s, 0.05 * s), m.brassGear, x + fx, y + 0.14 * s, z + fz, stage + 0.15, {
    ry,
    detailLevel: 'fine',
    noShadow: true,
  })

  // Twin warm flickering gatehouse braziers
  addPart(g, new THREE.SphereGeometry(0.032 * s, 6, 6), m.torch, x - dx * 0.72 + fx, y + 0.18 * s, z - dz * 0.72 + fz, 0.78, {
    isTorch: true,
    detailLevel: 'fine',
    noShadow: true,
  })
  addPart(g, new THREE.SphereGeometry(0.032 * s, 6, 6), m.torch, x + dx * 0.72 + fx, y + 0.18 * s, z + dz * 0.72 + fz, 0.78, {
    isTorch: true,
    detailLevel: 'fine',
    noShadow: true,
  })

  if (opts.drawbridge) {
    addPart(g, new THREE.BoxGeometry(0.24 * s, 0.042, 0.38 * s), m.timber, x + fx * 2.25, y - 0.05 * s, z + fz * 2.25, 0.62, {
      ry,
      isDrawbridge: true,
      detailLevel: 'fine',
    })
  }
}

// Detailed multi-part medieval tower: tapered shaft + base plinth + corbelled gallery + glowing arrow-slits + finial roof
export function addDetailedTower(g, m, x, baseY, z, radius, height, bodyMat, roofStyle = 'slate', stage = 0.42, opts = {}) {
  const segs = opts.sides || 9
  // Flared stone foundation base collar
  addPart(
    g,
    new THREE.CylinderGeometry(radius * 1.04, radius * 1.18, Math.min(0.18, height * 0.25), segs),
    bodyMat,
    x,
    baseY + Math.min(0.09, height * 0.12),
    z,
    stage - 0.04,
    { detailLevel: 'fine' }
  )
  // Main stone shaft (unfolds with mechanical helical twist)
  addPart(g, new THREE.CylinderGeometry(radius * 0.9, radius * 1.06, height, segs), bodyMat, x, baseY + height * 0.5, z, stage, {
    twist: opts.twist ?? 0.95,
    rx: opts.rx || 0,
    rz: opts.rz || 0,
  })
  // Corbelled machicolation parapet crown ring + brass ring trim
  if (roofStyle !== 'ruined') {
    addPart(
      g,
      new THREE.CylinderGeometry(radius * 1.12, radius * 0.94, 0.1, segs),
      bodyMat,
      x,
      baseY + height + 0.04,
      z,
      stage + 0.12,
      { detailLevel: 'fine' }
    )
    addPart(
      g,
      new THREE.TorusGeometry(radius * 1.05, 0.016, 5, 16),
      m.brassGear,
      x,
      baseY + height - 0.01,
      z,
      stage + 0.16,
      { rx: Math.PI / 2, detailLevel: 'fine', noShadow: true }
    )
  }
  // Illuminated narrow arrow-slit windows (glow warm amber at Dusk & Night!)
  if (!opts.noWindows) {
    const winCount = height > 0.72 ? 3 : 2
    for (let w = 0; w < winCount; w++) {
      const ang = (w / winCount) * Math.PI * 2 + (opts.windowAngle || 0.4)
      const hFrac = w === 2 ? 0.42 : 0.68
      addPart(
        g,
        new THREE.BoxGeometry(0.038, 0.11, 0.038),
        m.windowLit,
        x + Math.cos(ang) * radius * 0.95,
        baseY + height * hFrac,
        z + Math.sin(ang) * radius * 0.95,
        stage + 0.22,
        { detailLevel: 'fine', noShadow: true }
      )
    }
  }
  // Bespoke roof + brass finial spire
  const topY = baseY + height + 0.09
  if (roofStyle === 'slate') {
    addPart(g, new THREE.ConeGeometry(radius * 1.22, radius * 1.8, segs), m.roofSlate, x, topY + radius * 0.85, z, stage + 0.18)
    addPart(g, new THREE.CylinderGeometry(0.008, 0.014, 0.14, 4), m.brassGear, x, topY + radius * 1.75, z, stage + 0.24, { detailLevel: 'fine', noShadow: true })
  } else if (roofStyle === 'snow') {
    addPart(g, new THREE.ConeGeometry(radius * 1.22, radius * 1.75, segs), m.snow, x, topY + radius * 0.82, z, stage + 0.18)
    addPart(g, new THREE.CylinderGeometry(0.008, 0.014, 0.12, 4), m.brassGear, x, topY + radius * 1.68, z, stage + 0.24, { detailLevel: 'fine', noShadow: true })
  } else if (roofStyle === 'terracotta') {
    addPart(g, new THREE.ConeGeometry(radius * 1.22, radius * 1.48, segs), m.terracotta, x, topY + radius * 0.7, z, stage + 0.18)
  } else if (roofStyle === 'gold-dome') {
    addPart(g, new THREE.SphereGeometry(radius * 1.05, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), m.goldStone, x, topY, z, stage + 0.18)
    addPart(g, new THREE.CylinderGeometry(0.01, 0.018, 0.16, 4), m.brassGear, x, topY + radius * 1.08, z, stage + 0.24, { detailLevel: 'fine', noShadow: true })
  } else if (roofStyle === 'copper-dome') {
    addPart(g, new THREE.SphereGeometry(radius * 1.05, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), m.bronze, x, topY, z, stage + 0.18)
  } else if (roofStyle === 'valyrian-horn') {
    addPart(g, new THREE.ConeGeometry(radius * 0.98, radius * 2.55, 6), m.obsidian, x, topY + radius * 1.18, z, stage + 0.18, { rz: 0.15 })
  }
}

// Pitched-roof medieval Great Hall / Stone Keep with buttresses, clerestory windows & hearth chimney
export function addMedievalHall(g, m, x, baseY, z, w, h, d, wallMat, roofMat, stage = 0.36, opts = {}) {
  const ry = opts.ry || 0
  addPart(g, new THREE.BoxGeometry(w, h, d), wallMat, x, baseY + h * 0.5, z, stage, { ry })
  // Corner stone buttress pilasters
  addPart(g, new THREE.BoxGeometry(w * 1.08, h * 0.78, d * 0.22), wallMat, x, baseY + h * 0.39, z, stage + 0.06, {
    ry,
    detailLevel: 'fine',
    noShadow: true,
  })
  // Pitched roof prism + brass ridge crest
  addPart(g, new THREE.ConeGeometry(Math.max(w, d) * 0.76, h * 0.48, 4), roofMat, x, baseY + h + h * 0.24, z, stage + 0.14, {
    ry: ry + Math.PI / 4,
  })
  // Glowing hall windows on both flanks
  addPart(g, new THREE.BoxGeometry(w * 0.62, h * 0.19, d * 1.04), m.windowLit, x, baseY + h * 0.56, z, stage + 0.24, {
    ry,
    detailLevel: 'fine',
    noShadow: true,
  })
  addPart(g, new THREE.BoxGeometry(w * 1.04, h * 0.18, d * 0.54), m.windowLit, x, baseY + h * 0.56, z, stage + 0.24, {
    ry,
    detailLevel: 'fine',
    noShadow: true,
  })
  if (opts.chimney) {
    addPart(g, new THREE.BoxGeometry(0.085, h * 0.58, 0.085), m.darkStone, x - w * 0.3, baseY + h + h * 0.22, z, stage + 0.2, {
      detailLevel: 'fine',
    })
  }
}

// Dense medieval urban district (tightly packed multi-height townhouses + pitched roofs + glowing windows)
export function addCityDistrict(g, m, blocks, wallMat, roofMatA, roofMatB, stageStart = 0.24) {
  blocks.forEach(([bx, baseY, bz, bw, bh, bd], i) => {
    const roofM = i % 2 === 0 ? roofMatA : roofMatB
    addPart(g, new THREE.BoxGeometry(bw, bh, bd), wallMat, bx, baseY + bh * 0.5, bz, stageStart + (i % 5) * 0.04)
    addPart(g, new THREE.ConeGeometry(Math.max(bw, bd) * 0.72, Math.min(0.16, bh * 0.48), 4), roofM, bx, baseY + bh + Math.min(0.08, bh * 0.24), bz, stageStart + 0.12, {
      ry: Math.PI / 4,
      detailLevel: 'fine',
    })
    if (i % 2 === 0) {
      addPart(g, new THREE.BoxGeometry(bw * 0.68, 0.05, bd * 1.04), m.windowLit, bx, baseY + bh * 0.6, bz, stageStart + 0.2, {
        detailLevel: 'fine',
        noShadow: true,
      })
    }
  })
}

// Harbor Complex: water basin, stone quay, timber piers, harbor crane & moored sailing ships
export function addHarborComplex(g, m, x, y, z, width = 1.5, depth = 0.42, shipCount = 2) {
  addPart(g, new THREE.BoxGeometry(width, 0.08, depth), m.water, x, y, z, 0.06)
  addPart(g, new THREE.BoxGeometry(width * 0.88, 0.15, 0.15), m.sandstone, x, y + 0.055, z - depth * 0.45, 0.14)
  // Timber piers jutting into harbor
  const pierCount = Math.max(2, Math.min(3, shipCount))
  for (let p = 0; p < pierCount; p++) {
    const px = x - width * 0.3 + (p / Math.max(1, pierCount - 1)) * width * 0.6
    addPart(g, new THREE.BoxGeometry(0.085, 0.065, depth * 0.7), m.timber, px, y + 0.042, z, 0.28, { detailLevel: 'fine' })
  }
  // Moored wooden galleys with masts, billowing sails & hull prows
  for (let i = 0; i < shipCount; i++) {
    const sx = x - width * 0.24 + i * 0.34
    const sz = z + depth * 0.22
    addPart(g, new THREE.BoxGeometry(0.24, 0.07, 0.095), m.timber, sx, y + 0.045, sz, 0.68, {
      ry: 0.22 * (i % 2 ? 1 : -1),
      detailLevel: 'fine',
    })
    addPart(g, new THREE.CylinderGeometry(0.008, 0.011, 0.24, 4), m.timber, sx, y + 0.17, sz, 0.72, {
      detailLevel: 'fine',
      noShadow: true,
    })
    addPart(g, new THREE.PlaneGeometry(0.125, 0.135), m.paleMarble, sx + 0.045, y + 0.19, sz, 0.76, {
      isBanner: true,
      detailLevel: 'fine',
      noShadow: true,
    })
  }
}

export function addWeirwoodTree(g, m, x, y, z, scale = 1, stage = 0.56) {
  addPart(g, new THREE.CylinderGeometry(0.038 * scale, 0.066 * scale, 0.32 * scale, 6), m.weirwoodBark, x, y + 0.16 * scale, z, stage)
  addPart(g, new THREE.SphereGeometry(0.18 * scale, 9, 7), m.weirwoodLeaf, x, y + 0.36 * scale, z, stage + 0.12)
  addPart(g, new THREE.SphereGeometry(0.13 * scale, 7, 6), m.weirwoodLeaf, x + 0.11 * scale, y + 0.31 * scale, z - 0.06 * scale, stage + 0.16, {
    detailLevel: 'fine',
  })
}

export function addBannerAndTorch(g, m, x, y, z, houseId) {
  const flagColor = HOUSE_BANNER_COLORS[houseId] || '#c9a84c'
  const flagMat = new THREE.MeshStandardMaterial({ color: flagColor, roughness: 0.72, side: THREE.DoubleSide })
  addPart(g, new THREE.CylinderGeometry(0.013, 0.015, 0.36, 5), m.brassGear, x, y + 0.18, z, 0.78, {
    detailLevel: 'fine',
    noShadow: true,
  })
  addPart(g, new THREE.PlaneGeometry(0.2, 0.12), flagMat, x + 0.1, y + 0.28, z, 0.82, {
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

// Spinning miniature brass armillary / astrolabe clockwork accent (e.g. Oldtown Citadel, Red Keep)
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
