// Secondary Countryside Settlements System (Villages, Farmsteads, Crossroads Inns,
// Fishing Harbors & Watchtowers) distributed naturally across settled regions.
// Strictly respects castle & river clearance zones and emerges smoothly at Zoom Levels 3-5.

import * as THREE from 'three'
import { lonLatToXZ } from '../data/knownWorldGeography'
import { sampleKnownWorldTerrain, sampleSurfaceY } from './heightmapGenerator'

const SETTLEMENT_CLUSTERS = [
  // The North (Winter Town hamlets, Barrowlands farmsteads, White Knife villages)
  { lat: 41.2, lon: -44.6, spreadLon: 6.5, spreadLat: 4.5, count: 14, style: 'northern' },
  { lat: 37.8, lon: -42.5, spreadLon: 5.0, spreadLat: 3.5, count: 10, style: 'northern' },
  // The Riverlands (Trident villages, crossroads inns, market hamlets)
  { lat: 22.8, lon: -43.5, spreadLon: 7.5, spreadLat: 5.5, count: 22, style: 'temperate' },
  // The Vale (fertile valley villages & coastal Gulltown fishing hamlets)
  { lat: 25.4, lon: -33.2, spreadLon: 4.8, spreadLat: 3.4, count: 12, style: 'temperate' },
  // The Westerlands (gold-road mining villages & coastal hamlets)
  { lat: 15.8, lon: -51.5, spreadLon: 5.5, spreadLat: 5.2, count: 14, style: 'temperate' },
  // Crownlands & Stormlands (Kingsroad inns, fishing ports, Duskendale coast)
  { lat: 15.2, lon: -37.2, spreadLon: 5.2, spreadLat: 4.4, count: 16, style: 'temperate' },
  { lat: 8.0, lon: -36.0, spreadLon: 5.5, spreadLat: 4.5, count: 12, style: 'temperate' },
  // The Reach (dense fertile breadbasket farmsteads & vineyard hamlets)
  { lat: 4.2, lon: -50.2, spreadLon: 8.5, spreadLat: 6.5, count: 28, style: 'reach' },
  // Dorne (oasis towns & sandstone fishing villages)
  { lat: -5.4, lon: -39.5, spreadLon: 9.0, spreadLat: 3.2, count: 12, style: 'desert' },
  // Free Cities Countryside (Pentos flatlands, Rhoyne river towns, Andalos)
  { lat: 19.5, lon: -9.5, spreadLon: 12.0, spreadLat: 9.0, count: 22, style: 'essos' },
  { lat: 5.5, lon: 4.5, spreadLon: 10.0, spreadLat: 8.0, count: 16, style: 'essos' },
  // Slaver's Bay & Yi Ti fertile coastal villages
  { lat: -4.2, lon: 45.2, spreadLon: 8.0, spreadLat: 5.5, count: 14, style: 'desert' },
  { lat: -1.5, lon: 86.0, spreadLon: 14.0, spreadLat: 10.0, count: 18, style: 'essos' },
]

const STYLE_COLORS = {
  northern: { wall: '#7c7b78', roof: '#3b4248' },
  temperate: { wall: '#a89a84', roof: '#6c4936' },
  reach: { wall: '#c7b89c', roof: '#8c4b32' },
  desert: { wall: '#caa87a', roof: '#9a7046' },
  essos: { wall: '#cbb896', roof: '#9c4e36' },
}

