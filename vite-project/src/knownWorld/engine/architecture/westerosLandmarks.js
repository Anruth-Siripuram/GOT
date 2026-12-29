// Dedicated Unique 3D Architectural Builders for Westeros Landmarks
// Every major & regional Westerosi stronghold has its own bespoke silhouette,
// wall plan, roof materials, environmental surroundings & minute detailing.

import * as THREE from 'three'
import {
  addPart,
  addMechanicalBase,
  addCrenellatedWall,
  addGatehouse,
  addDetailedTower,
  addMedievalHall,
  addCityDistrict,
  addHarborComplex,
  addWeirwoodTree,
  addBannerAndTorch,
  addSmokeColumn,
  addClockworkArmillary,
  addArchedStoneBridge,
  addFlyingButtressRing,
  addRibbedDome,
  addCoveredSkyBridge,
  addSuspensionBridge,
  addTimberSwitchbackStairs,
  addColonnadePavilion,
  addBeaconLightBeam,
  createSculptedFoundationGeometry,
} from './architecturePrimitives.js'
import { addBrokenTower, addCollapsedArch, addRubbleField, addOvergrownVines } from './ruinGenerator.js'

// Sculpted multi-ridge alpine or volcanic peak massif (eliminates primitive 7-sided cones on Dragonstone & Eyrie!)
function createSculptedMountainCragGeometry(radius, height, seed = 1.0, flatTop = false) {
  const topR = flatTop ? radius * 0.28 : radius * 0.06
  const geo = new THREE.CylinderGeometry(topR, radius * 1.15, height, 18, 6)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const r = Math.hypot(x, z)
    if (r < 0.01) continue
    const a = Math.atan2(z, x)
    const hNorm = (y + height * 0.5) / height
    const ridge =
      Math.sin(a * 5 + seed) * 0.16 +
      Math.cos(a * 8 - seed * 1.5) * 0.09 +
      Math.sin(a * 12 + y * 4.5) * 0.045
    const s = 1 + ridge * (1 - hNorm * 0.35)
    pos.setXYZ(i, x * s, y, z * s)
  }
  geo.computeVertexNormals()
  return geo
}

