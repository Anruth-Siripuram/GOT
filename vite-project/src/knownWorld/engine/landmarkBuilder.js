// Lazy-Loaded 3D Architectural Landmarks with Procedural PBR Masonry Materials
// & Game of Thrones Opening-Sequence Mechanical Emergence (Brass Foundation Rings,
// Staged Rising Walls, Unfolding Towers, Lowering Drawbridges, Banners, Flickering Torches & Smoke).

import * as THREE from 'three'
import gsap from 'gsap'
import { lonLatToXZ } from '../data/knownWorldGeography'
import { sampleCastleTerraceY, sampleSurfaceY } from './heightmapGenerator'
import { createArchitecturalMaterials } from './terrainMaterials'

const HOUSE_BANNER_COLORS = {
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
}

function addPart(group, geo, mat, x, y, z, stage = 0.2, opts = {}) {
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
  mesh.userData.isSmoke = Boolean(opts.isSmoke)
  mesh.userData.isBanner = Boolean(opts.isBanner)
  mesh.userData.isTorch = Boolean(opts.isTorch)
  mesh.userData.isDrawbridge = Boolean(opts.isDrawbridge)
  group.add(mesh)
  return mesh
}

function addMechanicalBase(g, m, radius = 1.25) {
  // Deep stone foundation skirt embeds cleanly into slopes (zero air gap or terrain bleed)
  addPart(g, new THREE.CylinderGeometry(radius * 1.08, radius * 1.24, 0.56, 16), m.darkStone, 0, -0.22, 0, 0.0)
  // Upper level stone courtyard terrace + engraved brass mechanical turntable ring
  addPart(g, new THREE.CylinderGeometry(radius, radius * 1.08, 0.14, 16), m.granite, 0, 0.07, 0, 0.02)
  addPart(
    g,
    new THREE.TorusGeometry(radius * 1.04, 0.032, 6, 32),
    m.brassGear,
    0,
    0.14,
    0,
    0.05,
    { rx: Math.PI / 2, twist: 0.75, noShadow: true }
  )
}

function addBannerAndTorch(g, m, x, y, z, houseId) {
  const flagColor = HOUSE_BANNER_COLORS[houseId] || '#c9a84c'
  const flagMat = new THREE.MeshStandardMaterial({ color: flagColor, roughness: 0.75, side: THREE.DoubleSide })
  addPart(g, new THREE.CylinderGeometry(0.012, 0.014, 0.34, 5), m.brassGear, x, y + 0.17, z, 0.78, { noShadow: true })
  addPart(g, new THREE.PlaneGeometry(0.18, 0.11), flagMat, x + 0.09, y + 0.27, z, 0.82, { isBanner: true, noShadow: true })
  addPart(g, new THREE.SphereGeometry(0.042, 6, 6), m.torch, x, y + 0.04, z + 0.06, 0.84, { isTorch: true, noShadow: true })
  return flagMat
}

function addSmokeColumn(g, m, x, y, z) {
  for (let i = 0; i < 3; i++) {
    addPart(
      g,
      new THREE.SphereGeometry(0.07 + i * 0.028, 7, 6),
      m.smoke,
      x + (i % 2 ? 0.04 : -0.03),
      y + 0.12 + i * 0.17,
      z,
      0.86,
      { isSmoke: true, noShadow: true }
    )
  }
}

function addHarborShips(g, m, startX, y, z, count = 2) {
  for (let i = 0; i < count; i++) {
    const sx = startX + i * 0.36
    addPart(g, new THREE.BoxGeometry(0.22, 0.07, 0.09), m.timber, sx, y + 0.04, z, 0.72, { ry: 0.25 * (i % 2 ? 1 : -1) })
    addPart(g, new THREE.CylinderGeometry(0.008, 0.01, 0.24, 4), m.timber, sx, y + 0.16, z, 0.76, { noShadow: true })
    addPart(g, new THREE.PlaneGeometry(0.12, 0.13), m.paleMarble, sx + 0.04, y + 0.18, z, 0.78, { isBanner: true, noShadow: true })
  }
}

