// Compound Multi-Species Forest & Vegetation System with Gentle Wind Sway
// 5 Distinct Silhouetted Tree Species (NOT simple triangles!):
// - 3-Tiered Northern Pines (Haunted Forest, Wolfswood, North)
// - Multi-Clustered Broadleaf Oak Woodlands (Kingswood, Rainwood, Reach, Riverlands, Qohor)
// - Gnarled Sacred Weirwoods (white trunks + layered crimson boughs)
// - Layered Umbrella Rainforest Canopy (Sothoryos, Summer Islands, Naath, Basilisk Isles)
// - Cypress & Dry Scrub Trees (Dorne, Reach foothills & Free Cities coasts)

import * as THREE from 'three'
import { lonLatToXZ } from '../data/knownWorldGeography'
import { sampleKnownWorldTerrain, sampleSurfaceY } from './heightmapGenerator'

const FOREST_REGIONS = [
  // Dark Haunted Forest Beyond the Wall (deep cold evergreens)
  { species: 'pine', lat: 57.2, lon: -43.0, spreadLon: 9.5, spreadLat: 5.0, count: 105, colors: ['#162920', '#1d3427', '#274233'] },
  // Wolfswood & Winterfell Timberlands
  { species: 'pine', lat: 44.5, lon: -48.5, spreadLon: 8.2, spreadLat: 6.2, count: 120, colors: ['#1f3825', '#29452d', '#335235'] },
  { species: 'pine', lat: 41.2, lon: -41.8, spreadLon: 6.8, spreadLat: 5.2, count: 85, colors: ['#243d29', '#2f4b32'] },
  // Kingswood, Rainwood, Riverlands, Reach & Forest of Qohor
  { species: 'broadleaf', lat: 12.2, lon: -36.5, spreadLon: 4.4, spreadLat: 3.4, count: 72, colors: ['#2c4f28', '#3c6430', '#4c7339'] },
  { species: 'broadleaf', lat: 4.0, lon: -32.2, spreadLon: 4.4, spreadLat: 3.8, count: 66, colors: ['#254726', '#335c2f'] },
  { species: 'broadleaf', lat: 21.5, lon: -43.8, spreadLon: 6.5, spreadLat: 5.0, count: 82, colors: ['#32552c', '#456b36', '#567c3e'] },
  { species: 'broadleaf', lat: 5.6, lon: -50.2, spreadLon: 8.0, spreadLat: 6.2, count: 96, colors: ['#3c6230', '#4f783b', '#628a45'] },
  { species: 'broadleaf', lat: 29.0, lon: 6.5, spreadLon: 10.0, spreadLat: 6.5, count: 92, colors: ['#2c4a28', '#3c5d30'] },
  // Ancient Sacred Weirwoods
  { species: 'weirwood', lat: 44.0, lon: -46.8, spreadLon: 6.0, spreadLat: 4.2, count: 18, colors: ['#8e1a1a', '#a62323'] },
  { species: 'weirwood', lat: 18.2, lon: -40.2, spreadLon: 2.5, spreadLat: 2.0, count: 12, colors: ['#961c1c'] },
  // Mediterranean Cypress & Scrub (Dorne oases, Lys, Myr, Pentos coast, Reach south)
  { species: 'cypress', lat: -4.8, lon: -37.5, spreadLon: 10.0, spreadLat: 3.2, count: 44, colors: ['#4a5e34', '#5c6e3b', '#6e7b44'] },
  { species: 'cypress', lat: 14.0, lon: -12.0, spreadLon: 8.0, spreadLat: 12.0, count: 54, colors: ['#425a32', '#526b39'] },
  // Tropical Rainforest Canopy (Sothoryos, Summer Islands, Naath, Basilisk Isles)
  { species: 'jungle', lat: -36.0, lon: 34.0, spreadLon: 21.0, spreadLat: 16.0, count: 150, colors: ['#183c20', '#234f28', '#2e5f31'] },
  { species: 'jungle', lat: -31.5, lon: -24.0, spreadLon: 12.0, spreadLat: 6.0, count: 52, colors: ['#285a2e', '#376c38'] },
]

function mergeGeos(list) {
  let count = 0
  const ni = list.map((g) => {
    const out = g.index ? g.toNonIndexed() : g
    count += out.attributes.position.count
    return out
  })
  const positions = new Float32Array(count * 3)
  let offset = 0
  for (const g of ni) {
    positions.set(g.attributes.position.array, offset)
    offset += g.attributes.position.array.length
    g.dispose()
  }
  const merged = new THREE.BufferGeometry()
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  merged.computeVertexNormals()
  return merged
}

