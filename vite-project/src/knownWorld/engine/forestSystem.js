// Multi-Species Instanced Forest & Vegetation System with Gentle Wind Sway
// 4 Distinct Biome Archetypes: Northern Pines, Temperate Broadleaf Woodlands,
// Sacred Weirwood Groves, and Tropical Sothoryos Canopy — strictly avoiding castles, rivers & roads.

import * as THREE from 'three'
import { lonLatToXZ } from '../data/knownWorldGeography'
import { sampleKnownWorldTerrain, sampleSurfaceY } from './heightmapGenerator'

const FOREST_REGIONS = [
  // Tall Northern Pines (Wolfswood, Haunted Forest, Winterfell Woods)
  { species: 'pine', lat: 56.5, lon: -43.5, spreadLon: 8.5, spreadLat: 4.5, count: 90, colors: ['#1f3626', '#29442e', '#354f38'] },
  { species: 'pine', lat: 44.5, lon: -48.5, spreadLon: 7.5, spreadLat: 6.0, count: 110, colors: ['#223a27', '#2b472f', '#355436'] },
  { species: 'pine', lat: 41.2, lon: -42.0, spreadLon: 6.5, spreadLat: 5.0, count: 80, colors: ['#263e2a', '#314c33'] },
  // Broadleaf Temperate Woodlands (Kingswood, Rainwood, Riverlands, Reach, Forest of Qohor)
  { species: 'broadleaf', lat: 12.2, lon: -36.5, spreadLon: 4.2, spreadLat: 3.4, count: 65, colors: ['#2f522a', '#3e6632', '#4c733a'] },
  { species: 'broadleaf', lat: 4.2, lon: -32.0, spreadLon: 4.0, spreadLat: 3.5, count: 55, colors: ['#284b28', '#355e31'] },
  { species: 'broadleaf', lat: 21.5, lon: -43.8, spreadLon: 6.0, spreadLat: 5.0, count: 75, colors: ['#33562d', '#446a36', '#51783c'] },
  { species: 'broadleaf', lat: 5.8, lon: -50.8, spreadLon: 6.8, spreadLat: 5.6, count: 90, colors: ['#3d6331', '#50783c', '#5e8543'] },
  { species: 'broadleaf', lat: 29.0, lon: 6.0, spreadLon: 9.0, spreadLat: 6.0, count: 85, colors: ['#304e2a', '#3f5f32'] },
  // Sacred Ancient Weirwoods (scattered quietly in northern groves & Riverlands)
  { species: 'weirwood', lat: 43.8, lon: -46.8, spreadLon: 5.5, spreadLat: 4.0, count: 16, colors: ['#8f1b1b', '#a62424'] },
  { species: 'weirwood', lat: 18.2, lon: -40.2, spreadLon: 2.2, spreadLat: 1.8, count: 10, colors: ['#941b1b'] },
  // Tropical Rainforest Canopy (Sothoryos, Summer Islands, Isle of Naath, Basilisk Isles)
  { species: 'jungle', lat: -36.0, lon: 34.0, spreadLon: 20.0, spreadLat: 16.0, count: 140, colors: ['#1b3f22', '#26522a', '#2f6132'] },
  { species: 'jungle', lat: -31.5, lon: -24.0, spreadLon: 12.0, spreadLat: 6.0, count: 48, colors: ['#2a5c2f', '#386e39'] },
]

export function createForestSystem(worldGroup, isClearFn, quality = 'high') {
  const disposables = []
  const density = quality === 'low' ? 0.35 : quality === 'medium' ? 0.65 : quality === 'ultra' ? 1.15 : 0.9

  const buckets = { pine: [], broadleaf: [], weirwood: [], jungle: [] }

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
      if (!sample.isLand || sample.elevation > 0.72 || sample.riverFactor > 0.3) continue

      const xz = lonLatToXZ(lon, lat)
      if (!isClearFn(xz.x, xz.z, 'tree')) continue

      buckets[reg.species].push({
        x: xz.x,
        z: xz.z,
        lat,
        lon,
        scale: 0.24 + r3 * 0.26,
        rot: r1 * Math.PI * 2,
        phase: r2 * Math.PI * 2,
        color: reg.colors[i % reg.colors.length],
      })
    }
  }

  // Distinct geometries per vegetation archetype
  const pineGeo = new THREE.ConeGeometry(0.42, 1.75, 6)
  pineGeo.translate(0, 0.88, 0)

  const broadleafGeo = new THREE.DodecahedronGeometry(0.54, 0)
  broadleafGeo.scale(1.0, 1.25, 1.0)
  broadleafGeo.translate(0, 0.72, 0)

  const weirwoodGeo = new THREE.DodecahedronGeometry(0.58, 1)
  weirwoodGeo.translate(0, 0.78, 0)

  const jungleGeo = new THREE.CylinderGeometry(0.68, 0.14, 1.35, 7)
  jungleGeo.translate(0, 0.72, 0)

  const trunkGeo = new THREE.CylinderGeometry(0.08, 0.13, 0.52, 5)
  trunkGeo.translate(0, 0.26, 0)

  const foliageMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.94, flatShading: true })
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#473322', roughness: 0.96 })
  const paleTrunkMat = new THREE.MeshStandardMaterial({ color: '#dcd7cc', roughness: 0.88 })

  const geos = { pine: pineGeo, broadleaf: broadleafGeo, weirwood: weirwoodGeo, jungle: jungleGeo }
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

  // Instanced trunks for broadleaf, weirwood & jungle trees
  const darkTrunkItems = [...buckets.broadleaf, ...buckets.jungle]
  const darkTrunkMesh = new THREE.InstancedMesh(trunkGeo, trunkMat, Math.max(1, darkTrunkItems.length))
  const paleTrunkMesh = new THREE.InstancedMesh(trunkGeo, paleTrunkMat, Math.max(1, buckets.weirwood.length))
  worldGroup.add(darkTrunkMesh, paleTrunkMesh)

  disposables.push(pineGeo, broadleafGeo, weirwoodGeo, jungleGeo, trunkGeo, foliageMat, trunkMat, paleTrunkMat)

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
          dummy.scale.set(s, s * 1.38, s)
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

    // Gentle collective forest canopy wind sway when zoomed into regions (zero heavy per-tree loops!)
    if (!reducedMotion && forestLift > 0.25) {
      const sway = Math.sin(timeSec * 1.45) * 0.012
      meshes.pine.rotation.z = sway
      meshes.broadleaf.rotation.x = sway * 0.85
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