function buildDetailedArchitecture(loc, m, extraMaterials) {
  const g = new THREE.Group()
  const type = loc.archetype

  switch (type) {
    case 'winterfell': {
      addMechanicalBase(g, m, 1.44)
      // Outer granite curtain walls forming genuine open courtyard
      addPart(g, new THREE.BoxGeometry(1.86, 0.28, 0.12), m.granite, 0, 0.23, -0.88, 0.14)
      addPart(g, new THREE.BoxGeometry(1.86, 0.28, 0.12), m.granite, 0, 0.23, 0.88, 0.14)
      addPart(g, new THREE.BoxGeometry(0.12, 0.28, 1.76), m.granite, -0.88, 0.23, 0, 0.16)
      addPart(g, new THREE.BoxGeometry(0.12, 0.28, 1.76), m.granite, 0.88, 0.23, 0, 0.16)
      // Inner taller curtain wall
      addPart(g, new THREE.BoxGeometry(1.24, 0.36, 0.1), m.darkStone, 0, 0.27, -0.58, 0.24)
      addPart(g, new THREE.BoxGeometry(1.24, 0.36, 0.1), m.darkStone, 0, 0.27, 0.58, 0.24)
      addPart(g, new THREE.BoxGeometry(0.1, 0.36, 1.16), m.darkStone, -0.58, 0.27, 0, 0.26)
      addPart(g, new THREE.BoxGeometry(0.1, 0.36, 1.16), m.darkStone, 0.58, 0.27, 0, 0.26)
      // Gatehouse + lowering timber drawbridge
      addPart(g, new THREE.BoxGeometry(0.4, 0.42, 0.24), m.darkStone, 0, 0.3, 0.9, 0.3)
      addPart(g, new THREE.BoxGeometry(0.24, 0.04, 0.34), m.timber, 0, 0.15, 1.12, 0.62, { isDrawbridge: true })
      // 4 outer corner watchtowers unfolding mechanically
      ;[[-0.88, -0.88], [0.88, -0.88], [-0.88, 0.88], [0.88, 0.88]].forEach(([cx, cz], i) => {
        addPart(g, new THREE.CylinderGeometry(0.15, 0.17, 0.56, 8), m.granite, cx, 0.36, cz, 0.34 + i * 0.04, { twist: 0.9 })
        addPart(g, new THREE.ConeGeometry(0.18, 0.22, 8), m.snow, cx, 0.72, cz, 0.54)
      })
      // Great Keep, Great Hall & Bell Tower + Broken Tower
      addPart(g, new THREE.BoxGeometry(0.48, 0.72, 0.56), m.granite, -0.2, 0.46, -0.06, 0.46)
      addPart(g, new THREE.ConeGeometry(0.4, 0.26, 4), m.snow, -0.2, 0.94, -0.06, 0.62, { ry: Math.PI / 4 })
      addPart(g, new THREE.BoxGeometry(0.54, 0.36, 0.28), m.darkStone, -0.22, 0.28, 0.38, 0.42)
      addPart(g, new THREE.CylinderGeometry(0.16, 0.19, 0.92, 10), m.darkStone, 0.24, 0.54, 0.18, 0.56, { twist: -0.8 })
      addPart(g, new THREE.ConeGeometry(0.19, 0.24, 10), m.roofSlate, 0.24, 1.11, 0.18, 0.7)
      // Broken Tower
      addPart(g, new THREE.CylinderGeometry(0.11, 0.14, 0.64, 8), m.darkStone, -0.44, 0.42, 0.36, 0.54, { rz: 0.09 })
      // Glass Gardens heated by hot springs
      addPart(g, new THREE.BoxGeometry(0.36, 0.18, 0.24), m.glass, -0.68, 0.2, -0.34, 0.58)
      // Godswood Crimson Weirwood Grove inside courtyard
      addPart(g, new THREE.CylinderGeometry(0.26, 0.3, 0.06, 10), m.greenery, 0.32, 0.14, -0.3, 0.48)
      addPart(g, new THREE.CylinderGeometry(0.04, 0.065, 0.28, 6), m.weirwoodBark, 0.32, 0.28, -0.3, 0.62)
      addPart(g, new THREE.SphereGeometry(0.19, 9, 7), m.weirwoodLeaf, 0.32, 0.49, -0.3, 0.74)
      extraMaterials.push(addBannerAndTorch(g, m, -0.2, 1.05, -0.06, 'stark'))
      addSmokeColumn(g, m, -0.26, 0.94, -0.12)
      break
    }

    case 'kings-landing': {
      addMechanicalBase(g, m, 1.62)
      // Blackwater Bay harbor water, timber docks & moored royal galleys
      addPart(g, new THREE.BoxGeometry(1.65, 0.08, 0.42), m.water, 0.3, 0.13, 1.14, 0.06)
      addPart(g, new THREE.BoxGeometry(1.24, 0.14, 0.16), m.sandstone, 0.2, 0.18, 0.94, 0.14)
      addPart(g, new THREE.BoxGeometry(0.1, 0.06, 0.34), m.timber, -0.15, 0.17, 1.12, 0.28)
      addPart(g, new THREE.BoxGeometry(0.1, 0.06, 0.34), m.timber, 0.55, 0.17, 1.12, 0.28)
      addHarborShips(g, m, 0.05, 0.16, 1.24, 3)
      // Outer walled metropolis perimeter
      addPart(g, new THREE.CylinderGeometry(1.42, 1.5, 0.26, 12), m.sandstone, 0, 0.21, 0, 0.14)
      // Dense tiered city districts & Flea Bottom alleys
      const blocks = [
        [-0.64, 0.36, 0.42, 0.36, 0.24, 0.34],
        [-0.16, 0.39, 0.5, 0.46, 0.26, 0.32],
        [-0.58, 0.37, -0.26, 0.38, 0.24, 0.38],
        [0.06, 0.38, -0.46, 0.44, 0.26, 0.32],
        [-0.16, 0.36, 0.04, 0.36, 0.22, 0.34],
        [0.24, 0.36, 0.44, 0.32, 0.22, 0.3],
      ]
      blocks.forEach(([dx, dy, dz, sx, sy, sz], i) => {
        addPart(g, new THREE.BoxGeometry(sx, sy, sz), i % 2 ? m.terracotta : m.sandstone, dx, dy, dz, 0.24 + i * 0.04)
      })
      // Great Sept of Baelor on Visenya's Hill (white marble 7-sided dome + gilded spires)
      addPart(g, new THREE.CylinderGeometry(0.25, 0.3, 0.3, 7), m.paleMarble, -0.5, 0.46, 0.1, 0.44, { twist: 0.7 })
      addPart(g, new THREE.SphereGeometry(0.25, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), m.goldStone, -0.5, 0.61, 0.1, 0.58)
      // Dragonpit domed ruins on Rhaenys's Hill (north-west)
      addPart(g, new THREE.CylinderGeometry(0.28, 0.34, 0.22, 10), m.darkStone, -0.22, 0.42, -0.62, 0.42)
      addPart(g, new THREE.TorusGeometry(0.26, 0.05, 6, 14), m.obsidian, -0.22, 0.52, -0.62, 0.56, { rx: Math.PI / 2 })
      // Red Keep atop Aegon's High Hill overlooking the Bay
      addPart(g, new THREE.CylinderGeometry(0.46, 0.6, 0.38, 8), m.redStone, 0.64, 0.36, -0.06, 0.38)
      addPart(g, new THREE.BoxGeometry(0.46, 0.58, 0.42), m.redStone, 0.64, 0.72, -0.06, 0.52)
      ;[[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]].forEach(([tx, tz]) => {
        addPart(g, new THREE.CylinderGeometry(0.068, 0.085, 0.84, 8), m.redStone, 0.64 + tx, 0.82, -0.06 + tz, 0.64, { twist: 0.6 })
      })
      extraMaterials.push(addBannerAndTorch(g, m, 0.64, 1.22, -0.06, 'lannister'))
      addSmokeColumn(g, m, -0.14, 0.54, 0.48)
      break
    }

    case 'red-keep': {
      addMechanicalBase(g, m, 1.28)
      addPart(g, new THREE.CylinderGeometry(0.92, 1.06, 0.38, 8), m.redStone, 0, 0.28, 0, 0.12)
      addPart(g, new THREE.BoxGeometry(0.76, 0.7, 0.72), m.redStone, 0, 0.66, 0, 0.34)
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2
        addPart(g, new THREE.CylinderGeometry(0.095, 0.115, 0.96, 8), m.redStone, Math.cos(a) * 0.6, 0.74, Math.sin(a) * 0.6, 0.44 + i * 0.04, { twist: 0.8 })
        addPart(g, new THREE.ConeGeometry(0.115, 0.22, 8), m.roofSlate, Math.cos(a) * 0.6, 1.32, Math.sin(a) * 0.6, 0.68)
      }
      addPart(g, new THREE.CylinderGeometry(0.15, 0.18, 1.2, 8), m.redStone, 0, 1.0, 0, 0.62)
      extraMaterials.push(addBannerAndTorch(g, m, 0, 1.6, 0, 'targaryen'))
      break
    }

    case 'dragonstone': {
      addMechanicalBase(g, m, 1.34)
      addPart(g, new THREE.ConeGeometry(1.22, 0.82, 7), m.obsidian, 0, 0.44, 0, 0.08)
      addPart(g, new THREE.BoxGeometry(0.98, 0.11, 0.16), m.darkStone, -0.84, 0.38, 0.32, 0.26, { ry: 0.38, rz: 0.26 })
      addPart(g, new THREE.CylinderGeometry(0.3, 0.4, 0.78, 8), m.obsidian, 0, 0.84, 0, 0.38, { twist: 0.6 })
      ;[[-0.38, -0.22, 0.86], [0.38, -0.18, 0.94], [0.1, 0.36, 0.76], [-0.22, 0.3, 0.8]].forEach(([sx, sz, sh], idx) => {
        addPart(g, new THREE.ConeGeometry(0.115, sh, 6), m.obsidian, sx, 0.72 + sh * 0.36, sz, 0.5 + idx * 0.06, { twist: -0.7 })
      })
      addPart(g, new THREE.SphereGeometry(0.12, 8, 6), m.lava, 0.28, 0.46, 0.44, 0.72, { isTorch: true, noShadow: true })
      extraMaterials.push(addBannerAndTorch(g, m, 0, 1.24, 0, 'targaryen'))
      addSmokeColumn(g, m, 0.28, 0.52, 0.44)
      break
    }

    case 'harrenhal': {
      addMechanicalBase(g, m, 1.54)
      addPart(g, new THREE.BoxGeometry(2.14, 0.36, 0.14), m.obsidian, 0, 0.27, -0.88, 0.12)
      addPart(g, new THREE.BoxGeometry(2.14, 0.36, 0.14), m.obsidian, 0, 0.27, 0.88, 0.12)
      addPart(g, new THREE.BoxGeometry(0.14, 0.36, 1.76), m.obsidian, -1.02, 0.27, 0, 0.16)
      addPart(g, new THREE.BoxGeometry(0.14, 0.36, 1.76), m.obsidian, 1.02, 0.27, 0, 0.16)
      ;[
        [-0.64, -0.44, 1.32, 0.11, 0.14],
        [0.62, -0.42, 1.12, -0.12, 0.09],
        [-0.14, 0.16, 1.56, 0.08, -0.11],
        [0.42, 0.44, 0.98, -0.09, -0.13],
        [-0.68, 0.46, 0.9, 0.13, 0.07],
      ].forEach(([tx, tz, th, rx, rz], idx) => {
        addPart(g, new THREE.CylinderGeometry(0.11, 0.21, th, 7), m.obsidian, tx, th * 0.5 + 0.14, tz, 0.28 + idx * 0.09, { rx, rz })
      })
      addPart(g, new THREE.SphereGeometry(0.08, 6, 6), m.lava, -0.14, 0.32, 0.16, 0.72, { isTorch: true, noShadow: true })
      addSmokeColumn(g, m, -0.14, 0.82, 0.16)
      break
    }

    case 'eyrie': {
      addMechanicalBase(g, m, 1.24)
      addPart(g, new THREE.ConeGeometry(1.12, 1.58, 6), m.granite, 0, 0.8, 0, 0.08)
      addPart(g, new THREE.ConeGeometry(0.72, 0.54, 6), m.snow, 0, 1.32, 0, 0.24)
      addPart(g, new THREE.CylinderGeometry(0.35, 0.42, 0.38, 8), m.paleMarble, 0, 1.6, 0, 0.4)
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2
        addPart(g, new THREE.CylinderGeometry(0.052, 0.068, 0.72, 7), m.paleMarble, Math.cos(a) * 0.26, 1.92, Math.sin(a) * 0.26, 0.54, { twist: 0.7 })
        addPart(g, new THREE.ConeGeometry(0.076, 0.22, 7), m.roofSlate, Math.cos(a) * 0.26, 2.36, Math.sin(a) * 0.26, 0.7)
      }
      addPart(g, new THREE.CylinderGeometry(0.075, 0.09, 0.92, 8), m.paleMarble, 0, 2.06, 0, 0.64)
      extraMaterials.push(addBannerAndTorch(g, m, 0, 2.52, 0, 'arryn'))
      break
    }

    case 'pyke': {
      addMechanicalBase(g, m, 1.28)
      addPart(g, new THREE.CylinderGeometry(1.22, 1.26, 0.06, 12), m.water, 0, 0.13, 0, 0.04)
      addPart(g, new THREE.ConeGeometry(0.46, 0.88, 6), m.obsidian, -0.54, 0.45, 0.1, 0.12)
      addPart(g, new THREE.ConeGeometry(0.4, 0.78, 6), m.obsidian, 0.48, 0.41, -0.14, 0.16)
      addPart(g, new THREE.ConeGeometry(0.34, 0.68, 6), m.obsidian, 0.08, 0.35, 0.5, 0.2)
      addPart(g, new THREE.BoxGeometry(0.36, 0.5, 0.36), m.darkStone, -0.54, 0.96, 0.1, 0.42)
      addPart(g, new THREE.CylinderGeometry(0.15, 0.18, 0.56, 7), m.darkStone, 0.48, 0.88, -0.14, 0.48)
      addPart(g, new THREE.BoxGeometry(0.25, 0.36, 0.25), m.darkStone, 0.08, 0.74, 0.5, 0.52)
      addPart(g, new THREE.BoxGeometry(1.04, 0.05, 0.08), m.timber, -0.02, 0.84, -0.02, 0.64, { ry: 0.24 })
      addPart(g, new THREE.BoxGeometry(0.78, 0.05, 0.08), m.timber, -0.22, 0.76, 0.3, 0.68, { ry: -0.62 })
      extraMaterials.push(addBannerAndTorch(g, m, -0.54, 1.22, 0.1, 'greyjoy'))
      break
    }

    case 'braavos': {
      addMechanicalBase(g, m, 1.48)
      addPart(g, new THREE.CylinderGeometry(1.36, 1.42, 0.08, 16), m.water, 0, 0.14, 0, 0.06)
      // Canal island districts + arched bridges + moored Braavosi galleys
      addPart(g, new THREE.BoxGeometry(0.58, 0.28, 0.52), m.darkStone, -0.58, 0.28, 0.34, 0.22)
      addPart(g, new THREE.BoxGeometry(0.54, 0.26, 0.5), m.granite, 0.58, 0.27, 0.36, 0.26)
      addPart(g, new THREE.BoxGeometry(0.42, 0.24, 0.36), m.paleMarble, 0.58, 0.44, 0.36, 0.42)
      addPart(g, new THREE.BoxGeometry(0.58, 0.08, 0.12), m.paleMarble, 0, 0.27, 0.36, 0.36)
      addPart(g, new THREE.BoxGeometry(0.12, 0.08, 0.54), m.paleMarble, -0.54, 0.26, -0.14, 0.38)
      addHarborShips(g, m, -0.2, 0.16, 0.88, 2)
      // Colossal Bronze Titan of Braavos straddling the harbor mouth
      addPart(g, new THREE.CylinderGeometry(0.14, 0.18, 0.94, 8), m.bronze, -0.3, 0.54, -0.24, 0.36, { rz: -0.18 })
      addPart(g, new THREE.CylinderGeometry(0.14, 0.18, 0.94, 8), m.bronze, 0.3, 0.54, -0.24, 0.36, { rz: 0.18 })
      addPart(g, new THREE.BoxGeometry(0.56, 0.62, 0.34), m.bronze, 0, 1.16, -0.24, 0.54)
      addPart(g, new THREE.SphereGeometry(0.18, 10, 8), m.bronze, 0, 1.62, -0.24, 0.66)
      addPart(g, new THREE.BoxGeometry(0.08, 0.72, 0.06), m.goldStone, 0.44, 1.48, -0.16, 0.74, { rz: -0.34 })
      addPart(g, new THREE.SphereGeometry(0.052, 6, 6), m.beacon, 0, 1.64, -0.06, 0.8, { isTorch: true, noShadow: true })
      break
    }

    case 'hightower':
    case 'oldtown': {
      addMechanicalBase(g, m, 1.48)
      addPart(g, new THREE.CylinderGeometry(1.36, 1.4, 0.08, 14), m.water, 0.25, 0.13, 0.35, 0.05)
      addHarborShips(g, m, 0.45, 0.16, 0.82, 2)
      // Fused black stone base + 800-ft stepped white marble Hightower + beacon
      addPart(g, new THREE.BoxGeometry(0.86, 0.26, 0.86), m.obsidian, 0.16, 0.22, -0.08, 0.12)
      addPart(g, new THREE.BoxGeometry(0.64, 0.5, 0.64), m.paleMarble, 0.16, 0.56, -0.08, 0.26)
      addPart(g, new THREE.BoxGeometry(0.46, 0.48, 0.46), m.paleMarble, 0.16, 1.04, -0.08, 0.42, { twist: 0.4 })
      addPart(g, new THREE.BoxGeometry(0.3, 0.46, 0.3), m.paleMarble, 0.16, 1.5, -0.08, 0.56, { twist: -0.4 })
      addPart(g, new THREE.CylinderGeometry(0.14, 0.17, 0.34, 8), m.paleMarble, 0.16, 1.88, -0.08, 0.68)
      addPart(g, new THREE.SphereGeometry(0.13, 10, 8), m.beacon, 0.16, 2.12, -0.08, 0.78, { isTorch: true, noShadow: true })
      // Citadel library domes & Starry Sept flanking harbor
      addPart(g, new THREE.CylinderGeometry(0.28, 0.32, 0.26, 8), m.sandstone, -0.76, 0.25, 0.32, 0.34)
      addPart(g, new THREE.SphereGeometry(0.26, 10, 8), m.terracotta, -0.76, 0.4, 0.32, 0.48)
      addPart(g, new THREE.BoxGeometry(0.42, 0.28, 0.34), m.paleMarble, -0.68, 0.26, -0.34, 0.38)
      extraMaterials.push(addBannerAndTorch(g, m, -0.76, 0.62, 0.32, 'hightower'))
      break
    }

    case 'citadel': {
      addMechanicalBase(g, m, 1.32)
      addPart(g, new THREE.BoxGeometry(1.4, 0.24, 1.12), m.sandstone, 0, 0.22, 0, 0.14)
      addPart(g, new THREE.CylinderGeometry(0.38, 0.42, 0.42, 10), m.paleMarble, 0, 0.48, 0, 0.34)
      addPart(g, new THREE.SphereGeometry(0.38, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), m.terracotta, 0, 0.7, 0, 0.52)
      // Ravenry & Seneschal Towers
      addPart(g, new THREE.CylinderGeometry(0.14, 0.16, 0.92, 8), m.granite, -0.56, 0.58, -0.24, 0.44, { twist: 0.6 })
      addPart(g, new THREE.CylinderGeometry(0.12, 0.15, 0.86, 8), m.paleMarble, 0.56, 0.56, 0.22, 0.5, { twist: -0.6 })
      addPart(g, new THREE.SphereGeometry(0.08, 8, 8), m.beacon, 0.56, 1.04, 0.22, 0.72, { isTorch: true, noShadow: true })
      extraMaterials.push(addBannerAndTorch(g, m, -0.56, 1.06, -0.24, 'hightower'))
      break
    }

    case 'volantis': {
      addMechanicalBase(g, m, 1.46)
      // Mouth of the Great Rhoyne & the monumental Long Bridge spanning the water
      addPart(g, new THREE.BoxGeometry(0.46, 0.08, 1.75), m.water, 0, 0.14, 0, 0.06)
      addPart(g, new THREE.BoxGeometry(1.45, 0.22, 0.26), m.sandstone, 0, 0.28, 0.1, 0.24)
      addPart(g, new THREE.BoxGeometry(1.36, 0.12, 0.22), m.terracotta, 0, 0.44, 0.1, 0.38)
      // Old Volantis behind the Fused Black Walls (east bank)
      addPart(g, new THREE.BoxGeometry(0.68, 0.36, 1.04), m.obsidian, 0.64, 0.3, -0.06, 0.28)
      // Great Temple of the Lord of Light (red pillars & flaming brazier)
      addPart(g, new THREE.CylinderGeometry(0.24, 0.32, 0.58, 8), m.redStone, 0.64, 0.68, -0.06, 0.52)
      addPart(g, new THREE.SphereGeometry(0.14, 8, 8), m.lava, 0.64, 1.06, -0.06, 0.74, { isTorch: true, noShadow: true })
      // Western Merchant Quarter
      addPart(g, new THREE.BoxGeometry(0.56, 0.28, 0.9), m.sandstone, -0.66, 0.26, 0, 0.32)
      addSmokeColumn(g, m, 0.64, 1.1, -0.06)
      break
    }

    case 'pentos': {
      addMechanicalBase(g, m, 1.32)
      addPart(g, new THREE.BoxGeometry(1.34, 0.26, 1.12), m.sandstone, 0, 0.22, 0, 0.12)
      // Distinctive square brick towers of Pentos
      ;[[-0.46, -0.36, 0.88], [0.46, -0.32, 0.96], [-0.42, 0.38, 0.76], [0.48, 0.34, 0.82]].forEach(([tx, tz, th], i) => {
        addPart(g, new THREE.BoxGeometry(0.22, th, 0.22), m.redStone, tx, th * 0.5 + 0.22, tz, 0.3 + i * 0.08)
        addPart(g, new THREE.ConeGeometry(0.18, 0.16, 4), m.terracotta, tx, th + 0.3, tz, 0.56, { ry: Math.PI / 4 })
      })
      addPart(g, new THREE.BoxGeometry(0.52, 0.44, 0.48), m.paleMarble, 0, 0.52, 0, 0.42)
      addPart(g, new THREE.SphereGeometry(0.22, 10, 8), m.goldStone, 0, 0.8, 0, 0.62)
      addHarborShips(g, m, -0.2, 0.16, 0.82, 2)
      break
    }

    case 'valyria': {
      addMechanicalBase(g, m, 1.5)
      addPart(g, new THREE.CylinderGeometry(1.22, 1.36, 0.14, 9), m.obsidian, 0, 0.14, 0, 0.06)
      addPart(g, new THREE.CylinderGeometry(0.36, 0.42, 0.09, 8), m.lava, 0, 0.22, 0, 0.18, { isTorch: true, noShadow: true })
      ;[[-0.58, -0.36, 1.08, 0.18], [0.56, -0.3, 1.24, -0.16], [0.14, 0.52, 0.86, 0.22], [-0.42, 0.46, 0.92, -0.14]].forEach(([rx, rz, rh, tilt], idx) => {
        addPart(g, new THREE.ConeGeometry(0.16, rh, 6), m.obsidian, rx, rh * 0.44 + 0.14, rz, 0.3 + idx * 0.1, { rx: tilt, rz: -tilt * 0.6 })
      })
      addPart(g, new THREE.SphereGeometry(0.15, 8, 6), m.lava, 0.32, 0.32, 0.18, 0.66, { isTorch: true, noShadow: true })
      addSmokeColumn(g, m, 0.0, 0.38, 0.0)
      break
    }

    case 'wall': {
      addPart(g, new THREE.BoxGeometry(5.6, 1.14, 0.44), m.ice, 0, 0.36, 0, 0.08)
      addPart(g, new THREE.BoxGeometry(5.55, 0.1, 0.48), m.snow, 0, 0.94, 0, 0.28)
      for (let i = -2.2; i <= 2.2; i += 0.88) {
        addPart(g, new THREE.BoxGeometry(0.28, 1.06, 0.58), m.ice, i, 0.32, 0.08, 0.4)
      }
      break
    }

    case 'castle-black': {
      addMechanicalBase(g, m, 1.26)
      addPart(g, new THREE.BoxGeometry(2.6, 0.94, 0.36), m.ice, 0, 0.5, -0.46, 0.08)
      addPart(g, new THREE.BoxGeometry(0.22, 0.92, 0.14), m.timber, 0, 0.5, -0.22, 0.28)
      addPart(g, new THREE.CylinderGeometry(0.15, 0.18, 0.64, 8), m.darkStone, -0.48, 0.38, 0.26, 0.4)
      addPart(g, new THREE.BoxGeometry(0.56, 0.28, 0.4), m.granite, 0.28, 0.22, 0.32, 0.5)
      extraMaterials.push(addBannerAndTorch(g, m, -0.48, 0.72, 0.26, 'nights-watch'))
      addSmokeColumn(g, m, 0.28, 0.42, 0.32)
      break
    }

    case 'casterly-rock': {
      addMechanicalBase(g, m, 1.32)
      addPart(g, new THREE.DodecahedronGeometry(0.96, 1), m.sandstone, 0, 0.6, 0, 0.08)
      addPart(g, new THREE.BoxGeometry(0.84, 0.44, 0.76), m.goldStone, 0, 1.24, 0, 0.36)
      addPart(g, new THREE.CylinderGeometry(0.15, 0.18, 0.7, 8), m.goldStone, -0.32, 1.52, -0.18, 0.52)
      addPart(g, new THREE.CylinderGeometry(0.14, 0.17, 0.62, 8), m.goldStone, 0.32, 1.46, 0.16, 0.62)
      addPart(g, new THREE.BoxGeometry(0.3, 0.12, 0.12), m.beacon, 0, 0.7, 0.86, 0.74, { isTorch: true, noShadow: true })
      extraMaterials.push(addBannerAndTorch(g, m, -0.32, 1.88, -0.18, 'lannister'))
      break
    }

    case 'highgarden': {
      addMechanicalBase(g, m, 1.36)
      addPart(g, new THREE.CylinderGeometry(1.12, 1.22, 0.2, 12), m.paleMarble, 0, 0.18, 0, 0.1)
      addPart(g, new THREE.CylinderGeometry(0.98, 0.98, 0.22, 12), m.greenery, 0, 0.22, 0, 0.2)
      addPart(g, new THREE.CylinderGeometry(0.7, 0.76, 0.36, 12), m.paleMarble, 0, 0.4, 0, 0.34)
      addPart(g, new THREE.CylinderGeometry(0.34, 0.4, 0.76, 10), m.paleMarble, 0, 0.72, 0, 0.52)
      addPart(g, new THREE.ConeGeometry(0.24, 0.4, 10), m.goldStone, 0, 1.28, 0, 0.68)
      extraMaterials.push(addBannerAndTorch(g, m, 0, 1.48, 0, 'tyrell'))
      break
    }

    case 'storms-end': {
      addMechanicalBase(g, m, 1.28)
      addPart(g, new THREE.CylinderGeometry(0.88, 0.98, 0.46, 16), m.granite, 0, 0.32, 0, 0.12)
      addPart(g, new THREE.CylinderGeometry(0.48, 0.54, 1.08, 16), m.darkStone, 0, 0.76, 0, 0.38)
      addPart(g, new THREE.CylinderGeometry(0.52, 0.52, 0.12, 16), m.granite, 0, 1.32, 0, 0.6)
      extraMaterials.push(addBannerAndTorch(g, m, 0, 1.38, 0, 'baratheon'))
      break
    }

    case 'riverrun': {
      addMechanicalBase(g, m, 1.28)
      addPart(g, new THREE.CylinderGeometry(1.12, 1.18, 0.08, 3), m.water, 0, 0.14, 0, 0.06)
      addPart(g, new THREE.CylinderGeometry(0.78, 0.86, 0.42, 3), m.redStone, 0, 0.35, 0, 0.24)
      addPart(g, new THREE.BoxGeometry(0.44, 0.7, 0.44), m.redStone, 0, 0.72, 0, 0.48)
      extraMaterials.push(addBannerAndTorch(g, m, 0, 1.08, 0, 'tully'))
      break
    }

    case 'twins': {
      addMechanicalBase(g, m, 1.32)
      addPart(g, new THREE.BoxGeometry(0.4, 0.08, 1.65), m.water, 0, 0.14, 0, 0.06)
      addPart(g, new THREE.BoxGeometry(1.56, 0.24, 0.3), m.granite, 0, 0.34, 0, 0.26)
      addPart(g, new THREE.BoxGeometry(0.48, 0.82, 0.56), m.darkStone, -0.76, 0.5, 0, 0.4)
      addPart(g, new THREE.BoxGeometry(0.48, 0.82, 0.56), m.darkStone, 0.76, 0.5, 0, 0.4)
      addPart(g, new THREE.CylinderGeometry(0.15, 0.17, 0.6, 8), m.granite, 0, 0.64, 0, 0.6)
      extraMaterials.push(addBannerAndTorch(g, m, -0.76, 0.92, 0, 'frey'))
      break
    }

    case 'sunspear': {
      addMechanicalBase(g, m, 1.28)
      addPart(g, new THREE.BoxGeometry(1.36, 0.34, 1.12), m.sandstone, 0, 0.25, 0, 0.12)
      addPart(g, new THREE.CylinderGeometry(0.3, 0.34, 0.56, 10), m.sandstone, -0.28, 0.56, 0, 0.36)
      addPart(g, new THREE.SphereGeometry(0.3, 10, 8), m.goldStone, -0.28, 0.88, 0, 0.54)
      addPart(g, new THREE.CylinderGeometry(0.095, 0.16, 1.24, 8), m.sandstone, 0.38, 0.8, -0.1, 0.5)
      addPart(g, new THREE.ConeGeometry(0.1, 0.36, 8), m.goldStone, 0.38, 1.58, -0.1, 0.72)
      extraMaterials.push(addBannerAndTorch(g, m, -0.28, 1.18, 0, 'martell'))
      break
    }

    case 'meereen':
    case 'astapor':
    case 'yunkai': {
      const s = type === 'meereen' ? 1.48 : 1.16
      const brickA = type === 'astapor' ? m.redStone : type === 'yunkai' ? m.goldStone : m.sandstone
      const brickB = type === 'astapor' ? m.terracotta : type === 'yunkai' ? m.sandstone : m.redStone
      addMechanicalBase(g, m, 1.12 * s)
      addPart(g, new THREE.BoxGeometry(1.12 * s, 0.22, 1.12 * s), brickA, 0, 0.2, 0, 0.1)
      addPart(g, new THREE.BoxGeometry(0.88 * s, 0.22, 0.88 * s), brickB, 0, 0.42, 0, 0.25)
      addPart(g, new THREE.BoxGeometry(0.66 * s, 0.22, 0.66 * s), brickA, 0, 0.64, 0, 0.4)
      addPart(g, new THREE.BoxGeometry(0.44 * s, 0.22, 0.44 * s), brickB, 0, 0.86, 0, 0.55)
      addPart(g, new THREE.BoxGeometry(0.24 * s, 0.2, 0.24 * s), m.goldStone, 0, 1.06, 0, 0.68)
      addPart(g, new THREE.ConeGeometry(0.12 * s, 0.26, 4), m.bronze, 0, 1.3, 0, 0.78)
      break
    }

    case 'qarth': {
      addMechanicalBase(g, m, 1.34)
      addPart(g, new THREE.TorusGeometry(0.96, 0.1, 6, 22), m.redStone, 0, 0.2, 0, 0.12, { rx: Math.PI / 2, twist: 0.6 })
      addPart(g, new THREE.TorusGeometry(0.66, 0.09, 6, 20), m.granite, 0, 0.3, 0, 0.3, { rx: Math.PI / 2, twist: -0.6 })
      addPart(g, new THREE.TorusGeometry(0.38, 0.085, 6, 18), m.obsidian, 0, 0.4, 0, 0.46, { rx: Math.PI / 2, twist: 0.6 })
      addPart(g, new THREE.CylinderGeometry(0.12, 0.17, 0.98, 7), m.obsidian, 0, 0.64, 0, 0.64)
      addPart(g, new THREE.SphereGeometry(0.22, 8, 8), m.goldStone, -0.34, 0.42, 0.28, 0.56)
      break
    }

    case 'vaes-dothrak': {
      addMechanicalBase(g, m, 1.24)
      addPart(g, new THREE.TorusGeometry(0.7, 0.11, 8, 22, Math.PI), m.bronze, 0, 0.24, 0, 0.24)
      addPart(g, new THREE.CylinderGeometry(0.15, 0.23, 0.56, 7), m.bronze, -0.7, 0.36, 0, 0.14)
      addPart(g, new THREE.CylinderGeometry(0.15, 0.23, 0.56, 7), m.bronze, 0.7, 0.36, 0, 0.14)
      addPart(g, new THREE.ConeGeometry(0.26, 0.28, 7), m.sandstone, -0.36, 0.22, 0.56, 0.46)
      addPart(g, new THREE.ConeGeometry(0.28, 0.3, 7), m.sandstone, 0.36, 0.23, 0.52, 0.54)
      break
    }

    case 'five-forts': {
      for (let i = -2; i <= 2; i++) {
        addPart(g, new THREE.BoxGeometry(0.42, 1.28, 0.42), m.obsidian, i * 0.6, 0.44, Math.abs(i) * 0.1, 0.16 + Math.abs(i) * 0.12)
      }
      break
    }

    case 'asshai': {
      addMechanicalBase(g, m, 1.42)
      addPart(g, new THREE.BoxGeometry(1.56, 0.24, 1.4), m.obsidian, 0, 0.2, 0, 0.1)
      ;[[-0.48, -0.34, 1.08], [0.44, -0.38, 0.94], [0, 0.06, 1.38], [-0.38, 0.42, 0.88], [0.52, 0.34, 0.98]].forEach(([sx, sz, sh], idx) => {
        addPart(g, new THREE.ConeGeometry(0.15, sh, 5), m.obsidian, sx, sh * 0.5 + 0.2, sz, 0.28 + idx * 0.09)
      })
      addPart(g, new THREE.SphereGeometry(0.12, 8, 8), m.shadowGlow, 0, 1.6, 0.06, 0.74, { isTorch: true, noShadow: true })
      addSmokeColumn(g, m, 0, 1.38, 0.06)
      break
    }

    case 'isle-of-faces': {
      addMechanicalBase(g, m, 1.2)
      addPart(g, new THREE.CylinderGeometry(1.14, 1.2, 0.08, 16), m.water, 0, 0.14, 0, 0.06)
      addPart(g, new THREE.CylinderGeometry(0.6, 0.7, 0.18, 12), m.greenery, 0, 0.22, 0, 0.2)
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2
        const r = i === 0 ? 0 : 0.34
        addPart(g, new THREE.CylinderGeometry(0.04, 0.058, 0.34, 6), m.weirwoodBark, Math.cos(a) * r, 0.4, Math.sin(a) * r, 0.42)
        addPart(g, new THREE.SphereGeometry(0.17, 8, 7), m.weirwoodLeaf, Math.cos(a) * r, 0.64, Math.sin(a) * r, 0.6)
      }
      break
    }

    case 'tower-of-joy': {
      addMechanicalBase(g, m, 0.96)
      addPart(g, new THREE.CylinderGeometry(0.54, 0.66, 0.24, 8), m.sandstone, 0, 0.2, 0, 0.14)
      addPart(g, new THREE.CylinderGeometry(0.21, 0.24, 1.14, 10), m.sandstone, 0, 0.8, 0, 0.42, { twist: 0.7 })
      break
    }

    case 'always-winter': {
      addMechanicalBase(g, m, 1.22)
      addPart(g, new THREE.CylinderGeometry(0.92, 1.08, 0.18, 8), m.snow, 0, 0.18, 0, 0.1)
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2
        addPart(g, new THREE.ConeGeometry(0.12, 0.8, 5), m.ice, Math.cos(a) * 0.6, 0.54, Math.sin(a) * 0.6, 0.32 + i * 0.06)
      }
      addPart(g, new THREE.ConeGeometry(0.24, 1.24, 6), m.ice, 0, 0.76, 0, 0.58)
      break
    }

    case 'dreadfort': {
      addMechanicalBase(g, m, 1.18)
      addPart(g, new THREE.CylinderGeometry(0.76, 0.88, 0.44, 3), m.darkStone, 0, 0.3, 0, 0.14)
      addPart(g, new THREE.ConeGeometry(0.21, 0.96, 4), m.obsidian, 0, 0.86, 0, 0.44)
      extraMaterials.push(addBannerAndTorch(g, m, 0, 1.34, 0, 'bolton'))
      break
    }

    case 'northern-keep': {
      addMechanicalBase(g, m, 1.14)
      addPart(g, new THREE.BoxGeometry(1.16, 0.28, 1.06), m.granite, 0, 0.22, 0, 0.14)
      addPart(g, new THREE.BoxGeometry(0.54, 0.66, 0.54), m.darkStone, 0, 0.56, 0, 0.36)
      addPart(g, new THREE.ConeGeometry(0.42, 0.28, 4), m.snow, 0, 1.02, 0, 0.58, { ry: Math.PI / 4 })
      addPart(g, new THREE.CylinderGeometry(0.12, 0.14, 0.62, 7), m.granite, -0.48, 0.42, -0.42, 0.44)
      addPart(g, new THREE.CylinderGeometry(0.12, 0.14, 0.62, 7), m.granite, 0.48, 0.42, 0.42, 0.5)
      extraMaterials.push(addBannerAndTorch(g, m, 0, 1.18, 0, loc.houseId || 'stark'))
      addSmokeColumn(g, m, -0.1, 0.92, 0)
      break
    }

    case 'port-fortress': {
      addMechanicalBase(g, m, 1.24)
      addPart(g, new THREE.BoxGeometry(1.4, 0.08, 0.4), m.water, 0.1, 0.13, 0.84, 0.06)
      addHarborShips(g, m, -0.2, 0.16, 0.92, 2)
      addPart(g, new THREE.BoxGeometry(1.18, 0.28, 0.86), m.granite, 0, 0.24, -0.12, 0.16)
      addPart(g, new THREE.CylinderGeometry(0.24, 0.28, 0.72, 8), m.paleMarble, -0.34, 0.56, -0.18, 0.38)
      addPart(g, new THREE.ConeGeometry(0.28, 0.26, 8), m.roofSlate, -0.34, 1.02, -0.18, 0.58)
      addPart(g, new THREE.BoxGeometry(0.46, 0.38, 0.42), m.sandstone, 0.32, 0.42, -0.1, 0.44)
      extraMaterials.push(addBannerAndTorch(g, m, -0.34, 1.16, -0.18, loc.houseId || 'manderly'))
      break
    }

    case 'iron-keep': {
      addMechanicalBase(g, m, 1.14)
      addPart(g, new THREE.CylinderGeometry(1.06, 1.12, 0.08, 12), m.water, 0, 0.13, 0, 0.05)
      addPart(g, new THREE.ConeGeometry(0.68, 0.62, 6), m.obsidian, 0, 0.36, 0, 0.14)
      addPart(g, new THREE.BoxGeometry(0.56, 0.58, 0.52), m.darkStone, 0, 0.78, 0, 0.4)
      addPart(g, new THREE.CylinderGeometry(0.11, 0.14, 0.68, 6), m.darkStone, 0.34, 0.84, -0.22, 0.54)
      extraMaterials.push(addBannerAndTorch(g, m, 0, 1.08, 0, 'greyjoy'))
      break
    }

    case 'settlement-keep': {
      addMechanicalBase(g, m, 1.14)
      addPart(g, new THREE.BoxGeometry(1.12, 0.26, 0.96), m.sandstone, 0, 0.22, 0, 0.14)
      addPart(g, new THREE.BoxGeometry(0.52, 0.58, 0.48), m.granite, 0, 0.52, 0, 0.36)
      addPart(g, new THREE.ConeGeometry(0.38, 0.26, 4), m.terracotta, 0, 0.94, 0, 0.58, { ry: Math.PI / 4 })
      addPart(g, new THREE.CylinderGeometry(0.11, 0.14, 0.64, 7), m.granite, 0.42, 0.46, -0.32, 0.48)
      extraMaterials.push(addBannerAndTorch(g, m, 0, 1.08, 0, loc.houseId || 'tyrell'))
      break
    }

    case 'desert-keep':
    case 'desert-town': {
      addMechanicalBase(g, m, 1.14)
      addPart(g, new THREE.BoxGeometry(1.18, 0.28, 1.02), m.sandstone, 0, 0.22, 0, 0.14)
      addPart(g, new THREE.CylinderGeometry(0.28, 0.32, 0.54, 10), m.sandstone, 0, 0.52, 0, 0.36)
      addPart(g, new THREE.SphereGeometry(0.28, 10, 8), m.goldStone, 0, 0.82, 0, 0.54)
      addPart(g, new THREE.CylinderGeometry(0.09, 0.12, 0.84, 8), m.sandstone, -0.42, 0.56, 0.24, 0.46)
      extraMaterials.push(addBannerAndTorch(g, m, 0, 1.12, 0, loc.houseId || 'martell'))
      break
    }

    case 'yiti-city': {
      addMechanicalBase(g, m, 1.32)
      addPart(g, new THREE.BoxGeometry(1.32, 0.24, 1.16), m.sandstone, 0, 0.2, 0, 0.12)
      // Tiered golden pagoda palace of Yi Ti
      addPart(g, new THREE.BoxGeometry(0.86, 0.26, 0.86), m.redStone, 0, 0.42, 0, 0.28)
      addPart(g, new THREE.ConeGeometry(0.76, 0.2, 4), m.goldStone, 0, 0.64, 0, 0.38, { ry: Math.PI / 4 })
      addPart(g, new THREE.BoxGeometry(0.56, 0.26, 0.56), m.redStone, 0, 0.8, 0, 0.5)
      addPart(g, new THREE.ConeGeometry(0.52, 0.24, 4), m.goldStone, 0, 1.04, 0, 0.64, { ry: Math.PI / 4 })
      addPart(g, new THREE.SphereGeometry(0.1, 8, 8), m.beacon, 0, 1.22, 0, 0.76, { isTorch: true, noShadow: true })
      break
    }

    case 'rhoynish-ruins': {
      addMechanicalBase(g, m, 1.2)
      addPart(g, new THREE.CylinderGeometry(1.12, 1.18, 0.08, 14), m.water, 0, 0.14, 0, 0.06)
      addPart(g, new THREE.BoxGeometry(1.08, 0.14, 0.22), m.paleMarble, 0, 0.24, 0, 0.22)
      ;[[-0.44, -0.26, 0.78], [0.42, -0.2, 0.84], [-0.14, 0.38, 0.66]].forEach(([rx, rz, rh], idx) => {
        addPart(g, new THREE.CylinderGeometry(0.12, 0.16, rh, 7), m.paleMarble, rx, rh * 0.5 + 0.16, rz, 0.32 + idx * 0.1, { rz: (idx - 1) * 0.1 })
      })
      addSmokeColumn(g, m, 0, 0.4, 0)
      break
    }

    case 'steppe-camp': {
      addMechanicalBase(g, m, 1.06)
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2
        const r = i === 0 ? 0 : 0.48
        addPart(g, new THREE.ConeGeometry(i === 0 ? 0.28 : 0.18, i === 0 ? 0.34 : 0.22, 7), m.sandstone, Math.cos(a) * r, 0.24, Math.sin(a) * r, 0.2 + i * 0.08)
      }
      addPart(g, new THREE.SphereGeometry(0.06, 6, 6), m.torch, 0, 0.24, 0.26, 0.7, { isTorch: true, noShadow: true })
      addSmokeColumn(g, m, 0, 0.3, 0.26)
      break
    }

    case 'mountain-pass': {
      addMechanicalBase(g, m, 1.12)
      addPart(g, new THREE.ConeGeometry(0.56, 1.1, 6), m.granite, -0.52, 0.58, 0, 0.14)
      addPart(g, new THREE.ConeGeometry(0.58, 1.18, 6), m.granite, 0.52, 0.62, 0, 0.18)
      addPart(g, new THREE.BoxGeometry(0.7, 0.42, 0.22), m.darkStone, 0, 0.32, 0, 0.42)
      extraMaterials.push(addBannerAndTorch(g, m, 0, 0.54, 0, loc.houseId || 'arryn'))
      break
    }

    case 'forest-landmark': {
      addMechanicalBase(g, m, 1.06)
      addPart(g, new THREE.CylinderGeometry(0.92, 0.98, 0.12, 12), m.greenery, 0, 0.18, 0, 0.12)
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2
        const r = i === 0 ? 0 : 0.46
        addPart(g, new THREE.ConeGeometry(0.18, 0.74, 6), m.greenery, Math.cos(a) * r, 0.56, Math.sin(a) * r, 0.24 + i * 0.06)
      }
      break
    }

    case 'ford-landmark': {
      addMechanicalBase(g, m, 1.04)
      addPart(g, new THREE.BoxGeometry(1.24, 0.08, 0.44), m.water, 0, 0.14, 0, 0.08)
      addPart(g, new THREE.BoxGeometry(0.32, 0.12, 1.14), m.sandstone, 0, 0.18, 0, 0.28)
      addPart(g, new THREE.CylinderGeometry(0.06, 0.08, 0.5, 6), m.bronze, 0.26, 0.42, 0.24, 0.54)
      break
    }

    case 'lake-landmark': {
      // Pure water compass ring & subtle brass astrolabe buoy (never covers water with a stone island!)
      addPart(g, new THREE.TorusGeometry(0.75, 0.035, 6, 28), m.brassGear, 0, 0.14, 0, 0.1, { rx: Math.PI / 2, twist: 0.9, noShadow: true })
      addHarborShips(g, m, -0.18, 0.1, 0, 2)
      break
    }

    case 'ruins': {
      addMechanicalBase(g, m, 1.12)
      addPart(g, new THREE.CylinderGeometry(0.16, 0.21, 0.78, 7), m.darkStone, -0.44, 0.46, -0.16, 0.18)
      addPart(g, new THREE.CylinderGeometry(0.18, 0.23, 0.88, 7), m.granite, 0.36, 0.52, -0.1, 0.3)
      addPart(g, new THREE.CylinderGeometry(0.15, 0.2, 0.64, 7), m.darkStone, 0.04, 0.4, 0.38, 0.44)
      break
    }

    case 'free-city':
    default: {
      addMechanicalBase(g, m, 1.24)
      addPart(g, new THREE.BoxGeometry(1.24, 0.26, 1.04), m.sandstone, 0, 0.22, 0, 0.12)
      addPart(g, new THREE.CylinderGeometry(0.32, 0.36, 0.48, 10), m.paleMarble, 0, 0.52, 0, 0.34)
      addPart(g, new THREE.SphereGeometry(0.32, 10, 8), m.terracotta, 0, 0.78, 0, 0.52)
      addPart(g, new THREE.CylinderGeometry(0.11, 0.14, 0.8, 8), m.sandstone, -0.46, 0.58, -0.26, 0.46)
      addPart(g, new THREE.CylinderGeometry(0.11, 0.14, 0.74, 8), m.sandstone, 0.46, 0.54, 0.26, 0.54)
      break
    }
  }

  return g
}

