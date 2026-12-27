// Expanded Countryside Architecture Beyond Castles (GPU-Instanced for High Performance)
// Renders varied medieval villages, tilled farmland plots, roadside inns, watchtowers,
// domed septs/temples, coastal lighthouses with warm beacons, and Westerlands mines —
// emerging smoothly at Zoom Levels 3–5 while strictly avoiding castles, rivers & marshes.

import * as THREE from 'three'
import { lonLatToXZ } from '../data/knownWorldGeography'
import { sampleKnownWorldTerrain, sampleSurfaceY } from './heightmapGenerator'

const SETTLEMENT_CLUSTERS = [
  { lat: 41.2, lon: -44.6, spreadLon: 6.5, spreadLat: 4.5, count: 14, style: 'northern' },
  { lat: 37.8, lon: -42.5, spreadLon: 5.0, spreadLat: 3.5, count: 10, style: 'northern' },
  { lat: 22.8, lon: -43.5, spreadLon: 7.5, spreadLat: 5.5, count: 22, style: 'temperate', hasFarms: true },
  { lat: 25.4, lon: -33.2, spreadLon: 4.8, spreadLat: 3.4, count: 12, style: 'temperate' },
  { lat: 15.8, lon: -51.5, spreadLon: 5.5, spreadLat: 5.2, count: 14, style: 'temperate', hasMines: true },
  { lat: 15.2, lon: -37.2, spreadLon: 5.2, spreadLat: 4.4, count: 16, style: 'temperate', hasFarms: true },
  { lat: 8.0, lon: -36.0, spreadLon: 5.5, spreadLat: 4.5, count: 12, style: 'temperate' },
  { lat: 4.2, lon: -50.2, spreadLon: 8.5, spreadLat: 6.5, count: 28, style: 'reach', hasFarms: true },
  { lat: -5.4, lon: -39.5, spreadLon: 9.0, spreadLat: 3.2, count: 12, style: 'desert' },
  { lat: 19.5, lon: -9.5, spreadLon: 12.0, spreadLat: 9.0, count: 22, style: 'essos', hasFarms: true },
  { lat: 5.5, lon: 4.5, spreadLon: 10.0, spreadLat: 8.0, count: 16, style: 'essos' },
  { lat: -4.2, lon: 45.2, spreadLon: 8.0, spreadLat: 5.5, count: 14, style: 'desert' },
  { lat: -1.5, lon: 86.0, spreadLon: 14.0, spreadLat: 10.0, count: 18, style: 'essos' },
]

// Notable coastal lighthouses & harbor beacons along major sea lanes
const COASTAL_LIGHTHOUSES = [
  { lat: 33.8, lon: -38.4 }, // White Harbor Mouth
  { lat: 13.8, lon: -34.2 }, // Blackwater Bay Headland
  { lat: 26.8, lon: -29.8 }, // Gulltown Point
  { lat: -6.8, lon: -55.8 }, // Redwyne Straits
  { lat: 22.4, lon: -16.0 }, // Pentos Bay
  { lat: 5.8, lon: -13.8 },  // Sea of Myrth
  { lat: -7.6, lon: 7.4 },   // Volantis Harbor Mouth
]

const STYLE_COLORS = {
  northern: { wall: '#7c7b78', roof: '#3b4248', field: '#5b6642' },
  temperate: { wall: '#a89a84', roof: '#6c4936', field: '#6d783d' },
  reach: { wall: '#c7b89c', roof: '#8c4b32', field: '#879444' },
  desert: { wall: '#caa87a', roof: '#9a7046', field: '#a88c52' },
  essos: { wall: '#cbb896', roof: '#9c4e36', field: '#7c8244' },
}

