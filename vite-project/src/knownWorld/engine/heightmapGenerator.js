// Procedural Planar Geographical Heightmap, Natural Satellite Albedo, Roughness & Cloud Generator
// Samples directly across MAP_BOUNDS (Westeros, Essos, Sothoryos, Ulthos & Islands)
// for ~2.5x higher coastline, mountain ridge, river valley & biome detail than a full-planet wrap.

import * as THREE from 'three'
import {
  CONTINENT_POLYGONS,
  MAP_BOUNDS,
  MOUNTAIN_RANGES,
  WORLD_RIVERS,
  WORLD_LAKES,
  lonLatToXZ,
} from '../data/knownWorldGeography.js'
import { KNOWN_WORLD_LOCATIONS } from '../data/knownWorldLocations.js'
import { sampleCliffCrackDepth } from './realism/materials/cliffCracks.js'

// Precompute landmark terrace footprints so mountains, lakes, rivers & coastline jitter
// never drown or spike through a castle's courtyard or rising emergence animation.
// Open-water geographical sites (jade-sea, gods-eye) are excluded so they remain genuine water bodies.
const LANDMARK_TERRACES = KNOWN_WORLD_LOCATIONS.filter(
  (loc) => !loc.parentId && loc.id !== 'jade-sea' && loc.id !== 'gods-eye'
).map((loc) => {
  const isMetropolis =
    loc.id === 'oldtown' ||
    loc.id === 'kings-landing' ||
    loc.id === 'braavos' ||
    loc.id === 'vaes-dothrak'
  const isWide =
    isMetropolis ||
    loc.id === 'the-wall' ||
    loc.id === 'harrenhal' ||
    loc.id === 'winterfell' ||
    loc.id === 'braavos' ||
    loc.id === 'valyria' ||
    loc.id === 'five-forts' ||
    loc.id === 'volantis' ||
    loc.id === 'white-harbor' ||
    loc.id === 'pentos' ||
    loc.id === 'qarth' ||
    loc.id === 'meereen'
  return {
    id: loc.id,
    lat: loc.lat,
    lon: loc.lon,
    padDeg: isMetropolis ? 1.32 : isWide ? 1.05 : 0.78,
    flattenDeg: isMetropolis ? 2.25 : isWide ? 1.85 : 1.35,
  }
})

function hash2(ix, iy) {
  const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123
  return n - Math.floor(n)
}

function noise2(x, y) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)
  const a = hash2(ix, iy)
  const b = hash2(ix + 1, iy)
  const c = hash2(ix, iy + 1)
  const d = hash2(ix + 1, iy + 1)
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy
}

export function fbm(x, y, octaves = 5) {
  let value = 0
  let amp = 0.5
  let freq = 1
  for (let i = 0; i < octaves; i++) {
    value += amp * noise2(x * freq, y * freq)
    freq *= 2.04
    amp *= 0.5
  }
  return value
}

function ridgedFbm(x, y, octaves = 4) {
  let value = 0
  let amp = 0.52
  let freq = 1
  for (let i = 0; i < octaves; i++) {
    const n = 1 - Math.abs(noise2(x * freq, y * freq) * 2 - 1)
    value += amp * n * n
    freq *= 2.1
    amp *= 0.5
  }
  return value
}

function distPointToSegmentSq(px, py, ax, ay, bx, by) {
  const dx = bx - ax
  const dy = by - ay
  const lenSq = dx * dx + dy * dy
  if (lenSq === 0) return (px - ax) * (px - ax) + (py - ay) * (py - ay)
  let t = ((px - ax) * dx + (py - ay) * dy) / lenSq
  t = Math.max(0, Math.min(1, t))
  const cx = ax + t * dx
  const cy = ay + t * dy
  return (px - cx) * (px - cx) + (py - cy) * (py - cy)
}

const POLY_META = CONTINENT_POLYGONS.map((poly) => {
  let minLon = Infinity
  let maxLon = -Infinity
  let minLat = Infinity
  let maxLat = -Infinity
  for (const [lon, lat] of poly.points) {
    if (lon < minLon) minLon = lon
    if (lon > maxLon) maxLon = lon
    if (lat < minLat) minLat = lat
    if (lat > maxLat) maxLat = lat
  }
  return { ...poly, minLon, maxLon, minLat, maxLat }
})