// 3-Tiered Stacked Conifer Silhouette (realistic northern spruce/pine boughs)
function createLayeredPineGeometry() {
  const b1 = new THREE.ConeGeometry(0.56, 0.72, 7)
  b1.translate(0, 0.62, 0)
  const b2 = new THREE.ConeGeometry(0.44, 0.66, 7)
  b2.rotateY(0.45)
  b2.translate(0, 1.06, 0)
  const b3 = new THREE.ConeGeometry(0.28, 0.56, 6)
  b3.rotateY(0.9)
  b3.translate(0, 1.48, 0)
  return mergeGeos([b1, b2, b3])
}

// Multi-Clustered Asymmetric Oak / Deciduous Crown
function createClusteredBroadleafGeometry() {
  const c1 = new THREE.DodecahedronGeometry(0.42, 0)
  c1.translate(0, 0.88, 0)
  const c2 = new THREE.DodecahedronGeometry(0.32, 0)
  c2.translate(0.26, 0.74, 0.14)
  const c3 = new THREE.DodecahedronGeometry(0.3, 0)
  c3.translate(-0.24, 0.76, -0.14)
  const c4 = new THREE.DodecahedronGeometry(0.28, 0)
  c4.translate(-0.08, 1.08, 0.14)
  return mergeGeos([c1, c2, c3, c4])
}

// Spreading Ancient Weirwood Crown
function createWeirwoodCrownGeometry() {
  const c1 = new THREE.DodecahedronGeometry(0.48, 1)
  c1.scale(1.22, 0.82, 1.18)
  c1.translate(0, 0.86, 0)
  const c2 = new THREE.DodecahedronGeometry(0.32, 0)
  c2.translate(0.34, 0.78, -0.14)
  const c3 = new THREE.DodecahedronGeometry(0.3, 0)
  c3.translate(-0.32, 0.76, 0.18)
  return mergeGeos([c1, c2, c3])
}

// Broad Multi-Tiered Rainforest Canopy
function createRainforestCanopyGeometry() {
  const upper = new THREE.CylinderGeometry(0.76, 0.24, 0.42, 7)
  upper.translate(0, 1.14, 0)
  const lower = new THREE.CylinderGeometry(0.56, 0.18, 0.34, 7)
  lower.rotateY(0.5)
  lower.translate(0.14, 0.76, -0.1)
  return mergeGeos([upper, lower])
}

// Slender Southern Cypress / Olive Silhouette
function createCypressGeometry() {
  const lower = new THREE.ConeGeometry(0.28, 1.18, 6)
  lower.translate(0, 0.78, 0)
  const upper = new THREE.DodecahedronGeometry(0.22, 0)
  upper.scale(0.85, 1.45, 0.85)
  upper.translate(0, 1.24, 0)
  return mergeGeos([lower, upper])
}