export function createSettlementSystem(worldGroup, isClearFn, quality = 'high') {
  const disposables = []
  const density = quality === 'low' ? 0.34 : quality === 'medium' ? 0.64 : 1.0
  const cottages = []
  const towers = []
  const farmPlots = []
  const septDomes = []
  const lighthouses = []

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
      if (!sample.isLand || sample.elevation > 0.58 || sample.riverFactor > 0.3 || sample.isMarsh) continue

      const xz = lonLatToXZ(lon, lat)
      if (!isClearFn(xz.x, xz.z, 'tree')) continue

      const rot = r1 * Math.PI * 2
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

      if (cl.hasFarms && i % 2 === 0) {
        farmPlots.push({
          x: xz.x + Math.cos(rot + 2.6) * 0.46,
          z: xz.z + Math.sin(rot + 2.6) * 0.46,
          lat,
          lon,
          scale: 0.34 + r2 * 0.16,
          rot,
          color: palette.field,
        })
      }

      if (i % 5 === 0) {
        towers.push({
          x: xz.x + Math.cos(rot + 1.1) * 0.34,
          z: xz.z + Math.sin(rot + 1.1) * 0.34,
          lat,
          lon,
          scale: 0.17,
          rot,
          wallColor: cl.hasMines ? '#4a4540' : palette.wall,
        })
      }

      // Village sept / temple dome in larger settled hamlets
      if (i % 7 === 0) {
        septDomes.push({
          x: xz.x + Math.cos(rot - 1.2) * 0.3,
          z: xz.z + Math.sin(rot - 1.2) * 0.3,
          lat,
          lon,
          scale: 0.2,
          color: palette.wall,
        })
      }
    }
  }

  for (const lh of COASTAL_LIGHTHOUSES) {
    const xz = lonLatToXZ(lh.lon, lh.lat)
    if (!isClearFn(xz.x, xz.z, 'tree')) continue
    lighthouses.push({ x: xz.x, z: xz.z, lat: lh.lat, lon: lh.lon })
  }

  const wallGeo = new THREE.BoxGeometry(0.95, 0.65, 0.72)
  wallGeo.translate(0, 0.32, 0)
  const roofGeo = new THREE.ConeGeometry(0.74, 0.52, 4)
  roofGeo.rotateY(Math.PI / 4)
  roofGeo.translate(0, 0.9, 0)
  const towerGeo = new THREE.CylinderGeometry(0.32, 0.42, 1.65, 6)
  towerGeo.translate(0, 0.82, 0)
  const farmGeo = new THREE.BoxGeometry(1.4, 0.05, 0.95)
  farmGeo.translate(0, 0.04, 0)
  const septGeo = new THREE.SphereGeometry(0.62, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.58)
  septGeo.translate(0, 0.48, 0)
  const lhGeo = new THREE.CylinderGeometry(0.08, 0.13, 0.72, 7)
  lhGeo.translate(0, 0.36, 0)
  const beaconGeo = new THREE.SphereGeometry(0.075, 6, 6)
  beaconGeo.translate(0, 0.78, 0)

  const wallMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92, flatShading: true })
  const roofMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.88, flatShading: true })
  const farmMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.96 })
  const lhMat = new THREE.MeshStandardMaterial({ color: '#dcd7c9', roughness: 0.76 })
  const beaconMat = new THREE.MeshBasicMaterial({ color: '#ffd978' })

  const wallMesh = new THREE.InstancedMesh(wallGeo, wallMat, Math.max(1, cottages.length))
  const roofMesh = new THREE.InstancedMesh(roofGeo, roofMat, Math.max(1, cottages.length))
  const towerMesh = new THREE.InstancedMesh(towerGeo, wallMat, Math.max(1, towers.length))
  const farmMesh = new THREE.InstancedMesh(farmGeo, farmMat, Math.max(1, farmPlots.length))
  const septMesh = new THREE.InstancedMesh(septGeo, wallMat, Math.max(1, septDomes.length))
  const lhMesh = new THREE.InstancedMesh(lhGeo, lhMat, Math.max(1, lighthouses.length))
  const lhBeaconMesh = new THREE.InstancedMesh(beaconGeo, beaconMat, Math.max(1, lighthouses.length))

  wallMesh.receiveShadow = true
  farmMesh.receiveShadow = true
  // RS-S-16: Small village cottages do not cast shadows; keep watchtowers as shadow casters
  roofMesh.castShadow = false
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

  for (let i = 0; i < farmPlots.length; i++) {
    col.set(farmPlots[i].color)
    farmMesh.setColorAt(i, col)
  }
  if (farmMesh.instanceColor) farmMesh.instanceColor.needsUpdate = true

  for (let i = 0; i < septDomes.length; i++) {
    col.set(septDomes[i].color)
    septMesh.setColorAt(i, col)
  }
  if (septMesh.instanceColor) septMesh.instanceColor.needsUpdate = true

  worldGroup.add(wallMesh, roofMesh, towerMesh, farmMesh, septMesh, lhMesh, lhBeaconMesh)
  disposables.push(
    wallGeo,
    roofGeo,
    towerGeo,
    farmGeo,
    septGeo,
    lhGeo,
    beaconGeo,
    wallMat,
    roofMat,
    farmMat,
    lhMat,
    beaconMat
  )

  const dummy = new THREE.Object3D()
  // Precompute normalized surface heights once (RS-S-03: eliminate FBM calls during zoom!)
  for (let i = 0; i < cottages.length; i++) cottages[i].yNorm = sampleSurfaceY(cottages[i].lat, cottages[i].lon, 1.0)
  for (let i = 0; i < towers.length; i++) towers[i].yNorm = sampleSurfaceY(towers[i].lat, towers[i].lon, 1.0)
  for (let i = 0; i < farmPlots.length; i++) farmPlots[i].yNorm = sampleSurfaceY(farmPlots[i].lat, farmPlots[i].lon, 1.0)
  for (let i = 0; i < septDomes.length; i++) septDomes[i].yNorm = sampleSurfaceY(septDomes[i].lat, septDomes[i].lon, 1.0)
  for (let i = 0; i < lighthouses.length; i++) lighthouses[i].yNorm = sampleSurfaceY(lighthouses[i].lat, lighthouses[i].lon, 1.0)

  let lastLift = -1
  let lastDisp = -1

  function update(dispScale, easedEmergence) {
    const lift = THREE.MathUtils.clamp((easedEmergence - 0.34) / 0.46, 0, 1)
    const visible = lift > 0.02
    wallMesh.visible = visible
    roofMesh.visible = visible
    towerMesh.visible = visible
    farmMesh.visible = visible && farmPlots.length > 0
    septMesh.visible = visible && septDomes.length > 0
    lhMesh.visible = visible && lighthouses.length > 0
    lhBeaconMesh.visible = visible && lighthouses.length > 0
    if (!visible) return

    if (Math.abs(lift - lastLift) > 0.018 || Math.abs(dispScale - lastDisp) > 0.06) {
      lastLift = lift
      lastDisp = dispScale

      for (let i = 0; i < cottages.length; i++) {
        const c = cottages[i]
        const y = (c.yNorm <= 0.051 ? 0.05 : c.yNorm * dispScale) - 0.02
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
        const y = (t.yNorm <= 0.051 ? 0.05 : t.yNorm * dispScale) - 0.02
        const s = t.scale * lift
        dummy.position.set(t.x, y, t.z)
        dummy.rotation.set(0, t.rot, 0)
        dummy.scale.set(s, s, s)
        dummy.updateMatrix()
        towerMesh.setMatrixAt(i, dummy.matrix)
      }
      towerMesh.instanceMatrix.needsUpdate = true

      for (let i = 0; i < farmPlots.length; i++) {
        const f = farmPlots[i]
        const y = (f.yNorm <= 0.051 ? 0.05 : f.yNorm * dispScale) + 0.01
        const s = f.scale * lift
        dummy.position.set(f.x, y, f.z)
        dummy.rotation.set(0, f.rot, 0)
        dummy.scale.set(s, 1, s)
        dummy.updateMatrix()
        farmMesh.setMatrixAt(i, dummy.matrix)
      }
      farmMesh.instanceMatrix.needsUpdate = true

      for (let i = 0; i < septDomes.length; i++) {
        const sp = septDomes[i]
        const y = (sp.yNorm <= 0.051 ? 0.05 : sp.yNorm * dispScale) - 0.02
        const s = sp.scale * lift
        dummy.position.set(sp.x, y, sp.z)
        dummy.rotation.set(0, 0, 0)
        dummy.scale.set(s, s, s)
        dummy.updateMatrix()
        septMesh.setMatrixAt(i, dummy.matrix)
      }
      septMesh.instanceMatrix.needsUpdate = true

      for (let i = 0; i < lighthouses.length; i++) {
        const lh = lighthouses[i]
        const y = Math.max(0.18, lh.yNorm <= 0.051 ? 0.05 : lh.yNorm * dispScale)
        dummy.position.set(lh.x, y, lh.z)
        dummy.rotation.set(0, 0, 0)
        dummy.scale.setScalar(lift)
        dummy.updateMatrix()
        lhMesh.setMatrixAt(i, dummy.matrix)
        lhBeaconMesh.setMatrixAt(i, dummy.matrix)
      }
      lhMesh.instanceMatrix.needsUpdate = true
      lhBeaconMesh.instanceMatrix.needsUpdate = true
    }
  }

  function dispose() {
    for (const d of disposables) d.dispose()
  }

  return {
    count: cottages.length + towers.length + farmPlots.length + septDomes.length + lighthouses.length,
    update,
    dispose,
  }
}
