// 3D Terrain-Hugging Road, Cobblestone Highway & Roadside Waypost System
// Differentiates Royal Paved Highways (Kingsroad, Goldroad, Roseroad), Stone Roads,
// Mountain Passes, Dirt Tracks, Valyrian Fused Stone Roads, and Eastern Caravan Routes.
// Adds carved stone roadside wayposts/milestones & warm glowing crossroads beacons,
// plus golden highlight animation when following a road in tour mode.

import * as THREE from 'three'
import { WORLD_ROADS, lonLatToXZ } from '../data/knownWorldGeography'
import { sampleSurfaceY } from './heightmapGenerator'

const ROAD_STYLES = {
  'royal-paved': { color: '#d4bb83', width: 0.38, maxOpacity: 0.84 },
  stone: { color: '#b3a182', width: 0.31, maxOpacity: 0.74 },
  'mountain-pass': { color: '#a39278', width: 0.26, maxOpacity: 0.7 },
  dirt: { color: '#967c57', width: 0.26, maxOpacity: 0.65 },
  'ancient-ruined': { color: '#827a72', width: 0.4, maxOpacity: 0.78 },
  caravan: { color: '#c49f60', width: 0.3, maxOpacity: 0.68 },
}

function buildRoadRibbonGeometry(road, dispScale, width) {
  const ctrl = road.path.map(([lon, lat]) => {
    const xz = lonLatToXZ(lon, lat)
    const y = Math.max(0.16, sampleSurfaceY(lat, lon, dispScale) + 0.055)
    return new THREE.Vector3(xz.x, y, xz.z)
  })
  const curve = new THREE.CatmullRomCurve3(ctrl)
  const steps = Math.max(32, road.path.length * 12)
  const pts = curve.getPoints(steps)

  const positions = []
  const uvs = []
  const indices = []

  const halfW = width * 0.5
  for (let i = 0; i < pts.length; i++) {
    const t = i / (pts.length - 1)
    const p = pts[i]
    const prev = pts[Math.max(0, i - 1)]
    const next = pts[Math.min(pts.length - 1, i + 1)]
    const tangent = next.clone().sub(prev).normalize()
    const right = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize()

    const leftPt = p.clone().addScaledVector(right, -halfW)
    const rightPt = p.clone().addScaledVector(right, halfW)

    positions.push(leftPt.x, leftPt.y, leftPt.z, rightPt.x, rightPt.y, rightPt.z)
    uvs.push(t * 22, 0, t * 22, 1)

    if (i < pts.length - 1) {
      const base = i * 2
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

function makeRoadTexture() {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 64
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#a8997d'
  ctx.fillRect(0, 0, 128, 64)

  // Raised stone road curbs & earth verges
  ctx.fillStyle = 'rgba(26, 20, 14, 0.45)'
  ctx.fillRect(0, 0, 128, 7)
  ctx.fillRect(0, 57, 128, 7)
  ctx.fillStyle = 'rgba(225, 208, 174, 0.35)'
  ctx.fillRect(0, 7, 128, 3)
  ctx.fillRect(0, 54, 128, 3)

  // Worn cart wheel tracks
  ctx.fillStyle = 'rgba(248, 236, 204, 0.3)'
  ctx.fillRect(0, 20, 128, 5)
  ctx.fillRect(0, 39, 128, 5)

  // Flagstone cobblestone courses
  for (let x = 0; x < 128; x += 12) {
    ctx.fillStyle = 'rgba(38, 30, 20, 0.22)'
    ctx.fillRect(x, 10, 1.5, 44)
    ctx.fillStyle = 'rgba(255, 245, 220, 0.1)'
    ctx.fillRect(x + 2, 12 + ((x * 7) % 24), 8, 10)
  }

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  return tex
}

export function createRoadSystem(worldGroup) {
  const group = new THREE.Group()
  worldGroup.add(group)

  const roadTex = makeRoadTexture()
  const materialsByType = {}
  for (const [type, cfg] of Object.entries(ROAD_STYLES)) {
    materialsByType[type] = new THREE.MeshStandardMaterial({
      color: cfg.color,
      map: roadTex,
      roughness: 0.9,
      metalness: 0.06,
      transparent: true,
      opacity: 0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  }

  const highlightMat = new THREE.MeshStandardMaterial({
    color: '#f5d27a',
    emissive: '#c98e27',
    emissiveIntensity: 0.55,
    map: roadTex,
    roughness: 0.65,
    transparent: true,
    opacity: 0.92,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    side: THREE.DoubleSide,
    depthWrite: false,
  })

  // Roadside stone wayposts / milestones along major royal highways
  const waypostGeo = new THREE.CylinderGeometry(0.032, 0.045, 0.24, 5)
  const waypostMat = new THREE.MeshStandardMaterial({ color: '#7b7468', roughness: 0.88 })
  const beaconGeo = new THREE.SphereGeometry(0.03, 6, 5)
  const beaconMat = new THREE.MeshBasicMaterial({ color: '#ffbd52' })

  const waypostsGroup = new THREE.Group()
  group.add(waypostsGroup)

  const roadGeos = []
  const roadMeshes = []
  let activeRoadId = null
  let historicalRoadMask = null // null = Original Exploration Map (all roads visible!)

  function setHistoricalRoadMask(mask) {
    historicalRoadMask = mask || null
    for (const mesh of roadMeshes) {
      const rState = historicalRoadMask?.[mesh.userData.roadId]
      mesh.visible = rState ? Boolean(rState.visible) : true
    }
  }

  function rebuild(dispScale) {
    while (group.children.length > 1) {
      group.remove(group.children[1])
    }
    while (waypostsGroup.children.length > 0) {
      waypostsGroup.remove(waypostsGroup.children[0])
    }
    for (const g of roadGeos) g.dispose()
    roadGeos.length = 0
    roadMeshes.length = 0

    for (const road of WORLD_ROADS) {
      const style = ROAD_STYLES[road.type] || ROAD_STYLES.dirt
      const geo = buildRoadRibbonGeometry(road, dispScale, style.width)
      roadGeos.push(geo)
      const isHi = activeRoadId && road.id === activeRoadId
      const mat = isHi ? highlightMat : materialsByType[road.type] || materialsByType.dirt
      const mesh = new THREE.Mesh(geo, mat)
      mesh.userData.roadId = road.id
      mesh.userData.roadType = road.type
      mesh.receiveShadow = true
      if (historicalRoadMask) {
        const rState = historicalRoadMask[road.id]
        mesh.visible = rState ? Boolean(rState.visible) : true
      }
      group.add(mesh)
      roadMeshes.push(mesh)

      // Add stone wayposts & wayfarer braziers along Royal Paved & Valyrian highways
      if (road.type === 'royal-paved' || road.type === 'ancient-ruined') {
        for (let idx = 1; idx < road.path.length - 1; idx += 2) {
          const [lon, lat] = road.path[idx]
          const xz = lonLatToXZ(lon, lat)
          const y = Math.max(0.18, sampleSurfaceY(lat, lon, dispScale) + 0.12)
          const post = new THREE.Mesh(waypostGeo, waypostMat)
          post.position.set(xz.x + 0.34, y, xz.z + 0.22)
          waypostsGroup.add(post)

          if (idx % 4 === 1) {
            const lamp = new THREE.Mesh(beaconGeo, beaconMat)
            lamp.position.set(xz.x + 0.34, y + 0.14, xz.z + 0.22)
            waypostsGroup.add(lamp)
          }
        }
      }
    }
  }

  let lastDisp = -1

  function setHighlightedRoad(roadId) {
    activeRoadId = roadId || null
    for (const mesh of roadMeshes) {
      const isHi = activeRoadId && mesh.userData.roadId === activeRoadId
      mesh.material = isHi ? highlightMat : materialsByType[mesh.userData.roadType] || materialsByType.dirt
    }
  }

  function update(dispScale, easedEmergence) {
    const fade = THREE.MathUtils.clamp((easedEmergence - 0.22) / 0.46, 0, 1)
    for (const [type, cfg] of Object.entries(ROAD_STYLES)) {
      const mat = materialsByType[type]
      if (!mat) continue
      mat.opacity = activeRoadId ? Math.max(0.38, cfg.maxOpacity * fade) : cfg.maxOpacity * fade
    }
    waypostsGroup.visible = easedEmergence > 0.46
    if (Math.abs(dispScale - lastDisp) > 0.08) {
      lastDisp = dispScale
      rebuild(dispScale)
    }
  }

  function dispose() {
    for (const g of roadGeos) g.dispose()
    roadTex.dispose()
    highlightMat.dispose()
    waypostGeo.dispose()
    waypostMat.dispose()
    beaconGeo.dispose()
    beaconMat.dispose()
    for (const m of Object.values(materialsByType)) m.dispose()
  }

  return {
    count: WORLD_ROADS.length,
    setHighlightedRoad,
    setHistoricalRoadMask,
    update,
    dispose,
  }
}
