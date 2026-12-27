// Sculpted Multi-Peaked Mountain Range System (Eroded Ridges, Asymmetric Crags,
// Foothill Shoulders & Regional Snow/Sandstone Caps)
// Uses 3 distinct displaced massif geometries instead of repeated triangular cones,
// strictly respecting castle, settlement, river & road clearance zones.

import * as THREE from 'three'
import { MOUNTAIN_RANGES, lonLatToXZ } from '../data/knownWorldGeography'
import { sampleKnownWorldTerrain, sampleSurfaceY } from './heightmapGenerator'
import { createCliffCrackBumpTexture } from './realism/materials/cliffCracks'
import { applyPomToMaterial } from './realism/materials/pomInjector'
import { applyPcssToMaterial } from './realism/shadows/pcssChunk'
import { computeHeightmapConcavityAO } from './realism/postFx/aoPass'

const STYLE_PALETTES = {
  glacial: { base: '#5a6b78', shoulder: '#46535f', peak: '#c4d2dc' },
  northern: { base: '#545c62', shoulder: '#41484d', peak: '#bac6cf' },
  alpine: { base: '#6a7075', shoulder: '#52575c', peak: '#c8d4dc' },
  'gold-crag': { base: '#857254', shoulder: '#66563e', peak: '#b4a280' },
  'red-sandstone': { base: '#8e5138', shoulder: '#6e3c28', peak: '#be7d56' },
  arid: { base: '#826d51', shoulder: '#64523c', peak: '#b6a284' },
  volcanic: { base: '#383034', shoulder: '#282226', peak: '#66443a' },
  shadow: { base: '#3a4047', shoulder: '#2b3037', peak: '#646b73' },
  temperate: { base: '#656458', shoulder: '#4e5244', peak: '#a6a092' },
}

function mergeSimpleGeometries(geometries) {
  let totalVerts = 0
  const nonIndexed = geometries.map((g) => {
    const ni = g.index ? g.toNonIndexed() : g
    totalVerts += ni.attributes.position.count
    return ni
  })
  const positions = new Float32Array(totalVerts * 3)
  let offset = 0
  for (const g of nonIndexed) {
    const pos = g.attributes.position.array
    positions.set(pos, offset)
    offset += pos.length
    g.dispose()
  }
  const merged = new THREE.BufferGeometry()
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  merged.computeVertexNormals()
  return merged
}

// Displace vertices with multi-frequency ridge erosion so peaks look like sculpted alpine crags
function createErodedPeak(radius, height, radialSegs, heightSegs, seed, tx = 0, ty = 0, tz = 0, stretchX = 1, stretchZ = 1) {
  const geo = new THREE.ConeGeometry(radius, height, radialSegs, heightSegs)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i) * stretchX
    let y = pos.getY(i)
    let z = pos.getZ(i) * stretchZ
    const hNorm = (y + height * 0.5) / height // 0 at base -> 1 at summit
    const angle = Math.atan2(z, x)
    // Sharp arête ridge ribs radiating down the mountain slopes
    const rib = Math.cos(angle * 3 + seed) * 0.16 + Math.sin(angle * 5 - seed * 1.7) * 0.11
    const crag = (Math.sin((x * 4.2 + y * 5.7 + z * 3.9 + seed) * 12.9898) * 43758.5453) % 1
    const jitter = (Math.abs(crag) - 0.5) * 0.24
    const flare = (1 - hNorm) * 0.35 + 0.65
    x += x * (rib + jitter) * flare
    z += z * (rib - jitter * 0.8) * flare
    // Subtle saddle bend near the summit so ridges lean organically
    if (hNorm > 0.6) {
      x += Math.sin(seed) * (hNorm - 0.6) * 0.28
      z += Math.cos(seed) * (hNorm - 0.6) * 0.24
    }
    pos.setXYZ(i, x + tx, y + height * 0.46 + ty, z + tz)
  }
  return geo
}

// Archetype A: Twin-peaked asymmetric jagged massif with steep rocky spur
function createTwinRidgeMassifGeometry() {
  return mergeSimpleGeometries([
    createErodedPeak(1.05, 2.05, 8, 4, 1.3, 0, 0, 0, 1.25, 0.88),
    createErodedPeak(0.74, 1.48, 7, 3, 4.1, 0.58, -0.08, 0.18, 1.15, 0.9),
    createErodedPeak(0.62, 1.12, 6, 3, 7.8, -0.52, -0.1, -0.22, 0.95, 1.15),
  ])
}

// Archetype B: Broad eroded foothill & stepped escarpment shoulder
function createFoothillRidgeGeometry() {
  return mergeSimpleGeometries([
    createErodedPeak(1.25, 1.22, 9, 3, 2.9, 0, 0, 0, 1.38, 0.82),
    createErodedPeak(0.82, 0.86, 7, 2, 6.2, -0.64, -0.05, 0.24, 1.1, 1.0),
  ])
}