export function createForestSystem(worldGroup, isClearFn, quality = 'high') {
  const disposables = []
  const density = quality === 'low' ? 0.32 : quality === 'medium' ? 0.62 : quality === 'ultra' ? 1.15 : 0.88

  const buckets = { pine: [], broadleaf: [], weirwood: [], cypress: [], jungle: [] }

  for (let r = 0; r < FOREST_REGIONS.length; r++) {
    const reg = FOREST_REGIONS[r]
    const n = Math.max(4, Math.round(reg.count * density))
    for (let i = 0; i < n; i++) {
      const h1 = Math.sin((r * 97 + i * 19) * 12.9898) * 43758.5453
      const h2 = Math.sin((r * 53 + i * 37) * 78.233) * 43758.5453
      const h3 = Math.sin((r * 23 + i * 61) * 39.425) * 43758.5453
      const r1 = h1 - Math.floor(h1)
      const r2 = h2 - Math.floor(h2)
      const r3 = h3 - Math.floor(h3)

      const lat = reg.lat + (r1 - 0.5) * reg.spreadLat
      const lon = reg.lon + (r2 - 0.5) * reg.spreadLon
      const sample = sampleKnownWorldTerrain(lat, lon)
      if (!sample.isLand || sample.elevation > 0.72 || sample.riverFactor > 0.28) continue

      // Natural subtle organic forest clearings so forests don't look like uniform grids
      const clearingNoise = Math.sin(lon * 1.4 + lat * 1.1) * Math.cos(lon * 0.8 - lat * 1.3)
      if (clearingNoise > 0.76 && reg.species !== 'weirwood') continue

      const xz = lonLatToXZ(lon, lat)
      if (!isClearFn(xz.x, xz.z, 'tree')) continue

      buckets[reg.species].push({
        x: xz.x,
        z: xz.z,
        lat,
        lon,
        scale: 0.23 + r3 * 0.27,
        rot: r1 * Math.PI * 2,
        color: reg.colors[i % reg.colors.length],
      })
    }
  }

  const geos = {
    pine: createLayeredPineGeometry(),
    broadleaf: createClusteredBroadleafGeometry(),
    weirwood: createWeirwoodCrownGeometry(),
    cypress: createCypressGeometry(),
    jungle: createRainforestCanopyGeometry(),
  }

  const trunkGeo = new THREE.CylinderGeometry(0.075, 0.13, 0.58, 5)
  trunkGeo.translate(0, 0.29, 0)

  const foliageMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.94, flatShading: true })
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#453120', roughness: 0.96 })
  const paleTrunkMat = new THREE.MeshStandardMaterial({ color: '#e2ddd2', roughness: 0.86 })

  const meshes = {}
  const col = new THREE.Color()

  for (const key of Object.keys(buckets)) {
    const items = buckets[key]
    const mesh = new THREE.InstancedMesh(geos[key], foliageMat, Math.max(1, items.length))
    mesh.castShadow = quality === 'ultra' || quality === 'high'
    for (let i = 0; i < items.length; i++) {
      col.set(items[i].color)
      mesh.setColorAt(i, col)
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    worldGroup.add(mesh)
    meshes[key] = mesh
  }

  const darkTrunkItems = [...buckets.pine, ...buckets.broadleaf, ...buckets.cypress, ...buckets.jungle]
  const darkTrunkMesh = new THREE.InstancedMesh(trunkGeo, trunkMat, Math.max(1, darkTrunkItems.length))
  const paleTrunkMesh = new THREE.InstancedMesh(trunkGeo, paleTrunkMat, Math.max(1, buckets.weirwood.length))
  worldGroup.add(darkTrunkMesh, paleTrunkMesh)

  disposables.push(...Object.values(geos), trunkGeo, foliageMat, trunkMat, paleTrunkMat)

  const dummy = new THREE.Object3D()
  let lastLift = -1
  let lastDisp = -1

  function update(dispScale, easedEmergence, timeSec = 0, reducedMotion = false) {
    const forestLift = THREE.MathUtils.clamp((easedEmergence - 0.16) / 0.62, 0.001, 1)
    const needsRebuild = Math.abs(forestLift - lastLift) > 0.014 || Math.abs(dispScale - lastDisp) > 0.04

    if (needsRebuild) {
      lastLift = forestLift
      lastDisp = dispScale

      for (const key of Object.keys(buckets)) {
        const items = buckets[key]
        const mesh = meshes[key]
        for (let i = 0; i < items.length; i++) {
          const t = items[i]
          const y = sampleSurfaceY(t.lat, t.lon, dispScale) - 0.04
          const s = t.scale * forestLift
          dummy.position.set(t.x, y, t.z)
          dummy.rotation.set(0, t.rot, 0)
          dummy.scale.set(s, s * 1.28, s)
          dummy.updateMatrix()
          mesh.setMatrixAt(i, dummy.matrix)
        }
        mesh.instanceMatrix.needsUpdate = true
      }

      for (let i = 0; i < darkTrunkItems.length; i++) {
        const t = darkTrunkItems[i]
        const y = sampleSurfaceY(t.lat, t.lon, dispScale) - 0.04
        const s = t.scale * forestLift
        dummy.position.set(t.x, y, t.z)
        dummy.rotation.set(0, t.rot, 0)
        dummy.scale.set(s, s * 1.15, s)
        dummy.updateMatrix()
        darkTrunkMesh.setMatrixAt(i, dummy.matrix)
      }
      darkTrunkMesh.instanceMatrix.needsUpdate = true

      for (let i = 0; i < buckets.weirwood.length; i++) {
        const t = buckets.weirwood[i]
        const y = sampleSurfaceY(t.lat, t.lon, dispScale) - 0.04
        const s = t.scale * forestLift
        dummy.position.set(t.x, y, t.z)
        dummy.rotation.set(0, t.rot, 0)
        dummy.scale.set(s, s * 1.2, s)
        dummy.updateMatrix()
        paleTrunkMesh.setMatrixAt(i, dummy.matrix)
      }
      paleTrunkMesh.instanceMatrix.needsUpdate = true
    }

    if (!reducedMotion && forestLift > 0.25) {
      const sway = Math.sin(timeSec * 1.45) * 0.011
      meshes.pine.rotation.z = sway
      meshes.broadleaf.rotation.x = sway * 0.85
      meshes.cypress.rotation.z = sway * 1.2
      meshes.jungle.rotation.z = -sway * 0.7
    }
  }

  function dispose() {
    for (const d of disposables) d.dispose()
  }

  const totalTrees = Object.values(buckets).reduce((acc, arr) => acc + arr.length, 0)

  return {
    count: totalTrees,
    update,
    dispose,
  }
}
