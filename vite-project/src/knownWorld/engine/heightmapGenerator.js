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
    loc.id === 'meereen' ||
    loc.id === 'yunkai' ||
    loc.id === 'astapor'
  return {
    id: loc.id,
    lat: loc.lat,
    lon: loc.lon,
    padDeg: isMetropolis ? 1.32 : isWide ? 1.05 : 0.78,
    flattenDeg: isMetropolis ? 2.25 : isWide ? 1.85 : 1.35,
  }
})

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

function boxWeight(x, y, x0, x1, y0, y1, featherX = 4.5, featherY = 3.5) {
  const wx = smoothstep(x0 - featherX, x0 + featherX, x) * (1 - smoothstep(x1 - featherX, x1 + featherX, x))
  const wy = smoothstep(y0 - featherY, y0 + featherY, y) * (1 - smoothstep(y1 - featherY, y1 + featherY, y))
  return wx * wy
}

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

  // Smooth coastal shelf transition so beaches/headlands rise organically from the sea without jagged polygon steps
  const coastRise = smoothstep(0, 1.35, -bestSd) * 0.22 + Math.pow(inland, 0.56) * 0.24
  let elevation = coastRise + baseNoise * 0.21 + ridgeFactor * 0.76

  // Enhanced Essos natural relief: rolling Dothraki steppe hills & shallow valleys,
  // Red Waste rocky mesas & canyons, Slaver's Bay coastal foothills, and Qarth limestone ridges
  if (lon > 8 && lon < 76 && lat > -18 && lat < 44) {
    const clearMul = Math.max(0.18, 1 - terraceFactor * 0.82) * Math.max(0.25, 1 - riverFactor * 0.75)
    const wSteppe = boxWeight(lon, lat, 13, 66, 8, 38, 4.5, 3.8)
    const wRedWaste = boxWeight(lon, lat, 50, 66, -12, 5, 3.8, 3.2)
    const wSlaversHills = boxWeight(lon, lat, 39, 54, -12, 6, 3.5, 3.0)
    const wQarthCoast = boxWeight(lon, lat, 60, 69, -13, -6, 2.8, 2.5)

    if (wSteppe > 0.01) {
      // Rolling grasslands, subtle wind-carved coulees, and broad undulating ridges across the Great Grass Sea
      const roll = fbm(lon * 0.22 + 11.2, lat * 0.22 - 4.7, 4) - 0.48
      const ridge = ridgedFbm(lon * 0.34 - 7.3, lat * 0.34 + 6.1, 3)
      const valley = smoothstep(0.32, 0.62, fbm(lon * 0.15 - 2.4, lat * 0.15 + 14.2, 3))
      elevation += wSteppe * clearMul * (roll * 0.15 + (ridge - 0.42) * 0.11 + (valley - 0.5) * 0.06)
    }

    if (wRedWaste > 0.01) {
      // Wind-sculpted Red Waste mesas, stepped desert plateaus, and dry rocky wadis
      const mesaRaw = fbm(lon * 0.28 + 3.1, lat * 0.28 - 9.4, 4)
      const mesaShelf = smoothstep(0.46, 0.68, mesaRaw) * 0.18 + smoothstep(0.68, 0.84, mesaRaw) * 0.09
      const wadi = (1 - ridgedFbm(lon * 0.42 + 1.5, lat * 0.42 + 2.7, 3)) * 0.07
      elevation += wRedWaste * clearMul * (mesaShelf - wadi)
    }

    if (wSlaversHills > 0.01) {
      // Inland dry limestone hills behind Meereen, Yunkai, Astapor & fertile Skahazadhan river trough
      const hillRoll = fbm(lon * 0.32 - 5.1, lat * 0.32 + 3.3, 4)
      const inlandBias = smoothstep(1.2, 5.2, -bestSd)
      elevation += wSlaversHills * clearMul * inlandBias * (hillRoll - 0.38) * 0.18
    }

    if (wQarthCoast > 0.01) {
      // Gently rising pale limestone headlands & ridge line sheltering Qarth's bay
      const bluff = fbm(lon * 0.36 + 7.4, lat * 0.36 - 2.9, 3)
      elevation += wQarthCoast * clearMul * smoothstep(0.6, 3.2, -bestSd) * (bluff * 0.14)
    }
  }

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