// Archetype C: Sharp glacial / volcanic summit snowcap crest
function createSummitCapGeometry() {
  return mergeSimpleGeometries([
    createErodedPeak(0.54, 0.86, 8, 3, 1.3, 0, 0, 0, 1.2, 0.86),
    createErodedPeak(0.32, 0.56, 6, 2, 4.1, 0.36, -0.2, 0.12, 1.05, 0.9),
  ])
}

export function createMountainSystem(worldGroup, isClearFn, quality = 'high', realismContext = null) {
  const disposables = []
  const ridgeSamples = []
  const foothillSamples = []
  const capSamples = []

  const density = quality === 'low' ? 7 : quality === 'medium' ? 11 : quality === 'ultra' ? 17 : 14

  for (let mIdx = 0; mIdx < MOUNTAIN_RANGES.length; mIdx++) {
    const range = MOUNTAIN_RANGES[mIdx]
    const palette = STYLE_PALETTES[range.style] || STYLE_PALETTES.temperate

    for (let s = 0; s < range.path.length - 1; s++) {
      const [lonA, latA] = range.path[s]
      const [lonB, latB] = range.path[s + 1]
      const segAngle = Math.atan2(latB - latA, lonB - lonA)

      for (let k = 0; k < density; k++) {
        const t = k / density
        const h1 = Math.sin((mIdx * 31 + s * 17 + k) * 12.9898) * 43758.5453
        const h2 = Math.sin((mIdx * 47 + s * 13 + k) * 78.233) * 43758.5453
        const r1 = h1 - Math.floor(h1)
        const r2 = h2 - Math.floor(h2)

        const lon = lonA + (lonB - lonA) * t + (r1 - 0.5) * range.width * 0.7
        const lat = latA + (latB - latA) * t + (r2 - 0.5) * range.width * 0.5

        const sample = sampleKnownWorldTerrain(lat, lon)
        if (!sample.isLand || sample.riverFactor > 0.28) continue

        const xz = lonLatToXZ(lon, lat)
        if (!isClearFn(xz.x, xz.z, 'mountain')) continue

        const peakH = range.height * (1.15 + r1 * 1.45)
        const peakW = 0.95 + r2 * 1.25
        // Align ridges loosely along the tectonic spine with natural variance
        const rot = -segAngle + (r1 - 0.5) * 1.1

        ridgeSamples.push({ x: xz.x, z: xz.z, lat, lon, h: peakH, w: peakW, rot, color: palette.base })

        // Flanking foothills creating valleys & passes along the outer range margins
        const sideSign = k % 2 === 0 ? 1 : -1
        const ox = Math.cos(rot + Math.PI * 0.5) * peakW * 0.85 * sideSign
        const oz = Math.sin(rot + Math.PI * 0.5) * peakW * 0.85 * sideSign
        if (isClearFn(xz.x + ox, xz.z + oz, 'mountain')) {
          foothillSamples.push({
            x: xz.x + ox,
            z: xz.z + oz,
            lat,
            lon,
            h: peakH * 0.56,
            w: peakW * 0.94,
            rot: rot + sideSign * 0.4,
            color: palette.shoulder,
          })
        }

        // Snow accumulation or sunlit sandstone summit cap on high massifs
        if (peakH > 1.45 || range.style === 'glacial' || range.style === 'alpine' || range.style === 'red-sandstone') {
          capSamples.push({
            x: xz.x,
            z: xz.z,
            lat,
            lon,
            h: peakH * 0.92,
            w: peakW * 0.96,
            yOff: peakH * 1.04,
            rot,
            color: palette.peak,
          })
        }
      }
    }
  }

  const ridgeGeo = createTwinRidgeMassifGeometry()
  const foothillGeo = createFoothillRidgeGeometry()
  const capGeo = createSummitCapGeometry()

  const rParams = realismContext?.getParams?.() || null
  const crackTex = rParams?.cracks?.enabled ? createCliffCrackBumpTexture(256, 7919) : null
  if (crackTex) disposables.push(crackTex)

  const rockMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.94,
    metalness: 0.04,
    flatShading: true,
    bumpMap: crackTex || null,
    bumpScale: crackTex ? 0.12 : 0,
  })
  const capMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.9,
    metalness: 0.02,
    flatShading: true,
  })

  if (rParams?.pom?.enabled && crackTex) {
    applyPomToMaterial(rockMat, crackTex, {
      steps: rParams.pom.steps,
      depthScale: rParams.pom.depthScale,
      maxDistance: rParams.pom.maxDistance,
    })
  }
  if (rParams?.shadows?.enabled && rParams.shadows.pcssBlockerSamples > 0) {
    applyPcssToMaterial(rockMat, {
      blockerSamples: rParams.shadows.pcssBlockerSamples,
      pcfSamples: rParams.shadows.pcssPcfSamples,
    })
  }

  const ridgeMesh = new THREE.InstancedMesh(ridgeGeo, rockMat, Math.max(1, ridgeSamples.length))
  ridgeMesh.castShadow = quality !== 'low'
  ridgeMesh.receiveShadow = true

  const foothillMesh = new THREE.InstancedMesh(foothillGeo, rockMat, Math.max(1, foothillSamples.length))
  foothillMesh.castShadow = false
  foothillMesh.receiveShadow = true

  const capMesh = new THREE.InstancedMesh(capGeo, capMat, Math.max(1, capSamples.length))
  capMesh.castShadow = false
  capMesh.receiveShadow = true

  const col = new THREE.Color()
  const sampleH = (lat, lon) => sampleKnownWorldTerrain(lat, lon).elevation || 0
  for (let i = 0; i < ridgeSamples.length; i++) {
    const ao = computeHeightmapConcavityAO(ridgeSamples[i].lat, ridgeSamples[i].lon, sampleH)
    col.set(ridgeSamples[i].color).multiplyScalar(ao)
    ridgeMesh.setColorAt(i, col)
  }
  if (ridgeMesh.instanceColor) ridgeMesh.instanceColor.needsUpdate = true

  for (let i = 0; i < foothillSamples.length; i++) {
    const ao = computeHeightmapConcavityAO(foothillSamples[i].lat, foothillSamples[i].lon, sampleH)
    col.set(foothillSamples[i].color).multiplyScalar(ao)
    foothillMesh.setColorAt(i, col)
  }
  if (foothillMesh.instanceColor) foothillMesh.instanceColor.needsUpdate = true

  for (let i = 0; i < capSamples.length; i++) {
    col.set(capSamples[i].color)
    capMesh.setColorAt(i, col)
  }
  if (capMesh.instanceColor) capMesh.instanceColor.needsUpdate = true

  worldGroup.add(ridgeMesh, foothillMesh, capMesh)
  disposables.push(ridgeGeo, foothillGeo, capGeo, rockMat, capMat)

  const dummy = new THREE.Object3D()
  // Precompute linear surface height norms once at init (RS-S-03: zero FBM sampling during zoom!)
  for (let i = 0; i < ridgeSamples.length; i++) {
    ridgeSamples[i].yNorm = sampleSurfaceY(ridgeSamples[i].lat, ridgeSamples[i].lon, 1.0)
  }
  for (let i = 0; i < foothillSamples.length; i++) {
    foothillSamples[i].yNorm = sampleSurfaceY(foothillSamples[i].lat, foothillSamples[i].lon, 1.0)
  }
  for (let i = 0; i < capSamples.length; i++) {
    capSamples[i].yNorm = sampleSurfaceY(capSamples[i].lat, capSamples[i].lon, 1.0)
  }

  let lastDisp = -1
  let lastLift = -1

  function update(dispScale, easedEmergence) {
    const lift = 0.08 + easedEmergence * 1.12
    if (Math.abs(dispScale - lastDisp) < 0.004 && Math.abs(lift - lastLift) < 0.004) return
    lastDisp = dispScale
    lastLift = lift

    for (let i = 0; i < ridgeSamples.length; i++) {
      const p = ridgeSamples[i]
      const y = (p.yNorm <= 0.051 ? 0.05 : p.yNorm * dispScale) - 0.18
      dummy.position.set(p.x, y, p.z)
      dummy.rotation.set(0, p.rot, 0)
      dummy.scale.set(p.w, p.h * lift, p.w)
      dummy.updateMatrix()
      ridgeMesh.setMatrixAt(i, dummy.matrix)
    }
    ridgeMesh.instanceMatrix.needsUpdate = true

    for (let i = 0; i < foothillSamples.length; i++) {
      const f = foothillSamples[i]
      const y = (f.yNorm <= 0.051 ? 0.05 : f.yNorm * dispScale) - 0.16
      dummy.position.set(f.x, y, f.z)
      dummy.rotation.set(0, f.rot, 0)
      dummy.scale.set(f.w, f.h * lift, f.w)
      dummy.updateMatrix()
      foothillMesh.setMatrixAt(i, dummy.matrix)
    }
    foothillMesh.instanceMatrix.needsUpdate = true

    for (let i = 0; i < capSamples.length; i++) {
      const c = capSamples[i]
      const y = (c.yNorm <= 0.051 ? 0.05 : c.yNorm * dispScale) + c.yOff * lift - 0.18
      dummy.position.set(c.x, y, c.z)
      dummy.rotation.set(0, c.rot, 0)
      dummy.scale.set(c.w, c.h * lift, c.w)
      dummy.updateMatrix()
      capMesh.setMatrixAt(i, dummy.matrix)
    }
    capMesh.instanceMatrix.needsUpdate = true
  }

  function dispose() {
    for (const d of disposables) d.dispose()
  }

  return {
    count: ridgeSamples.length + foothillSamples.length,
    update,
    dispose,
  }
}