function signedDistanceToPolygon(lon, lat, poly) {
  const margin = 10
  if (
    lon < poly.minLon - margin ||
    lon > poly.maxLon + margin ||
    lat < poly.minLat - margin ||
    lat > poly.maxLat + margin
  ) {
    const dx = Math.max(poly.minLon - lon, 0, lon - poly.maxLon)
    const dy = Math.max(poly.minLat - lat, 0, lat - poly.maxLat)
    return Math.sqrt(dx * dx + dy * dy)
  }

  const pts = poly.points
  let inside = false
  let minDistSq = Infinity
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0]
    const yi = pts[i][1]
    const xj = pts[j][0]
    const yj = pts[j][1]
    const intersect = yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-9) + xi
    if (intersect) inside = !inside
    const dSq = distPointToSegmentSq(lon, lat, xi, yi, xj, yj)
    if (dSq < minDistSq) minDistSq = dSq
  }
  const dist = Math.sqrt(minDistSq)
  return inside ? -dist : dist
}

function minDistanceToPolyline(lon, lat, path) {
  let minSq = Infinity
  for (let i = 0; i < path.length - 1; i++) {
    const dSq = distPointToSegmentSq(lon, lat, path[i][0], path[i][1], path[i + 1][0], path[i + 1][1])
    if (dSq < minSq) minSq = dSq
  }
  return Math.sqrt(minSq)
}

export function sampleKnownWorldTerrain(lat, lon) {
  const wx = (fbm(lon * 0.12 + 13.4, lat * 0.12 - 7.1, 4) - 0.5) * 4.2
  const wy = (fbm(lon * 0.12 - 21.8, lat * 0.12 + 19.3, 4) - 0.5) * 4.2
  const wLon = lon + wx
  const wLat = lat + wy

  let bestSd = Infinity
  let bestPoly = null
  for (let i = 0; i < POLY_META.length; i++) {
    const sd = signedDistanceToPolygon(wLon, wLat, POLY_META[i])
    if (sd < bestSd) {
      bestSd = sd
      bestPoly = POLY_META[i]
    }
  }

  const dValyria = Math.hypot(lon - 22.8, lat + 11.4)
  if (dValyria < 5.5) {
    const shatter = fbm(lon * 0.68, lat * 0.68, 3)
    bestSd += (shatter - 0.45) * 3.8
  }

  // Find closest landmark terrace to guarantee dry solid land & smooth courtyard clearing
  let terraceFactor = 0
  let padFactor = 0
  for (let i = 0; i < LANDMARK_TERRACES.length; i++) {
    const lt = LANDMARK_TERRACES[i]
    const d = Math.hypot(lon - lt.lon, lat - lt.lat)
    if (d < lt.flattenDeg) {
      const tf = 1 - d / lt.flattenDeg
      const smoothTf = tf * tf * (3 - 2 * tf)
      if (smoothTf > terraceFactor) terraceFactor = smoothTf
      if (d < lt.padDeg) {
        const pf = 1 - d / lt.padDeg
        if (pf > padFactor) padFactor = pf
      }
    }
  }

  // Ensure island & coastal castles always have solid ground beneath their foundations
  if (padFactor > 0.05 && bestSd > -0.75 * padFactor) {
    bestSd = Math.min(bestSd, -0.75 * padFactor)
  }

  const isLand = bestSd < 0
  if (!isLand) {
    const shelf = Math.min(1, bestSd / 11)
    return {
      isLand: false,
      elevation: -shelf,
      coastDist: bestSd,
      riverFactor: 0,
      ridgeFactor: 0,
      biomeBias: 'ocean',
      isSmokingSea: dValyria < 7.5,
    }
  }

  const inland = Math.min(1, -bestSd / 7.5)
  const baseNoise = fbm(lon * 0.16 + 5.2, lat * 0.16 + 9.7, 5)
  const fineDetail = ridgedFbm(lon * 0.36 - 3.1, lat * 0.36 + 4.4, 4)

  let ridgeFactor = 0
  for (let i = 0; i < MOUNTAIN_RANGES.length; i++) {
    const m = MOUNTAIN_RANGES[i]
    const d = minDistanceToPolyline(lon, lat, m.path)
    if (d < m.width) {
      const falloff = 1 - d / m.width
      const contrib = falloff * falloff * m.height * (0.62 + 0.65 * fineDetail)
      if (contrib > ridgeFactor) ridgeFactor = contrib
    }
  }

  let riverFactor = 0
  for (let i = 0; i < WORLD_RIVERS.length; i++) {
    const d = minDistanceToPolyline(lon, lat, WORLD_RIVERS[i].path)
    if (d < 1.05) {
      const f = Math.max(0, 1 - d / 1.05)
      if (f > riverFactor) riverFactor = f
    }
  }

  // God's Eye lake south of Harrenhal (preserving dry Isle of Faces in center)
  const dGodsEye = Math.hypot(lon + 40.2, lat - 18.0)
  if (dGodsEye < 1.65 && dGodsEye > 0.72) {
    riverFactor = Math.max(riverFactor, 1)
  }

  // Keep lakes, rivers & steep mountain spikes clear of immediate castle footprints
  if (terraceFactor > 0) {
    riverFactor *= Math.max(0, 1 - terraceFactor * 1.45)
    ridgeFactor *= 1 - terraceFactor * 0.58
  }

  // Marshlands of The Neck around Moat Cailin
  const isMarsh = lon > -48 && lon < -41 && lat > 30 && lat < 36.5

  let elevation = Math.pow(inland, 0.52) * 0.32 + baseNoise * 0.22 + ridgeFactor * 0.78
  if (isMarsh) elevation *= 0.45
  elevation = Math.max(0.06, elevation - riverFactor * 0.18)

  // RS-01-02 (Single Height Truth C-3): subtract deterministic Worley cliff crack depth on steep slopes
  const crackDepth = sampleCliffCrackDepth(lat, lon, Math.min(1, ridgeFactor * 1.15))
  if (crackDepth > 0) {
    elevation = Math.max(0.06, elevation - crackDepth)
  }

  // RS-07-02 (Single Height Truth C-3): carve additive WORLD_LAKES smoothly into heightmap basins
  let lakeFactor = 0
  if (WORLD_LAKES && WORLD_LAKES.length > 0) {
    const xz = lonLatToXZ(lon, lat)
    for (let li = 0; li < WORLD_LAKES.length; li++) {
      const lk = WORLD_LAKES[li]
      const lxz = lonLatToXZ(lk.lon, lk.lat)
      const d = Math.hypot(xz.x - lxz.x, xz.z - lxz.z)
      if (d < lk.radius * 1.25) {
        const t = Math.max(0, 1 - d / (lk.radius * 1.25))
        const smooth = t * t * (3 - 2 * t)
        elevation = Math.max(0.05, elevation - lk.depth * smooth)
        lakeFactor = Math.max(lakeFactor, smooth)
      }
    }
  }

  return {
    isLand: true,
    elevation: Math.min(1.3, elevation),
    coastDist: -bestSd,
    riverFactor,
    ridgeFactor,
    lakeFactor,
    isMarsh,
    biomeBias: bestPoly?.biomeBias || 'temperate',
    isSmokingSea: dValyria < 7.5,
  }
}

