// Dedicated Unique 3D Architectural Builders for Essos & Southern Lands
// Covers Braavos, Pentos, Volantis, Qarth, Myr, Lys, Tyrosh, Norvos, Qohor, Lorath,
// Ibben, Mantarys, Tolos, Elyria, Meereen, Yunkai, Astapor, Vaes Dothrak, Old Valyria,
// Yi Ti, Five Forts, Asshai, and Ruins of Yeen — each with its own recognizable silhouette.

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
  addSmokeColumn,
} from './architecturePrimitives'
import { buildVaesDothrakArchitecture } from './vaesDothrakSculpture'
import { buildBraavosArchitecture } from './braavosTitanSculpture'
import { buildValyriaArchitecture } from './valyriaArchitecture'
import { addBrokenTower, addCollapsedArch, addFallenStatue, addOvergrownVines, addRubbleField } from './ruinGenerator'

export function buildEssosArchitecture(loc, m, eraState = null) {
  const g = new THREE.Group()
  const type = loc.archetype

  switch (type) {
    case 'braavos': {
      return buildBraavosArchitecture(g, m)
    }

    case 'pentos': {
      addMechanicalBase(g, m, 1.46, m.sandstone)
      addHarborComplex(g, m, 0, 0.13, 0.96, 1.4, 0.38, 2)
      addCrenellatedWall(g, m, 0, 0.26, -0.82, 1.58, 0.28, 0.12, m.sandstone, 0.12, 0)
      addCityDistrict(
        g,
        m,
        [
          [-0.58, 0.14, 0.18, 0.36, 0.26, 0.34],
          [0.58, 0.14, 0.2, 0.36, 0.26, 0.34],
        ],
        m.sandstone,
        m.terracotta,
        m.goldStone,
        0.22
      )
      // Iconic square red-brick merchant towers of Pentos
      ;[[-0.5, -0.38, 0.92], [0.52, -0.34, 1.0], [-0.46, 0.4, 0.8], [0.52, 0.38, 0.86]].forEach(([tx, tz, th], i) => {
        addDetailedTower(g, m, tx, 0.16, tz, 0.14, th, m.redStone, 'terracotta', 0.32 + i * 0.06, { sides: 4 })
      })
      // Prince's Palace & gilded central dome
      addMedievalHall(g, m, 0, 0.16, -0.08, 0.56, 0.46, 0.5, m.paleMarble, m.goldStone, 0.44)
      addPart(g, new THREE.SphereGeometry(0.24, 10, 8), m.goldStone, 0, 0.88, -0.08, 0.62)
      return g
    }

    case 'volantis': {
      addMechanicalBase(g, m, 1.6, m.sandstone)
      // Broad mouth of the Great Rhoyne + crowded multi-arched Long Bridge
      addPart(g, new THREE.BoxGeometry(0.52, 0.08, 1.9), m.water, 0, 0.14, 0, 0.06)
      addPart(g, new THREE.BoxGeometry(1.58, 0.24, 0.28), m.sandstone, 0, 0.28, 0.12, 0.22)
      addPart(g, new THREE.BoxGeometry(1.48, 0.14, 0.24), m.terracotta, 0, 0.46, 0.12, 0.36)
      addDetailedTower(g, m, -0.58, 0.34, 0.12, 0.11, 0.52, m.sandstone, 'terracotta', 0.42)
      addDetailedTower(g, m, 0.58, 0.34, 0.12, 0.11, 0.52, m.obsidian, 'terracotta', 0.44)
      // Old Volantis behind the fused Valyrian Black Walls (east bank)
      addCrenellatedWall(g, m, 0.72, 0.32, -0.58, 0.72, 0.4, 0.14, m.obsidian, 0.26, 0)
      addPart(g, new THREE.BoxGeometry(0.7, 0.38, 1.08), m.obsidian, 0.72, 0.32, -0.04, 0.28)
      // Monumental Temple of the Lord of Light (red pillars & blazing eternal brazier)
      addDetailedTower(g, m, 0.72, 0.5, -0.04, 0.26, 0.62, m.redStone, 'ruined', 0.5)
      addPart(g, new THREE.SphereGeometry(0.16, 8, 8), m.lava, 0.72, 1.2, -0.04, 0.74, { isTorch: true, noShadow: true })
      // Western Merchant District & harbor
      addCityDistrict(
        g,
        m,
        [
          [-0.72, 0.16, -0.28, 0.46, 0.28, 0.42],
          [-0.74, 0.16, 0.48, 0.44, 0.24, 0.36],
        ],
        m.sandstone,
        m.terracotta,
        m.goldStone,
        0.32
      )
      addSmokeColumn(g, m, 0.72, 1.24, -0.04)
      return g
    }

    case 'qarth': {
      addMechanicalBase(g, m, 1.48, m.sandstone)
      addHarborComplex(g, m, 0, 0.13, 1.06, 1.26, 0.36, 2)
      // Triple concentric carved walls (Red Sandstone -> Grey Granite -> Black Marble)
      addPart(g, new THREE.TorusGeometry(1.04, 0.11, 6, 24), m.redStone, 0, 0.22, -0.04, 0.12, { rx: Math.PI / 2, twist: 0.6 })
      addPart(g, new THREE.TorusGeometry(0.72, 0.1, 6, 22), m.granite, 0, 0.32, -0.04, 0.28, { rx: Math.PI / 2, twist: -0.6 })
      addPart(g, new THREE.TorusGeometry(0.42, 0.09, 6, 20), m.obsidian, 0, 0.42, -0.04, 0.44, { rx: Math.PI / 2, twist: 0.6 })
      // Gilded Pureborn palaces & windowless black House of the Undying spire
      addDetailedTower(g, m, 0, 0.2, -0.04, 0.14, 1.08, m.obsidian, 'valyrian-horn', 0.62, { noWindows: true })
      addDetailedTower(g, m, -0.38, 0.18, 0.24, 0.18, 0.46, m.paleMarble, 'gold-dome', 0.52)
      addDetailedTower(g, m, 0.38, 0.18, -0.26, 0.16, 0.42, m.sandstone, 'copper-dome', 0.56)
      return g
    }

    case 'myr': {
      addMechanicalBase(g, m, 1.4, m.sandstone)
      // Sea of Myrth harbor + artisan glassworks domes + arched aqueduct
      addHarborComplex(g, m, 0, 0.13, 0.96, 1.38, 0.38, 2)
      addPart(g, new THREE.BoxGeometry(1.32, 0.14, 0.12), m.paleMarble, 0, 0.48, -0.58, 0.24) // Aqueduct bridge
      addCityDistrict(
        g,
        m,
        [
          [-0.56, 0.16, 0.18, 0.38, 0.28, 0.36],
          [0.54, 0.16, 0.18, 0.38, 0.28, 0.36],
        ],
        m.sandstone,
        m.terracotta,
        m.clothBlue,
        0.26
      )
      // Glowing glassmaker domes & bell tower
      addPart(g, new THREE.SphereGeometry(0.28, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), m.glass, 0, 0.44, 0.04, 0.48)
      addDetailedTower(g, m, 0, 0.16, 0.04, 0.26, 0.3, m.paleMarble, 'ruined', 0.36)
      addDetailedTower(g, m, -0.44, 0.16, -0.34, 0.12, 0.84, m.sandstone, 'copper-dome', 0.54)
      return g
    }

    case 'lys': {
      addMechanicalBase(g, m, 1.38, m.paleMarble)
      // Lush emerald garden island ringed by turquoise lagoon & white marble pillared villas
      addPart(g, new THREE.CylinderGeometry(1.26, 1.32, 0.08, 16), m.water, 0, 0.14, 0, 0.05)
      addPart(g, new THREE.CylinderGeometry(0.92, 1.0, 0.18, 14), m.greenery, 0, 0.22, 0, 0.14)
      addHarborComplex(g, m, 0, 0.14, 0.94, 1.0, 0.32, 2)
      // Pale-marble pleasure palaces & gilded pleasure-garden domes
      addDetailedTower(g, m, 0, 0.28, -0.06, 0.3, 0.54, m.paleMarble, 'gold-dome', 0.38)
      addDetailedTower(g, m, -0.46, 0.26, 0.18, 0.16, 0.48, m.paleMarble, 'gold-dome', 0.48)
      addDetailedTower(g, m, 0.46, 0.26, -0.18, 0.16, 0.46, m.paleMarble, 'terracotta', 0.52)
      return g
    }

    case 'tyrosh': {
      addMechanicalBase(g, m, 1.38, m.obsidian)
      // Forbidding black-stone island citadel guarding the Stepstones with crimson-tiled spires
      addPart(g, new THREE.CylinderGeometry(1.26, 1.32, 0.08, 12), m.water, 0, 0.13, 0, 0.05)
      addHarborComplex(g, m, 0, 0.14, 0.92, 1.18, 0.34, 2)
      addCrenellatedWall(g, m, 0, 0.3, -0.66, 1.36, 0.34, 0.14, m.obsidian, 0.16, 0)
      addGatehouse(g, m, 0, 0.26, 0.58, m.obsidian, 0.28)
      addMedievalHall(g, m, 0, 0.16, -0.08, 0.64, 0.52, 0.56, m.obsidian, m.clothRed, 0.4)
      addDetailedTower(g, m, -0.52, 0.16, -0.44, 0.14, 0.88, m.obsidian, 'terracotta', 0.48)
      addDetailedTower(g, m, 0.52, 0.16, 0.34, 0.14, 0.82, m.obsidian, 'terracotta', 0.54)
      return g
    }

    case 'norvos': {
      addMechanicalBase(g, m, 1.34, m.granite)
      // Two-tiered steep hillside city crowned by the Three Great Bell Towers (Noom, Narrah, Nyel)
      addPart(g, new THREE.CylinderGeometry(0.96, 1.12, 0.34, 10), m.granite, 0, 0.26, 0, 0.12)
      addPart(g, new THREE.CylinderGeometry(0.64, 0.76, 0.34, 10), m.darkStone, 0, 0.56, -0.06, 0.24)
      addDetailedTower(g, m, -0.34, 0.68, -0.1, 0.12, 0.84, m.paleMarble, 'copper-dome', 0.44)
      addDetailedTower(g, m, 0, 0.68, 0.14, 0.15, 1.02, m.paleMarble, 'gold-dome', 0.52)
      addDetailedTower(g, m, 0.34, 0.68, -0.1, 0.12, 0.78, m.paleMarble, 'copper-dome', 0.58)
      return g
    }

    case 'qohor': {
      addMechanicalBase(g, m, 1.34, m.darkStone)
      // Forest-bordered stone walls, Valyrian steel smithy furnaces & Temple of the Black Goat
      addCrenellatedWall(g, m, 0, 0.28, -0.74, 1.48, 0.3, 0.12, m.darkStone, 0.14, 0)
      addCrenellatedWall(g, m, 0, 0.28, 0.74, 1.48, 0.3, 0.12, m.darkStone, 0.14, 0)
      addMedievalHall(g, m, -0.32, 0.16, -0.1, 0.52, 0.46, 0.5, m.obsidian, m.roofSlate, 0.36, { chimney: true })
      addDetailedTower(g, m, 0.36, 0.16, 0.12, 0.22, 0.76, m.darkStone, 'valyrian-horn', 0.48)
      addPart(g, new THREE.SphereGeometry(0.11, 8, 6), m.lava, -0.32, 0.28, 0.24, 0.68, { isTorch: true, noShadow: true })
      addSmokeColumn(g, m, -0.42, 0.78, -0.1)
      return g
    }

    case 'lorath': {
      addMechanicalBase(g, m, 1.28, m.granite)
      // Misty archipelago stone labyrinth rings of the ancient Maze Makers
      addPart(g, new THREE.CylinderGeometry(1.18, 1.24, 0.08, 12), m.water, 0, 0.13, 0, 0.05)
      addPart(g, new THREE.TorusGeometry(0.84, 0.08, 5, 16), m.granite, 0, 0.24, 0, 0.18, { rx: Math.PI / 2 })
      addPart(g, new THREE.TorusGeometry(0.52, 0.08, 5, 14), m.darkStone, 0, 0.28, 0, 0.3, { rx: Math.PI / 2 })
      addDetailedTower(g, m, 0, 0.18, 0, 0.2, 0.78, m.granite, 'slate', 0.46)
      return g
    }

    case 'ibben': {
      addMechanicalBase(g, m, 1.32, m.darkStone)
      // Subarctic stone-and-timber whaling port, smoky oil tryworks & whaler ships
      addHarborComplex(g, m, 0, 0.13, 0.88, 1.32, 0.4, 2)
      addCityDistrict(
        g,
        m,
        [
          [-0.48, 0.16, 0.12, 0.38, 0.24, 0.32],
          [0.44, 0.16, 0.1, 0.38, 0.24, 0.34],
        ],
        m.timber,
        m.snow,
        m.roofSlate,
        0.24
      )
      addMedievalHall(g, m, 0, 0.16, -0.32, 0.64, 0.42, 0.44, m.darkStone, m.snow, 0.38, { chimney: true })
      addSmokeColumn(g, m, -0.18, 0.76, -0.32)
      addSmokeColumn(g, m, 0.44, 0.46, 0.1)
      return g
    }

    case 'mantarys': {
      addMechanicalBase(g, m, 1.3, m.obsidian)
      // Cursed dark-basalt Demon Road city with crooked twisted Valyrian spires
      addCrenellatedWall(g, m, 0, 0.28, -0.68, 1.38, 0.32, 0.14, m.obsidian, 0.14, 0)
      addDetailedTower(g, m, -0.42, 0.16, -0.24, 0.15, 0.96, m.obsidian, 'valyrian-horn', 0.32, { rz: 0.15 })
      addDetailedTower(g, m, 0.38, 0.16, 0.22, 0.14, 0.88, m.obsidian, 'valyrian-horn', 0.42, { rz: -0.14 })
      addDetailedTower(g, m, 0, 0.16, 0, 0.2, 1.12, m.darkStone, 'ruined', 0.5)
      addPart(g, new THREE.SphereGeometry(0.1, 8, 6), m.shadowGlow, 0, 1.34, 0, 0.74, { isTorch: true, noShadow: true })
      addSmokeColumn(g, m, 0, 1.1, 0)
      return g
    }

    case 'tolos': {
      addMechanicalBase(g, m, 1.32, m.paleMarble)
      // White-cliff coastal slinger fortress overlooking Gulf of Grief
      addHarborComplex(g, m, 0, 0.13, 0.94, 1.24, 0.36, 2)
      addPart(g, new THREE.CylinderGeometry(0.88, 1.0, 0.34, 10), m.paleMarble, 0, 0.26, -0.1, 0.14)
      addCrenellatedWall(g, m, 0, 0.48, 0.36, 1.14, 0.24, 0.1, m.sandstone, 0.28, 0)
      addDetailedTower(g, m, -0.44, 0.42, -0.14, 0.14, 0.76, m.paleMarble, 'terracotta', 0.42)
      addDetailedTower(g, m, 0.44, 0.42, -0.14, 0.14, 0.76, m.paleMarble, 'terracotta', 0.48)
      addMedievalHall(g, m, 0, 0.42, -0.24, 0.52, 0.38, 0.42, m.sandstone, m.terracotta, 0.4)
      return g
    }

    case 'elyria': {
      addMechanicalBase(g, m, 1.28, m.darkStone)
      addPart(g, new THREE.CylinderGeometry(1.18, 1.24, 0.08, 12), m.water, 0, 0.13, 0, 0.05)
      addHarborComplex(g, m, 0, 0.14, 0.86, 1.0, 0.32, 1)
      addPart(g, new THREE.CylinderGeometry(0.74, 0.86, 0.28, 8), m.obsidian, 0, 0.24, -0.1, 0.14)
      addDetailedTower(g, m, -0.28, 0.36, -0.14, 0.14, 0.82, m.obsidian, 'ruined', 0.36)
      addDetailedTower(g, m, 0.3, 0.36, -0.06, 0.12, 0.72, m.sandstone, 'terracotta', 0.46)
      return g
    }

    case 'meereen':
    case 'astapor':
    case 'yunkai': {
      const s = type === 'meereen' ? 1.54 : 1.2
      const brickA = type === 'astapor' ? m.redStone : type === 'yunkai' ? m.goldStone : m.sandstone
      const brickB = type === 'astapor' ? m.terracotta : type === 'yunkai' ? m.sandstone : m.redStone
      addMechanicalBase(g, m, 1.12 * s, brickA)
      // Stepped Ghiscari Great Pyramid
      addPart(g, new THREE.BoxGeometry(1.06 * s, 0.22, 1.06 * s), brickA, 0, 0.2, 0, 0.1)
      addPart(g, new THREE.BoxGeometry(0.84 * s, 0.22, 0.84 * s), brickB, 0, 0.42, 0, 0.24)
      addPart(g, new THREE.BoxGeometry(0.62 * s, 0.22, 0.62 * s), brickA, 0, 0.64, 0, 0.38)
      addPart(g, new THREE.BoxGeometry(0.42 * s, 0.22, 0.42 * s), brickB, 0, 0.86, 0, 0.52)
      addPart(g, new THREE.BoxGeometry(0.24 * s, 0.2, 0.24 * s), m.goldStone, 0, 1.06, 0, 0.66)
      addPart(g, new THREE.ConeGeometry(0.12 * s, 0.28, 4), m.bronze, 0, 1.32, 0, 0.78)
      // Flanking lesser pyramids / circular Daznak's Pit for Meereen
      if (type === 'meereen') {
        addPart(g, new THREE.TorusGeometry(0.32, 0.08, 6, 16), m.sandstone, -0.84, 0.22, 0.76, 0.44, { rx: Math.PI / 2, detailLevel: 'fine' })
        addPart(g, new THREE.BoxGeometry(0.34, 0.3, 0.34), m.terracotta, 0.86, 0.28, -0.66, 0.46, { detailLevel: 'fine' })
      }
      return g
    }

    case 'vaes-dothrak': {
      return buildVaesDothrakArchitecture(g, m)
    }

    case 'valyria': {
      return buildValyriaArchitecture(g, m, eraState || 'ruined')
    }

    case 'yiti-city': {
      addMechanicalBase(g, m, 1.38, m.sandstone)
      addPart(g, new THREE.BoxGeometry(1.38, 0.24, 1.22), m.sandstone, 0, 0.2, 0, 0.12)
      addPart(g, new THREE.BoxGeometry(0.92, 0.26, 0.92), m.redStone, 0, 0.42, 0, 0.28)
      addPart(g, new THREE.ConeGeometry(0.82, 0.22, 4), m.goldStone, 0, 0.64, 0, 0.38, { ry: Math.PI / 4 })
      addPart(g, new THREE.BoxGeometry(0.6, 0.26, 0.6), m.redStone, 0, 0.82, 0, 0.5)
      addPart(g, new THREE.ConeGeometry(0.56, 0.26, 4), m.goldStone, 0, 1.06, 0, 0.64, { ry: Math.PI / 4 })
      addPart(g, new THREE.SphereGeometry(0.11, 8, 8), m.beacon, 0, 1.26, 0, 0.76, { isTorch: true, noShadow: true })
      return g
    }

    case 'five-forts': {
      for (let i = -2; i <= 2; i++) {
        addPart(g, new THREE.BoxGeometry(0.44, 1.34, 0.44), m.obsidian, i * 0.62, 0.46, Math.abs(i) * 0.1, 0.16 + Math.abs(i) * 0.12)
      }
      return g
    }

    case 'asshai': {
      addMechanicalBase(g, m, 1.48, m.obsidian)
      addPart(g, new THREE.BoxGeometry(1.62, 0.24, 1.46), m.obsidian, 0, 0.2, 0, 0.1)
      ;[[-0.5, -0.36, 1.14], [0.46, -0.4, 0.98], [0, 0.06, 1.46], [-0.4, 0.44, 0.9], [0.54, 0.36, 1.02]].forEach(([sx, sz, sh], idx) => {
        addPart(g, new THREE.ConeGeometry(0.16, sh, 5), m.obsidian, sx, sh * 0.5 + 0.2, sz, 0.28 + idx * 0.09)
      })
      addPart(g, new THREE.SphereGeometry(0.13, 8, 8), m.shadowGlow, 0, 1.66, 0.06, 0.74, { isTorch: true, noShadow: true })
      addSmokeColumn(g, m, 0, 1.42, 0.06)
      return g
    }

    case 'yeen-ruins': {
      addMechanicalBase(g, m, 1.32, m.greenery)
      // Cursed oily black-stone jungle monoliths of Yeen that even Sothoryos rainforest refuses to touch
      addPart(g, new THREE.CylinderGeometry(1.14, 1.24, 0.16, 12), m.greenery, 0, 0.18, 0, 0.08)
      addPart(g, new THREE.BoxGeometry(0.96, 0.26, 0.96), m.obsidian, 0, 0.32, 0, 0.22)
      ;[[-0.36, -0.32, 0.78], [0.38, -0.26, 0.84], [-0.28, 0.36, 0.7], [0.34, 0.34, 0.66]].forEach(([rx, rz, rh], i) => {
        addPart(g, new THREE.BoxGeometry(0.24, rh, 0.24), m.obsidian, rx, rh * 0.5 + 0.28, rz, 0.34 + i * 0.08)
      })
      return g
    }

    case 'rhoynish-ruins': {
      addMechanicalBase(g, m, 1.32, m.paleMarble)
      addPart(g, new THREE.CylinderGeometry(1.2, 1.26, 0.08, 14), m.water, 0, 0.14, 0, 0.06)
      if (eraState === 'pristine') {
        // Pre-700 BC Chroyane / Rhoynish Festival City at its marble zenith
        addPart(g, new THREE.BoxGeometry(1.24, 0.16, 0.28), m.paleMarble, 0, 0.26, 0, 0.2)
        addDetailedTower(g, m, 0, 0.2, 0, 0.24, 0.92, m.paleMarble, 'gold-dome', 0.34)
        ;[[-0.48, -0.28, 0.78], [0.46, -0.22, 0.84], [-0.22, 0.42, 0.7]].forEach(([rx, rz, rh], idx) => {
          addDetailedTower(g, m, rx, 0.16, rz, 0.14, rh, m.paleMarble, 'copper-dome', 0.36 + idx * 0.06)
        })
      } else {
        // Post-700 BC flooded Sorrows: submerged broken marble towers, fallen statues & overgrown colonnades
        addCollapsedArch(g, m, 0, 0.16, 0.04, 1.18, 0.34, m.paleMarble, 0.22, { ry: 0.18 })
        ;[[-0.46, -0.28, 0.86, 1], [0.44, -0.22, 0.92, -1], [-0.14, 0.4, 0.72, 1]].forEach(([rx, rz, rh, sign], idx) => {
          addBrokenTower(g, m, rx, 0.14, rz, 0.14, rh, m.paleMarble, 0.3 + idx * 0.08, { damage: 0.62, tiltSign: sign })
        })
        addFallenStatue(g, m, 0.34, 0.16, 0.36, m.paleMarble, 0.42, -0.5)
        addOvergrownVines(g, m, -0.34, 0.16, 0.26, 0.3, 0.46, 4)
        addRubbleField(g, m, 0.06, 0.15, -0.18, 0.42, m.paleMarble, 0.44, 4)
        addSmokeColumn(g, m, 0, 0.38, 0)
      }
      return g
    }

    case 'steppe-camp': {
      addMechanicalBase(g, m, 1.08, m.sandstone)
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2
        const r = i === 0 ? 0 : 0.48
        addPart(g, new THREE.ConeGeometry(i === 0 ? 0.28 : 0.18, i === 0 ? 0.34 : 0.22, 7), m.sandstone, Math.cos(a) * r, 0.24, Math.sin(a) * r, 0.2 + i * 0.08)
      }
      addPart(g, new THREE.SphereGeometry(0.06, 6, 6), m.torch, 0, 0.24, 0.26, 0.7, { isTorch: true, noShadow: true })
      addSmokeColumn(g, m, 0, 0.3, 0.26)
      return g
    }

    case 'free-city':
    default: {
      addMechanicalBase(g, m, 1.28, m.sandstone)
      addCityDistrict(
        g,
        m,
        [
          [-0.46, 0.14, 0.28, 0.36, 0.24, 0.32],
          [0.46, 0.14, -0.24, 0.36, 0.24, 0.32],
        ],
        m.sandstone,
        m.terracotta,
        m.goldStone,
        0.18
      )
      addDetailedTower(g, m, 0, 0.16, 0, 0.3, 0.56, m.paleMarble, 'terracotta', 0.36)
      addDetailedTower(g, m, -0.48, 0.16, -0.28, 0.12, 0.78, m.sandstone, 'gold-dome', 0.48)
      return g
    }
  }
}
