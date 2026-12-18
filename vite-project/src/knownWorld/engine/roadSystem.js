// 3D Terrain-Hugging Road & Caravan Network System
// Differentiates Royal Paved Highways (Kingsroad, Goldroad, Roseroad), Stone Roads,
// Dirt Tracks, Mountain Passes, Valyrian Fused Stone Roads, and Eastern Caravan Routes.
// Sits cleanly along terrain elevation (+0.05) and underneath castle stone plinths (+0.14).

import * as THREE from 'three'
import { WORLD_ROADS, lonLatToXZ } from '../data/knownWorldGeography'
import { sampleSurfaceY } from './heightmapGenerator'

const ROAD_STYLES = {
  'royal-paved': { color: '#c8b07b', width: 0.34, maxOpacity: 0.78 },
  stone: { color: '#a9997c', width: 0.28, maxOpacity: 0.7 },
  'mountain-pass': { color: '#9c8c74', width: 0.24, maxOpacity: 0.68 },
  dirt: { color: '#8f7754', width: 0.24, maxOpacity: 0.62 },
  'ancient-ruined': { color: '#78726d', width: 0.36, maxOpacity: 0.74 },
  caravan: { color: '#b9965c', width: 0.28, maxOpacity: 0.64 },
}

function buildRoadRibbonGeometry(road, dispScale, width) {
  const ctrl = road.path.map(([lon, lat]) => {
    const xz = lonLatToXZ(lon, lat)
    const y = Math.max(0.16, sampleSurfaceY(lat, lon, dispScale) + 0.05)
    return new THREE.Vector3(xz.x, y, xz.z)
  })
  const curve = new THREE.CatmullRomCurve3(ctrl)
  const steps = Math.max(28, road.path.length * 10)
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
    uvs.push(t * 16, 0, t * 16, 1)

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
  c.width = 64
  c.height = 32
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#a0937a'
  ctx.fillRect(0, 0, 64, 32)
  // Soft verges & central cobblestone wheel ruts
  ctx.fillStyle = 'rgba(28, 22, 16, 0.35)'
  ctx.fillRect(0, 0, 64, 4)
  ctx.fillRect(0, 28, 64, 4)
  ctx.fillStyle = 'rgba(245, 232, 198, 0.28)'
  ctx.fillRect(0, 10, 64, 3)
  ctx.fillRect(0, 19, 64, 3)
  for (let x = 0; x < 64; x += 8) {
    ctx.fillStyle = 'rgba(42, 34, 24, 0.18)'
    ctx.fillRect(x, 5, 1, 22)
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
      roughness: 0.94,
      metalness: 0.04,
      transparent: true,
      opacity: 0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  }

  const roadGeos = []
  let activeRoadId = null

  function rebuild(dispScale) {
    while (group.children.length > 0) {
      group.remove(group.children[0])
    }
    for (const g of roadGeos) g.dispose()
    roadGeos.length = 0

    for (const road of WORLD_ROADS) {
      const style = ROAD_STYLES[road.type] || ROAD_STYLES.dirt
      const geo = buildRoadRibbonGeometry(road, dispScale, style.width)
      roadGeos.push(geo)
      const mat = materialsByType[road.type] || materialsByType.dirt
      const mesh = new THREE.Mesh(geo, mat)
      mesh.userData.roadId = road.id
      mesh.receiveShadow = true
      group.add(mesh)
    }
  }

  let lastDisp = -1

  function setHighlightedRoad(roadId) {
    activeRoadId = roadId || null
  }

  function update(dispScale, easedEmergence) {
    const fade = THREE.MathUtils.clamp((easedEmergence - 0.24) / 0.48, 0, 1)
    for (const [type, cfg] of Object.entries(ROAD_STYLES)) {
      const mat = materialsByType[type]
      if (!mat) continue
      mat.opacity = activeRoadId ? Math.max(0.42, cfg.maxOpacity * fade) : cfg.maxOpacity * fade
    }
    if (Math.abs(dispScale - lastDisp) > 0.08) {
      lastDisp = dispScale
      rebuild(dispScale)
    }
  }

  function dispose() {
    for (const g of roadGeos) g.dispose()
    roadTex.dispose()
    for (const m of Object.values(materialsByType)) m.dispose()
  }

  return {
    count: WORLD_ROADS.length,
    setHighlightedRoad,
    update,
    dispose,
  }
}
