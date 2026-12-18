// Multi-Tiered Sculpted Mountain System (Foothills, Ridges, Jagged Crags & Snowcaps)
// Gives every mountain range its own distinct geological identity while strictly respecting
// castle, settlement, river & road clearance zones.

import * as THREE from 'three'
import { MOUNTAIN_RANGES, lonLatToXZ } from '../data/knownWorldGeography'
import { sampleKnownWorldTerrain, sampleSurfaceY } from './heightmapGenerator'

const STYLE_PALETTES = {
  glacial: { base: '#5f6f7c', peak: '#dfe9f2' },
  northern: { base: '#565c5e', peak: '#cfd8df' },
  alpine: { base: '#6e7274', peak: '#e4ecf0' },
  'gold-crag': { base: '#87765a', peak: '#b8a684' },
  'red-sandstone': { base: '#8e543a', peak: '#bf7c54' },
  arid: { base: '#856e52', peak: '#baa588' },
  volcanic: { base: '#282224', peak: '#47312c' },
  shadow: { base: '#2c3034', peak: '#53585c' },
  temperate: { base: '#69665c', peak: '#a8a296' },
}

// Create a jagged multi-faceted rock massif geometry (not a simple smooth triangle!)
function createJaggedMassifGeometry(seedOffset = 0) {
  const geo = new THREE.ConeGeometry(1.0, 2.0, 7, 3)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i)
    let y = pos.getY(i)
    let z = pos.getZ(i)
    const n = Math.sin((x * 3.7 + y * 5.3 + z * 4.1 + seedOffset) * 12.9898) * 43758.5453
    const jitter = (n - Math.floor(n) - 0.5) * 0.28
    const ridgeFactor = 1 - Math.abs(y) / 1.1
    x += x * jitter * (0.4 + ridgeFactor)
    z += z * jitter * (0.4 + ridgeFactor)
    if (y > 0.75) {
      x += jitter * 0.16
      z -= jitter * 0.16
    }
    pos.setXYZ(i, x, y + 0.85, z)
  }
  geo.computeVertexNormals()
  return geo
}

export function createMountainSystem(worldGroup, isClearFn, quality = 'high') {
  const disposables = []
  const baseSamples = []
  const capSamples = []

  const density = quality === 'low' ? 7 : quality === 'medium' ? 12 : quality === 'ultra' ? 18 : 15

  for (let mIdx = 0; mIdx < MOUNTAIN_RANGES.length; mIdx++) {
    const range = MOUNTAIN_RANGES[mIdx]
    const palette = STYLE_PALETTES[range.style] || STYLE_PALETTES.temperate

    for (let s = 0; s < range.path.length - 1; s++) {
      const [lonA, latA] = range.path[s]
      const [lonB, latB] = range.path[s + 1]

      for (let k = 0; k < density; k++) {
        const t = k / density
        const h1 = Math.sin((mIdx * 31 + s * 17 + k) * 12.9898) * 43758.5453
        const h2 = Math.sin((mIdx * 47 + s * 13 + k) * 78.233) * 43758.5453
        const r1 = h1 - Math.floor(h1)
        const r2 = h2 - Math.floor(h2)

        const lon = lonA + (lonB - lonA) * t + (r1 - 0.5) * range.width * 0.72
        const lat = latA + (latB - latA) * t + (r2 - 0.5) * range.width * 0.52

        const sample = sampleKnownWorldTerrain(lat, lon)
        if (!sample.isLand || sample.riverFactor > 0.3) continue

        const xz = lonLatToXZ(lon, lat)
        if (!isClearFn(xz.x, xz.z, 'mountain')) continue

        const peakH = range.height * (1.2 + r1 * 1.55)
        const peakW = 1.05 + r2 * 1.35
        const rot = r1 * Math.PI * 2

        // Main jagged massif rock body
        baseSamples.push({ x: xz.x, z: xz.z, lat, lon, h: peakH, w: peakW, rot, color: palette.base })

        // Secondary foothill shoulder beside main ridge for natural erosion silhouette
        const ox = Math.cos(rot) * peakW * 0.55
        const oz = Math.sin(rot) * peakW * 0.55
        if (isClearFn(xz.x + ox, xz.z + oz, 'mountain')) {
          baseSamples.push({
            x: xz.x + ox,
            z: xz.z + oz,
            lat,
            lon,
            h: peakH * 0.58,
            w: peakW * 0.82,
            rot: rot + 1.2,
            color: palette.base,
          })
        }

        // Distinct summit snowcap / sunlit sandstone crest
        if (peakH > 1.55 || range.style === 'glacial' || range.style === 'alpine') {
          capSamples.push({
            x: xz.x,
            z: xz.z,
            lat,
            lon,
            h: peakH * 0.44,
            w: peakW * 0.48,
            yOff: peakH * 1.05,
            rot,
            color: palette.peak,
          })
        }
      }
    }
  }

  const massifGeo = createJaggedMassifGeometry(1.7)
  const capGeo = createJaggedMassifGeometry(4.3)
  const rockMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.94,
    metalness: 0.04,
    flatShading: true,
  })
  const capMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.86,
    metalness: 0.03,
    flatShading: true,
  })

  const baseMesh = new THREE.InstancedMesh(massifGeo, rockMat, Math.max(1, baseSamples.length))
  baseMesh.castShadow = quality !== 'low'
  baseMesh.receiveShadow = true
  const capMesh = new THREE.InstancedMesh(capGeo, capMat, Math.max(1, capSamples.length))
  capMesh.castShadow = false
  capMesh.receiveShadow = true

  const col = new THREE.Color()
  for (let i = 0; i < baseSamples.length; i++) {
    col.set(baseSamples[i].color)
    baseMesh.setColorAt(i, col)
  }
  if (baseMesh.instanceColor) baseMesh.instanceColor.needsUpdate = true

  for (let i = 0; i < capSamples.length; i++) {
    col.set(capSamples[i].color)
    capMesh.setColorAt(i, col)
  }
  if (capMesh.instanceColor) capMesh.instanceColor.needsUpdate = true

  worldGroup.add(baseMesh, capMesh)
  disposables.push(massifGeo, capGeo, rockMat, capMat)

  const dummy = new THREE.Object3D()

  function update(dispScale, easedEmergence) {
    const lift = 0.08 + easedEmergence * 1.12
    for (let i = 0; i < baseSamples.length; i++) {
      const p = baseSamples[i]
      const y = sampleSurfaceY(p.lat, p.lon, dispScale) - 0.16
      dummy.position.set(p.x, y, p.z)
      dummy.rotation.set(0, p.rot, 0)
      dummy.scale.set(p.w, p.h * lift, p.w)
      dummy.updateMatrix()
      baseMesh.setMatrixAt(i, dummy.matrix)
    }
    baseMesh.instanceMatrix.needsUpdate = true

    for (let i = 0; i < capSamples.length; i++) {
      const c = capSamples[i]
      const y = sampleSurfaceY(c.lat, c.lon, dispScale) + c.yOff * lift - 0.14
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
    count: baseSamples.length,
    update,
    dispose,
  }
}
