// Worley Cellular Cliff Crack Generator (F2 - F1) for Heightmap & Rock Bump/POM (RS-01-01 to RS-01-04)
// Single Height Truth (C-3): both terrain heightmap baking and sampleSurfaceY evaluate this exact function.

import * as THREE from 'three'
import { MAP_BOUNDS, WORLD_WIDTH, WORLD_DEPTH } from '../../../data/knownWorldGeography.js'

function hash2D(ix, iy, seed = 7919) {
  let h = (ix * 374761393 + iy * 668265263 + seed * 1274126177) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}

// Deterministic 2D Worley cellular noise returning (F2 - F1) in [0, 1]
// Small (F2 - F1) values trace sharp carved canyon/cliff fault fissures!
export function worleyEdgeF2MinusF1(x, y, seed = 7919) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  let f1 = 1e9
  let f2 = 1e9

  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const cx = ix + dx
      const cy = iy + dy
      const rx = cx + hash2D(cx, cy, seed)
      const ry = cy + hash2D(cx, cy, seed + 313)
      const d = Math.hypot(rx - x, ry - y)
      if (d < f1) {
        f2 = f1
        f1 = d
      } else if (d < f2) {
        f2 = d
      }
    }
  }
  return Math.max(0, Math.min(1, f2 - f1))
}

// RS-01-02 & RS-01-04: Returns carved depth (0 to maxDepth) at (lat, lon) given normalised slope.
// Respects a 4-world-unit interior margin from MAP_BOUNDS so edges never show seams (Fallback RS-01).
export function sampleCliffCrackDepth(lat, lon, normSlope, options = {}) {
  const slopeThreshold = options.slopeThreshold ?? 0.55
  const maxDepth = options.maxDepth ?? 0.06
  if (normSlope < slopeThreshold) return 0

  // Interior 4-world-unit border guard
  const lonMargin = (4 / WORLD_WIDTH) * (MAP_BOUNDS.lonMax - MAP_BOUNDS.lonMin)
  const latMargin = (4 / WORLD_DEPTH) * (MAP_BOUNDS.latMax - MAP_BOUNDS.latMin)
  if (
    lon < MAP_BOUNDS.lonMin + lonMargin ||
    lon > MAP_BOUNDS.lonMax - lonMargin ||
    lat < MAP_BOUNDS.latMin + latMargin ||
    lat > MAP_BOUNDS.latMax - latMargin
  ) {
    return 0
  }

  // Primary & secondary fracture scales
  const e1 = worleyEdgeF2MinusF1(lon * 0.58 + 7.1, lat * 0.58 - 3.4, 7919)
  const e2 = worleyEdgeF2MinusF1(lon * 1.25 - 12.3, lat * 1.25 + 5.7, 9221)
  const crack1 = 1.0 - Math.min(1, e1 / 0.14)
  const crack2 = (1.0 - Math.min(1, e2 / 0.11)) * 0.55
  const mask = Math.min(1, Math.max(crack1, crack2))
  if (mask <= 0.02) return 0

  const slopeFactor = Math.min(1, (normSlope - slopeThreshold) / (1.0 - slopeThreshold))
  return mask * slopeFactor * maxDepth
}

// RS-01-03 & RS-X4: Tileable Worley cliff-crack height/bump texture for rock & mountain massifs
export function createCliffCrackBumpTexture(size = 256, seed = 7919) {
  const data = new Uint8Array(size * size * 4)
  const cells = 8
  for (let y = 0; y < size; y++) {
    const v = (y / size) * cells
    for (let x = 0; x < size; x++) {
      const u = (x / size) * cells
      // Periodic Worley for seamless rock tiling
      const ix = Math.floor(u)
      const iy = Math.floor(v)
      let f1 = 1e9
      let f2 = 1e9
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const cx = ((ix + dx) % cells + cells) % cells
          const cy = ((iy + dy) % cells + cells) % cells
          const px = ix + dx + hash2D(cx, cy, seed)
          const py = iy + dy + hash2D(cx, cy, seed + 271)
          const d = Math.hypot(px - u, py - v)
          if (d < f1) {
            f2 = f1
            f1 = d
          } else if (d < f2) {
            f2 = d
          }
        }
      }
      const edge = Math.min(1, (f2 - f1) / 0.26)
      // Sharp dark fissures (low height) bordered by bright rock plates (high height)
      const h = Math.round(Math.pow(edge, 0.72) * 255)
      const idx = (y * size + x) * 4
      data[idx] = h
      data[idx + 1] = h
      data[idx + 2] = h
      data[idx + 3] = 255
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat)
  tex.colorSpace = THREE.NoColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.generateMipmaps = true
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.needsUpdate = true
  return tex
}
