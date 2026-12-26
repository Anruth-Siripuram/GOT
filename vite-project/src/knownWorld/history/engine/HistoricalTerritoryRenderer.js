// Smoothly Interpolating 3D Historical Territory Washes, Disputed/Approximate Borders & Long Night Frost Front
// Operates strictly as an additive layer over the existing flat 3D terrain plane.

import * as THREE from 'three'
import { lonLatToXZ } from '../../data/knownWorldGeography.js'
import { sampleSurfaceY } from '../../engine/heightmapGenerator.js'
import { HISTORICAL_REGIONS } from '../historicalTerritories.js'

function createRadialSoftWashTexture() {
  if (typeof document === 'undefined') return null
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.12, size / 2, size / 2, size * 0.49)
  g.addColorStop(0, 'rgba(255,255,255,0.88)')
  g.addColorStop(0.62, 'rgba(255,255,255,0.48)')
  g.addColorStop(0.86, 'rgba(255,255,255,0.14)')
  g.addColorStop(1, 'rgba(255,255,255,0.0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function createHistoricalTerritoryRenderer(parentGroup) {
  const group = new THREE.Group()
  group.name = 'historical-territories'
  group.visible = false
  parentGroup.add(group)

  const disposables = []
  const washTex = createRadialSoftWashTexture()
  disposables.push(washTex)

  const regionMeshes = new Map()
  const BORDER_SEGMENTS = 56

  for (const reg of Object.values(HISTORICAL_REGIONS)) {
    const center = lonLatToXZ(reg.lon, reg.lat)
    const edgeX = lonLatToXZ(reg.lon + reg.rx, reg.lat)
    const edgeZ = lonLatToXZ(reg.lon, reg.lat + reg.ry)
    const worldRx = Math.abs(edgeX.x - center.x)
    const worldRz = Math.abs(edgeZ.z - center.z)

    // Soft radial territory fill plane floating slightly above terrain
    const fillGeo = new THREE.PlaneGeometry(worldRx * 2.15, worldRz * 2.15, 1, 1)
    fillGeo.rotateX(-Math.PI / 2)
    const fillMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#c9a84c'),
      alphaMap: washTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.NormalBlending,
    })
    const fillMesh = new THREE.Mesh(fillGeo, fillMat)
    fillMesh.position.set(center.x, 0.34, center.z)
    fillMesh.renderOrder = 3
    group.add(fillMesh)

    // Terrain-conforming border ring (dashed when approximate/disputed, solid when established)
    const pts = []
    const baseGeoPts = []
    for (let i = 0; i <= BORDER_SEGMENTS; i++) {
      const a = (i / BORDER_SEGMENTS) * Math.PI * 2
      const pLat = reg.lat + Math.sin(a) * reg.ry * 0.92
      const pLon = reg.lon + Math.cos(a) * reg.rx * 0.92
      const xz = lonLatToXZ(pLon, pLat)
      baseGeoPts.push({ lat: pLat, lon: pLon, x: xz.x, z: xz.z })
      pts.push(new THREE.Vector3(xz.x, 0.42, xz.z))
    }
    const lineGeo = new THREE.BufferGeometry().setFromPoints(pts)
    const solidMat = new THREE.LineBasicMaterial({
      color: new THREE.Color('#c9a84c'),
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
    const dashedMat = new THREE.LineDashedMaterial({
      color: new THREE.Color('#c9a84c'),
      dashSize: 1.4,
      gapSize: 0.9,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
    const borderLine = new THREE.Line(lineGeo, solidMat)
    borderLine.computeLineDistances()
    borderLine.renderOrder = 4
    group.add(borderLine)

    disposables.push(fillGeo, fillMat, lineGeo, solidMat, dashedMat)

    regionMeshes.set(reg.id, {
      reg,
      center,
      fillMesh,
      fillMat,
      borderLine,
      lineGeo,
      baseGeoPts,
      solidMat,
      dashedMat,
      targetColor: new THREE.Color('#c9a84c'),
      liveColor: new THREE.Color('#c9a84c'),
      targetOpacity: 0,
      liveOpacity: 0,
      isDashed: false,
      isDisputed: false,
    })
  }

  // Dynamic Long Night Spreading Frost Veil across Northern Westeros
  const frostCenter = lonLatToXZ(-45.5, 48.0)
  const frostGeo = new THREE.PlaneGeometry(42, 46, 1, 1)
  frostGeo.rotateX(-Math.PI / 2)
  const frostMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#9cd8f7'),
    alphaMap: washTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const frostMesh = new THREE.Mesh(frostGeo, frostMat)
  frostMesh.position.set(frostCenter.x, 1.35, frostCenter.z)
  frostMesh.renderOrder = 5
  group.add(frostMesh)
  disposables.push(frostGeo, frostMat)

  let targetFrost = 0
  let liveFrost = 0
  let lastDispScale = -1

  function setState(territoriesMap, environmentEffect = null, enabled = true) {
    group.visible = Boolean(enabled)
    targetFrost = enabled ? Math.max(0, Math.min(1, environmentEffect?.frost || 0)) : 0

    for (const [regionId, item] of regionMeshes.entries()) {
      const target = enabled ? territoriesMap?.[regionId] : null
      if (!target) {
        item.targetOpacity = 0
        item.isDisputed = false
        continue
      }
      item.targetColor.set(target.color)
      item.targetOpacity = target.disputed ? 0.34 : 0.28
      item.isDisputed = Boolean(target.disputed)
      const wantDashed = Boolean(target.approximate || target.disputed)
      if (wantDashed !== item.isDashed) {
        item.isDashed = wantDashed
        item.borderLine.material = wantDashed ? item.dashedMat : item.solidMat
        if (wantDashed) item.borderLine.computeLineDistances()
      }
    }
  }

  function update(dt, dispScale, timeSec, reducedMotion = false) {
    if (!group.visible) return
    const lerpSpeed = reducedMotion ? 1 : Math.min(1, dt * 4.2)
    const updateHeight = Math.abs(dispScale - lastDispScale) > 0.04
    if (updateHeight) lastDispScale = dispScale

    for (const item of regionMeshes.values()) {
      item.liveColor.lerp(item.targetColor, lerpSpeed)
      item.liveOpacity += (item.targetOpacity - item.liveOpacity) * lerpSpeed

      const visible = item.liveOpacity > 0.008
      item.fillMesh.visible = visible
      item.borderLine.visible = visible
      if (!visible) continue

      const pulse = item.isDisputed && !reducedMotion ? 0.82 + Math.sin(timeSec * 3.1) * 0.18 : 1
      item.fillMat.color.copy(item.liveColor)
      item.fillMat.opacity = item.liveOpacity * pulse

      const lineMat = item.isDashed ? item.dashedMat : item.solidMat
      lineMat.color.copy(item.liveColor).offsetHSL(0, 0.06, 0.12)
      lineMat.opacity = Math.min(0.86, item.liveOpacity * 2.4 * pulse)

      if (updateHeight) {
        const centerY = sampleSurfaceY(item.reg.lat, item.reg.lon, dispScale) + 0.34
        item.fillMesh.position.y = centerY
        const pos = item.lineGeo.attributes.position
        for (let i = 0; i < item.baseGeoPts.length; i++) {
          const p = item.baseGeoPts[i]
          pos.setY(i, sampleSurfaceY(p.lat, p.lon, dispScale) + 0.44)
        }
        pos.needsUpdate = true
      }
    }

    // Smooth Long Night Frost Veil expansion
    liveFrost += (targetFrost - liveFrost) * lerpSpeed
    frostMesh.visible = liveFrost > 0.02
    if (frostMesh.visible) {
      const scaleFactor = 0.6 + liveFrost * 0.68
      frostMesh.scale.set(scaleFactor, 1, scaleFactor)
      frostMesh.position.set(frostCenter.x, 1.1 + dispScale * 0.38, frostCenter.z + liveFrost * 6.5)
      frostMat.opacity = liveFrost * (reducedMotion ? 0.32 : 0.28 + Math.sin(timeSec * 1.4) * 0.05)
    }
  }

  function dispose() {
    parentGroup.remove(group)
    for (const d of disposables) d?.dispose?.()
  }

  return { setState, update, dispose }
}