export function sampleSurfaceY(lat, lon, displacementScale) {
  const sample = sampleKnownWorldTerrain(lat, lon)
  if (!sample.isLand) return 0.05
  const hNorm = Math.max(24, Math.min(255, Math.round(28 + sample.elevation * 178))) / 255
  return hNorm * displacementScale
}

// Samples the highest terrain point across a castle's footprint so the castle plinth & emergence
// animation ALWAYS sit cleanly above surrounding slopes, lakes, and the ocean sheen plane (y = 0.12).
export function sampleCastleTerraceY(lat, lon, displacementScale, radiusDeg = 0.85) {
  let maxY = sampleSurfaceY(lat, lon, displacementScale)
  const offsets = [
    [radiusDeg, 0],
    [-radiusDeg, 0],
    [0, radiusDeg],
    [0, -radiusDeg],
    [radiusDeg * 0.7, radiusDeg * 0.7],
    [-radiusDeg * 0.7, radiusDeg * 0.7],
    [radiusDeg * 0.7, -radiusDeg * 0.7],
    [-radiusDeg * 0.7, -radiusDeg * 0.7],
  ]
  for (let i = 0; i < offsets.length; i++) {
    const y = sampleSurfaceY(lat + offsets[i][0], lon + offsets[i][1], displacementScale)
    if (y > maxY) maxY = y
  }
  return Math.max(maxY + 0.14, 0.28)
}

function lerpColor(a, b, t) {
  const k = Math.max(0, Math.min(1, t))
  return [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k,
  ]
}