export function createSettlementSystem(worldGroup, isClearFn, quality = 'high') {
  const disposables = []
  const density = quality === 'low' ? 0.35 : quality === 'medium' ? 0.65 : 1.0
  const cottages = []
  const towers = []

  for (let c = 0; c < SETTLEMENT_CLUSTERS.length; c++) {
    const cl = SETTLEMENT_CLUSTERS[c]
    const n = Math.max(4, Math.round(cl.count * density))
    const palette = STYLE_COLORS[cl.style] || STYLE_COLORS.temperate

    for (let i = 0; i < n; i++) {
      const h1 = Math.sin((c * 71 + i * 29) * 12.9898) * 43758.5453
      const h2 = Math.sin((c * 43 + i * 53) * 78.233) * 43758.5453
      const r1 = h1 - Math.floor(h1)
      const r2 = h2 - Math.floor(h2)

      const lat = cl.lat + (r1 - 0.5) * cl.spreadLat
      const lon = cl.lon + (r2 - 0.5) * cl.spreadLon
      const sample = sampleKnownWorldTerrain(lat, lon)
      if (!sample.isLand || sample.elevation > 0.58 || sample.riverFactor > 0.32 || sample.isMarsh) continue

      const xz = lonLatToXZ(lon, lat)
      if (!isClearFn(xz.x, xz.z, 'tree')) continue

      const rot = r1 * Math.PI * 2
      // Small hamlet cluster of 2-3 tiny stone/timber houses + occasional roadside watchtower
      const clusterSize = i % 3 === 0 ? 3 : 2
      for (let k = 0; k < clusterSize; k++) {
        const ang = rot + k * 2.15
        const rad = k === 0 ? 0 : 0.24 + (k % 2) * 0.1
        cottages.push({
          x: xz.x + Math.cos(ang) * rad,
          z: xz.z + Math.sin(ang) * rad,
          lat,
          lon,
          scale: 0.18 + ((i + k) % 3) * 0.04,
          rot: ang,
          wallColor: palette.wall,
          roofColor: palette.roof,
        })
      }
      if (i % 5 === 0) {
        towers.push({
          x: xz.x + Math.cos(rot + 1.1) * 0.32,
          z: xz.z + Math.sin(rot + 1.1) * 0.32,
          lat,
          lon,
          scale: 0.16,
          rot,
          wallColor: palette.wall,
        })
      }
    }
  }

  const wallGeo = new THREE.BoxGeometry(0.95, 0.65, 0.72)
  wallGeo.translate(0, 0.32, 0)
  const roofGeo = new THREE.ConeGeometry(0.74, 0.52, 4)
  roofGeo.rotateY(Math.PI / 4)
  roofGeo.translate(0, 0.9, 0)
  const towerGeo = new THREE.CylinderGeometry(0.32, 0.4, 1.55, 6)
  towerGeo.translate(0, 0.78, 0)

  const wallMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92, flatShading: true })
  const roofMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.88, flatShading: true })

  const wallMesh = new THREE.InstancedMesh(wallGeo, wallMat, Math.max(1, cottages.length))
  const roofMesh = new THREE.InstancedMesh(roofGeo, roofMat, Math.max(1, cottages.length))
  const towerMesh = new THREE.InstancedMesh(towerGeo, wallMat, Math.max(1, towers.length))

  wallMesh.receiveShadow = true
  roofMesh.castShadow = quality === 'ultra' || quality === 'high'
  towerMesh.castShadow = quality === 'ultra' || quality === 'high'

  const col = new THREE.Color()
  for (let i = 0; i < cottages.length; i++) {
    col.set(cottages[i].wallColor)
    wallMesh.setColorAt(i, col)
    col.set(cottages[i].roofColor)
    roofMesh.setColorAt(i, col)
  }
  if (wallMesh.instanceColor) wallMesh.instanceColor.needsUpdate = true
  if (roofMesh.instanceColor) roofMesh.instanceColor.needsUpdate = true

  for (let i = 0; i < towers.length; i++) {
    col.set(towers[i].wallColor)
    towerMesh.setColorAt(i, col)
  }
  if (towerMesh.instanceColor) towerMesh.instanceColor.needsUpdate = true

  worldGroup.add(wallMesh, roofMesh, towerMesh)
  disposables.push(wallGeo, roofGeo, towerGeo, wallMat, roofMat)

  const dummy = new THREE.Object3D()
  let lastLift = -1
  let lastDisp = -1

  function update(dispScale, easedEmergence) {
    const lift = THREE.MathUtils.clamp((easedEmergence - 0.34) / 0.46, 0, 1)
    const visible = lift > 0.02
    wallMesh.visible = visible
    roofMesh.visible = visible
    towerMesh.visible = visible
    if (!visible) return

    if (Math.abs(lift - lastLift) > 0.018 || Math.abs(dispScale - lastDisp) > 0.06) {
      lastLift = lift
      lastDisp = dispScale

      for (let i = 0; i < cottages.length; i++) {
        const c = cottages[i]
        const y = sampleSurfaceY(c.lat, c.lon, dispScale) - 0.02
        const s = c.scale * lift
        dummy.position.set(c.x, y, c.z)
        dummy.rotation.set(0, c.rot, 0)
        dummy.scale.set(s, s, s)
        dummy.updateMatrix()
        wallMesh.setMatrixAt(i, dummy.matrix)
        roofMesh.setMatrixAt(i, dummy.matrix)
      }
      wallMesh.instanceMatrix.needsUpdate = true
      roofMesh.instanceMatrix.needsUpdate = true

      for (let i = 0; i < towers.length; i++) {
        const t = towers[i]
        const y = sampleSurfaceY(t.lat, t.lon, dispScale) - 0.02
        const s = t.scale * lift
        dummy.position.set(t.x, y, t.z)
        dummy.rotation.set(0, t.rot, 0)
        dummy.scale.set(s, s, s)
        dummy.updateMatrix()
        towerMesh.setMatrixAt(i, dummy.matrix)
      }
      towerMesh.instanceMatrix.needsUpdate = true
    }
  }

  function dispose() {
    for (const d of disposables) d.dispose()
  }

  return {
    count: cottages.length + towers.length,
    update,
    dispose,
  }
}
