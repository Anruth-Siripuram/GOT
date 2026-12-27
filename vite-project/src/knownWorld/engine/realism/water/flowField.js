// World-Space River Flow Field Texture Generator (RS-08-01, AC-08-a)
// Rasterizes WORLD_RIVERS polylines into a 512x256 RGBA texture:
//   R = normalized downstream tangent.x * 0.5 + 0.5
//   G = normalized downstream tangent.z * 0.5 + 0.5
//   B = speed (scaled by local slope & rapids)
//   A = river channel mask

import * as THREE from 'three'
import { WORLD_RIVERS, WORLD_WIDTH, WORLD_DEPTH, lonLatToXZ } from '../../../data/knownWorldGeography.js'

export const FLOW_TEX_WIDTH = 512
export const FLOW_TEX_HEIGHT = 256

export function worldXZToFlowUV(x, z) {
  return {
    u: (x + WORLD_WIDTH * 0.5) / WORLD_WIDTH,
    v: (z + WORLD_DEPTH * 0.5) / WORLD_DEPTH,
  }
}

export function buildFlowFieldBuffer(width = FLOW_TEX_WIDTH, height = FLOW_TEX_HEIGHT, sampleHeightFn = null) {
  const data = new Uint8Array(width * height * 4)
  // Default neutral flow (0.5, 0.5, 0, 0)
  for (let i = 0; i < width * height; i++) {
    data[i * 4] = 128
    data[i * 4 + 1] = 128
    data[i * 4 + 2] = 0
    data[i * 4 + 3] = 0
  }

  for (const river of WORLD_RIVERS) {
    const path = river.path || []
    if (path.length < 2) continue

    const pts = path.map(([lon, lat]) => {
      const xz = lonLatToXZ(lon, lat)
      const h = typeof sampleHeightFn === 'function' ? sampleHeightFn(lat, lon) : 0.4
      return { x: xz.x, z: xz.z, h }
    })

    const riverWorldW = Math.max(0.45, (river.width || 0.42) * 1.9)
    const radPxX = Math.max(2, Math.ceil((riverWorldW / WORLD_WIDTH) * width))
    const radPxY = Math.max(2, Math.ceil((riverWorldW / WORLD_DEPTH) * height))

    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s]
      const b = pts[s + 1]
      const dx = b.x - a.x
      const dz = b.z - a.z
      const segLen = Math.hypot(dx, dz)
      if (segLen < 1e-4) continue

      const tx = dx / segLen
      const tz = dz / segLen
      const slope = Math.max(0, (a.h - b.h) / Math.max(0.5, segLen))
      const speedNorm = Math.min(1, 0.35 + slope * 14.0 + (s === 0 ? 0.18 : 0))

      const steps = Math.max(6, Math.ceil((segLen / WORLD_WIDTH) * width * 2.2))
      for (let k = 0; k <= steps; k++) {
        const f = k / steps
        const wx = a.x + dx * f
        const wz = a.z + dz * f
        const uv = worldXZToFlowUV(wx, wz)
        const cx = Math.round(uv.u * (width - 1))
        const cy = Math.round(uv.v * (height - 1))

        for (let oy = -radPxY; oy <= radPxY; oy++) {
          const py = cy + oy
          if (py < 0 || py >= height) continue
          for (let ox = -radPxX; ox <= radPxX; ox++) {
            const px = cx + ox
            if (px < 0 || px >= width) continue
            const distNorm = Math.hypot(ox / radPxX, oy / radPxY)
            if (distNorm > 1.0) continue
            const falloff = 1.0 - distNorm * 0.55
            const idx = (py * width + px) * 4
            data[idx] = Math.min(255, Math.max(0, Math.round((tx * 0.5 + 0.5) * 255)))
            data[idx + 1] = Math.min(255, Math.max(0, Math.round((tz * 0.5 + 0.5) * 255)))
            data[idx + 2] = Math.max(data[idx + 2], Math.round(speedNorm * falloff * 255))
            data[idx + 3] = Math.max(data[idx + 3], Math.round(falloff * 255))
          }
        }
      }
    }
  }

  return data
}

export function sampleFlowAtWorldXZ(buffer, width, height, x, z) {
  const { u, v } = worldXZToFlowUV(x, z)
  const px = Math.min(width - 1, Math.max(0, Math.round(u * (width - 1))))
  const py = Math.min(height - 1, Math.max(0, Math.round(v * (height - 1))))
  const idx = (py * width + px) * 4
  const tx = (buffer[idx] / 255) * 2 - 1
  const tz = (buffer[idx + 1] / 255) * 2 - 1
  const speed = buffer[idx + 2] / 255
  const mask = buffer[idx + 3] / 255
  return { tx, tz, speed, mask }
}

export function createFlowFieldTexture(width = FLOW_TEX_WIDTH, height = FLOW_TEX_HEIGHT, sampleHeightFn = null) {
  const buffer = buildFlowFieldBuffer(width, height, sampleHeightFn)
  const tex = new THREE.DataTexture(buffer, width, height, THREE.RGBAFormat)
  tex.colorSpace = THREE.NoColorSpace
  tex.wrapS = THREE.ClampToEdgeWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  tex.minFilter = THREE.LinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.needsUpdate = true
  return { texture: tex, buffer, width, height }
}