function computeNaturalAlbedo(lat, lon, sample) {
  if (!sample.isLand) {
    const shelf = Math.min(1, sample.coastDist / 8.5)
    const abyss = [9, 22, 34]
    const midSea = [17, 43, 60]
    const shoal = [36, 74, 88]
    let col = shelf < 0.32 ? lerpColor(shoal, midSea, shelf / 0.32) : lerpColor(midSea, abyss, (shelf - 0.32) / 0.68)

    // Subtle antique cartographic sea bathymetry contour rings near coasts
    const ripple = Math.sin(sample.coastDist * 3.8) * 0.5 + 0.5
    if (sample.coastDist < 2.2) {
      col = lerpColor(col, [52, 92, 102], (1 - sample.coastDist / 2.2) * 0.25 * ripple)
    }

    if (sample.isSmokingSea) {
      const glow = Math.max(0, 1 - Math.hypot(lon - 22.8, lat + 11.4) / 7.5)
      col = lerpColor(col, [48, 26, 22], glow * 0.7)
    }
    if (lat > 64) {
      const ice = Math.min(1, (lat - 64) / 14) * (0.45 + 0.55 * fbm(lon * 0.28, lat * 0.28, 3))
      col = lerpColor(col, [158, 178, 194], ice * 0.6)
    }
    return col
  }

  if (sample.riverFactor > 0.66) {
    return [24, 54, 74]
  }

  const micro = fbm(lon * 0.45 + 2.1, lat * 0.45 - 5.3, 4)
  const elev = sample.elevation
  let col

  if (sample.biomeBias === 'volcanic' || (sample.isSmokingSea && sample.isLand)) {
    col = lerpColor([40, 36, 39], [72, 62, 58], micro)
    if (sample.isSmokingSea && micro > 0.64) {
      col = lerpColor(col, [146, 54, 22], (micro - 0.64) * 2.2)
    }
  } else if (sample.biomeBias === 'shadow' || (lon > 102 && lat < -6)) {
    col = lerpColor([38, 42, 46], [64, 68, 66], micro)
  } else if (sample.isMarsh) {
    // The Neck marshlands: bog moss, dark peat & grey-green reeds
    col = lerpColor([42, 54, 44], [68, 78, 58], micro)
  } else if (sample.biomeBias === 'jungle') {
    col = lerpColor([28, 56, 34], [52, 78, 44], micro)
  } else if (sample.biomeBias === 'tropical') {
    col = lerpColor([48, 80, 48], [78, 104, 58], micro)
  } else if (sample.biomeBias === 'iron') {
    col = lerpColor([60, 66, 70], [88, 92, 88], micro)
  } else if (lat > 51 || sample.biomeBias === 'snow') {
    // Preserves crisp rocky/frost grain in northern snowlands so snow never clips to flat white
    const snowMix = Math.min(0.86, Math.max(0, (lat - 49) / 14 + micro * 0.3))
    const snowShade = lerpColor([148, 162, 174], [186, 198, 208], micro)
    col = lerpColor([76, 86, 92], snowShade, snowMix)
  } else if (lat > 34 && lon < -24) {
    const pine = [40, 58, 44]
    const tundra = [94, 104, 96]
    const frost = lerpColor([144, 158, 168], [174, 186, 196], micro)
    col = lerpColor(pine, tundra, micro)
    const northFrost = Math.max(0, (lat - 38.5) / 14)
    col = lerpColor(col, frost, northFrost * (0.42 + 0.48 * elev))
  } else if ((lat < -1 && lon < -24) || (lon > 34 && lon < 68 && lat < 8)) {
    const sand = [154, 126, 88]
    const redRock = [118, 78, 52]
    col = lerpColor(redRock, sand, micro)
  } else if (lon > 12 && lon < 68 && lat >= 8 && lat < 38) {
    const steppeDark = [88, 82, 52]
    const steppeGold = [132, 118, 76]
    col = lerpColor(steppeDark, steppeGold, micro)
  } else {
    const forest = [45, 68, 41]
    const meadow = [86, 106, 62]
    col = lerpColor(forest, meadow, micro)
  }

  if (elev > 0.5) {
    const rockT = Math.min(1, (elev - 0.5) / 0.32)
    col = lerpColor(col, [104, 98, 90], rockT * 0.82)
  }
  if (elev > 0.76) {
    const peakT = Math.min(1, (elev - 0.76) / 0.25)
    const peakSnow = lerpColor([164, 176, 186], [192, 204, 214], micro)
    col = lerpColor(col, peakSnow, peakT * 0.85)
  }

  if (sample.coastDist < 0.75) {
    const shoreT = 1 - sample.coastDist / 0.75
    col = lerpColor(col, [122, 114, 98], shoreT * 0.38)
  }
  if (sample.riverFactor > 0.2) {
    col = lerpColor(col, [30, 52, 58], sample.riverFactor * 0.55)
  }

  return col
}

