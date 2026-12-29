// Living Essos Biome, Dothraki Sea & Regional Minor Settlements System (GPU-Instanced)
// Adds:
// 1. Vast rolling Dothraki Sea grasslands (multi-blade crossed grass tufts in verdant, golden,
//    dry amber & wildflower palettes) + sparse gnarled steppe trees & riverbank reeds.
// 2. Mobile Dothraki khalasar encampments (circular conical felt yurts, campfires, smoke wisps,
//    timber horse corrals, waving horsehair standards & gently roaming horse herds) — gated by
//    Historical Time Machine era (active post-400 BC & in Original Exploration Map).
// 3. Smaller regional Essos settlements, caravan oases, river crossings, fishing villages &
//    ancient Sarnori/Red Waste ruins — strictly grounded on sampleSurfaceY & clear of major cities.

import * as THREE from 'three'
import { lonLatToXZ, WORLD_RIVERS } from '../data/knownWorldGeography.js'
import { sampleKnownWorldTerrain, sampleSurfaceY, fbm } from './heightmapGenerator.js'

// Temporary mobile Dothraki khalasar encampments across the Great Grass Sea
export const DOTHRAKI_KHALASAR_CAMPS = [
  { id: 'khalasar-central', name: 'Central Steppe Khalasar', lat: 18.2, lon: 42.5, tents: 8, horses: 9, radius: 0.78, canonBasis: 'speculative-regional' },
  { id: 'khalasar-west', name: 'Western Grass Sea Camp', lat: 22.8, lon: 34.5, tents: 7, horses: 7, radius: 0.7, canonBasis: 'speculative-regional' },
  { id: 'khalasar-east', name: 'Eastern Steppe Encampment', lat: 21.0, lon: 49.2, tents: 7, horses: 8, radius: 0.72, canonBasis: 'speculative-regional' },
  { id: 'khalasar-south', name: 'Southern Steppe Riders', lat: 14.5, lon: 52.5, tents: 6, horses: 6, radius: 0.64, canonBasis: 'speculative-regional' },
  { id: 'khalasar-north', name: 'Northern Plains Khalasar', lat: 27.2, lon: 45.8, tents: 7, horses: 7, radius: 0.7, canonBasis: 'speculative-regional' },
  { id: 'khalasar-sarne', name: 'Lower Steppe Camp', lat: 15.8, lon: 30.8, tents: 6, horses: 6, radius: 0.64, canonBasis: 'speculative-regional' },
]

// Smaller Essos settlements, caravan stops, agricultural hamlets, fishing villages & ruins
export const ESSOS_MINOR_SETTLEMENTS = [
  {
    id: 'skahazadhan-crossing',
    name: 'Skahazadhan River Crossing & Hamlet',
    lat: 1.0,
    lon: 51.2,
    kind: 'river-hamlet',
    region: "Slaver's Bay / Skahazadhan",
    canonBasis: 'speculative-regional',
    note: 'Agricultural hamlet, terraced green fields & stone watchtower on the dry northern bank overlooking the canon Skahazadhan River.',
  },
  {
    id: 'lhazar-valley-village',
    name: 'Upper Skahazadhan Pastoral Hamlet',
    lat: 2.9,
    lon: 54.0,
    kind: 'river-hamlet',
    region: 'Lhazar Foothills',
    canonBasis: 'speculative-regional',
    note: 'Mudbrick shepherd huts & irrigated valley paddocks overlooking the upper Skahazadhan.',
  },
  {
    id: 'red-waste-caravanserai',
    name: 'Red Waste Caravan Oasis',
    lat: -7.4,
    lon: 57.8,
    kind: 'desert-oasis',
    region: 'The Red Waste',
    canonBasis: 'speculative-regional',
    note: 'Fortified sandstone caravanserai, turquoise watering cistern & date palms on the Qarth caravan track.',
  },
  {
    id: 'vaes-tolorro-ruins',
    name: 'White-Bone Ruins of the Red Waste',
    lat: -7.5,
    lon: 53.8,
    kind: 'desert-ruin',
    region: 'The Red Waste',
    canonBasis: 'canon-grounded',
    note: 'Inspired by Vaes Tolorro — sun-bleached broken sandstone arches & dry desert ruins in the Red Waste.',
  },
  {
    id: 'sarne-sarnori-ruins',
    name: 'Fallen Sarnori River Watchtower',
    lat: 29.5,
    lon: 23.4,
    kind: 'sarnori-ruin',
    region: 'River Sarne / Old Sarnor',
    canonBasis: 'canon-grounded',
    note: 'Broken carved-stone watchtower & ancient marble columns on the dry eastern bank of the canon River Sarne.',
  },
  {
    id: 'northern-sarne-outpost',
    name: 'Upper Sarne Crossing Ruins',
    lat: 34.8,
    lon: 23.0,
    kind: 'sarnori-ruin',
    region: 'River Sarne',
    canonBasis: 'canon-grounded',
    note: 'Weathered Sarnori stone columns & steppe crossing markers south of Saath.',
  },
  {
    id: 'slavers-coast-village',
    name: 'Yunkai-Astapor Coastal Fishing Village',
    lat: -8.2,
    lon: 43.2,
    kind: 'fishing-village',
    region: "Slaver's Bay",
    canonBasis: 'speculative-regional',
    note: 'Sun-baked coastal fishing huts, wooden skiff pier & caravan well between Yunkai and Astapor.',
  },
  {
    id: 'meereen-north-waystation',
    name: 'Northern Bay Fishing & Caravan Post',
    lat: -1.4,
    lon: 47.6,
    kind: 'fishing-village',
    region: "Slaver's Bay",
    canonBasis: 'speculative-regional',
    note: 'Ochre mudbrick trade post & dry-plain watchtower north of Meereen.',
  },
  {
    id: 'jade-gates-watch',
    name: 'Jade Gates Coastal Signal Tower',
    lat: -8.0,
    lon: 65.8,
    kind: 'qarth-outpost',
    region: 'The Jade Gates',
    canonBasis: 'speculative-regional',
    note: 'Slender pale-ivory Qartheen signal tower & spice quay guarding the eastern limestone cliffs of Qarth.',
  },
]

