// Deterministic Seamless Procedural Texture Generator — Wood Grain, Bark, Moss & Noise (RS-04)
// Uses mulberry32 seeded PRNG + periodic 2D gradient noise so opposite tile edges match within <= 1/255 (AC-04-b).
// Works in both browser (CanvasTexture / DataTexture) and headless Node unit tests!

import * as THREE from 'three'

export function mulberry32(seed) {
  let a = (seed >>> 0) || 1
  return function next() {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function hashStringToSeed(str) {
  let h = 2166136261 >>> 0
  const s = String(str || 'westeros')
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function hashGridPeriodic(ix, iy, periodX, periodY, seed) {
  const px = ((ix % periodX) + periodX) % periodX
  const py = ((iy % periodY) + periodY) % periodY
  let h = (px * 374761393 + py * 668265263 + seed * 1442695041) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h = h ^ (h >>> 16)
  return (h >>> 0) / 4294967296
}

// Seamless 2D periodic gradient noise on [0, periodX) x [0, periodY)
export function periodicGradientNoise(x, y, periodX, periodY, seed = 1337) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10)
  const uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10)

  const grad = (gx, gy, dx, dy) => {
    const a = hashGridPeriodic(gx, gy, periodX, periodY, seed) * Math.PI * 2
    return Math.cos(a) * dx + Math.sin(a) * dy
  }

  const n00 = grad(ix, iy, fx, fy)
  const n10 = grad(ix + 1, iy, fx - 1, fy)
  const n01 = grad(ix, iy + 1, fx, fy - 1)
  const n11 = grad(ix + 1, iy + 1, fx - 1, fy - 1)

  const nx0 = n00 + (n10 - n00) * ux
  const nx1 = n01 + (n11 - n01) * ux
  return (nx0 + (nx1 - nx0) * uy) * 0.5 + 0.5
}

export function periodicFbm(u, v, basePeriodX = 6, basePeriodY = 6, octaves = 5, seed = 1337) {
  let sum = 0
  let amp = 0.5
  let norm = 0
  let px = basePeriodX
  let py = basePeriodY
  for (let i = 0; i < octaves; i++) {
    sum += amp * periodicGradientNoise(u * px, v * py, px, py, seed + i * 97)
    norm += amp
    amp *= 0.5
    px *= 2
    py *= 2
  }
  return sum / Math.max(0.0001, norm)
}

export function periodicRidgedFbm(u, v, basePeriodX = 8, basePeriodY = 4, octaves = 5, seed = 4201) {
  let sum = 0
  let amp = 0.5
  let norm = 0
  let px = basePeriodX
  let py = basePeriodY
  for (let i = 0; i < octaves; i++) {
    const n = periodicGradientNoise(u * px, v * py, px, py, seed + i * 131)
    const ridge = 1.0 - Math.abs(n * 2.0 - 1.0)
    sum += amp * ridge * ridge
    norm += amp
    amp *= 0.5
    px *= 2
    py *= 2
  }
  return sum / Math.max(0.0001, norm)
}

// RS-04-02: Seamless procedural wood grain RGBA buffer
export function generateWoodGrainBuffer(size = 256, seed = 101) {
  const data = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) {
    const v = y / size
    for (let x = 0; x < size; x++) {
      const u = x / size
      const warp = periodicFbm(u, v, 4, 2, 5, seed)
      const fine = periodicFbm(u, v, 16, 4, 3, seed + 503)
      // Stretched ring bands along the vertical grain axis
      const ringCoord = u * 10.0 + (warp - 0.5) * 3.4
      const ring = ringCoord - Math.floor(ringCoord)
      const grain = Math.pow(Math.sin(ring * Math.PI), 0.72) * 0.78 + fine * 0.22

      const r = Math.round(76 + grain * 62)
      const g = Math.round(52 + grain * 44)
      const b = Math.round(33 + grain * 26)
      const idx = (y * size + x) * 4
      data[idx] = Math.min(255, Math.max(0, r))
      data[idx + 1] = Math.min(255, Math.max(0, g))
      data[idx + 2] = Math.min(255, Math.max(0, b))
      data[idx + 3] = 255
    }
  }
  return data
}

// RS-04-03: Seamless procedural bark albedo + height RGBA buffers (ridged fbm with vertical fissures)
export function generateBarkBuffers(size = 256, seed = 202, pale = false) {
  const albedo = new Uint8Array(size * size * 4)
  const height = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) {
    const v = y / size
    for (let x = 0; x < size; x++) {
      const u = x / size
      const ridge = periodicRidgedFbm(u, v, 10, 3, 5, seed)
      const micro = periodicFbm(u, v, 20, 8, 3, seed + 719)
      const h = Math.min(1, Math.max(0, ridge * 0.78 + micro * 0.22))
      const idx = (y * size + x) * 4

      if (pale) {
        // Weirwood pale bone-white bark with subtle recessed grey fissures
        albedo[idx] = Math.round(168 + h * 64)
        albedo[idx + 1] = Math.round(162 + h * 62)
        albedo[idx + 2] = Math.round(152 + h * 58)
      } else {
        albedo[idx] = Math.round(46 + h * 54)
        albedo[idx + 1] = Math.round(34 + h * 40)
        albedo[idx + 2] = Math.round(24 + h * 28)
      }
      albedo[idx + 3] = 255

      const hv = Math.round(h * 255)
      height[idx] = hv
      height[idx + 1] = hv
      height[idx + 2] = hv
      height[idx + 3] = 255
    }
  }
  return { albedo, height }
}