export function generatePlanarWorldTextures(quality = 'high', budgets = null) {
  const width =
    budgets?.terrainTexWidth ||
    (quality === 'low' ? 896 : quality === 'medium' ? 1200 : quality === 'ultra' ? 1792 : 1536)
  const height = Math.round(width * (160 / 240))

  const albedoCanvas = document.createElement('canvas')
  albedoCanvas.width = width
  albedoCanvas.height = height
  const albedoCtx = albedoCanvas.getContext('2d')
  const albedoImg = albedoCtx.createImageData(width, height)

  const bumpCanvas = document.createElement('canvas')
  bumpCanvas.width = width
  bumpCanvas.height = height
  const bumpCtx = bumpCanvas.getContext('2d')
  const bumpImg = bumpCtx.createImageData(width, height)

  const roughCanvas = document.createElement('canvas')
  roughCanvas.width = width
  roughCanvas.height = height
  const roughCtx = roughCanvas.getContext('2d')
  const roughImg = roughCtx.createImageData(width, height)

  const aData = albedoImg.data
  const bData = bumpImg.data
  const rData = roughImg.data

  for (let y = 0; y < height; y++) {
    const v = y / (height - 1)
    const lat = MAP_BOUNDS.latMax - v * (MAP_BOUNDS.latMax - MAP_BOUNDS.latMin)
    for (let x = 0; x < width; x++) {
      const u = x / (width - 1)
      const lon = MAP_BOUNDS.lonMin + u * (MAP_BOUNDS.lonMax - MAP_BOUNDS.lonMin)
      const sample = sampleKnownWorldTerrain(lat, lon)
      const [r, g, b] = computeNaturalAlbedo(lat, lon, sample)
      const idx = (y * width + x) * 4

      aData[idx] = Math.max(0, Math.min(255, Math.round(r)))
      aData[idx + 1] = Math.max(0, Math.min(255, Math.round(g)))
      aData[idx + 2] = Math.max(0, Math.min(255, Math.round(b)))
      aData[idx + 3] = 255

      const hVal = sample.isLand
        ? Math.max(24, Math.min(255, Math.round(28 + sample.elevation * 178)))
        : 0
      bData[idx] = hVal
      bData[idx + 1] = hVal
      bData[idx + 2] = hVal
      bData[idx + 3] = 255

      const roughVal = !sample.isLand || sample.riverFactor > 0.66 ? 62 : Math.round(202 + sample.elevation * 42)
      rData[idx] = roughVal
      rData[idx + 1] = roughVal
      rData[idx + 2] = roughVal
      rData[idx + 3] = 255
    }
  }

  albedoCtx.putImageData(albedoImg, 0, 0)
  bumpCtx.putImageData(bumpImg, 0, 0)
  roughCtx.putImageData(roughImg, 0, 0)

  const albedoMap = new THREE.CanvasTexture(albedoCanvas)
  albedoMap.colorSpace = THREE.SRGBColorSpace
  albedoMap.wrapS = THREE.ClampToEdgeWrapping
  albedoMap.wrapT = THREE.ClampToEdgeWrapping
  albedoMap.anisotropy = quality === 'low' ? 2 : 8

  const heightMap = new THREE.CanvasTexture(bumpCanvas)
  heightMap.wrapS = THREE.ClampToEdgeWrapping
  heightMap.wrapT = THREE.ClampToEdgeWrapping

  const roughnessMap = new THREE.CanvasTexture(roughCanvas)
  roughnessMap.wrapS = THREE.ClampToEdgeWrapping
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping

  return { albedoMap, heightMap, roughnessMap }
}

// Planar seamless drifting cloud texture
export function generatePlanarCloudTexture(quality = 'high', budgets = null) {
  const width = budgets?.cloudTexWidth || (quality === 'low' ? 512 : 1024)
  const height = Math.floor(width * 0.65)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  const img = ctx.createImageData(width, height)
  const d = img.data

  for (let y = 0; y < height; y++) {
    const v = y / height
    for (let x = 0; x < width; x++) {
      const u = x / width
      const n = fbm(u * 5.2 + 3.1, v * 3.8 - 1.4, 5)
      const wisps = fbm(u * 10.5 - 2.0, v * 8.2 + 4.0, 3)
      const density = Math.max(0, Math.min(1, (n * 0.72 + wisps * 0.28 - 0.52) * 3.0))
      const idx = (y * width + x) * 4
      d[idx] = 238
      d[idx + 1] = 234
      d[idx + 2] = 226
      d[idx + 3] = Math.round(density * 140)
    }
  }
  ctx.putImageData(img, 0, 0)

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  return tex
}
