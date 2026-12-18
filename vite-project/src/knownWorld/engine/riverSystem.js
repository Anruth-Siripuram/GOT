// Complete 3D Geographical River Network & Bridges System
// Builds actual terrain-hugging variable-width river ribbon meshes (narrow mountain source ->
// broad coastal estuary) with animated flowing water highlights and arched stone bridges.

import * as THREE from 'three'
import { WORLD_RIVERS, lonLatToXZ } from '../data/knownWorldGeography'
import { sampleSurfaceY } from './heightmapGenerator'

function createRiverWaterTexture() {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 64
  const ctx = c.getContext('2d')
  const grad = ctx.createLinearGradient(0, 0, 0, 64)
  grad.addColorStop(0, '#102d42')
  grad.addColorStop(0.25, '#1e5070')
  grad.addColorStop(0.5, '#2b6b8f')
  grad.addColorStop(0.75, '#1e5070')
  grad.addColorStop(1, '#102d42')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 128, 64)

  // Flowing sunlit shimmer streaks
  for (let i = 0; i < 24; i++) {
    const x = (i * 19) % 128
    const y = 12 + ((i * 13) % 40)
    ctx.fillStyle = 'rgba(182, 224, 245, 0.32)'
    ctx.fillRect(x, y, 16, 2)
  }

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  return tex
}

function buildRiverRibbonGeometry(river, dispScale) {
  const ctrl = river.path.map(([lon, lat]) => {
    const xz = lonLatToXZ(lon, lat)
    const y = Math.max(0.14, sampleSurfaceY(lat, lon, dispScale) + 0.08)
    return new THREE.Vector3(xz.x, y, xz.z)
  })
  const curve = new THREE.CatmullRomCurve3(ctrl)
  const steps = Math.max(24, river.path.length * 10)
  const pts = curve.getPoints(steps)

  const positions = []
  const uvs = []
  const indices = []

  for (let i = 0; i < pts.length; i++) {
    const t = i / (pts.length - 1)
    const p = pts[i]
    const prev = pts[Math.max(0, i - 1)]
    const next = pts[Math.min(pts.length - 1, i + 1)]
    const tangent = next.clone().sub(prev).normalize()
    // Perpendicular right vector on XZ plane
    const right = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize()

    // Natural river widening from narrow source (0.45x) to wide estuary/delta (1.45x)
    const halfW = (river.width || 0.4) * (0.45 + t * 1.0) * 0.5
    const leftPt = p.clone().addScaledVector(right, -halfW)
    const rightPt = p.clone().addScaledVector(right, halfW)

    positions.push(leftPt.x, leftPt.y, leftPt.z, rightPt.x, rightPt.y, rightPt.z)
    uvs.push(t * 8, 0, t * 8, 1)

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

export function createRiverSystem(worldGroup) {
  const group = new THREE.Group()
  worldGroup.add(group)

  const waterTex = createRiverWaterTexture()
  const riverMat = new THREE.MeshPhysicalMaterial({
    map: waterTex,
    roughness: 0.18,
    metalness: 0.16,
    clearcoat: 0.65,
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
  })

  const bridgeMat = new THREE.MeshStandardMaterial({ color: '#75726b', roughness: 0.88 })
  const bridgeGeo = new THREE.BoxGeometry(0.95, 0.16, 0.34)
  const riverGeos = []
  const bridgesGroup = new THREE.Group()
  group.add(bridgesGroup)

  function rebuild(dispScale) {
    while (group.children.length > 1) {
      group.remove(group.children[1])
    }
    while (bridgesGroup.children.length > 0) {
      bridgesGroup.remove(bridgesGroup.children[0])
    }
    for (const g of riverGeos) g.dispose()
    riverGeos.length = 0

    for (const river of WORLD_RIVERS) {
      const geo = buildRiverRibbonGeometry(river, dispScale)
      riverGeos.push(geo)
      const mesh = new THREE.Mesh(geo, riverMat)
      mesh.receiveShadow = true
      group.add(mesh)

      // Place arched stone bridges at documented river crossings
      for (const [bLon, bLat] of river.bridges || []) {
        const xz = lonLatToXZ(bLon, bLat)
        const y = Math.max(0.24, sampleSurfaceY(bLat, bLon, dispScale) + 0.18)
        const bMesh = new THREE.Mesh(bridgeGeo, bridgeMat)
        bMesh.position.set(xz.x, y, xz.z)
        bMesh.castShadow = true
        bridgesGroup.add(bMesh)
      }
    }
  }

  let lastDisp = -1

  function update(dt, dispScale, easedEmergence, reducedMotion) {
    if (!reducedMotion) {
      waterTex.offset.x = (waterTex.offset.x - dt * 0.32) % 1
    }
    if (Math.abs(dispScale - lastDisp) > 0.08) {
      lastDisp = dispScale
      rebuild(dispScale)
    }
    bridgesGroup.visible = easedEmergence > 0.32
  }

  function dispose() {
    for (const g of riverGeos) g.dispose()
    waterTex.dispose()
    riverMat.dispose()
    bridgeGeo.dispose()
    bridgeMat.dispose()
  }

  return {
    count: WORLD_RIVERS.length,
    update,
    dispose,
  }
}