export function createPlanarLandmarksLayer(worldGroup, locations, quality = 'high', budgets = null) {
  const matLib = createArchitecturalMaterials()
  const materials = matLib.materials
  const extraMaterials = []
  const landmarksGroup = new THREE.Group()
  worldGroup.add(landmarksGroup)

  const pinGeo = new THREE.OctahedronGeometry(0.42, 0)
  const ringGeo = new THREE.RingGeometry(0.55, 0.76, 24)
  ringGeo.rotateX(-Math.PI / 2)
  const hitGeo = new THREE.SphereGeometry(2.2, 10, 8)
  const hitMat = new THREE.MeshBasicMaterial({ visible: false })

  const records = []
  const recordsById = new Map()
  const pickMeshes = []
  const disposables = [pinGeo, ringGeo, hitGeo, hitMat]

  for (const loc of locations) {
    const xz = lonLatToXZ(loc.lon, loc.lat)
    const anchor = new THREE.Group()
    anchor.position.set(xz.x, 0.2, xz.z)
    anchor.userData.locationId = loc.id

    const hitMesh = new THREE.Mesh(hitGeo, hitMat)
    hitMesh.position.y = 0.8
    hitMesh.userData.locationId = loc.id
    anchor.add(hitMesh)
    pickMeshes.push(hitMesh)

    const pinMat = new THREE.MeshStandardMaterial({
      color: loc.secret ? '#c47b3b' : '#c9a84c',
      emissive: loc.secret ? '#592910' : '#4a3610',
      emissiveIntensity: 0.5,
      roughness: 0.36,
      metalness: 0.68,
      transparent: true,
      opacity: loc.secret ? 0.28 : 0.88,
    })
    const pinMesh = new THREE.Mesh(pinGeo, pinMat)
    pinMesh.position.y = 0.78
    anchor.add(pinMesh)

    const ringMat = new THREE.MeshBasicMaterial({
      color: loc.secret ? '#e08b46' : '#e6c56f',
      transparent: true,
      opacity: loc.secret ? 0.2 : 0.52,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    const ringMesh = new THREE.Mesh(ringGeo, ringMat)
    ringMesh.position.y = 0.14
    anchor.add(ringMesh)
    disposables.push(pinMat, ringMat)

    landmarksGroup.add(anchor)
    const rec = {
      loc,
      x: xz.x,
      z: xz.z,
      anchor,
      pinMesh,
      pinMat,
      ringMesh,
      ringMat,
      structureGroup: null,
      lastUsedAt: 0,
      animState: { progress: 0 },
      gsapTween: null,
      worldPos: new THREE.Vector3(xz.x, 0.2, xz.z),
    }
    records.push(rec)
    recordsById.set(loc.id, rec)
  }

  function unloadStructure(rec) {
    if (!rec.structureGroup) return
    rec.anchor.remove(rec.structureGroup)
    rec.structureGroup.traverse((child) => {
      if (child.isMesh && child.geometry) child.geometry.dispose()
    })
    rec.structureGroup = null
    rec.animState.progress = 0
  }

  function ensureBuilt(rec) {
    rec.lastUsedAt = performance.now()
    if (rec.structureGroup) return rec.structureGroup
    const built = buildDetailedArchitecture(rec.loc, materials, extraMaterials)
    built.visible = false
    rec.anchor.add(built)
    rec.structureGroup = built
    return built
  }

  function preloadLocation(locId) {
    const rec = recordsById.get(locId)
    if (rec) ensureBuilt(rec)
  }

  function triggerArchitecturalReveal(locId, reducedMotion = false) {
    const rec = recordsById.get(locId)
    if (!rec) return
    ensureBuilt(rec)
    rec.gsapTween?.kill()
    if (reducedMotion) {
      rec.animState.progress = 1
      return
    }
    rec.animState.progress = Math.min(rec.animState.progress, 0.12)
    rec.gsapTween = gsap.to(rec.animState, {
      progress: 1,
      duration: 1.45,
      ease: 'power3.out',
      onComplete: () => {
        rec.gsapTween = null
      },
    })
  }

  const maxLoaded = budgets?.maxLoadedCastles ?? (quality === 'low' ? 8 : quality === 'medium' ? 16 : 36)
  let pruneAccum = 0

  function update(cameraPos, dispScale, selectedId, discoveredIds, overlayMode, timeSec, reducedMotion) {
    pruneAccum += 1

    for (let i = 0; i < records.length; i++) {
      const rec = records[i]
      const { loc, anchor, pinMesh, pinMat, ringMesh, ringMat } = rec

      const surfY =
        loc.archetype === 'lake-landmark'
          ? Math.max(0.14, sampleSurfaceY(loc.lat, loc.lon, dispScale))
          : sampleCastleTerraceY(loc.lat, loc.lon, dispScale)
      anchor.position.set(rec.x, surfY, rec.z)
      rec.worldPos.set(rec.x, surfY, rec.z)

      const dist = cameraPos.distanceTo(rec.worldPos)
      const isSelected = loc.id === selectedId
      const isDiscovered = !loc.secret || discoveredIds.has(loc.id)

      const riseStart = isSelected ? 82 : 50
      const riseFull = isSelected ? 22 : 16
      const proximityTarget = THREE.MathUtils.clamp((riseStart - dist) / (riseStart - riseFull), 0, 1)

      if ((proximityTarget > 0.02 || isSelected) && !rec.structureGroup) {
        ensureBuilt(rec)
      }

      if (!rec.gsapTween) {
        const targetP = isSelected ? Math.max(proximityTarget, dist < 95 ? 0.92 : 0) : proximityTarget
        rec.animState.progress += (targetP - rec.animState.progress) * (reducedMotion ? 1 : 0.12)
      }

      const p = rec.animState.progress
      if (rec.structureGroup) {
        if (p > 0.012) {
          rec.lastUsedAt = performance.now()
          rec.structureGroup.visible = true
          const s = isSelected ? 1.18 : 1.0
          rec.structureGroup.scale.set(s, s, s)

          const parts = rec.structureGroup.children
          for (let c = 0; c < parts.length; c++) {
            const part = parts[c]
            const stage = part.userData.stage || 0
            const localP = THREE.MathUtils.clamp((p - stage * 0.44) / 0.56, 0.001, 1)
            const eased = localP * localP * (3 - 2 * localP)

            part.scale.set(0.35 + 0.65 * eased, eased, 0.35 + 0.65 * eased)
            let yPos = (part.userData.baseY || 0) * eased - (1 - eased) * 0.45

            if (part.userData.twist) {
              part.rotation.y = (part.userData.baseRotY || 0) + (1 - eased) * part.userData.twist
            }
            if (part.userData.isDrawbridge) {
              part.rotation.x = (1 - eased) * -1.35
            }
            if (!reducedMotion && localP > 0.85) {
              if (part.userData.isBanner) {
                part.rotation.y = (part.userData.baseRotY || 0) + Math.sin(timeSec * 4.2 + c) * 0.22
              } else if (part.userData.isSmoke) {
                const drift = (timeSec * 0.28 + c * 0.37) % 1
                yPos += drift * 0.42
                part.scale.setScalar(0.6 + drift * 0.7)
              } else if (part.userData.isTorch) {
                const flicker = 0.88 + Math.sin(timeSec * 14 + c * 2.1) * 0.16
                part.scale.setScalar(flicker)
              }
            }
            part.position.y = yPos
          }
        } else {
          rec.structureGroup.visible = false
        }
      }

      const showAllPins = overlayMode === 'settlements'
      const pinScale = THREE.MathUtils.clamp(dist / 78, 0.55, 2.2) * (isSelected ? 1.3 : showAllPins ? 1.15 : 0.9)
      const castleHide = THREE.MathUtils.clamp(1 - p * 2.2, 0, 1)
      const fadeAtClose = THREE.MathUtils.clamp((dist - 16) / 22, 0, 1) * castleHide

      pinMesh.visible = fadeAtClose > 0.05 && (isDiscovered || dist < 44 || isSelected)
      ringMesh.visible = pinMesh.visible

      if (pinMesh.visible) {
        pinMesh.scale.setScalar(pinScale * fadeAtClose)
        if (!reducedMotion) {
          pinMesh.rotation.y = timeSec * 0.75 + i
          pinMesh.position.y = 0.78 + Math.sin(timeSec * 2 + i) * 0.09
        }
        pinMat.opacity = (isDiscovered ? 0.88 : 0.38) * fadeAtClose
      }

      if (ringMesh.visible) {
        const pulse = isSelected && !reducedMotion ? 1 + Math.sin(timeSec * 3.2) * 0.14 : 1
        ringMesh.scale.setScalar((isSelected ? 1.9 : pinScale) * pulse)
        ringMat.opacity = isSelected ? 0.84 : (isDiscovered ? 0.45 : 0.22) * fadeAtClose
      }
    }

    // Periodically unload distant invisible landmark geometry to keep VRAM trim across all 79 stops
    if (pruneAccum >= 120) {
      pruneAccum = 0
      const loaded = records.filter((r) => r.structureGroup && !r.structureGroup.visible && r.loc.id !== selectedId)
      if (loaded.length > maxLoaded) {
        loaded.sort((a, b) => a.lastUsedAt - b.lastUsedAt)
        const toDrop = loaded.length - maxLoaded
        for (let k = 0; k < toDrop; k++) {
          unloadStructure(loaded[k])
        }
      }
    }
  }

  function dispose() {
    for (const rec of records) {
      rec.gsapTween?.kill()
      unloadStructure(rec)
    }
    for (const m of extraMaterials) m.dispose?.()
    for (const d of disposables) d.dispose?.()
    matLib.dispose()
  }

  return {
    records,
    pickMeshes,
    preloadLocation,
    triggerArchitecturalReveal,
    update,
    dispose,
  }
}