function seeded(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123
  return s - Math.floor(s)
}

// Build a delicate windswept multi-blade steppe grass tuft (natural ground-cover scale, never towering over tents!)
function createGrassTuftGeometry() {
  const positions = []
  const normals = []
  const indices = []
  const blades = 7
  let vOff = 0
  for (let b = 0; b < blades; b++) {
    const ang = (b / blades) * Math.PI + (b % 2) * 0.34
    const lean = 0.055 + (b % 3) * 0.028
    const h = 0.13 + (b % 3) * 0.055
    const w = 0.028
    const cx = Math.cos(ang)
    const cz = Math.sin(ang)
    const ox = (seeded(b * 13.7 + 1) - 0.5) * 0.16
    const oz = (seeded(b * 29.3 + 4) - 0.5) * 0.16
    const tipX = ox + Math.sin(ang) * lean
    const tipZ = oz - Math.cos(ang) * lean

    positions.push(
      ox - cx * w, 0.0, oz - cz * w,
      ox + cx * w, 0.0, oz + cz * w,
      tipX, h, tipZ
    )
    normals.push(0, 1, 0, 0, 1, 0, 0, 1, 0)
    indices.push(vOff, vOff + 1, vOff + 2)
    vOff += 3
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geo.setIndex(indices)
  return geo
}

// Sculpted miniature horse silhouette geometry (barrel torso, arched neck, head, 4 legs, flowing tail)
function createSteppeHorseGeometry() {
  const parts = []
  const pushBox = (sx, sy, sz, px, py, pz, rx = 0) => {
    const g = new THREE.BoxGeometry(sx, sy, sz)
    if (rx) g.rotateX(rx)
    g.translate(px, py, pz)
    parts.push(g)
  }
  // Barrel torso
  pushBox(0.052, 0.056, 0.145, 0, 0.088, 0)
  // Arched neck & sculpted head
  pushBox(0.036, 0.075, 0.042, 0, 0.132, 0.068, 0.42)
  pushBox(0.032, 0.032, 0.062, 0, 0.162, 0.102, 0.25)
  // 4 slender legs
  pushBox(0.014, 0.072, 0.016, -0.018, 0.036, 0.048)
  pushBox(0.014, 0.072, 0.016, 0.018, 0.036, 0.048)
  pushBox(0.014, 0.072, 0.016, -0.018, 0.036, -0.048)
  pushBox(0.014, 0.072, 0.016, 0.018, 0.036, -0.048)
  // Tail
  pushBox(0.014, 0.058, 0.016, 0, 0.076, -0.082, -0.35)

  // Merge into one lightweight BufferGeometry
  let totalVerts = 0
  let totalIdx = 0
  for (const p of parts) {
    totalVerts += p.attributes.position.count
    totalIdx += p.index.count
  }
  const posArr = new Float32Array(totalVerts * 3)
  const normArr = new Float32Array(totalVerts * 3)
  const idxArr = new Uint16Array(totalIdx)
  let vCursor = 0
  let iCursor = 0
  for (const p of parts) {
    const pos = p.attributes.position.array
    const norm = p.attributes.normal.array
    const idx = p.index.array
    posArr.set(pos, vCursor * 3)
    normArr.set(norm, vCursor * 3)
    for (let k = 0; k < idx.length; k++) idxArr[iCursor + k] = idx[k] + vCursor
    vCursor += p.attributes.position.count
    iCursor += idx.length
    p.dispose()
  }
  const merged = new THREE.BufferGeometry()
  merged.setAttribute('position', new THREE.BufferAttribute(posArr, 3))
  merged.setAttribute('normal', new THREE.BufferAttribute(normArr, 3))
  merged.setIndex(new THREE.BufferAttribute(idxArr, 1))
  return merged
}

// Compute minimum distance to Essos rivers (Skahazadhan, Sarne, Rhoyne) for lush riverbank flora
const ESSOS_RIVERS = WORLD_RIVERS.filter((r) =>
  r.id === 'skahazadhan' || r.id === 'sarne' || r.id === 'rhoyne' || r.id === 'qhoyne'
)

function distToEssosRiver(lon, lat) {
  let minD = 99
  for (let r = 0; r < ESSOS_RIVERS.length; r++) {
    const path = ESSOS_RIVERS[r].path
    for (let i = 0; i < path.length - 1; i++) {
      const ax = path[i][0]
      const ay = path[i][1]
      const bx = path[i + 1][0]
      const by = path[i + 1][1]
      const dx = bx - ax
      const dy = by - ay
      const lenSq = dx * dx + dy * dy || 1e-6
      const t = Math.max(0, Math.min(1, ((lon - ax) * dx + (lat - ay) * dy) / lenSq))
      const d = Math.hypot(lon - (ax + t * dx), lat - (ay + t * dy))
      if (d < minD) minD = d
    }
  }
  return minD
}

export function createEssosLandscapeSystem(worldGroup, isClearFn, quality = 'high') {
  const disposables = []
  const group = new THREE.Group()
  group.name = 'essos-landscape-system'
  worldGroup.add(group)

  const density =
    quality === 'low' ? 0.32 : quality === 'medium' ? 0.62 : quality === 'ultra' ? 1.15 : 0.92

  // ─── 1. DOTHRAKI SEA MULTI-TYPE INSTANCED GRASSLANDS, SHRUBS & SPARSE STEPPE TREES ─────
  const grassTarget = Math.round(3600 * density)
  const treeTarget = Math.round(180 * density)
  const grassItems = []
  const steppeTrees = []

  // Precompute camp & minor settlement exclusion circles so grass frames them naturally without clipping tents/walls
  const campExclusions = DOTHRAKI_KHALASAR_CAMPS.map((c) => ({
    ...lonLatToXZ(c.lon, c.lat),
    r: c.radius * 1.25,
  }))
  const minorExclusions = ESSOS_MINOR_SETTLEMENTS.map((s) => ({
    ...lonLatToXZ(s.lon, s.lat),
    r: 0.92,
  }))
  const isClearOfCampsAndMinor = (x, z) => {
    for (let k = 0; k < campExclusions.length; k++) {
      const e = campExclusions[k]
      const dx = x - e.x
      const dz = z - e.z
      if (dx * dx + dz * dz < e.r * e.r) return false
    }
    for (let k = 0; k < minorExclusions.length; k++) {
      const e = minorExclusions[k]
      const dx = x - e.x
      const dz = z - e.z
      if (dx * dx + dz * dz < e.r * e.r) return false
    }
    return true
  }

  // Distribute rich steppe grass tufts across the rolling Dothraki Sea, framing khalasar camps,
  // and along fertile Skahazadhan & Sarne riverbanks (1 single InstancedMesh draw call!)
  for (let i = 0; i < grassTarget * 2 && grassItems.length < grassTarget; i++) {
    const r1 = seeded(i * 1.13 + 7.4)
    const r2 = seeded(i * 2.71 + 19.2)
    const r3 = seeded(i * 4.37 + 3.1)

    let lon
    let lat
    let inSteppe = true
    if (i < Math.round(grassTarget * 0.24)) {
      // Natural steppe meadow framing each Dothraki khalasar camp (leaving camp hearth & corral clean!)
      const camp = DOTHRAKI_KHALASAR_CAMPS[i % DOTHRAKI_KHALASAR_CAMPS.length]
      const ang = r1 * Math.PI * 2
      const distDeg = 1.05 + r2 * 4.8
      lon = camp.lon + Math.cos(ang) * distDeg
      lat = camp.lat + Math.sin(ang) * distDeg * 0.85
    } else if (i % 7 === 0) {
      inSteppe = false
      lon = 45 + r1 * 14
      lat = -3 + r2 * 10
    } else {
      lon = 13 + r1 * 52
      lat = 8 + r2 * 29
    }

    const sample = sampleKnownWorldTerrain(lat, lon)
    if (!sample.isLand || sample.elevation > 0.54 || sample.riverFactor > 0.35) continue

    const riverDist = distToEssosRiver(lon, lat)
    // Keep southern Slaver's Bay tufts strictly along the fertile Skahazadhan riverbank (arid desert stays clean!)
    if (!inSteppe && riverDist > 1.45) continue

    const xz = lonLatToXZ(lon, lat)
    if (!isClearFn(xz.x, xz.z, 'tree')) continue
    if (!isClearOfCampsAndMinor(xz.x, xz.z)) continue

    const patch = fbm(lon * 0.19 + 4.1, lat * 0.19 - 3.3, 3)

    // Biome-driven grass palette: lush river reeds, verdant green steppe, sun-baked golden grass, dry scrub & wildflowers
    let colorHex
    let scaleY = 0.62 + r3 * 0.52
    let scaleXZ = 0.72 + r3 * 0.48
    if (riverDist < 1.35) {
      colorHex = r3 > 0.45 ? '#587e3e' : '#6c8d47' // Lush riverbank reeds & green grass
      scaleY *= 1.15
    } else if (!inSteppe) {
      colorHex = r3 > 0.55 ? '#9e9254' : '#7b8449'
      scaleY *= 0.8
    } else if (r3 > 0.94 && patch > 0.44) {
      colorHex = i % 2 === 0 ? '#cba74c' : '#b46a54' // Subtle seasonal steppe wildflowers
      scaleY *= 0.82
    } else if (patch > 0.56) {
      colorHex = r3 > 0.5 ? '#c1ab5c' : '#b0974e' // Sun-baked golden Dothraki sea grass
    } else if (patch < 0.36) {
      colorHex = r3 > 0.5 ? '#5e763d' : '#728747' // Deeper verdant valley turf
    } else {
      colorHex = r3 > 0.5 ? '#8e944d' : '#a19b54' // Transitional olive-gold rolling grass
    }

    grassItems.push({
      x: xz.x,
      z: xz.z,
      lat,
      lon,
      yNorm: sampleSurfaceY(lat, lon, 1.0),
      rot: r3 * Math.PI * 2,
      sx: scaleXZ,
      sy: scaleY,
      color: colorHex,
    })
  }

  // Sparse gnarled steppe trees & riverbank palms/acacias (clustered gently near valleys & rivers)
  for (let i = 0; i < treeTarget * 4 && steppeTrees.length < treeTarget; i++) {
    const r1 = seeded(i * 3.17 + 81.2)
    const r2 = seeded(i * 5.41 + 12.6)
    const r3 = seeded(i * 7.19 + 44.3)
    const lon = 14 + r1 * 50
    const lat = 2 + r2 * 34
    const sample = sampleKnownWorldTerrain(lat, lon)
    if (!sample.isLand || sample.elevation > 0.5 || sample.riverFactor > 0.5) continue
    const riverDist = distToEssosRiver(lon, lat)
    // Prefer river valleys & gentle steppe hollows so trees look genuinely sparse & organic
    if (riverDist > 2.2 && r3 > 0.32) continue

    const xz = lonLatToXZ(lon, lat)
    if (!isClearFn(xz.x, xz.z, 'tree')) continue

    steppeTrees.push({
      x: xz.x,
      z: xz.z,
      lat,
      lon,
      yNorm: sampleSurfaceY(lat, lon, 1.0),
      scale: 0.24 + r3 * 0.16,
      rot: r1 * Math.PI * 2,
      canopyColor: riverDist < 1.6 ? '#4a6b35' : '#637640',
    })
  }

  const grassGeo = createGrassTuftGeometry()
  const grassMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.94,
    metalness: 0.01,
    side: THREE.DoubleSide,
  })
  // GPU vertex wind wave (zero per-frame CPU matrix updates for grass!)
  const windUniform = { value: 0 }
  grassMat.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = windUniform
    shader.vertexShader = shader.vertexShader.replace(
      '#include <common>',
      '#include <common>\nuniform float uWindTime;'
    )
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      float swayH = clamp(position.y * 3.5, 0.0, 1.0);
      vec3 instOrigin = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
      float wave = sin(uWindTime * 1.65 + instOrigin.x * 0.38 + instOrigin.z * 0.27);
      transformed.x += wave * 0.045 * swayH;
      transformed.z += cos(uWindTime * 1.2 + instOrigin.z * 0.42) * 0.025 * swayH;`
    )
  }

  const grassMesh = new THREE.InstancedMesh(grassGeo, grassMat, Math.max(1, grassItems.length))
  grassMesh.frustumCulled = false
  grassMesh.receiveShadow = true
  grassMesh.castShadow = false
  const tmpCol = new THREE.Color()
  for (let i = 0; i < grassItems.length; i++) {
    tmpCol.set(grassItems[i].color)
    grassMesh.setColorAt(i, tmpCol)
  }
  if (grassMesh.instanceColor) grassMesh.instanceColor.needsUpdate = true
  group.add(grassMesh)
  disposables.push(grassGeo, grassMat)

  // Sparse steppe tree trunks + flattened acacia-like canopies
  const sTrunkGeo = new THREE.CylinderGeometry(0.055, 0.1, 0.72, 6)
  sTrunkGeo.translate(0, 0.36, 0)
  const sCanopyGeo = new THREE.ConeGeometry(0.56, 0.36, 7)
  sCanopyGeo.scale(1.18, 0.72, 1.0)
  sCanopyGeo.translate(0, 0.78, 0)
  const sTrunkMat = new THREE.MeshStandardMaterial({ color: '#5d4a36', roughness: 0.95 })
  const sCanopyMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92, flatShading: true })
  const sTrunkMesh = new THREE.InstancedMesh(sTrunkGeo, sTrunkMat, Math.max(1, steppeTrees.length))
  const sCanopyMesh = new THREE.InstancedMesh(sCanopyGeo, sCanopyMat, Math.max(1, steppeTrees.length))
  sTrunkMesh.frustumCulled = false
  sCanopyMesh.frustumCulled = false
  for (let i = 0; i < steppeTrees.length; i++) {
    tmpCol.set(steppeTrees[i].canopyColor)
    sCanopyMesh.setColorAt(i, tmpCol)
  }
  if (sCanopyMesh.instanceColor) sCanopyMesh.instanceColor.needsUpdate = true
  group.add(sTrunkMesh, sCanopyMesh)
  disposables.push(sTrunkGeo, sCanopyGeo, sTrunkMat, sCanopyMat)

  // ─── 2. TEMPORARY DOTHRAKI KHALASAR ENCAMPMENTS & ROAMING HORSE HERDS ──────────────────
  const khalasarGroup = new THREE.Group()
  khalasarGroup.name = 'dothraki-khalasar-camps'
  group.add(khalasarGroup)

  const feltMat = new THREE.MeshStandardMaterial({ color: '#b4986d', roughness: 0.95 })
  const darkFeltMat = new THREE.MeshStandardMaterial({ color: '#7f6746', roughness: 0.95 })
  const earthMat = new THREE.MeshStandardMaterial({ color: '#786a48', roughness: 0.96, transparent: true, opacity: 0.72 })
  const timberMat = new THREE.MeshStandardMaterial({ color: '#6b4d32', roughness: 0.92 })
  const emberMat = new THREE.MeshStandardMaterial({ color: '#e87a24', emissive: '#e86e18', emissiveIntensity: 1.1, roughness: 0.45 })
  const smokeMat = new THREE.MeshBasicMaterial({ color: '#d4ccc2', transparent: true, opacity: 0.22, depthWrite: false })
  const bannerMat = new THREE.MeshStandardMaterial({ color: '#8f2622', roughness: 0.85, side: THREE.DoubleSide })
  disposables.push(feltMat, darkFeltMat, earthMat, timberMat, emberMat, smokeMat, bannerMat)

  const yurtBaseGeo = new THREE.CylinderGeometry(0.11, 0.125, 0.085, 9)
  const yurtRoofGeo = new THREE.ConeGeometry(0.135, 0.115, 9)
  const smokePuffGeo = new THREE.SphereGeometry(0.055, 6, 5)
  const firePitGeo = new THREE.CylinderGeometry(0.065, 0.08, 0.025, 8)
  const emberGeo = new THREE.SphereGeometry(0.042, 6, 5)
  const postGeo = new THREE.CylinderGeometry(0.008, 0.01, 0.11, 4)
  const railGeo = new THREE.BoxGeometry(0.14, 0.014, 0.014)
  const standardPoleGeo = new THREE.CylinderGeometry(0.008, 0.011, 0.32, 4)
  const standardFlagGeo = new THREE.PlaneGeometry(0.14, 0.07)
  const campPadGeo = new THREE.CylinderGeometry(0.68, 0.76, 0.035, 16)
  disposables.push(
    yurtBaseGeo,
    yurtRoofGeo,
    smokePuffGeo,
    firePitGeo,
    emberGeo,
    postGeo,
    railGeo,
    standardPoleGeo,
    standardFlagGeo,
    campPadGeo
  )

  const campNodes = []
  const herdData = []

  for (let c = 0; c < DOTHRAKI_KHALASAR_CAMPS.length; c++) {
    const cfg = DOTHRAKI_KHALASAR_CAMPS[c]
    const xz = lonLatToXZ(cfg.lon, cfg.lat)
    const sample = sampleKnownWorldTerrain(cfg.lat, cfg.lon)
    if (!sample.isLand) continue
    if (!isClearFn(xz.x, xz.z, 'tree')) continue

    const camp = new THREE.Group()
    camp.position.set(xz.x, 0, xz.z)

    // Beaten dusty-earth gathering ring at center of temporary camp
    const pad = new THREE.Mesh(campPadGeo, earthMat)
    pad.scale.set(cfg.radius / 0.7, 1, cfg.radius / 0.7)
    pad.position.y = 0.01
    pad.receiveShadow = true
    camp.add(pad)

    // Central khal's command yurt + circular ring of conical felt tents
    const tentCount = Math.max(4, Math.round(cfg.tents * Math.max(0.6, density)))
    for (let t = 0; t < tentCount; t++) {
      const isKhal = t === 0
      const ang = (t / Math.max(1, tentCount - 1)) * Math.PI * 2 + c * 0.7
      const r = isKhal ? 0.22 : cfg.radius * (0.64 + (t % 2) * 0.14)
      const tx = Math.cos(ang) * r
      const tz = Math.sin(ang) * r
      const sc = isKhal ? 1.38 : 0.88 + (t % 3) * 0.12

      const base = new THREE.Mesh(yurtBaseGeo, t % 2 === 0 ? feltMat : darkFeltMat)
      base.position.set(tx, 0.042 * sc, tz)
      base.scale.setScalar(sc)
      base.castShadow = quality === 'ultra' || quality === 'high'
      base.receiveShadow = true
      camp.add(base)

      const roof = new THREE.Mesh(yurtRoofGeo, isKhal ? darkFeltMat : feltMat)
      roof.position.set(tx, (0.085 + 0.052) * sc, tz)
      roof.scale.setScalar(sc)
      roof.castShadow = quality === 'ultra' || quality === 'high'
      camp.add(roof)
    }

    // Central campfire pit + glowing ember + animated smoke puffs
    const pit = new THREE.Mesh(firePitGeo, darkFeltMat)
    pit.position.set(-0.08, 0.02, 0.06)
    camp.add(pit)
    const ember = new THREE.Mesh(emberGeo, emberMat)
    ember.position.set(-0.08, 0.04, 0.06)
    camp.add(ember)

    const smokePuffs = []
    for (let s = 0; s < 3; s++) {
      const sp = new THREE.Mesh(smokePuffGeo, smokeMat)
      sp.position.set(-0.08, 0.1 + s * 0.12, 0.06)
      sp.userData.phase = s * 2.1 + c
      camp.add(sp)
      smokePuffs.push(sp)
    }

    // Timber horse corral arc on camp outskirts
    const corralX = cfg.radius * 0.92
    const corralZ = -cfg.radius * 0.32
    for (let p = 0; p < 6; p++) {
      const pa = (p / 6) * Math.PI * 2
      const px = corralX + Math.cos(pa) * 0.22
      const pz = corralZ + Math.sin(pa) * 0.22
      const post = new THREE.Mesh(postGeo, timberMat)
      post.position.set(px, 0.055, pz)
      camp.add(post)
      const rail = new THREE.Mesh(railGeo, timberMat)
      rail.position.set(corralX + Math.cos(pa + 0.5) * 0.21, 0.075, corralZ + Math.sin(pa + 0.5) * 0.21)
      rail.rotation.y = -(pa + 0.5) + Math.PI / 2
      camp.add(rail)
    }

    // Twin Dothraki horsehair standards on lances
    for (const sgn of [-1, 1]) {
      const pole = new THREE.Mesh(standardPoleGeo, timberMat)
      pole.position.set(sgn * 0.18, 0.16, -0.14)
      camp.add(pole)
      const flag = new THREE.Mesh(standardFlagGeo, bannerMat)
      flag.position.set(sgn * 0.18 + 0.07, 0.26, -0.14)
      camp.add(flag)
    }

    khalasarGroup.add(camp)
    const yNorm = sampleSurfaceY(cfg.lat, cfg.lon, 1.0)
    campNodes.push({ group: camp, lat: cfg.lat, lon: cfg.lon, yNorm, ember, smokePuffs })

    // Register gently grazing & patrolling horse herds around each camp
    const horseCount = Math.max(3, Math.round(cfg.horses * Math.max(0.55, density)))
    const coats = ['#5c3a24', '#38271c', '#8a623c', '#262322', '#b2a898']
    for (let h = 0; h < horseCount; h++) {
      const orbitR = cfg.radius * (0.95 + seeded(c * 31 + h * 7) * 0.95)
      herdData.push({
        cx: xz.x,
        cz: xz.z,
        lat: cfg.lat,
        lon: cfg.lon,
        yNorm,
        orbitR,
        angle: (h / horseCount) * Math.PI * 2 + c * 1.1,
        speed: (0.08 + seeded(c * 19 + h * 11) * 0.09) * (h % 2 === 0 ? 1 : -1),
        scale: 1.32 + seeded(c * 7 + h * 17) * 0.36,
        coat: coats[(c + h) % coats.length],
      })
    }
  }

  // GPU-instanced roaming steppe horse herds
  const horseGeo = createSteppeHorseGeometry()
  const horseMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.86, metalness: 0.04 })
  const horseMesh = new THREE.InstancedMesh(horseGeo, horseMat, Math.max(1, herdData.length))
  horseMesh.frustumCulled = false
  horseMesh.castShadow = false
  horseMesh.receiveShadow = true
  for (let i = 0; i < herdData.length; i++) {
    tmpCol.set(herdData[i].coat)
    horseMesh.setColorAt(i, tmpCol)
  }
  if (horseMesh.instanceColor) horseMesh.instanceColor.needsUpdate = true
  khalasarGroup.add(horseMesh)
  disposables.push(horseGeo, horseMat)

  // ─── 3. SMALLER ESSOS SETTLEMENTS, CARAVANSERAIS, FISHING VILLAGES & ANCIENT RUINS ─────
  const minorGroup = new THREE.Group()
  minorGroup.name = 'essos-minor-settlements'
  group.add(minorGroup)

  const sandStoneMat = new THREE.MeshStandardMaterial({ color: '#c8a574', roughness: 0.92 })
  const rockFoundationMat = new THREE.MeshStandardMaterial({ color: '#6b6052', roughness: 0.95 })
  const redBrickMat = new THREE.MeshStandardMaterial({ color: '#9e5442', roughness: 0.91 })
  const paleStoneMat = new THREE.MeshStandardMaterial({ color: '#dad2c0', roughness: 0.82 })
  const farmFieldMat = new THREE.MeshStandardMaterial({ color: '#5f7e3e', roughness: 0.94 })
  const oasisWaterMat = new THREE.MeshStandardMaterial({ color: '#277887', roughness: 0.24, metalness: 0.14 })
  const palmLeafMat = new THREE.MeshStandardMaterial({ color: '#456f34', roughness: 0.9 })
  const awningGoldMat = new THREE.MeshStandardMaterial({ color: '#c49638', roughness: 0.86 })
  const awningBlueMat = new THREE.MeshStandardMaterial({ color: '#2f5884', roughness: 0.86 })
  disposables.push(
    sandStoneMat,
    rockFoundationMat,
    redBrickMat,
    paleStoneMat,
    farmFieldMat,
    oasisWaterMat,
    palmLeafMat,
    awningGoldMat,
    awningBlueMat
  )

  const minorNodes = []
  const addMiniBox = (parent, sx, sy, sz, mat, x, y, z, ry = 0) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat)
    mesh.position.set(x, y, z)
    mesh.rotation.y = ry
    mesh.receiveShadow = true
    mesh.castShadow = quality === 'ultra' || quality === 'high'
    parent.add(mesh)
    disposables.push(mesh.geometry)
    return mesh
  }
  const addMiniCyl = (parent, rt, rb, h, segs, mat, x, y, z) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), mat)
    mesh.position.set(x, y, z)
    mesh.receiveShadow = true
    mesh.castShadow = quality === 'ultra' || quality === 'high'
    parent.add(mesh)
    disposables.push(mesh.geometry)
    return mesh
  }

  for (let s = 0; s < ESSOS_MINOR_SETTLEMENTS.length; s++) {
    const st = ESSOS_MINOR_SETTLEMENTS[s]
    const xz = lonLatToXZ(st.lon, st.lat)
    const sample = sampleKnownWorldTerrain(st.lat, st.lon)
    if (!sample.isLand) continue
    if (!isClearFn(xz.x, xz.z, 'tree')) continue

    const node = new THREE.Group()
    node.position.set(xz.x, 0, xz.z)

    // Grounded natural rock-earth terrace base embedding smoothly into terrain slope (no pale cookie disk!)
    addMiniCyl(node, 0.54, 0.72, 0.34, 10, rockFoundationMat, 0, -0.12, 0)

    if (st.kind === 'river-hamlet') {
      // Skahazadhan agricultural hamlet: mudbrick houses, irrigated green terraces, watchtower & stone bridge piers
      addMiniBox(node, 0.42, 0.04, 0.26, farmFieldMat, -0.34, 0.05, 0.22, 0.2)
      addMiniBox(node, 0.36, 0.04, 0.28, farmFieldMat, 0.34, 0.05, 0.18, -0.15)
      addMiniBox(node, 0.2, 0.14, 0.16, sandStoneMat, -0.14, 0.11, -0.08, 0.1)
      addMiniBox(node, 0.18, 0.12, 0.16, redBrickMat, 0.16, 0.1, -0.12, -0.2)
      addMiniBox(node, 0.16, 0.11, 0.14, sandStoneMat, 0.04, 0.095, 0.14, 0.4)
      addMiniCyl(node, 0.075, 0.095, 0.38, 6, sandStoneMat, -0.28, 0.22, -0.22)
      // Stone river-crossing bridge span
      addMiniBox(node, 0.52, 0.05, 0.12, paleStoneMat, 0.0, 0.09, -0.4, 0.08)
    } else if (st.kind === 'desert-oasis') {
      // Red Waste fortified caravanserai & turquoise desert oasis with date palms
      addMiniBox(node, 0.58, 0.12, 0.07, sandStoneMat, 0, 0.1, -0.28)
      addMiniBox(node, 0.58, 0.12, 0.07, sandStoneMat, 0, 0.1, 0.28)
      addMiniBox(node, 0.07, 0.12, 0.58, sandStoneMat, -0.28, 0.1, 0)
      addMiniBox(node, 0.07, 0.12, 0.58, sandStoneMat, 0.28, 0.1, 0)
      addMiniCyl(node, 0.16, 0.18, 0.04, 12, oasisWaterMat, 0, 0.06, 0)
      addMiniBox(node, 0.2, 0.02, 0.14, awningGoldMat, -0.14, 0.17, -0.14)
      addMiniBox(node, 0.18, 0.02, 0.14, awningBlueMat, 0.15, 0.17, 0.14)
      // 3 Oasis date palms
      for (const [px, pz] of [[-0.2, 0.18], [0.22, -0.18], [-0.04, 0.22]]) {
        addMiniCyl(node, 0.015, 0.024, 0.22, 5, timberMat, px, 0.15, pz)
        const frond = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.08, 6), palmLeafMat)
        frond.position.set(px, 0.27, pz)
        node.add(frond)
        disposables.push(frond.geometry)
      }
    } else if (st.kind === 'desert-ruin') {
      // Vaes Tolorro-inspired sun-bleached Red Waste ruins: broken pale arches & collapsed sandstone walls
      addMiniBox(node, 0.36, 0.14, 0.08, paleStoneMat, -0.1, 0.11, -0.18, 0.25)
      addMiniCyl(node, 0.05, 0.06, 0.32, 7, paleStoneMat, -0.24, 0.2, 0.12)
      addMiniCyl(node, 0.05, 0.06, 0.24, 7, paleStoneMat, 0.18, 0.16, 0.14)
      addMiniBox(node, 0.34, 0.05, 0.07, paleStoneMat, -0.02, 0.26, 0.13, -0.06)
      addMiniBox(node, 0.22, 0.09, 0.16, redBrickMat, 0.22, 0.08, -0.14, 0.5)
    } else if (st.kind === 'sarnori-ruin') {
      // Ancient Sarnori River Sarne ruins: tall carved broken tower, marble columns & river piers
      addMiniCyl(node, 0.1, 0.13, 0.44, 8, paleStoneMat, 0, 0.25, -0.08)
      addMiniCyl(node, 0.032, 0.038, 0.28, 6, paleStoneMat, -0.24, 0.18, 0.14)
      addMiniCyl(node, 0.032, 0.038, 0.22, 6, paleStoneMat, 0.24, 0.15, 0.16)
      addMiniBox(node, 0.46, 0.06, 0.1, sandStoneMat, 0, 0.08, 0.28, 0.1)
    } else if (st.kind === 'fishing-village') {
      // Slaver's Bay coastal fishing village: clustered brick huts, timber dock & caravan well
      addMiniBox(node, 0.18, 0.13, 0.15, sandStoneMat, -0.18, 0.1, -0.08, 0.15)
      addMiniBox(node, 0.17, 0.12, 0.14, redBrickMat, 0.12, 0.095, -0.12, -0.18)
      addMiniBox(node, 0.16, 0.11, 0.14, sandStoneMat, 0.24, 0.09, 0.12, 0.3)
      addMiniBox(node, 0.12, 0.04, 0.36, timberMat, -0.12, 0.06, 0.32, 0.1)
      addMiniBox(node, 0.16, 0.02, 0.12, awningGoldMat, 0.12, 0.165, -0.12, -0.18)
    } else if (st.kind === 'qarth-outpost') {
      // Pale ivory Qartheen Jade-Gate signal tower, golden beacon & merchant storehouse
      addMiniCyl(node, 0.07, 0.095, 0.56, 10, paleStoneMat, 0, 0.32, -0.04)
      const beacon = new THREE.Mesh(emberGeo, emberMat)
      beacon.position.set(0, 0.62, -0.04)
      node.add(beacon)
      addMiniBox(node, 0.26, 0.14, 0.2, paleStoneMat, 0.24, 0.11, 0.14, -0.2)
      addMiniBox(node, 0.28, 0.02, 0.22, awningBlueMat, 0.24, 0.19, 0.14, -0.2)
    }

    minorGroup.add(node)
    minorNodes.push({
      id: st.id,
      group: node,
      lat: st.lat,
      lon: st.lon,
      yNorm: sampleSurfaceY(st.lat, st.lon, 1.0),
    })
  }

  // Historical Time Machine visibility gating for Dothraki khalasar camps
  let historicalYear = null
  function setHistoricalYear(year) {
    historicalYear = typeof year === 'number' ? year : null
  }

  const dummy = new THREE.Object3D()
  let lastLift = -1
  let lastDisp = -1

  function update(dispScale, easedEmergence, timeSec = 0, reducedMotion = false) {
    const grassLift = THREE.MathUtils.clamp((easedEmergence - 0.12) / 0.5, 0, 1)
    const campLift = THREE.MathUtils.clamp((easedEmergence - 0.22) / 0.48, 0, 1)

    // Dothraki khalasars roam post-400 BC (or always in Original Exploration Map when historicalYear === null)
    const khalasarsActive = historicalYear === null || historicalYear >= -400
    const showGrass = grassLift > 0.02
    const showCamps = khalasarsActive && campLift > 0.02
    const showMinor = campLift > 0.02

    grassMesh.visible = showGrass
    sTrunkMesh.visible = showGrass && steppeTrees.length > 0
    sCanopyMesh.visible = showGrass && steppeTrees.length > 0
    khalasarGroup.visible = showCamps
    minorGroup.visible = showMinor

    if (!reducedMotion && showGrass) {
      windUniform.value = timeSec
    }

    // Rebuild static grass / tree / minor settlement matrices only when terrain relief or zoom lift meaningfully changes
    if (Math.abs(grassLift - lastLift) > 0.018 || Math.abs(dispScale - lastDisp) > 0.06) {
      lastLift = grassLift
      lastDisp = dispScale

      if (showGrass) {
        for (let i = 0; i < grassItems.length; i++) {
          const g = grassItems[i]
          const y = (g.yNorm <= 0.051 ? 0.05 : g.yNorm * dispScale) - 0.015
          dummy.position.set(g.x, y, g.z)
          dummy.rotation.set(0, g.rot, 0)
          dummy.scale.set(g.sx * grassLift, g.sy * grassLift, g.sx * grassLift)
          dummy.updateMatrix()
          grassMesh.setMatrixAt(i, dummy.matrix)
        }
        grassMesh.instanceMatrix.needsUpdate = true

        for (let i = 0; i < steppeTrees.length; i++) {
          const tr = steppeTrees[i]
          const y = (tr.yNorm <= 0.051 ? 0.05 : tr.yNorm * dispScale) - 0.02
          const s = tr.scale * grassLift
          dummy.position.set(tr.x, y, tr.z)
          dummy.rotation.set(0, tr.rot, 0)
          dummy.scale.set(s, s, s)
          dummy.updateMatrix()
          sTrunkMesh.setMatrixAt(i, dummy.matrix)
          sCanopyMesh.setMatrixAt(i, dummy.matrix)
        }
        sTrunkMesh.instanceMatrix.needsUpdate = true
        sCanopyMesh.instanceMatrix.needsUpdate = true
      }

      for (let i = 0; i < campNodes.length; i++) {
        const cn = campNodes[i]
        const y = (cn.yNorm <= 0.051 ? 0.05 : cn.yNorm * dispScale) - 0.01
        cn.group.position.y = y
        cn.group.scale.setScalar(Math.max(0.001, campLift))
      }

      for (let i = 0; i < minorNodes.length; i++) {
        const mn = minorNodes[i]
        const y = (mn.yNorm <= 0.051 ? 0.05 : mn.yNorm * dispScale) - 0.01
        mn.group.position.y = y
        mn.group.scale.setScalar(Math.max(0.001, campLift))
      }
    }

    // Lightweight per-frame animation for living Dothraki horse herds & campfire smoke
    if (showCamps && herdData.length > 0) {
      const tAnim = reducedMotion ? 0 : timeSec
      for (let i = 0; i < herdData.length; i++) {
        const h = herdData[i]
        const ang = h.angle + tAnim * h.speed
        const hx = h.cx + Math.cos(ang) * h.orbitR
        const hz = h.cz + Math.sin(ang) * h.orbitR
        const y = (h.yNorm <= 0.051 ? 0.05 : h.yNorm * dispScale) + 0.005
        const strideBob = reducedMotion ? 0 : Math.abs(Math.sin(tAnim * 4.5 + i)) * 0.014
        const heading = -ang + (h.speed >= 0 ? 0 : Math.PI)
        dummy.position.set(hx, y + strideBob, hz)
        dummy.rotation.set(0, heading, 0)
        dummy.scale.setScalar(h.scale * campLift)
        dummy.updateMatrix()
        horseMesh.setMatrixAt(i, dummy.matrix)
      }
      horseMesh.instanceMatrix.needsUpdate = true

      if (!reducedMotion) {
        for (let c = 0; c < campNodes.length; c++) {
          const cn = campNodes[c]
          cn.ember.scale.setScalar(0.92 + Math.sin(timeSec * 6.2 + c) * 0.14)
          for (let s = 0; s < cn.smokePuffs.length; s++) {
            const sp = cn.smokePuffs[s]
            const cycle = (timeSec * 0.32 + sp.userData.phase) % 1
            sp.position.y = 0.09 + cycle * 0.34
            sp.position.x = -0.08 + Math.sin(timeSec * 0.8 + s) * 0.04 * cycle
            sp.scale.setScalar(0.6 + cycle * 0.9)
          }
        }
      }
    }
  }

  function dispose() {
    worldGroup.remove(group)
    for (const d of disposables) d.dispose?.()
  }

  return {
    group,
    khalasarGroup,
    minorGroup,
    stats: {
      grassCount: grassItems.length,
      steppeTreeCount: steppeTrees.length,
      campCount: campNodes.length,
      horseCount: herdData.length,
      minorSettlementCount: minorNodes.length,
    },
    setHistoricalYear,
    update,
    dispose,
  }
}