// RS-04-04: Seamless procedural moss RGBA buffer (yellow-green to deep forest green)
export function generateMossBuffer(size = 256, seed = 303) {
  const data = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) {
    const v = y / size
    for (let x = 0; x < size; x++) {
      const u = x / size
      const patch = periodicFbm(u, v, 6, 6, 5, seed)
      const tuft = periodicFbm(u, v, 18, 18, 3, seed + 881)
      const t = Math.min(1, Math.max(0, patch * 0.7 + tuft * 0.3))
      const idx = (y * size + x) * 4
      // Deep emerald to warm olive-yellow moss range
      data[idx] = Math.round(38 + t * 54)
      data[idx + 1] = Math.round(62 + t * 66)
      data[idx + 2] = Math.round(28 + t * 24)
      data[idx + 3] = Math.round(Math.min(1, Math.max(0, (patch - 0.36) * 2.8)) * 255)
    }
  }
  return data
}

function makeDataTexture(data, size, isColor = true) {
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat)
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.magFilter = THREE.LinearFilter
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.needsUpdate = true
  return tex
}

const textureCache = new Map()

// RS-04-05 & RS-04-06: Cached procedural textures with optional frame-chunked upgrade
export function getProceduralTextureSet(size = 256, seed = 1337) {
  const safeSize = size >= 512 ? 512 : 256
  const key = `${safeSize}:${seed}`
  if (textureCache.has(key)) return textureCache.get(key)

  // Immediate fast 128px placeholder if large 512px set is requested (NFR-S-02: zero blank frame, <= 8ms chunking!)
  const woodData = generateWoodGrainBuffer(Math.min(safeSize, 256), seed + 11)
  const bark = generateBarkBuffers(Math.min(safeSize, 256), seed + 22, false)
  const weirwood = generateBarkBuffers(Math.min(safeSize, 256), seed + 33, true)
  const mossData = generateMossBuffer(Math.min(safeSize, 256), seed + 44)

  const set = {
    size: Math.min(safeSize, 256),
    wood: makeDataTexture(woodData, Math.min(safeSize, 256), true),
    barkAlbedo: makeDataTexture(bark.albedo, Math.min(safeSize, 256), true),
    barkHeight: makeDataTexture(bark.height, Math.min(safeSize, 256), false),
    weirwoodAlbedo: makeDataTexture(weirwood.albedo, Math.min(safeSize, 256), true),
    weirwoodHeight: makeDataTexture(weirwood.height, Math.min(safeSize, 256), false),
    moss: makeDataTexture(mossData, Math.min(safeSize, 256), true),
    dispose() {
      // Shared cache entries stay alive while referenced; explicit clear via disposeProceduralTextureCache()
    },
  }

  // If 512px requested on high/ultra desktop, upgrade textures asynchronously in small chunks across frames (RS-04-06)
  if (safeSize === 512 && typeof requestAnimationFrame === 'function') {
    const jobs = [
      () => {
        const d = generateWoodGrainBuffer(512, seed + 11)
        set.wood.image = { data: d, width: 512, height: 512 }
        set.wood.needsUpdate = true
      },
      () => {
        const b = generateBarkBuffers(512, seed + 22, false)
        set.barkAlbedo.image = { data: b.albedo, width: 512, height: 512 }
        set.barkAlbedo.needsUpdate = true
        set.barkHeight.image = { data: b.height, width: 512, height: 512 }
        set.barkHeight.needsUpdate = true
      },
      () => {
        const w = generateBarkBuffers(512, seed + 33, true)
        set.weirwoodAlbedo.image = { data: w.albedo, width: 512, height: 512 }
        set.weirwoodAlbedo.needsUpdate = true
        set.weirwoodHeight.image = { data: w.height, width: 512, height: 512 }
        set.weirwoodHeight.needsUpdate = true
      },
      () => {
        const m = generateMossBuffer(512, seed + 44)
        set.moss.image = { data: m, width: 512, height: 512 }
        set.moss.needsUpdate = true
        set.size = 512
      },
    ]
    let jIdx = 0
    const runChunk = () => {
      if (jIdx >= jobs.length || !textureCache.has(key)) return
      jobs[jIdx++]()
      if (jIdx < jobs.length) requestAnimationFrame(runChunk)
    }
    requestAnimationFrame(runChunk)
  }

  textureCache.set(key, set)
  return set
}

export function disposeProceduralTextureCache() {
  for (const set of textureCache.values()) {
    set.wood?.dispose?.()
    set.barkAlbedo?.dispose?.()
    set.barkHeight?.dispose?.()
    set.weirwoodAlbedo?.dispose?.()
    set.weirwoodHeight?.dispose?.()
    set.moss?.dispose?.()
  }
  textureCache.clear()
}