export function buildWesterosArchitecture(loc, m, extraMaterials, eraState = null) {
  const g = new THREE.Group()
  const type = loc.archetype

  switch (type) {
    case 'winterfell': {
      addMechanicalBase(g, m, 1.56, m.granite)
      // Double concentric crenellated granite curtain walls with moat, braziers & Hunter's Gate
      addCrenellatedWall(g, m, 0, 0.24, -0.94, 1.96, 0.28, 0.12, m.granite, 0.12, 0, { braziers: true })
      addCrenellatedWall(g, m, 0, 0.24, 0.94, 1.96, 0.28, 0.12, m.granite, 0.12, 0, { braziers: true })
      addCrenellatedWall(g, m, -0.94, 0.24, 0, 1.88, 0.28, 0.12, m.granite, 0.14, Math.PI / 2)
      addCrenellatedWall(g, m, 0.94, 0.24, 0, 1.88, 0.28, 0.12, m.granite, 0.14, Math.PI / 2)
      // Taller inner curtain wall enclosing inner bailey
      addCrenellatedWall(g, m, 0, 0.28, -0.6, 1.26, 0.36, 0.1, m.darkStone, 0.22, 0)
      addCrenellatedWall(g, m, 0, 0.28, 0.6, 1.26, 0.36, 0.1, m.darkStone, 0.22, 0)
      addCrenellatedWall(g, m, -0.6, 0.28, 0, 1.2, 0.36, 0.1, m.darkStone, 0.24, Math.PI / 2)
      addCrenellatedWall(g, m, 0.6, 0.28, 0, 1.2, 0.36, 0.1, m.darkStone, 0.24, Math.PI / 2)
      // Main Gatehouse + lowering timber drawbridge
      addGatehouse(g, m, 0, 0.24, 0.96, m.darkStone, 0.28, { drawbridge: true })
      // 4 snow-capped outer corner towers
      ;[[-0.94, -0.94], [0.94, -0.94], [-0.94, 0.94], [0.94, 0.94]].forEach(([cx, cz], i) => {
        addDetailedTower(g, m, cx, 0.14, cz, 0.15, 0.58, m.granite, 'snow', 0.32 + i * 0.04)
      })
      // Great Keep, Great Hall with portico, Bell Tower (linked by covered sky-bridge!), Library Tower & First Keep
      addMedievalHall(g, m, -0.22, 0.14, -0.08, 0.54, 0.68, 0.6, m.granite, m.snow, 0.44, { chimney: true, portico: true })
      addMedievalHall(g, m, -0.24, 0.14, 0.42, 0.56, 0.36, 0.3, m.darkStone, m.roofSlate, 0.4, { chimney: true })
      addDetailedTower(g, m, 0.26, 0.14, 0.18, 0.165, 1.06, m.darkStone, 'slate', 0.52, { twist: -0.8 })
      addDetailedTower(g, m, -0.52, 0.14, -0.36, 0.135, 0.86, m.granite, 'snow', 0.5) // First Keep
      addDetailedTower(g, m, 0.06, 0.14, -0.44, 0.125, 0.78, m.darkStone, 'slate', 0.52) // Library Tower
      addCoveredSkyBridge(g, m, -0.04, 0.68, 0.06, 0.22, 0.74, 0.16, m.granite, m.snow, 0.56)
      addCoveredSkyBridge(g, m, -0.28, 0.58, -0.24, -0.48, 0.62, -0.34, m.granite, m.snow, 0.58)
      // Maester's Turret with bronze rookery cage dome
      addDetailedTower(g, m, 0.32, 0.14, -0.44, 0.11, 0.7, m.granite, 'copper-dome', 0.5)
      // Broken Tower (leaning scarred stone cylinder)
      addDetailedTower(g, m, -0.46, 0.14, 0.36, 0.12, 0.66, m.darkStone, 'ruined', 0.54, { rz: 0.09, noWindows: true })
      // Ribbed Heated Glass Gardens (with dark iron structural arch ribs!) & steaming hot-spring pool
      addPart(g, new THREE.BoxGeometry(0.42, 0.2, 0.28), m.glass, -0.74, 0.22, -0.34, 0.58, { detailLevel: 'fine' })
      addPart(g, new THREE.CylinderGeometry(0.14, 0.14, 0.42, 12, 1, false, 0, Math.PI), m.glass, -0.74, 0.32, -0.34, 0.6, {
        rz: Math.PI / 2,
        detailLevel: 'fine',
        noShadow: true,
      })
      for (const ribOff of [-0.14, 0, 0.14]) {
        addPart(g, new THREE.TorusGeometry(0.142, 0.012, 5, 12, Math.PI), m.iron, -0.74 + ribOff, 0.32, -0.34, 0.62, {
          ry: Math.PI / 2,
          detailLevel: 'fine',
          noShadow: true,
        })
      }
      addPart(g, new THREE.CylinderGeometry(0.2, 0.22, 0.05, 12), m.water, 0.72, 0.15, 0.36, 0.56, { detailLevel: 'fine' })
      // Godswood enclosure + ancient gnarled branching crimson Heart Tree
      addPart(g, new THREE.CylinderGeometry(0.32, 0.36, 0.06, 12), m.greenery, 0.34, 0.14, -0.32, 0.48)
      addWeirwoodTree(g, m, 0.34, 0.17, -0.32, 1.12, 0.62)
      // Winter Town snow-roofed cottages outside south gate
      addCityDistrict(
        g,
        m,
        [
          [-0.64, 0.14, 1.22, 0.22, 0.15, 0.18],
          [-0.36, 0.14, 1.28, 0.18, 0.13, 0.16],
          [0.54, 0.14, 1.22, 0.22, 0.15, 0.18],
          [0.8, 0.14, 1.18, 0.18, 0.13, 0.16],
        ],
        m.timber,
        m.snow,
        m.roofSlate,
        0.52
      )
      extraMaterials.push(addBannerAndTorch(g, m, -0.22, 1.06, -0.08, 'stark'))
      addSmokeColumn(g, m, -0.36, 0.92, -0.08)
      addSmokeColumn(g, m, 0.72, 0.22, 0.36)
      return g
    }

    case 'kings-landing': {
      const tagAdded = (fromIdx, subId) => {
        for (let idx = fromIdx; idx < g.children.length; idx++) {
          g.children[idx].userData.histStructureId = subId
        }
      }

      addMechanicalBase(g, m, 2.08, m.sandstone)

      // 1. Blackwater Rush & Early Landing Settlement (2 BC - 10 AC)
      let mark = g.children.length
      addHarborComplex(g, m, 0.14, 0.13, 1.34, 2.15, 0.54, 4)
      addPart(g, new THREE.CylinderGeometry(1.78, 1.88, 0.26, 16), m.sandstone, 0, 0.2, -0.06, 0.1)
      tagAdded(mark, 'kl-settlement')

      // 2. The Aegonfort (Timber-and-earth palisade atop Aegon's High Hill, 2 BC - 34 AC only!)
      mark = g.children.length
      addPart(g, new THREE.CylinderGeometry(0.56, 0.72, 0.34, 9), m.sandstone, 0.96, 0.36, 0.14, 0.18)
      addPart(g, new THREE.CylinderGeometry(0.46, 0.48, 0.24, 10), m.timber, 0.96, 0.58, 0.14, 0.28)
      addMedievalHall(g, m, 0.96, 0.54, 0.14, 0.38, 0.32, 0.34, m.timber, m.roofSlate, 0.38)
      addDetailedTower(g, m, 0.78, 0.52, 0.3, 0.08, 0.48, m.timber, 'slate', 0.44)
      tagAdded(mark, 'kl-aegonfort')

      // 3. City Walls & Seven Gates (19 - 26 AC)
      mark = g.children.length
      addCrenellatedWall(g, m, -0.1, 0.34, 1.06, 1.95, 0.26, 0.12, m.sandstone, 0.14, 0)
      addCrenellatedWall(g, m, 0, 0.34, -1.52, 1.85, 0.26, 0.12, m.sandstone, 0.14, 0)
      addGatehouse(g, m, 0.14, 0.24, 1.08, m.sandstone, 0.22, { scale: 0.92 }) // Mud Gate
      addGatehouse(g, m, -1.42, 0.24, -0.1, m.sandstone, 0.24, { scale: 0.8, ry: Math.PI / 2 }) // Lion Gate
      addGatehouse(g, m, -0.18, 0.24, -1.54, m.sandstone, 0.24, { scale: 0.8, ry: Math.PI }) // Dragon Gate
      tagAdded(mark, 'kl-walls')

      // 4. Urban Merchant Districts, Street of Steel & Flea Bottom (12 - 85 AC)
      mark = g.children.length
      addCityDistrict(
        g,
        m,
        [
          [-1.12, 0.32, 0.72, 0.36, 0.22, 0.3],
          [-0.64, 0.32, 0.82, 0.38, 0.24, 0.28],
          [-0.16, 0.32, 0.8, 0.34, 0.2, 0.28],
          [0.52, 0.32, 0.78, 0.36, 0.22, 0.28],
          [-1.18, 0.32, -0.44, 0.34, 0.24, 0.34],
          [-0.68, 0.32, -0.48, 0.34, 0.22, 0.32],
          [-0.22, 0.32, 0.22, 0.32, 0.24, 0.3],
          [0.24, 0.32, 0.34, 0.3, 0.22, 0.28],
          [-0.84, 0.32, -0.96, 0.34, 0.2, 0.28],
        ],
        m.sandstone,
        m.terracotta,
        m.roofSlate,
        0.2
      )
      addPart(g, new THREE.BoxGeometry(0.24, 0.22, 0.22), m.obsidian, -0.42, 0.42, 0.56, 0.36, { detailLevel: 'fine' })
      addPart(g, new THREE.SphereGeometry(0.04, 6, 6), m.beacon, -0.42, 0.58, 0.56, 0.72, { isTorch: true, detailLevel: 'fine', noShadow: true })
      addCityDistrict(
        g,
        m,
        [
          [0.06, 0.32, -0.26, 0.22, 0.28, 0.22],
          [0.32, 0.32, -0.22, 0.2, 0.22, 0.24],
          [0.2, 0.32, -0.5, 0.24, 0.26, 0.2],
          [0.48, 0.32, -0.44, 0.22, 0.2, 0.22],
          [0.34, 0.32, -0.72, 0.24, 0.24, 0.22],
          [0.04, 0.32, -0.62, 0.2, 0.19, 0.22],
        ],
        m.timber,
        m.roofSlate,
        m.darkStone,
        0.26
      )
      addSmokeColumn(g, m, 0.26, 0.62, -0.34)
      addSmokeColumn(g, m, 0.12, 0.56, -0.52)
      tagAdded(mark, 'kl-urban-expansion')

      // 5. VISENYA'S HILL & GREAT SEPT OF BAELOR (161 - 171 AC, destroyed 303 AC TV)
      mark = g.children.length
      addPart(g, createSculptedFoundationGeometry(0.5, 0.66, 0.26, 16, 3.4), m.sandstone, -0.84, 0.36, 0.22, 0.18)
      // Grand stepped white marble plaza & ceremonial staircase
      addPart(g, new THREE.CylinderGeometry(0.44, 0.48, 0.08, 7), m.paleMarble, -0.84, 0.48, 0.22, 0.28)
      addPart(g, new THREE.CylinderGeometry(0.36, 0.42, 0.28, 7), m.paleMarble, -0.84, 0.62, 0.22, 0.38, { twist: 0.7 })
      addFlyingButtressRing(g, m, -0.84, 0.48, 0.22, 0.36, 0.34, 7, m.paleMarble, 0.44)
      addRibbedDome(g, m, -0.84, 0.76, 0.22, 0.32, m.goldStone, m.brassGear, 0.52, { ribs: 8 })
      for (let s = 0; s < 7; s++) {
        const a = (s / 7) * Math.PI * 2
        addDetailedTower(g, m, -0.84 + Math.cos(a) * 0.37, 0.48, 0.22 + Math.sin(a) * 0.37, 0.044, 0.54, m.paleMarble, 'gold-dome', 0.56, { noWindows: true })
      }
      tagAdded(mark, 'kl-great-sept')

      // 6. RHAENYS'S HILL & THE DRAGONPIT (50 - 56 AC, shattered 130 AC)
      mark = g.children.length
      addPart(g, createSculptedFoundationGeometry(0.5, 0.66, 0.26, 16, 5.7), m.sandstone, -0.18, 0.36, -0.94, 0.18)
      addPart(g, new THREE.CylinderGeometry(0.36, 0.42, 0.28, 16), m.darkStone, -0.18, 0.58, -0.94, 0.38)
      addFlyingButtressRing(g, m, -0.18, 0.46, -0.94, 0.35, 0.28, 6, m.obsidian, 0.44)
      addPart(g, new THREE.TorusGeometry(0.34, 0.06, 8, 22), m.obsidian, -0.18, 0.72, -0.94, 0.52, { rx: Math.PI / 2 })
      addPart(g, new THREE.ConeGeometry(0.28, 0.18, 12, 1, true), m.obsidian, -0.18, 0.78, -0.94, 0.58, { rz: 0.08, detailLevel: 'fine' })
      tagAdded(mark, 'kl-dragonpit')

      // 7. AEGON'S HIGH HILL & THE RED KEEP (35 - 45 AC, replacing Aegonfort)
      mark = g.children.length
      addPart(g, createSculptedFoundationGeometry(0.66, 0.88, 0.52, 18, 8.2), m.redStone, 0.96, 0.42, 0.14, 0.22)
      addCrenellatedWall(g, m, 0.96, 0.72, 0.56, 0.88, 0.24, 0.09, m.redStone, 0.34, 0, { braziers: true })
      addCrenellatedWall(g, m, 0.96, 0.72, -0.28, 0.88, 0.24, 0.09, m.redStone, 0.34, 0, { braziers: true })
      addGatehouse(g, m, 0.52, 0.68, 0.14, m.redStone, 0.38, { scale: 0.68, ry: -Math.PI / 2, drawbridge: true })
      // Throne Room Great Hall with gothic portico, flying buttresses & Maegor's Holdfast via covered sky-bridge
      addMedievalHall(g, m, 0.98, 0.64, 0.14, 0.48, 0.52, 0.46, m.redStone, m.roofSlate, 0.44, { chimney: true, portico: true })
      addPart(g, new THREE.BoxGeometry(0.3, 0.46, 0.3), m.redStone, 1.24, 0.88, -0.04, 0.5)
      addCoveredSkyBridge(g, m, 1.04, 0.94, 0.06, 1.2, 0.98, -0.02, m.redStone, m.roofSlate, 0.54)
      // All 7 iconic slender crimson drum towers of the Red Keep (+ White Sword Tower!)
      ;[
        [-0.3, -0.28, 0.86, false],
        [0.28, -0.28, 0.96, false],
        [-0.3, 0.28, 0.8, false],
        [0.28, 0.28, 0.82, true], // White Sword Tower
        [0.0, -0.34, 0.92, false], // Tower of the Hand
        [0.42, 0.0, 0.78, false], // Seaward cliff bastion tower
        [-0.08, 0.34, 0.72, false], // Maidenvault tower
      ].forEach(([tx, tz, th, isWhite], idx) => {
        const body = isWhite ? m.paleMarble : m.redStone
        addDetailedTower(g, m, 0.96 + tx, 0.62, 0.14 + tz, 0.078, th, body, 'slate', 0.54 + idx * 0.025)
      })
      addRibbedDome(g, m, 0.76, 0.78, 0.34, 0.12, m.goldStone, m.brassGear, 0.64, { ribs: 6 })
      addWeirwoodTree(g, m, 1.24, 0.64, 0.34, 0.62, 0.66)
      extraMaterials.push(addBannerAndTorch(g, m, 0.96, 1.48, 0.14, 'lannister'))
      tagAdded(mark, 'kl-red-keep')
      return g
    }

    case 'red-keep': {
      addMechanicalBase(g, m, 1.38, m.redStone)
      addPart(g, new THREE.CylinderGeometry(0.96, 1.12, 0.4, 8), m.redStone, 0, 0.28, 0, 0.12)
      addMedievalHall(g, m, 0, 0.46, 0, 0.78, 0.58, 0.72, m.redStone, m.roofSlate, 0.34, { chimney: true })
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2
        addDetailedTower(g, m, Math.cos(a) * 0.64, 0.36, Math.sin(a) * 0.64, 0.1, 0.92, m.redStone, 'slate', 0.44 + i * 0.04)
      }
      addDetailedTower(g, m, 0, 0.68, 0, 0.16, 0.94, m.redStone, 'slate', 0.62)
      extraMaterials.push(addBannerAndTorch(g, m, 0, 1.72, 0, 'targaryen'))
      return g
    }

    case 'dragonstone': {
      addMechanicalBase(g, m, 1.48, m.obsidian)
      // Sculpted jagged volcanic basalt sea-cliffs & smoking Dragonmont caldera peak
      addPart(g, createSculptedMountainCragGeometry(1.18, 0.92, 2.3, true), m.obsidian, 0, 0.44, 0, 0.08)
      addPart(g, createSculptedMountainCragGeometry(0.56, 0.96, 5.1, false), m.obsidian, 0.52, 0.56, 0.48, 0.12)
      addPart(g, new THREE.CylinderGeometry(0.12, 0.09, 0.05, 10), m.lava, 0.52, 0.94, 0.48, 0.72, { isTorch: true, noShadow: true })
      addSmokeColumn(g, m, 0.52, 0.98, 0.48)
      if (eraState === 'outpost') {
        addHarborComplex(g, m, -0.82, 0.13, 0.82, 0.74, 0.28, 1)
        addDetailedTower(g, m, 0, 0.46, 0, 0.26, 0.62, m.obsidian, 'valyrian-horn', 0.36)
        addDetailedTower(g, m, -0.32, 0.44, -0.2, 0.09, 0.54, m.obsidian, 'valyrian-horn', 0.48)
        return g
      }
      addHarborComplex(g, m, -0.82, 0.13, 0.82, 0.98, 0.34, 2)
      // Iconic arched basalt stone dragon-bridge spanning the chasm with cast-shadow parapets & braziers!
      addArchedStoneBridge(g, m, -0.78, 0.14, 0.28, 1.12, 0.22, 0.34, m.obsidian, 0.24, { ry: 0.38, arches: 3 })
      // Central Stone Drum keep + flying dragon-wing obsidian buttresses + Painted Table ribbed dome + horned dragon towers
      addFlyingButtressRing(g, m, 0, 0.52, 0, 0.36, 0.62, 6, m.obsidian, 0.32)
      addDetailedTower(g, m, 0, 0.46, 0, 0.34, 0.82, m.obsidian, 'battlement', 0.36)
      addRibbedDome(g, m, 0, 1.32, 0, 0.23, m.obsidian, m.brassGear, 0.56, { ribs: 6 })
      ;[[-0.44, -0.24, 0.96], [0.44, -0.18, 1.04], [0.1, 0.38, 0.86], [-0.26, 0.32, 0.9]].forEach(([sx, sz, sh], idx) => {
        addDetailedTower(g, m, sx, 0.44, sz, 0.118, sh * 0.8, m.obsidian, 'valyrian-horn', 0.48 + idx * 0.06, { twist: -0.7 })
      })
      extraMaterials.push(addBannerAndTorch(g, m, 0, 1.62, 0, 'targaryen'))
      return g
    }

    case 'eyrie': {
      addMechanicalBase(g, m, 1.5, m.granite)
      // Sculpted jagged alpine Giant's Lance massif + snowy crag shoulders (NO primitive 7-sided cone!)
      addPart(g, createSculptedMountainCragGeometry(1.16, 1.68, 4.4, true), m.granite, 0, 0.82, 0, 0.08)
      addPart(g, createSculptedMountainCragGeometry(0.76, 0.62, 6.2, true), m.snow, 0, 1.38, 0, 0.22)
      addPart(g, createSculptedMountainCragGeometry(0.56, 1.08, 1.9, false), m.granite, 0.62, 0.52, -0.44, 0.14)
      // GATES OF THE MOON fortress nested at the foot of Giant's Lance (local -0.92, 0.58)
      addCrenellatedWall(g, m, -0.92, 0.24, 0.82, 0.66, 0.22, 0.08, m.granite, 0.18, 0)
      addMedievalHall(g, m, -0.92, 0.14, 0.58, 0.38, 0.34, 0.34, m.granite, m.roofSlate, 0.24)
      addDetailedTower(g, m, -1.12, 0.14, 0.46, 0.09, 0.5, m.darkStone, 'slate', 0.32)
      // Three Waycastles climbing the cliff (Stone, Snow, Sky)
      addPart(g, new THREE.BoxGeometry(0.28, 0.14, 0.2), m.granite, -0.62, 0.58, 0.42, 0.28, { detailLevel: 'fine' })
      addPart(g, new THREE.BoxGeometry(0.24, 0.14, 0.18), m.paleMarble, -0.34, 1.02, 0.48, 0.34, { detailLevel: 'fine' })
      // Jutting Sky Cells balcony overhang
      addPart(g, new THREE.BoxGeometry(0.26, 0.14, 0.34), m.paleMarble, 0.36, 1.46, 0.22, 0.46, { detailLevel: 'fine' })
      // Crescent Chamber & 7 slender pale-marble alpine towers linked by covered sky-bridges
      addPart(g, new THREE.CylinderGeometry(0.38, 0.44, 0.36, 8), m.paleMarble, 0, 1.62, 0, 0.4)
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2
        const tx = Math.cos(a) * 0.28
        const tz = Math.sin(a) * 0.28
        addDetailedTower(g, m, tx, 1.62, tz, 0.058, 0.7, m.paleMarble, 'slate', 0.54)
        if (i % 2 === 0) {
          addCoveredSkyBridge(g, m, tx, 2.02, tz, 0, 2.08, 0, m.paleMarble, m.roofSlate, 0.58)
        }
      }
      addDetailedTower(g, m, 0, 1.72, 0, 0.09, 0.92, m.paleMarble, 'slate', 0.64)
      extraMaterials.push(addBannerAndTorch(g, m, 0, 2.82, 0, 'arryn'))
      return g
    }

    case 'harrenhal': {
      const isPristine = eraState === 'pristine'
      const wallMat = isPristine ? m.darkStone : m.obsidian
      addMechanicalBase(g, m, 1.64, wallMat)
      // Vast monumental curtain walls enclosing Harrenhal's colossal courtyard
      addCrenellatedWall(g, m, 0, 0.28, -0.94, 2.24, 0.38, 0.15, wallMat, 0.12, 0)
      addCrenellatedWall(g, m, 0, 0.28, 0.94, 2.24, 0.38, 0.15, wallMat, 0.12, 0)
      addCrenellatedWall(g, m, -1.06, 0.28, 0, 1.88, 0.38, 0.15, wallMat, 0.14, Math.PI / 2)
      addCrenellatedWall(g, m, 1.06, 0.28, 0, 1.88, 0.38, 0.15, wallMat, 0.14, Math.PI / 2)
      addGatehouse(g, m, 0, 0.28, 0.96, wallMat, 0.24)
      if (isPristine) {
        // Newly constructed pre-Conquest Harrenhal (before 2 BC Balerion's dragonfire!)
        addMedievalHall(g, m, 0.28, 0.16, -0.18, 0.72, 0.42, 0.38, m.darkStone, m.roofSlate, 0.3, { chimney: true })
        ;[
          [-0.68, -0.46, 1.46],
          [0.66, -0.44, 1.28],
          [-0.14, 0.18, 1.72],
          [0.46, 0.48, 1.16],
          [-0.72, 0.48, 1.08],
        ].forEach(([tx, tz, th], idx) => {
          addDetailedTower(g, m, tx, 0.14, tz, 0.16, th, m.darkStone, 'slate', 0.28 + idx * 0.08)
        })
        extraMaterials.push(addBannerAndTorch(g, m, -0.14, 2.02, 0.18, 'greyjoy'))
      } else {
        // Post-Conquest cursed ruin: melted leaning towers, collapsed Hall of a Hundred Hearths & rubble
        addCollapsedArch(g, m, 0.28, 0.18, -0.18, 0.74, 0.32, m.darkStone, 0.3, { ry: 0.06 })
        ;[
          [-0.68, -0.46, 1.42, 1],
          [0.66, -0.44, 1.22, -1],
          [-0.14, 0.18, 1.66, 1],
          [0.46, 0.48, 1.08, -1],
          [-0.72, 0.48, 0.98, 1],
        ].forEach(([tx, tz, th, sign], idx) => {
          addBrokenTower(g, m, tx, 0.14, tz, 0.16, th, m.obsidian, 0.28 + idx * 0.08, {
            damage: 0.56,
            tiltSign: sign,
            seed: idx * 0.9,
          })
        })
        addRubbleField(g, m, 0.18, 0.16, 0.22, 0.52, m.obsidian, 0.44, 5)
        addOvergrownVines(g, m, -0.42, 0.16, -0.12, 0.36, 0.48, 3)
        addPart(g, new THREE.SphereGeometry(0.09, 6, 6), m.lava, -0.14, 0.32, 0.18, 0.72, { isTorch: true, noShadow: true })
        addSmokeColumn(g, m, -0.14, 0.92, 0.18)
      }
      return g
    }

    case 'pyke': {
      addMechanicalBase(g, m, 1.36, m.darkStone)
      addPart(g, new THREE.CylinderGeometry(1.28, 1.32, 0.06, 14), m.water, 0, 0.13, 0, 0.04)
      // Three wave-battered dark basalt sea-stacks + Ironborn keeps + rope bridges
      addPart(g, new THREE.ConeGeometry(0.48, 0.9, 6), m.obsidian, -0.56, 0.46, 0.1, 0.1)
      addPart(g, new THREE.ConeGeometry(0.42, 0.82, 6), m.obsidian, 0.52, 0.42, -0.16, 0.14)
      addPart(g, new THREE.ConeGeometry(0.36, 0.7, 6), m.obsidian, 0.08, 0.36, 0.52, 0.18)
      addMedievalHall(g, m, -0.56, 0.84, 0.1, 0.4, 0.42, 0.38, m.darkStone, m.roofSlate, 0.4)
      addDetailedTower(g, m, 0.52, 0.74, -0.16, 0.15, 0.62, m.darkStone, 'ruined', 0.46)
      addDetailedTower(g, m, 0.08, 0.64, 0.52, 0.14, 0.46, m.darkStone, 'slate', 0.5)
      // Swaying catenary rope & timber suspension bridges spanning sea chasms
      addSuspensionBridge(g, m, -0.46, 0.94, 0.06, 0.44, 0.86, -0.14, m.timber, 0.62)
      addSuspensionBridge(g, m, -0.44, 0.88, 0.16, 0.06, 0.78, 0.48, m.timber, 0.66)
      // LORDSPORT stone harbor town & longship docks (local 0.42, 1.06)
      addHarborComplex(g, m, 0.28, 0.14, 1.06, 1.15, 0.36, 2)
      addCityDistrict(
        g,
        m,
        [
          [0.54, 0.14, 0.86, 0.24, 0.18, 0.22],
          [0.78, 0.14, 0.94, 0.22, 0.16, 0.2],
          [0.32, 0.14, 0.82, 0.22, 0.15, 0.18],
        ],
        m.darkStone,
        m.roofSlate,
        m.timber,
        0.48
      )
      extraMaterials.push(addBannerAndTorch(g, m, -0.56, 1.44, 0.1, 'greyjoy'))
      return g
    }

    case 'casterly-rock': {
      addMechanicalBase(g, m, 1.48, m.sandstone)
      // Colossal hollowed sandstone headland + Lionsmouth sea cavern + harbor
      addPart(g, new THREE.DodecahedronGeometry(1.04, 1), m.sandstone, 0, 0.64, 0, 0.08)
      addPart(g, new THREE.BoxGeometry(0.38, 0.26, 0.18), m.windowDark, 0, 0.36, 0.96, 0.24, { detailLevel: 'fine', noShadow: true })
      addHarborComplex(g, m, 0, 0.13, 1.18, 1.18, 0.34, 2)
      // Golden crown fortifications, galleries & Lannister Lion Keep carved into summit
      addCrenellatedWall(g, m, 0, 1.16, 0.46, 0.96, 0.22, 0.1, m.goldStone, 0.32, 0)
      addMedievalHall(g, m, 0, 1.08, -0.04, 0.76, 0.44, 0.64, m.goldStone, m.terracotta, 0.4)
      addDetailedTower(g, m, -0.34, 1.12, -0.2, 0.14, 0.74, m.goldStone, 'gold-dome', 0.52)
      addDetailedTower(g, m, 0.34, 1.1, 0.18, 0.13, 0.66, m.goldStone, 'gold-dome', 0.58)
      // Illuminated cliffside gold mine galleries
      addPart(g, new THREE.BoxGeometry(0.32, 0.08, 0.08), m.windowLit, 0, 0.74, 0.92, 0.72, { detailLevel: 'fine', noShadow: true })
      extraMaterials.push(addBannerAndTorch(g, m, -0.34, 2.02, -0.2, 'lannister'))
      return g
    }

    case 'highgarden': {
      addMechanicalBase(g, m, 1.46, m.paleMarble)
      // Three concentric tiered pale-marble curtain walls enclosing rose gardens & briar maze
      addPart(g, new THREE.CylinderGeometry(1.22, 1.32, 0.22, 16), m.paleMarble, 0, 0.2, 0, 0.1)
      addPart(g, new THREE.CylinderGeometry(1.1, 1.1, 0.24, 16), m.greenery, 0, 0.23, 0, 0.2)
      addPart(g, new THREE.CylinderGeometry(0.8, 0.86, 0.36, 14), m.paleMarble, 0, 0.4, 0, 0.32)
      addPart(g, new THREE.CylinderGeometry(0.68, 0.68, 0.38, 14), m.greenery, 0, 0.42, 0, 0.38)
      // Fountain pool, open marble rose-garden colonnade pavilion & slender gilded-dome towers
      addPart(g, new THREE.CylinderGeometry(0.24, 0.26, 0.06, 12), m.water, 0.44, 0.38, 0.44, 0.5, { detailLevel: 'fine' })
      addColonnadePavilion(g, m, -0.46, 0.36, 0.42, 0.2, 0.24, 6, m.paleMarble, m.goldStone, 0.52)
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.4
        addDetailedTower(g, m, Math.cos(a) * 0.74, 0.32, Math.sin(a) * 0.74, 0.098, 0.7, m.paleMarble, 'gold-dome', 0.48)
      }
      addDetailedTower(g, m, 0, 0.46, 0, 0.28, 0.86, m.paleMarble, 'gold-dome', 0.56)
      extraMaterials.push(addBannerAndTorch(g, m, 0, 1.62, 0, 'tyrell'))
      return g
    }

    case 'storms-end': {
      addMechanicalBase(g, m, 1.38, m.darkStone)
      // Stormy coastal cliff rock + Smuggler's sea cove & pier
      addHarborComplex(g, m, 0.3, 0.13, 1.06, 1.1, 0.32, 1)
      // Legendary 100-foot-thick smooth curved seaward curtain wall
      addPart(g, new THREE.CylinderGeometry(0.96, 1.08, 0.5, 20), m.granite, 0, 0.34, 0, 0.14)
      addPart(g, new THREE.TorusGeometry(0.96, 0.055, 6, 24), m.darkStone, 0, 0.59, 0, 0.28, { rx: Math.PI / 2, detailLevel: 'fine' })
      // Colossal single windowless drum tower
      addPart(g, new THREE.CylinderGeometry(0.52, 0.58, 1.18, 20), m.darkStone, 0, 0.82, 0, 0.38)
      addPart(g, new THREE.CylinderGeometry(0.56, 0.56, 0.12, 20), m.granite, 0, 1.44, 0, 0.58)
      extraMaterials.push(addBannerAndTorch(g, m, 0, 1.52, 0, 'baratheon'))
      return g
    }

    case 'oldtown':
    case 'hightower': {
      addMechanicalBase(g, m, 2.02, m.sandstone)
      // THE HONEYWINE RIVER flowing from inland northeast through Oldtown into Whispering Sound!
      addPart(g, new THREE.BoxGeometry(0.46, 0.08, 2.85), m.water, -0.22, 0.14, -0.05, 0.05, { ry: -0.34 })
      // Whispering Sound Harbor, Quays, Docks, Warehouses & Merchant Vessels (local 0.08, 1.38)
      addHarborComplex(g, m, 0.08, 0.13, 1.38, 2.05, 0.56, 4)

      // Extensive Oldtown Stone City Walls & Gates framing both riverbanks
      addCrenellatedWall(g, m, -0.08, 0.28, -1.48, 2.1, 0.28, 0.12, m.sandstone, 0.12, 0)
      addCrenellatedWall(g, m, -1.48, 0.28, -0.12, 2.05, 0.28, 0.12, m.sandstone, 0.14, Math.PI / 2)
      addCrenellatedWall(g, m, 1.38, 0.28, -0.24, 1.85, 0.28, 0.12, m.sandstone, 0.14, Math.PI / 2)
      addGatehouse(g, m, -0.08, 0.24, -1.5, m.sandstone, 0.22, { scale: 0.85, ry: Math.PI })

      // Quill and Tankard River Island mid-stream in the Honeywine + Vaulted Arched Stone Bridges with Lanterns!
      addPart(g, new THREE.CylinderGeometry(0.24, 0.28, 0.12, 10), m.sandstone, -0.22, 0.16, 0.1, 0.18)
      addMedievalHall(g, m, -0.22, 0.2, 0.1, 0.22, 0.16, 0.18, m.timber, m.terracotta, 0.32, { detailLevel: 'fine' })
      addArchedStoneBridge(g, m, -0.22, 0.14, 0.1, 0.94, 0.18, 0.12, m.paleMarble, 0.26, { ry: -0.34, arches: 3 })
      addArchedStoneBridge(g, m, -0.62, 0.14, -0.74, 0.92, 0.18, 0.12, m.paleMarble, 0.26, { ry: -0.34, arches: 3 })

      // Dense Stone-Paved Oldtown Merchant Markets, Guildhalls & Residential Quarters
      addCityDistrict(
        g,
        m,
        [
          [0.48, 0.15, -0.96, 0.42, 0.26, 0.36],
          [0.92, 0.15, -0.62, 0.38, 0.24, 0.34],
          [0.42, 0.15, -0.34, 0.4, 0.26, 0.34],
          [0.92, 0.15, -0.04, 0.38, 0.24, 0.34],
          [-1.12, 0.15, -0.18, 0.32, 0.22, 0.3],
          [-1.12, 0.15, 0.78, 0.36, 0.24, 0.32],
          [-0.44, 0.15, 0.88, 0.34, 0.22, 0.3],
          [0.98, 0.15, 0.56, 0.36, 0.24, 0.32],
        ],
        m.sandstone,
        m.terracotta,
        m.roofSlate,
        0.18
      )

      // THE CITADEL OF THE MAESTERS (local -0.78, -0.76) — Spanning BOTH banks of the upper Honeywine!
      addPart(g, new THREE.BoxGeometry(0.56, 0.32, 0.78), m.sandstone, -0.96, 0.3, -0.76, 0.28)
      addPart(g, new THREE.BoxGeometry(0.44, 0.3, 0.68), m.paleMarble, -0.26, 0.3, -0.92, 0.3)
      addRibbedDome(g, m, -0.96, 0.46, -0.76, 0.28, m.terracotta, m.brassGear, 0.44, { ribs: 8 })
      addDetailedTower(g, m, -0.68, 0.3, -1.04, 0.11, 0.68, m.paleMarble, 'gold-dome', 0.48)
      addDetailedTower(g, m, -1.16, 0.3, -0.52, 0.1, 0.64, m.granite, 'slate', 0.52) // Ravenry Tower
      addClockworkArmillary(g, m, -0.78, 0.9, -0.76, 0.28, 0.64)

      // THE STARRY SEPT (local -0.74, 0.34) — Downstream grand black-and-white marble religious complex!
      addPart(g, new THREE.CylinderGeometry(0.42, 0.48, 0.16, 8), m.darkStone, -0.74, 0.2, 0.34, 0.26)
      addPart(g, new THREE.CylinderGeometry(0.32, 0.36, 0.34, 8), m.paleMarble, -0.74, 0.42, 0.34, 0.36)
      addFlyingButtressRing(g, m, -0.74, 0.28, 0.34, 0.32, 0.32, 6, m.paleMarble, 0.42)
      addRibbedDome(g, m, -0.74, 0.6, 0.34, 0.28, m.obsidian, m.brassGear, 0.48, { ribs: 8 })
      for (let t = 0; t < 4; t++) {
        const a = (t / 4) * Math.PI * 2 + Math.PI / 4
        addDetailedTower(g, m, -0.74 + Math.cos(a) * 0.34, 0.28, 0.34 + Math.sin(a) * 0.34, 0.055, 0.56, m.paleMarble, 'slate', 0.54, { noWindows: true })
      }

      // THE HIGHTOWER ON BATTLE ISLE (local 0.48, 0.78) — Fused black-stone base + 800ft stepped lighthouse
      // crowned by blazing emerald-green / gold beacon & RuneCharted sweeping volumetric light beam!
      addPart(g, new THREE.CylinderGeometry(0.68, 0.74, 0.08, 12), m.water, 0.48, 0.135, 0.78, 0.06)
      addPart(g, new THREE.BoxGeometry(0.88, 0.32, 0.88), m.obsidian, 0.48, 0.26, 0.78, 0.14) // Ancient fused black-stone labyrinth base
      addPart(g, new THREE.BoxGeometry(0.66, 0.52, 0.66), m.paleMarble, 0.48, 0.64, 0.78, 0.28)
      addFlyingButtressRing(g, m, 0.48, 0.42, 0.78, 0.36, 0.46, 4, m.paleMarble, 0.34)
      addPart(g, new THREE.CylinderGeometry(0.34, 0.42, 0.54, 12), m.paleMarble, 0.48, 1.14, 0.78, 0.42, { twist: 0.45 })
      addPart(g, new THREE.CylinderGeometry(0.24, 0.3, 0.52, 12), m.paleMarble, 0.48, 1.62, 0.78, 0.54, { twist: -0.45 })
      addDetailedTower(g, m, 0.48, 1.86, 0.78, 0.155, 0.46, m.paleMarble, 'battlement', 0.66)
      addPart(g, new THREE.SphereGeometry(0.17, 10, 8), m.emeraldBeacon, 0.48, 2.42, 0.78, 0.78, { isTorch: true, noShadow: true })
      extraMaterials.push(addBeaconLightBeam(g, m, 0.48, 2.44, 0.78, '#52f2a8', 2.8, 0.52, 0.82, { spinSpeed: 0.24, opacity: 0.22 }))
      extraMaterials.push(addBannerAndTorch(g, m, 0.48, 2.58, 0.78, 'hightower'))
      addSmokeColumn(g, m, 0.48, 2.52, 0.78)
      return g
    }

    case 'citadel': {
      addMechanicalBase(g, m, 1.38, m.sandstone)
      addPart(g, new THREE.BoxGeometry(0.26, 0.06, 1.6), m.water, 0, 0.14, 0, 0.06)
      addPart(g, new THREE.BoxGeometry(0.9, 0.12, 0.22), m.paleMarble, 0, 0.22, 0, 0.18)
      addPart(g, new THREE.BoxGeometry(0.54, 0.32, 0.86), m.sandstone, -0.58, 0.3, 0, 0.22)
      addPart(g, new THREE.BoxGeometry(0.54, 0.32, 0.86), m.paleMarble, 0.58, 0.3, 0, 0.26)
      addPart(g, new THREE.SphereGeometry(0.28, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), m.terracotta, -0.58, 0.46, 0, 0.44)
      addDetailedTower(g, m, 0.58, 0.44, -0.24, 0.13, 0.76, m.paleMarble, 'gold-dome', 0.5)
      addDetailedTower(g, m, -0.58, 0.44, 0.28, 0.13, 0.72, m.granite, 'slate', 0.54)
      addClockworkArmillary(g, m, 0, 1.06, 0, 0.34, 0.66)
      addPart(g, new THREE.SphereGeometry(0.08, 8, 8), m.beacon, 0.58, 1.32, -0.24, 0.74, { isTorch: true, noShadow: true })
      return g
    }

    case 'sunspear': {
      addMechanicalBase(g, m, 1.56, m.sandstone)
      // Threefold Winding Wall + SHADOW CITY mudbrick bazaar alleys (local -0.82, 0.24)
      addCrenellatedWall(g, m, 0.14, 0.24, -0.84, 1.56, 0.26, 0.12, m.sandstone, 0.14, 0)
      addCrenellatedWall(g, m, 0.14, 0.24, 0.84, 1.56, 0.26, 0.12, m.sandstone, 0.14, 0)
      addCityDistrict(
        g,
        m,
        [
          [-0.86, 0.14, 0.28, 0.34, 0.22, 0.32],
          [-0.78, 0.14, -0.26, 0.32, 0.24, 0.3],
          [-0.56, 0.14, 0.46, 0.28, 0.2, 0.26],
          [0.54, 0.14, 0.38, 0.28, 0.2, 0.26],
        ],
        m.sandstone,
        m.goldStone,
        m.terracotta,
        0.24
      )
      // Gilded Tower of the Sun & 150-foot Spear Tower
      addDetailedTower(g, m, -0.06, 0.14, 0, 0.3, 0.66, m.sandstone, 'gold-dome', 0.4)
      addDetailedTower(g, m, 0.46, 0.14, -0.12, 0.13, 1.32, m.sandstone, 'terracotta', 0.5)
      addPart(g, new THREE.ConeGeometry(0.11, 0.4, 8), m.goldStone, 0.46, 1.72, -0.12, 0.7)
      extraMaterials.push(addBannerAndTorch(g, m, -0.06, 1.16, 0, 'martell'))
      return g
    }

    case 'starfall': {
      addMechanicalBase(g, m, 1.24, m.paleMarble)
      addPart(g, new THREE.CylinderGeometry(1.16, 1.22, 0.08, 14), m.water, 0, 0.13, 0, 0.05)
      addPart(g, new THREE.CylinderGeometry(0.68, 0.78, 0.26, 10), m.paleMarble, 0, 0.26, 0, 0.16)
      // Iconic Palestone Sword Tower of House Dayne
      addDetailedTower(g, m, 0, 0.36, 0, 0.18, 1.24, m.paleMarble, 'slate', 0.42)
      addDetailedTower(g, m, -0.38, 0.34, 0.2, 0.11, 0.64, m.paleMarble, 'slate', 0.5)
      addDetailedTower(g, m, 0.38, 0.34, -0.2, 0.11, 0.6, m.paleMarble, 'slate', 0.54)
      extraMaterials.push(addBannerAndTorch(g, m, 0, 1.88, 0, 'dayne'))
      return g
    }

    case 'yronwood': {
      addMechanicalBase(g, m, 1.26, m.sandstone)
      // Boneway mountain pass sandstone citadel flanked by red canyon ridges
      addPart(g, new THREE.ConeGeometry(0.52, 0.88, 6), m.redStone, -0.68, 0.48, -0.24, 0.1)
      addPart(g, new THREE.ConeGeometry(0.5, 0.82, 6), m.redStone, 0.68, 0.44, -0.24, 0.12)
      addCrenellatedWall(g, m, 0, 0.32, 0.36, 1.32, 0.34, 0.14, m.sandstone, 0.22, 0)
      addGatehouse(g, m, 0, 0.28, 0.4, m.sandstone, 0.32)
      addMedievalHall(g, m, 0, 0.16, -0.18, 0.62, 0.48, 0.46, m.sandstone, m.terracotta, 0.42)
      addDetailedTower(g, m, -0.46, 0.16, -0.1, 0.14, 0.82, m.sandstone, 'gold-dome', 0.52)
      extraMaterials.push(addBannerAndTorch(g, m, -0.46, 1.14, -0.1, 'martell'))
      return g
    }

    case 'riverrun': {
      addMechanicalBase(g, m, 1.36, m.redStone)
      // Triangular sluice-moat island where Tumblestone meets Red Fork
      addPart(g, new THREE.CylinderGeometry(1.22, 1.28, 0.08, 3), m.water, 0, 0.14, 0, 0.06)
      addPart(g, new THREE.CylinderGeometry(0.84, 0.92, 0.42, 3), m.redStone, 0, 0.35, 0, 0.22)
      addMedievalHall(g, m, 0, 0.52, -0.06, 0.48, 0.48, 0.46, m.redStone, m.roofSlate, 0.42)
      // Water-wheel tower & sandstone gate
      addDetailedTower(g, m, 0, 0.54, 0.38, 0.13, 0.68, m.redStone, 'slate', 0.52)
      addPart(g, new THREE.TorusGeometry(0.14, 0.03, 6, 12), m.timber, 0.42, 0.26, 0.14, 0.64, { ry: Math.PI / 2, detailLevel: 'fine' })
      extraMaterials.push(addBannerAndTorch(g, m, 0, 1.4, 0.38, 'tully'))
      return g
    }

    case 'twins': {
      addMechanicalBase(g, m, 1.44, m.granite)
      addPart(g, new THREE.BoxGeometry(0.46, 0.08, 1.8), m.water, 0, 0.14, 0, 0.06)
      // Fortified multi-arch vaulted stone bridge + central Water Tower + identical Twin Keeps
      addArchedStoneBridge(g, m, 0, 0.14, 0, 1.68, 0.34, 0.26, m.granite, 0.22, { arches: 3 })
      addCrenellatedWall(g, m, 0, 0.48, 0.16, 1.56, 0.11, 0.06, m.darkStone, 0.34, 0)
      addMedievalHall(g, m, -0.82, 0.14, 0, 0.52, 0.7, 0.6, m.darkStone, m.roofSlate, 0.38, { chimney: true })
      addMedievalHall(g, m, 0.82, 0.14, 0, 0.52, 0.7, 0.6, m.darkStone, m.roofSlate, 0.4, { chimney: true })
      addDetailedTower(g, m, 0, 0.44, 0, 0.17, 0.66, m.granite, 'slate', 0.56)
      extraMaterials.push(addBannerAndTorch(g, m, -0.82, 1.18, 0, 'frey'))
      return g
    }

    case 'tarth': {
      addMechanicalBase(g, m, 1.32, m.paleMarble)
      addHarborComplex(g, m, 0, 0.13, 0.94, 1.24, 0.36, 2)
      addPart(g, new THREE.CylinderGeometry(0.84, 0.94, 0.22, 12), m.greenery, 0, 0.22, -0.14, 0.12)
      // Gleaming white marble coastal towers of Evenfall Hall
      addMedievalHall(g, m, 0, 0.3, -0.18, 0.56, 0.44, 0.48, m.paleMarble, m.roofSlate, 0.32)
      addDetailedTower(g, m, -0.36, 0.3, -0.06, 0.13, 0.82, m.paleMarble, 'slate', 0.46)
      addDetailedTower(g, m, 0.36, 0.3, -0.24, 0.13, 0.76, m.paleMarble, 'slate', 0.52)
      extraMaterials.push(addBannerAndTorch(g, m, -0.36, 1.34, -0.06, 'baratheon'))
      return g
    }

    case 'blackhaven': {
      addMechanicalBase(g, m, 1.28, m.obsidian)
      // Black-basalt marcher fortress encircled by deep dark dry-moat ring
      addPart(g, new THREE.TorusGeometry(0.98, 0.12, 6, 18), m.windowDark, 0, 0.15, 0, 0.08, { rx: Math.PI / 2 })
      addCrenellatedWall(g, m, 0, 0.32, -0.68, 1.36, 0.36, 0.13, m.obsidian, 0.18, 0)
      addCrenellatedWall(g, m, 0, 0.32, 0.68, 1.36, 0.36, 0.13, m.obsidian, 0.18, 0)
      addGatehouse(g, m, 0, 0.28, 0.72, m.obsidian, 0.3, { drawbridge: true })
      addMedievalHall(g, m, 0, 0.16, -0.04, 0.58, 0.56, 0.52, m.obsidian, m.roofSlate, 0.42)
      addDetailedTower(g, m, -0.58, 0.16, -0.56, 0.14, 0.78, m.obsidian, 'slate', 0.5)
      addDetailedTower(g, m, 0.58, 0.16, 0.56, 0.14, 0.72, m.obsidian, 'slate', 0.54)
      extraMaterials.push(addBannerAndTorch(g, m, -0.58, 1.18, -0.56, 'baratheon'))
      return g
    }

    case 'white-harbor': {
      addMechanicalBase(g, m, 1.54, m.paleMarble)
      // Harbor piers, Seal Rock ringfort & Manderly shipyard
      addHarborComplex(g, m, 0, 0.13, 1.06, 1.54, 0.44, 3)
      addDetailedTower(g, m, 0.88, 0.14, 0.88, 0.16, 0.46, m.darkStone, 'slate', 0.26)
      // Whitewashed stone merchant streets & Sept of the Snows
      addCityDistrict(
        g,
        m,
        [
          [-0.66, 0.16, 0.26, 0.36, 0.24, 0.34],
          [-0.14, 0.16, 0.32, 0.38, 0.24, 0.3],
          [0.44, 0.16, 0.26, 0.34, 0.22, 0.32],
          [-0.58, 0.16, -0.36, 0.36, 0.26, 0.34],
        ],
        m.paleMarble,
        m.roofSlate,
        m.snow,
        0.22
      )
      // New Castle on the white hill + Wolf's Den keep
      addMedievalHall(g, m, 0.24, 0.26, -0.44, 0.56, 0.52, 0.48, m.paleMarble, m.roofSlate, 0.42, { chimney: true })
      addDetailedTower(g, m, 0.58, 0.26, -0.44, 0.14, 0.86, m.paleMarble, 'snow', 0.52)
      extraMaterials.push(addBannerAndTorch(g, m, 0.58, 1.38, -0.44, 'manderly'))
      return g
    }

    case 'moat-cailin': {
      addMechanicalBase(g, m, 1.3, m.moss)
      // Boggy green-black Neck marsh pools surrounding three ancient mossy basalt towers
      addPart(g, new THREE.CylinderGeometry(1.18, 1.24, 0.06, 14), m.water, 0, 0.14, 0, 0.05)
      addPart(g, new THREE.BoxGeometry(0.28, 0.12, 1.75), m.granite, 0, 0.18, 0, 0.12) // Ancient Causeway
      // Gatehouse Tower, Children's Tower & leaning Drunkard's Tower
      addDetailedTower(g, m, -0.44, 0.14, -0.24, 0.19, 0.86, m.darkStone, 'ruined', 0.28)
      addDetailedTower(g, m, 0.46, 0.14, -0.18, 0.17, 0.94, m.granite, 'ruined', 0.38)
      addDetailedTower(g, m, 0.06, 0.14, 0.44, 0.18, 0.72, m.darkStone, 'ruined', 0.48, { rz: 0.14 })
      addPart(g, new THREE.BoxGeometry(0.7, 0.16, 0.12), m.moss, -0.02, 0.22, -0.22, 0.56, { detailLevel: 'fine' })
      return g
    }

    case 'deepwood-motte': {
      addMechanicalBase(g, m, 1.26, m.greenery)
      // Timber motte-and-bailey earthen mound ringed by wooden log palisade & pine clearing
      addPart(g, new THREE.CylinderGeometry(0.82, 1.06, 0.32, 12), m.moss, 0, 0.26, 0, 0.12)
      addCrenellatedWall(g, m, 0, 0.48, -0.58, 1.16, 0.24, 0.08, m.timber, 0.24, 0)
      addCrenellatedWall(g, m, 0, 0.48, 0.58, 1.16, 0.24, 0.08, m.timber, 0.24, 0)
      addCrenellatedWall(g, m, -0.58, 0.48, 0, 1.16, 0.24, 0.08, m.timber, 0.26, Math.PI / 2)
      addCrenellatedWall(g, m, 0.58, 0.48, 0, 1.16, 0.24, 0.08, m.timber, 0.26, Math.PI / 2)
      // Long log Great Hall & square timber watchtower
      addMedievalHall(g, m, -0.06, 0.4, -0.04, 0.58, 0.38, 0.36, m.timber, m.snow, 0.4, { chimney: true })
      addDetailedTower(g, m, 0.34, 0.4, 0.22, 0.13, 0.66, m.timber, 'snow', 0.52, { sides: 4 })
      extraMaterials.push(addBannerAndTorch(g, m, 0.34, 1.3, 0.22, 'stark'))
      addSmokeColumn(g, m, -0.2, 0.92, -0.04)
      return g
    }

    case 'last-hearth': {
      addMechanicalBase(g, m, 1.22, m.granite)
      // Rugged stone-and-timber northern hall of House Umber with stout corner timber bastions
      addCrenellatedWall(g, m, 0, 0.26, -0.68, 1.36, 0.26, 0.1, m.granite, 0.16, 0)
      addCrenellatedWall(g, m, 0, 0.26, 0.68, 1.36, 0.26, 0.1, m.granite, 0.16, 0)
      addMedievalHall(g, m, 0, 0.16, 0, 0.68, 0.48, 0.52, m.timber, m.snow, 0.36, { chimney: true })
      addDetailedTower(g, m, -0.58, 0.16, -0.52, 0.14, 0.66, m.granite, 'snow', 0.46)
      addDetailedTower(g, m, 0.58, 0.16, 0.52, 0.14, 0.62, m.granite, 'snow', 0.5)
      extraMaterials.push(addBannerAndTorch(g, m, 0, 0.92, 0, 'umber'))
      addSmokeColumn(g, m, -0.18, 0.86, 0)
      return g
    }

    case 'wall': {
      // The monumental continuous coast-to-coast ice barrier is rendered by theWallSystem.js;
      // this central anchor adds the historic Nightfort watch-spur, timber parapet walk & Watch banner.
      addDetailedTower(g, m, 0, 0.14, 0.44, 0.16, 0.92, m.darkStone, 'snow', 0.24)
      addMedievalHall(g, m, 0.34, 0.14, 0.56, 0.42, 0.26, 0.3, m.granite, m.snow, 0.34, { chimney: true })
      addPart(g, new THREE.BoxGeometry(0.86, 0.055, 0.055), m.timber, 0, 1.32, 0.18, 0.42, { detailLevel: 'fine' })
      extraMaterials.push(addBannerAndTorch(g, m, 0, 1.38, 0.44, 'nights-watch'))
      addSmokeColumn(g, m, 0.24, 0.6, 0.56)
      return g
    }

    case 'castle-black': {
      // Natural snow-covered craggy rock earthworks (NO floating circular brass coaster against The Wall!)
      addPart(g, createSculptedFoundationGeometry(1.16, 1.48, 0.72, 20, 4.2), m.erodedGranite, 0, -0.24, 0.22, 0.0)
      addPart(g, createSculptedFoundationGeometry(1.08, 1.18, 0.16, 18, 6.1), m.snow, 0, 0.08, 0.22, 0.04)
      // Castle Black's iconic timber elevator scaffold, double guide rails, wooden winch-house, rising iron cage & 5-flight switchback stairs
      addPart(g, new THREE.BoxGeometry(0.18, 1.14, 0.12), m.timber, 0, 0.58, -0.22, 0.24)
      addPart(g, new THREE.BoxGeometry(0.24, 0.18, 0.2), m.timber, 0, 1.24, -0.2, 0.36, { detailLevel: 'fine' }) // Top winch-house
      addPart(g, new THREE.BoxGeometry(0.15, 0.14, 0.14), m.iron || m.brassGear, 0, 0.24, -0.15, 0.55, {
        isElevator: true,
        elevatorSpan: 0.84,
        detailLevel: 'fine',
      })
      addPart(g, new THREE.TorusGeometry(0.11, 0.022, 5, 12), m.brassGear, 0, 1.18, -0.21, 0.48, {
        isGear: true,
        spinSpeed: 1.4,
        detailLevel: 'fine',
        noShadow: true,
      })
      addTimberSwitchbackStairs(g, m, 0.62, 0.14, -0.24, 0.54, 1.02, 5, m.timber, 0.32)
      // Hardin's Tower, King's Tower, Lord Commander's Tower, Shieldhall & Stone Courtyard Barracks
      addDetailedTower(g, m, -0.58, 0.14, 0.28, 0.155, 0.78, m.darkStone, 'snow', 0.38)
      addDetailedTower(g, m, -0.24, 0.14, 0.54, 0.135, 0.68, m.granite, 'slate', 0.42)
      addMedievalHall(g, m, 0.34, 0.14, 0.34, 0.66, 0.36, 0.44, m.granite, m.snow, 0.46, { chimney: true, portico: true })
      addMedievalHall(g, m, -0.44, 0.14, 0.68, 0.38, 0.24, 0.28, m.timber, m.snow, 0.5, { detailLevel: 'fine' })
      extraMaterials.push(addBannerAndTorch(g, m, -0.58, 1.2, 0.28, 'nights-watch'))
      addSmokeColumn(g, m, 0.14, 0.66, 0.34)
      return g
    }

    case 'eastwatch': {
      // Natural coastal black-rock headland anchoring the eastern terminus of the continuous Wall on the Bay of Seals
      addPart(g, createSculptedFoundationGeometry(1.16, 1.46, 0.72, 18, 9.1), m.erodedGranite, 0.06, -0.24, 0.24, 0.0)
      addPart(g, createSculptedFoundationGeometry(1.06, 1.16, 0.15, 16, 2.7), m.darkStone, 0.06, 0.08, 0.24, 0.04)
      addHarborComplex(g, m, 0.36, 0.13, 0.84, 1.15, 0.38, 2)
      addDetailedTower(g, m, 0.44, 0.14, -0.14, 0.185, 0.88, m.darkStone, 'snow', 0.36)
      addMedievalHall(g, m, -0.24, 0.14, 0.26, 0.56, 0.34, 0.4, m.granite, m.snow, 0.44, { chimney: true })
      extraMaterials.push(addBannerAndTorch(g, m, 0.44, 1.32, -0.14, 'nights-watch'))
      return g
    }

    case 'dreadfort': {
      addMechanicalBase(g, m, 1.26, m.darkStone)
      // Grim triangular spiked dark-stone keep of House Bolton
      addPart(g, new THREE.CylinderGeometry(0.86, 0.98, 0.46, 3), m.darkStone, 0, 0.32, 0, 0.14)
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + Math.PI / 6
        addDetailedTower(g, m, Math.cos(a) * 0.72, 0.14, Math.sin(a) * 0.72, 0.13, 0.76, m.obsidian, 'valyrian-horn', 0.34 + i * 0.06)
      }
      addDetailedTower(g, m, 0, 0.48, 0, 0.2, 0.9, m.obsidian, 'valyrian-horn', 0.48)
      extraMaterials.push(addBannerAndTorch(g, m, 0, 1.6, 0, 'bolton'))
      return g
    }

    case 'horn-hill': {
      addMechanicalBase(g, m, 1.32, m.greenery)
      // Red-sandstone hunting hill fortress of House Tarly amidst formal Reach greenery
      addPart(g, new THREE.CylinderGeometry(1.06, 1.18, 0.22, 12), m.greenery, 0, 0.2, 0, 0.1)
      addCrenellatedWall(g, m, 0, 0.4, -0.62, 1.24, 0.28, 0.1, m.redStone, 0.2, 0)
      addCrenellatedWall(g, m, 0, 0.4, 0.62, 1.24, 0.28, 0.1, m.redStone, 0.2, 0)
      addMedievalHall(g, m, 0, 0.28, 0, 0.62, 0.48, 0.52, m.sandstone, m.terracotta, 0.36, { chimney: true })
      addDetailedTower(g, m, -0.44, 0.28, -0.36, 0.13, 0.78, m.redStone, 'terracotta', 0.48)
      addDetailedTower(g, m, 0.44, 0.28, 0.36, 0.13, 0.72, m.redStone, 'terracotta', 0.52)
      extraMaterials.push(addBannerAndTorch(g, m, -0.44, 1.26, -0.36, 'tarly'))
      return g
    }

    case 'ashford': {
      addMechanicalBase(g, m, 1.34, m.greenery)
      // Triangular stone castle + colorful Ashford Meadow medieval tourney pavilions!
      addPart(g, new THREE.CylinderGeometry(0.56, 0.64, 0.38, 3), m.sandstone, -0.42, 0.32, -0.22, 0.18)
      addDetailedTower(g, m, -0.42, 0.46, -0.22, 0.15, 0.66, m.sandstone, 'terracotta', 0.36)
      // Tourney meadow jousting pavilion tents (blue, crimson & gold!)
      const tents = [
        [0.42, 0.16, -0.34, m.clothBlue],
        [0.64, 0.16, 0.08, m.clothRed],
        [0.32, 0.16, 0.42, m.clothGold],
        [-0.18, 0.16, 0.56, m.clothBlue],
      ]
      tents.forEach(([tx, ty, tz, mat], i) => {
        addPart(g, new THREE.ConeGeometry(0.16, 0.26, 6), mat, tx, ty + 0.13, tz, 0.44 + i * 0.06, { detailLevel: 'fine' })
      })
      extraMaterials.push(addBannerAndTorch(g, m, -0.42, 1.32, -0.22, 'tyrell'))
      return g
    }

    case 'bitterbridge': {
      addMechanicalBase(g, m, 1.34, m.granite)
      addPart(g, new THREE.BoxGeometry(0.42, 0.08, 1.72), m.water, 0, 0.14, 0, 0.06)
      // Multi-arch stone bridge spanning the Mander + eastern keep
      addPart(g, new THREE.BoxGeometry(1.54, 0.22, 0.28), m.sandstone, 0, 0.3, 0, 0.2)
      addMedievalHall(g, m, 0.58, 0.16, -0.18, 0.52, 0.48, 0.48, m.granite, m.terracotta, 0.36)
      addDetailedTower(g, m, 0.58, 0.16, 0.28, 0.14, 0.78, m.granite, 'terracotta', 0.48)
      addDetailedTower(g, m, -0.64, 0.16, 0, 0.12, 0.58, m.sandstone, 'terracotta', 0.5)
      extraMaterials.push(addBannerAndTorch(g, m, 0.58, 1.14, 0.28, 'tyrell'))
      return g
    }

    case 'tumbleton': {
      addMechanicalBase(g, m, 1.36, m.sandstone)
      // Walled prosperous Reach market town with central marketplace & stout keep
      addCrenellatedWall(g, m, 0, 0.24, -0.82, 1.62, 0.24, 0.1, m.sandstone, 0.14, 0)
      addCrenellatedWall(g, m, 0, 0.24, 0.82, 1.62, 0.24, 0.1, m.sandstone, 0.14, 0)
      addGatehouse(g, m, 0, 0.22, 0.84, m.sandstone, 0.24)
      addCityDistrict(
        g,
        m,
        [
          [-0.48, 0.14, 0.24, 0.34, 0.22, 0.3],
          [0.44, 0.14, 0.22, 0.34, 0.22, 0.3],
          [-0.46, 0.14, -0.34, 0.32, 0.24, 0.28],
        ],
        m.timber,
        m.terracotta,
        m.roofSlate,
        0.28
      )
      addDetailedTower(g, m, 0.38, 0.14, -0.34, 0.18, 0.78, m.granite, 'terracotta', 0.44)
      extraMaterials.push(addBannerAndTorch(g, m, 0.38, 1.14, -0.34, 'tyrell'))
      return g
    }

    case 'griffins-roost': {
      addMechanicalBase(g, m, 1.28, m.redStone)
      // Narrow red-rock cliff headland jutting over Shipbreaker Bay
      addPart(g, new THREE.CylinderGeometry(1.18, 1.24, 0.08, 12), m.water, 0, 0.13, 0, 0.05)
      addPart(g, new THREE.BoxGeometry(0.76, 0.56, 1.38), m.redStone, 0, 0.4, 0, 0.12)
      addMedievalHall(g, m, 0, 0.64, -0.14, 0.46, 0.44, 0.52, m.redStone, m.roofSlate, 0.36)
      addDetailedTower(g, m, 0, 0.64, 0.42, 0.14, 0.78, m.redStone, 'slate', 0.48)
      addDetailedTower(g, m, 0, 0.64, -0.52, 0.12, 0.64, m.redStone, 'slate', 0.54)
      extraMaterials.push(addBannerAndTorch(g, m, 0, 1.66, 0.42, 'baratheon'))
      return g
    }

    case 'isle-of-faces': {
      addMechanicalBase(g, m, 1.24, m.greenery)
      addPart(g, new THREE.CylinderGeometry(1.16, 1.22, 0.08, 16), m.water, 0, 0.14, 0, 0.06)
      addPart(g, new THREE.CylinderGeometry(0.62, 0.72, 0.18, 12), m.greenery, 0, 0.22, 0, 0.2)
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2
        const r = i === 0 ? 0 : 0.36
        addWeirwoodTree(g, m, Math.cos(a) * r, 0.28, Math.sin(a) * r, i === 0 ? 1.15 : 0.85, 0.4 + i * 0.05)
      }
      return g
    }

    case 'tower-of-joy': {
      addMechanicalBase(g, m, 1.0, m.sandstone)
      addPart(g, new THREE.CylinderGeometry(0.56, 0.68, 0.24, 8), m.sandstone, 0, 0.2, 0, 0.14)
      addDetailedTower(g, m, 0, 0.3, 0, 0.21, 1.12, m.sandstone, 'ruined', 0.42)
      return g
    }

    case 'always-winter': {
      addMechanicalBase(g, m, 1.24, m.snow)
      addPart(g, new THREE.CylinderGeometry(0.94, 1.1, 0.18, 8), m.snow, 0, 0.18, 0, 0.1)
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2
        addPart(g, new THREE.ConeGeometry(0.12, 0.82, 5), m.ice, Math.cos(a) * 0.6, 0.54, Math.sin(a) * 0.6, 0.32 + i * 0.06)
      }
      addPart(g, new THREE.ConeGeometry(0.24, 1.26, 6), m.ice, 0, 0.76, 0, 0.58)
      return g
    }

    case 'northern-keep': {
      addMechanicalBase(g, m, 1.18, m.granite)
      addCrenellatedWall(g, m, 0, 0.26, -0.58, 1.18, 0.26, 0.1, m.granite, 0.14, 0)
      addCrenellatedWall(g, m, 0, 0.26, 0.58, 1.18, 0.26, 0.1, m.granite, 0.14, 0)
      addMedievalHall(g, m, 0, 0.16, 0, 0.56, 0.54, 0.52, m.darkStone, m.snow, 0.36, { chimney: true })
      addDetailedTower(g, m, -0.48, 0.16, -0.42, 0.12, 0.64, m.granite, 'snow', 0.46)
      addDetailedTower(g, m, 0.48, 0.16, 0.42, 0.12, 0.62, m.granite, 'snow', 0.5)
      extraMaterials.push(addBannerAndTorch(g, m, 0, 1.0, 0, loc.houseId || 'stark'))
      addSmokeColumn(g, m, -0.14, 0.88, 0)
      return g
    }

    case 'port-fortress': {
      addMechanicalBase(g, m, 1.28, m.granite)
      addHarborComplex(g, m, 0.08, 0.13, 0.86, 1.38, 0.38, 2)
      addMedievalHall(g, m, 0.26, 0.16, -0.16, 0.52, 0.42, 0.44, m.sandstone, m.terracotta, 0.34)
      addDetailedTower(g, m, -0.38, 0.16, -0.18, 0.18, 0.78, m.paleMarble, 'slate', 0.44)
      extraMaterials.push(addBannerAndTorch(g, m, -0.38, 1.22, -0.18, loc.houseId || 'manderly'))
      return g
    }

    case 'iron-keep': {
      addMechanicalBase(g, m, 1.18, m.darkStone)
      addPart(g, new THREE.CylinderGeometry(1.08, 1.14, 0.08, 12), m.water, 0, 0.13, 0, 0.05)
      addPart(g, new THREE.ConeGeometry(0.7, 0.62, 6), m.obsidian, 0, 0.36, 0, 0.14)
      addMedievalHall(g, m, 0, 0.56, 0, 0.54, 0.48, 0.48, m.darkStone, m.roofSlate, 0.4)
      addDetailedTower(g, m, 0.34, 0.54, -0.22, 0.11, 0.68, m.darkStone, 'slate', 0.52)
      extraMaterials.push(addBannerAndTorch(g, m, 0, 1.28, 0, 'greyjoy'))
      return g
    }

    case 'settlement-keep': {
      addMechanicalBase(g, m, 1.18, m.sandstone)
      addCrenellatedWall(g, m, 0, 0.24, 0.54, 1.1, 0.24, 0.09, m.sandstone, 0.14, 0)
      addMedievalHall(g, m, 0, 0.16, -0.04, 0.52, 0.5, 0.46, m.granite, m.terracotta, 0.34, { chimney: true })
      addDetailedTower(g, m, 0.42, 0.16, -0.32, 0.12, 0.66, m.granite, 'terracotta', 0.48)
      extraMaterials.push(addBannerAndTorch(g, m, 0, 0.94, -0.04, loc.houseId || 'tyrell'))
      return g
    }

    case 'desert-keep':
    case 'desert-town': {
      addMechanicalBase(g, m, 1.18, m.sandstone)
      addCityDistrict(
        g,
        m,
        [
          [-0.42, 0.14, 0.26, 0.32, 0.24, 0.28],
          [0.42, 0.14, -0.22, 0.3, 0.24, 0.28],
        ],
        m.sandstone,
        m.goldStone,
        m.sandstone,
        0.2
      )
      addDetailedTower(g, m, 0, 0.16, 0, 0.26, 0.64, m.sandstone, 'gold-dome', 0.38)
      addDetailedTower(g, m, -0.44, 0.16, -0.26, 0.1, 0.8, m.sandstone, 'terracotta', 0.48)
      extraMaterials.push(addBannerAndTorch(g, m, 0, 1.08, 0, loc.houseId || 'martell'))
      return g
    }

    case 'mountain-pass': {
      addMechanicalBase(g, m, 1.14, m.granite)
      addPart(g, new THREE.ConeGeometry(0.58, 1.12, 6), m.granite, -0.54, 0.58, 0, 0.14)
      addPart(g, new THREE.ConeGeometry(0.6, 1.2, 6), m.granite, 0.54, 0.62, 0, 0.18)
      addGatehouse(g, m, 0, 0.26, 0, m.darkStone, 0.4)
      extraMaterials.push(addBannerAndTorch(g, m, 0, 0.72, 0, loc.houseId || 'arryn'))
      return g
    }

    case 'forest-landmark': {
      addMechanicalBase(g, m, 1.08, m.greenery)
      addPart(g, new THREE.CylinderGeometry(0.94, 1.0, 0.12, 12), m.greenery, 0, 0.18, 0, 0.12)
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2
        const r = i === 0 ? 0 : 0.48
        addPart(g, new THREE.ConeGeometry(0.18, 0.76, 6), m.greenery, Math.cos(a) * r, 0.56, Math.sin(a) * r, 0.24 + i * 0.06)
      }
      return g
    }

    case 'ford-landmark': {
      addMechanicalBase(g, m, 1.08, m.sandstone)
      addPart(g, new THREE.BoxGeometry(1.26, 0.08, 0.46), m.water, 0, 0.14, 0, 0.08)
      addPart(g, new THREE.BoxGeometry(0.34, 0.12, 1.16), m.sandstone, 0, 0.18, 0, 0.28)
      addMedievalHall(g, m, 0.48, 0.16, 0.38, 0.34, 0.22, 0.26, m.timber, m.roofSlate, 0.48) // Crossroads Inn!
      return g
    }

    case 'seagard': {
      addMechanicalBase(g, m, 1.34, m.granite)
      addHarborComplex(g, m, -0.12, 0.13, 0.96, 1.32, 0.38, 2)
      addCrenellatedWall(g, m, 0, 0.26, -0.68, 1.38, 0.28, 0.1, m.granite, 0.16, 0)
      addMedievalHall(g, m, -0.22, 0.16, -0.12, 0.56, 0.44, 0.48, m.granite, m.roofSlate, 0.34, { chimney: true })
      // Towering Sea-Watch Bell Tower of House Mallister
      addDetailedTower(g, m, 0.44, 0.16, 0.12, 0.16, 1.04, m.darkStone, 'slate', 0.46)
      addPart(g, new THREE.SphereGeometry(0.06, 6, 6), m.goldStone, 0.44, 1.26, 0.12, 0.68, { detailLevel: 'fine' })
      extraMaterials.push(addBannerAndTorch(g, m, 0.44, 1.5, 0.12, 'tully'))
      return g
    }

    case 'maidenpool': {
      addMechanicalBase(g, m, 1.38, m.redStone)
      addHarborComplex(g, m, 0.08, 0.13, 0.98, 1.4, 0.38, 2)
      // Pink-stone walled bay port town & Jonquil's Pool
      addCrenellatedWall(g, m, 0, 0.26, -0.74, 1.5, 0.26, 0.1, m.redStone, 0.14, 0)
      addCityDistrict(
        g,
        m,
        [
          [-0.56, 0.15, 0.18, 0.34, 0.22, 0.3],
          [0.54, 0.15, 0.2, 0.34, 0.22, 0.3],
          [-0.48, 0.15, -0.34, 0.34, 0.24, 0.3],
        ],
        m.redStone,
        m.terracotta,
        m.roofSlate,
        0.24
      )
      addPart(g, new THREE.CylinderGeometry(0.22, 0.24, 0.06, 12), m.water, 0.04, 0.16, 0.16, 0.4, { detailLevel: 'fine' })
      addDetailedTower(g, m, 0.34, 0.16, -0.38, 0.16, 0.84, m.redStone, 'terracotta', 0.46)
      extraMaterials.push(addBannerAndTorch(g, m, 0.34, 1.24, -0.38, 'tully'))
      return g
    }

    case 'duskendale': {
      addMechanicalBase(g, m, 1.38, m.granite)
      addHarborComplex(g, m, 0.1, 0.13, 0.98, 1.38, 0.38, 2)
      addCityDistrict(
        g,
        m,
        [
          [-0.56, 0.15, 0.24, 0.36, 0.24, 0.32],
          [0.02, 0.15, 0.34, 0.34, 0.22, 0.28],
          [0.54, 0.15, 0.22, 0.34, 0.22, 0.3],
        ],
        m.sandstone,
        m.roofSlate,
        m.terracotta,
        0.22
      )
      // Square cliffside Dun Fort overlooking Blackwater Bay
      addPart(g, new THREE.BoxGeometry(0.68, 0.34, 0.64), m.darkStone, -0.18, 0.32, -0.44, 0.3)
      addDetailedTower(g, m, -0.44, 0.44, -0.66, 0.12, 0.66, m.darkStone, 'slate', 0.46, { sides: 4 })
      addDetailedTower(g, m, 0.1, 0.44, -0.22, 0.12, 0.62, m.darkStone, 'slate', 0.5, { sides: 4 })
      extraMaterials.push(addBannerAndTorch(g, m, -0.44, 1.3, -0.66, 'targaryen'))
      return g
    }

    case 'lake-landmark': {
      addPart(g, new THREE.TorusGeometry(1.18, 0.038, 6, 32), m.brassGear, 0, 0.14, 0, 0.1, { rx: Math.PI / 2, twist: 0.9, noShadow: true })
      if (loc.id === 'gods-eye') {
        // Sacred wooded Isle of Faces directly at the heart of the God's Eye!
        addPart(g, new THREE.CylinderGeometry(1.12, 1.16, 0.06, 18), m.water, 0, 0.12, 0, 0.04)
        addPart(g, new THREE.CylinderGeometry(0.56, 0.68, 0.18, 12), m.greenery, 0, 0.19, 0, 0.18)
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2
          const r = i === 0 ? 0 : 0.32
          addWeirwoodTree(g, m, Math.cos(a) * r, 0.28, Math.sin(a) * r, i === 0 ? 1.1 : 0.78, 0.38 + i * 0.05)
        }
      } else {
        addHarborComplex(g, m, 0, 0.08, 0, 0.7, 0.3, 1)
      }
      return g
    }

    case 'ruins': {
      addMechanicalBase(g, m, 1.14, m.darkStone)
      addDetailedTower(g, m, -0.44, 0.14, -0.16, 0.16, 0.78, m.darkStone, 'ruined', 0.18)
      addDetailedTower(g, m, 0.38, 0.14, -0.1, 0.18, 0.88, m.granite, 'ruined', 0.3)
      addDetailedTower(g, m, 0.04, 0.14, 0.38, 0.15, 0.64, m.darkStone, 'ruined', 0.44)
      return g
    }

    default:
      return null
  }
}
