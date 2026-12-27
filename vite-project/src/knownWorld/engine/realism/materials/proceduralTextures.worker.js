// Web Worker for Off-Main-Thread Periodic FBM Procedural Texture Generation (RS-S-23, RS-S-24, TR-05)
// Generates seamless 256/512px wood grain, bark, weirwood bark, and moss RGBA buffers off the main thread
// and transfers their ArrayBuffers with zero-copy Transferables back to the renderer!

function hash2DPeriodic(ix, iy, px, py, seed) {
  const wx = ((ix % px) + px) % px
  const wy = ((iy % py) + py) % py
  let h = (wx * 374761393 + wy * 668265263 + seed * 1442695041) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

function periodicValueNoise(u, v, periodX, periodY, seed) {
  const x = u * periodX
  const y = v * periodY
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const sx = fx * fx * (3 - 2 * fx)
  const sy = fy * fy * (3 - 2 * fy)

  const n00 = hash2DPeriodic(ix, iy, periodX, periodY, seed)
  const n10 = hash2DPeriodic(ix + 1, iy, periodX, periodY, seed)
  const n01 = hash2DPeriodic(ix, iy + 1, periodX, periodY, seed)
  const n11 = hash2DPeriodic(ix + 1, iy + 1, periodX, periodY, seed)

  const nx0 = n00 + (n10 - n00) * sx
  const nx1 = n01 + (n11 - n01) * sx
  return nx0 + (nx1 - nx0) * sy
}

function periodicFbm(u, v, basePeriodX, basePeriodY, octaves, seed) {
  let sum = 0
  let amp = 0.5
  let norm = 0
  let px = basePeriodX
  let py = basePeriodY
  for (let o = 0; o < octaves; o++) {
    sum += periodicValueNoise(u, v, px, py, seed + o * 97) * amp
    norm += amp
    amp *= 0.5
    px *= 2
    py *= 2
  }
  return sum / Math.max(1e-5, norm)
}

function periodicRidgedFbm(u, v, basePeriodX, basePeriodY, octaves, seed) {
  let sum = 0
  let amp = 0.5
  let norm = 0
  let px = basePeriodX
  let py = basePeriodY
  for (let o = 0; o < octaves; o++) {
    const n = periodicValueNoise(u, v, px, py, seed + o * 131)
    const r = 1 - Math.abs(n * 2 - 1)
    sum += r * r * amp
    norm += amp
    amp *= 0.5
    px *= 2
    py *= 2
  }
  return sum / Math.max(1e-5, norm)
}

function generateWoodGrainBuffer(size, seed) {
  const data = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) {
    const v = y / size
    for (let x = 0; x < size; x++) {
      const u = x / size
      const warp = periodicFbm(u, v, 3, 6, 4, seed) * 0.35
      const ringCoord = (u * 7.0 + warp * 5.0) * Math.PI * 2
      const rings = 0.5 + 0.5 * Math.sin(ringCoord)
      const fine = periodicFbm(u, v, 16, 4, 3, seed + 409)
      const plankSeam = Math.abs(((u * 4) % 1) - 0.5) > 0.485 ? 0.65 : 1.0
      const shade = (0.34 + rings * 0.36 + fine * 0.3) * plankSeam
      const idx = (y * size + x) * 4
      data[idx] = Math.round(62 + shade * 82)
      data[idx + 1] = Math.round(44 + shade * 58)
      data[idx + 2] = Math.round(28 + shade * 38)
      data[idx + 3] = 255
    }
  }
  return data
}

function generateBarkBuffers(size, seed, pale) {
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

function generateMossBuffer(size, seed) {
  const data = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) {
    const v = y / size
    for (let x = 0; x < size; x++) {
      const u = x / size
      const patch = periodicFbm(u, v, 6, 6, 5, seed)
      const tuft = periodicFbm(u, v, 18, 18, 3, seed + 881)
      const t = Math.min(1, Math.max(0, patch * 0.7 + tuft * 0.3))
      const idx = (y * size + x) * 4
      data[idx] = Math.round(38 + t * 54)
      data[idx + 1] = Math.round(62 + t * 66)
      data[idx + 2] = Math.round(28 + t * 24)
      data[idx + 3] = Math.round(Math.min(1, Math.max(0, (patch - 0.36) * 2.8)) * 255)
    }
  }
  return data
}

self.onmessage = (event) => {
  const { key, size = 512, seed = 1337 } = event.data || {}
  const wood = generateWoodGrainBuffer(size, seed + 11)
  const bark = generateBarkBuffers(size, seed + 22, false)
  const weirwood = generateBarkBuffers(size, seed + 33, true)
  const moss = generateMossBuffer(size, seed + 44)

  self.postMessage(
    {
      key,
      size,
      wood: wood.buffer,
      barkAlbedo: bark.albedo.buffer,
      barkHeight: bark.height.buffer,
      weirwoodAlbedo: weirwood.albedo.buffer,
      weirwoodHeight: weirwood.height.buffer,
      moss: moss.buffer,
    },
    [
      wood.buffer,
      bark.albedo.buffer,
      bark.height.buffer,
      weirwood.albedo.buffer,
      weirwood.height.buffer,
      moss.buffer,
    ]
  )
}