export function computeNaturalAlbedo(lat, lon, sample) {
  if (!sample.isLand) {
    const shelf = Math.min(1, sample.coastDist / 8.5)
    const abyss = [9, 22, 34]
    const midSea = [17, 43, 60]
    // Slightly warmer turquoise shoals along Slaver's Bay & the Jade Sea / Qarth
    const isWarmEssosSea = lon > 30 && lon < 82 && lat < 6
    const shoal = isWarmEssosSea ? [38, 86, 98] : [36, 74, 88]
    let col = shelf < 0.34 ? lerpColor(shoal, midSea, shelf / 0.34) : lerpColor(midSea, abyss, (shelf - 0.34) / 0.66)

    // Subtle antique cartographic sea bathymetry contour rings near coasts
    const ripple = Math.sin(sample.coastDist * 3.8) * 0.5 + 0.5
    if (sample.coastDist < 2.4) {
      const foamTint = isWarmEssosSea ? [66, 114, 118] : [52, 92, 102]
      col = lerpColor(col, foamTint, (1 - sample.coastDist / 2.4) * 0.26 * ripple)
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
    return [24, 56, 76]
  }

  const micro = fbm(lon * 0.45 + 2.1, lat * 0.45 - 5.3, 4)
  const macroPatch = fbm(lon * 0.16 - 4.8, lat * 0.16 + 7.2, 4)
  const fineGrain = fbm(lon * 0.92 + 8.3, lat * 0.92 - 2.9, 3)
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
  } else if (lat < -1 && lon < -24) {
    // Dorne red desert & dry ochre mesas
    const sand = [154, 126, 88]
    const redRock = [118, 78, 52]
    col = lerpColor(redRock, sand, micro)
  } else {
    // Base temperate Essos / Westeros green-meadow canvas
    const forest = [45, 68, 41]
    const meadow = [86, 106, 62]
    col = lerpColor(forest, meadow, micro)

    // Smooth domain-warped Essos regional biome blending (eliminates all sharp lat/lon boundary cuts!)
    if (lon > 4 && lon < 82 && lat > -18 && lat < 46) {
      const bLon = lon + (fbm(lon * 0.14 + 3.7, lat * 0.14 - 8.2, 3) - 0.5) * 7.2
      const bLat = lat + (fbm(lon * 0.14 - 11.4, lat * 0.14 + 5.9, 3) - 0.5) * 5.4

      // 1. The Dothraki Sea: rolling verdant-olive, sun-baked golden steppe, rocky coulees & seasonal turf
      const wDothraki = boxWeight(bLon, bLat, 13, 66, 8, 38, 6.2, 4.8)
      if (wDothraki > 0.005) {
        const lushSteppe = [78, 96, 52]
        const goldenGrass = [148, 132, 76]
        const dryAmber = [134, 112, 68]
        const limestoneHill = [126, 118, 94]
        let steppeCol = lerpColor(lushSteppe, goldenGrass, smoothstep(0.24, 0.78, macroPatch * 0.65 + micro * 0.35))
        steppeCol = lerpColor(steppeCol, dryAmber, smoothstep(0.54, 0.86, fineGrain) * 0.42)
        // Higher rolling hill crests expose slightly drier limestone-loam earth
        steppeCol = lerpColor(steppeCol, limestoneHill, smoothstep(0.36, 0.54, elev) * 0.35)
        col = lerpColor(col, steppeCol, wDothraki)
      }

      // 2. Slaver's Bay (Meereen, Yunkai, Astapor, Lhazar): warm sandy ochre, dry terracotta & fertile valley fringes
      const wSlavers = boxWeight(bLon, bLat, 34, 54, -14, 9, 5.5, 4.5)
      if (wSlavers > 0.005) {
        const ochreSand = [164, 134, 92]
        const clayEarth = [132, 94, 64]
        const dryScrub = [118, 114, 72]
        let slaverCol = lerpColor(clayEarth, ochreSand, micro)
        slaverCol = lerpColor(slaverCol, dryScrub, smoothstep(0.42, 0.78, macroPatch) * 0.38)
        // Fertile olive-green agricultural belt around the Skahazadhan delta & Meereen foothills
        const dSkahaz = Math.hypot((lon - 48.2) * 0.7, lat + 1.8)
        const fertileBelt = (1 - smoothstep(1.5, 6.8, dSkahaz)) * (0.45 + 0.55 * fineGrain)
        slaverCol = lerpColor(slaverCol, [92, 108, 60], fertileBelt * 0.52)
        col = lerpColor(col, slaverCol, wSlavers)
      }

      // 3. The Red Waste (between Slaver's Bay and Qarth): rust-red sandstone, ironstone mesas & arid dust
      const wRedWaste = boxWeight(bLon, bLat, 49, 66, -13, 6, 4.8, 4.2)
      if (wRedWaste > 0.005) {
        const rustSand = [148, 86, 58]
        const bakedOchre = [166, 118, 80]
        const ironMesa = [104, 66, 50]
        let rwCol = lerpColor(rustSand, bakedOchre, micro)
        rwCol = lerpColor(rwCol, ironMesa, smoothstep(0.36, 0.62, elev) * 0.52 + smoothstep(0.6, 0.88, fineGrain) * 0.22)
        col = lerpColor(col, rwCol, wRedWaste)
      }

      // 4. Qarth & Jade Gates Maritime Coast: pale cream limestone cliffs, warm coastal sand & olive scrub
      const wQarth = boxWeight(bLon, bLat, 60, 71, -14, -5, 4.2, 3.6)
      if (wQarth > 0.005) {
        const paleLimestone = [166, 150, 120]
        const warmSand = [152, 124, 88]
        const coastalScrub = [112, 114, 76]
        let qCol = lerpColor(warmSand, paleLimestone, smoothstep(0.28, 0.76, micro))
        qCol = lerpColor(qCol, coastalScrub, smoothstep(0.52, 0.85, macroPatch) * 0.32)
        col = lerpColor(col, qCol, wQarth)
      }
    }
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

  // Smooth sandy/pebble beach & coastal cliff transition (warmer sand along southern Essos/Dorne!)
  if (sample.coastDist < 1.15) {
    const shoreT = 1 - smoothstep(0, 1.15, sample.coastDist)
    const isWarmCoast = (lon > 28 && lon < 74 && lat < 8) || (lon < -24 && lat < 0)
    const beachCol = isWarmCoast ? [166, 146, 112] : [122, 114, 98]
    col = lerpColor(col, beachCol, shoreT * 0.44)
  }
  // Fertile verdant riverbanks transitioning smoothly into river channels
  if (sample.riverFactor > 0.06 && sample.riverFactor <= 0.66) {
    const bankLush = smoothstep(0.06, 0.36, sample.riverFactor) * (1 - smoothstep(0.45, 0.66, sample.riverFactor))
    col = lerpColor(col, [70, 96, 54], bankLush * 0.48)
    if (sample.riverFactor > 0.24) {
      col = lerpColor(col, [30, 56, 66], smoothstep(0.24, 0.66, sample.riverFactor) * 0.62)
    }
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
