// Compound Multi-Species Forest, Recursive Fractal Trees (3 LODs) & Alpha-Masked Foliage Cards
// Implements RS-02 (Fractal Trees + 3 LODs), RS-03 (Alpha Cards: leaves, ferns, vines + GPU wind sway),
// RS-04 (Procedural Bark), RS-06-04 (Concavity Contact AO), and RS-X5 (Backlit Leaf Translucency).

import * as THREE from 'three'
import { lonLatToXZ, MOUNTAIN_RANGES } from '../data/knownWorldGeography'
import { sampleKnownWorldTerrain, sampleSurfaceY } from './heightmapGenerator'
import { buildFractalTreeGeometry } from './realism/geometry/fractalTree'
import { getProceduralTextureSet, hashStringToSeed, mulberry32 } from './realism/materials/proceduralTextures'
import { createFoliageAlphaAtlas, createCardCellGeometry, createAlphaCardMaterial } from './realism/materials/alphaCards'
import { computeHeightmapConcavityAO } from './realism/postFx/aoPass'

const FOREST_REGIONS = [
  { species: 'pine', lat: 57.2, lon: -43.0, spreadLon: 9.5, spreadLat: 5.0, count: 105, colors: ['#162920', '#1d3427', '#274233'] },
  { species: 'pine', lat: 44.5, lon: -48.5, spreadLon: 8.2, spreadLat: 6.2, count: 120, colors: ['#1f3825', '#29452d', '#335235'] },
  { species: 'pine', lat: 41.2, lon: -41.8, spreadLon: 6.8, spreadLat: 5.2, count: 85, colors: ['#243d29', '#2f4b32'] },
  { species: 'broadleaf', lat: 12.2, lon: -36.5, spreadLon: 4.4, spreadLat: 3.4, count: 72, colors: ['#2c4f28', '#3c6430', '#4c7339'] },
  { species: 'broadleaf', lat: 4.0, lon: -32.2, spreadLon: 4.4, spreadLat: 3.8, count: 66, colors: ['#254726', '#335c2f'] },
  { species: 'broadleaf', lat: 21.5, lon: -43.8, spreadLon: 6.5, spreadLat: 5.0, count: 82, colors: ['#32552c', '#456b36', '#567c3e'] },
  { species: 'broadleaf', lat: 5.6, lon: -50.2, spreadLon: 8.0, spreadLat: 6.2, count: 96, colors: ['#3c6230', '#4f783b', '#628a45'] },
  { species: 'broadleaf', lat: 29.0, lon: 6.5, spreadLon: 10.0, spreadLat: 6.5, count: 92, colors: ['#2c4a28', '#3c5d30'] },
  { species: 'weirwood', lat: 44.0, lon: -46.8, spreadLon: 6.0, spreadLat: 4.2, count: 18, colors: ['#8e1a1a', '#a62323'] },
  { species: 'weirwood', lat: 18.2, lon: -40.2, spreadLon: 2.5, spreadLat: 2.0, count: 12, colors: ['#961c1c'] },
  { species: 'cypress', lat: -4.8, lon: -37.5, spreadLon: 10.0, spreadLat: 3.2, count: 44, colors: ['#4a5e34', '#5c6e3b', '#6e7b44'] },
  { species: 'cypress', lat: 14.0, lon: -12.0, spreadLon: 8.0, spreadLat: 12.0, count: 54, colors: ['#425a32', '#526b39'] },
  { species: 'jungle', lat: -36.0, lon: 34.0, spreadLon: 21.0, spreadLat: 16.0, count: 150, colors: ['#183c20', '#234f28', '#2e5f31'] },
  { species: 'jungle', lat: -31.5, lon: -24.0, spreadLon: 12.0, spreadLat: 6.0, count: 52, colors: ['#285a2e', '#376c38'] },
]

function mergeGeos(list) {
  let count = 0
  const ni = list.map((g) => {
    const out = g.index ? g.toNonIndexed() : g
    count += out.attributes.position.count
    return out
  })
  const positions = new Float32Array(count * 3)
  let offset = 0
  for (const g of ni) {
    positions.set(g.attributes.position.array, offset)
    offset += g.attributes.position.array.length
    g.dispose()
  }
  const merged = new THREE.BufferGeometry()
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  merged.computeVertexNormals()
  return merged
}

function createLayeredPineGeometry() {
  const b1 = new THREE.ConeGeometry(0.56, 0.72, 7)
  b1.translate(0, 0.62, 0)
  const b2 = new THREE.ConeGeometry(0.44, 0.66, 7)
  b2.rotateY(0.45)
  b2.translate(0, 1.06, 0)
  const b3 = new THREE.ConeGeometry(0.28, 0.56, 6)
  b3.rotateY(0.9)
  b3.translate(0, 1.48, 0)
  return mergeGeos([b1, b2, b3])
}

function createClusteredBroadleafGeometry() {
  const c1 = new THREE.DodecahedronGeometry(0.42, 0)
  c1.translate(0, 0.88, 0)
  const c2 = new THREE.DodecahedronGeometry(0.32, 0)
  c2.translate(0.26, 0.74, 0.14)
  const c3 = new THREE.DodecahedronGeometry(0.3, 0)
  c3.translate(-0.24, 0.76, -0.14)
  const c4 = new THREE.DodecahedronGeometry(0.28, 0)
  c4.translate(-0.08, 1.08, 0.14)
  return mergeGeos([c1, c2, c3, c4])
}

function createWeirwoodCrownGeometry() {
  const c1 = new THREE.DodecahedronGeometry(0.48, 1)
  c1.scale(1.22, 0.82, 1.18)
  c1.translate(0, 0.86, 0)
  const c2 = new THREE.DodecahedronGeometry(0.32, 0)
  c2.translate(0.34, 0.78, -0.14)
  const c3 = new THREE.DodecahedronGeometry(0.3, 0)
  c3.translate(-0.32, 0.76, 0.18)
  return mergeGeos([c1, c2, c3])
}

function createRainforestCanopyGeometry() {
  const upper = new THREE.CylinderGeometry(0.76, 0.24, 0.42, 7)
  upper.translate(0, 1.14, 0)
  const lower = new THREE.CylinderGeometry(0.56, 0.18, 0.34, 7)
  lower.rotateY(0.5)
  lower.translate(0.14, 0.76, -0.1)
  return mergeGeos([upper, lower])
}

function createCypressGeometry() {
  const lower = new THREE.ConeGeometry(0.28, 1.18, 6)
  lower.translate(0, 0.78, 0)
  const upper = new THREE.DodecahedronGeometry(0.22, 0)
  upper.scale(0.85, 1.45, 0.85)
  upper.translate(0, 1.24, 0)
  return mergeGeos([lower, upper])
}

export function createForestSystem(worldGroup, isClearFn, quality = 'high', realismContext = null) {
  const disposables = []
  const rParams = realismContext?.getParams?.() || null
  const density = quality === 'low' ? 0.32 : quality === 'medium' ? 0.62 : quality === 'ultra' ? 1.15 : 0.88

  const buckets = { pine: [], broadleaf: [], weirwood: [], cypress: [], jungle: [] }
  const sampleH = (lat, lon) => sampleKnownWorldTerrain(lat, lon).elevation || 0

  for (let r = 0; r < FOREST_REGIONS.length; r++) {
    const reg = FOREST_REGIONS[r]
    const n = Math.max(4, Math.round(reg.count * density))
    for (let i = 0; i < n; i++) {
      const h1 = Math.sin((r * 97 + i * 19) * 12.9898) * 43758.5453
      const h2 = Math.sin((r * 53 + i * 37) * 78.233) * 43758.5453
      const h3 = Math.sin((r * 23 + i * 61) * 39.425) * 43758.5453
      const r1 = h1 - Math.floor(h1)
      const r2 = h2 - Math.floor(h2)
      const r3 = h3 - Math.floor(h3)

      const lat = reg.lat + (r1 - 0.5) * reg.spreadLat
      const lon = reg.lon + (r2 - 0.5) * reg.spreadLon
      const sample = sampleKnownWorldTerrain(lat, lon)
      if (!sample.isLand || sample.elevation > 0.72 || sample.riverFactor > 0.28) continue

      const clearingNoise = Math.sin(lon * 1.4 + lat * 1.1) * Math.cos(lon * 0.8 - lat * 1.3)
      if (clearingNoise > 0.76 && reg.species !== 'weirwood') continue

      const xz = lonLatToXZ(lon, lat)
      if (!isClearFn(xz.x, xz.z, 'tree')) continue

      buckets[reg.species].push({
        x: xz.x,
        z: xz.z,
        lat,
        lon,
        scale: 0.23 + r3 * 0.27,
        rot: r1 * Math.PI * 2,
        color: reg.colors[i % reg.colors.length],
        ao: computeHeightmapConcavityAO(lat, lon, sampleH),
      })
    }
  }

  // RS-04: Procedural bark textures on tree trunks & branches
  const procSet = rParams?.procTextures?.enabled
    ? getProceduralTextureSet(rParams.procTextures.size, 1337)
    : null

  const trunkMat = new THREE.MeshStandardMaterial({
    color: procSet ? '#ffffff' : '#453120',
    map: procSet?.barkAlbedo || null,
    bumpMap: procSet?.barkHeight || null,
    bumpScale: procSet ? 0.06 : 0,
    roughness: 0.94,
  })
  const paleTrunkMat = new THREE.MeshStandardMaterial({
    color: procSet ? '#ffffff' : '#e2ddd2',
    map: procSet?.weirwoodAlbedo || null,
    bumpMap: procSet?.weirwoodHeight || null,
    bumpScale: procSet ? 0.055 : 0,
    roughness: 0.86,
  })
  const foliageMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92, flatShading: true })
  disposables.push(foliageMat, trunkMat, paleTrunkMat)

  const geos = {
    pine: createLayeredPineGeometry(),
    broadleaf: createClusteredBroadleafGeometry(),
    weirwood: createWeirwoodCrownGeometry(),
    cypress: createCypressGeometry(),
    jungle: createRainforestCanopyGeometry(),
  }
  disposables.push(...Object.values(geos))

  // RS-02: Recursive Fractal Tree Branching Geometries (3 LODs: LOD0 < 60, LOD1 60-120, LOD2 > 120)
  const useFractal = Boolean(rParams?.fractalTrees?.enabled)
  const treeDepth = rParams?.fractalTrees?.depth ?? 5
  const isIGpuInit = Boolean(realismContext?.isIntegratedGpu)
  const fractalLods = {}
  const fractalMeshes = { lod0: {}, lod1: {}, lod2: {} }

  if (useFractal) {
    for (const species of Object.keys(buckets)) {
      const seed = hashStringToSeed(`fractal-${species}`)
      const l0 = buildFractalTreeGeometry({ species, seed, depth: treeDepth, lod: 0 })
      const l1 = buildFractalTreeGeometry({ species, seed, depth: isIGpuInit ? Math.max(3, treeDepth - 1) : treeDepth, lod: 1 })
      const l2 = buildFractalTreeGeometry({ species, seed, depth: treeDepth, lod: 2 })
      fractalLods[species] = { l0, l1, l2 }
      disposables.push(l0.geometry, l1.geometry, l2.geometry)

      const mat = species === 'weirwood' ? paleTrunkMat : trunkMat
      const count = Math.max(1, buckets[species].length)
      for (const [lodKey, data] of [['lod0', l0], ['lod1', l1], ['lod2', l2]]) {
        const m = new THREE.InstancedMesh(data.geometry, mat, count)
        m.castShadow = lodKey === 'lod0' && (quality === 'ultra' || quality === 'high')
        m.receiveShadow = true
        m.visible = lodKey === 'lod2'
        worldGroup.add(m)
        fractalMeshes[lodKey][species] = m
      }
    }
  }

  // Fallback / crown silhouettes (RS-S-16: distant/canopy shells do NOT cast shadows; only near-cascade lod0 trees cast!)
  const meshes = {}
  const col = new THREE.Color()
  for (const key of Object.keys(buckets)) {
    const items = buckets[key]
    const mesh = new THREE.InstancedMesh(geos[key], foliageMat, Math.max(1, items.length))
    mesh.castShadow = false
    for (let i = 0; i < items.length; i++) {
      col.set(items[i].color).multiplyScalar(items[i].ao)
      mesh.setColorAt(i, col)
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    worldGroup.add(mesh)
    meshes[key] = mesh
  }

  const trunkGeo = new THREE.CylinderGeometry(0.075, 0.13, 0.58, 5)
  trunkGeo.translate(0, 0.29, 0)
  disposables.push(trunkGeo)
  const darkTrunkItems = [...buckets.pine, ...buckets.broadleaf, ...buckets.cypress, ...buckets.jungle]
  const darkTrunkMesh = new THREE.InstancedMesh(trunkGeo, trunkMat, Math.max(1, darkTrunkItems.length))
  const paleTrunkMesh = new THREE.InstancedMesh(trunkGeo, paleTrunkMat, Math.max(1, buckets.weirwood.length))
  if (useFractal) {
    darkTrunkMesh.visible = false
    paleTrunkMesh.visible = false
  }
  worldGroup.add(darkTrunkMesh, paleTrunkMesh)

  // RS-03 & RS-X5: Alpha-Masked Foliage Cards (Tree Leaves, Forest Floor Ferns, Steep Cliff Vines)
  const cardBudget = rParams?.alphaCards?.enabled ? rParams.alphaCards.budget : 0
  let cardMaterial = null
  const cardLayers = []
  let totalCards = 0

  if (cardBudget > 0) {
    const atlasTex = createFoliageAlphaAtlas(505)
    if (atlasTex) {
      disposables.push(atlasTex)
      cardMaterial = createAlphaCardMaterial(atlasTex, {
        msaaActive: !realismContext?.deviceProfile?.isMobile,
        enableTranslucency: true,
      })
      disposables.push(cardMaterial)

      const rng = mulberry32(8087)
      // Allocate strict budget across: 68% canopy leaves, 20% floor ferns, 12% cliff vines (AC-03-b)
      const leafCap = Math.floor(cardBudget * 0.68)
      const fernCap = Math.floor(cardBudget * 0.2)
      const vineCap = Math.max(0, cardBudget - leafCap - fernCap)

      const broadCards = []
      const narrowCards = []
      for (const species of Object.keys(buckets)) {
        const items = buckets[species]
        const anchors = fractalLods[species]?.l0?.leafAnchors || [{ pos: new THREE.Vector3(0, 0.85, 0), scale: 0.45 }]
        const targetArr = species === 'pine' || species === 'cypress' ? narrowCards : broadCards
        for (let i = 0; i < items.length && broadCards.length + narrowCards.length < leafCap; i++) {
          const t = items[i]
          const aCount = Math.min(3, anchors.length)
          for (let a = 0; a < aCount && broadCards.length + narrowCards.length < leafCap; a++) {
            const anc = anchors[(i + a) % anchors.length]
            targetArr.push({
              x: t.x + anc.pos.x * t.scale,
              z: t.z + anc.pos.z * t.scale,
              yOff: anc.pos.y * t.scale * 1.25,
              lat: t.lat,
              lon: t.lon,
              scale: t.scale * (0.65 + rng() * 0.5) * (0.8 + rng() * 0.4),
              yaw: rng() * Math.PI * 2,
              tilt: (rng() - 0.5) * 0.42,
              color: t.color,
              ao: t.ao,
            })
          }
        }
      }

      // Forest floor ferns (RS-03-05)
      const fernCards = []
      for (const t of [...buckets.broadleaf, ...buckets.jungle, ...buckets.pine]) {
        if (fernCards.length >= fernCap) break
        if (rng() > 0.48) continue
        fernCards.push({
          x: t.x + (rng() - 0.5) * 0.65,
          z: t.z + (rng() - 0.5) * 0.65,
          yOff: 0.02,
          lat: t.lat,
          lon: t.lon,
          scale: 0.22 + rng() * 0.16,
          yaw: rng() * Math.PI * 2,
          tilt: (rng() - 0.5) * 0.3,
          color: '#466f32',
          ao: t.ao,
        })
      }

      // Hanging cliff vines along steep mountain slopes (RS-03-05)
      const vineCards = []
      for (let m = 0; m < MOUNTAIN_RANGES.length && vineCards.length < vineCap; m++) {
        const range = MOUNTAIN_RANGES[m]
        if (range.style === 'glacial' || range.style === 'volcanic') continue
        for (let s = 0; s < range.path.length - 1 && vineCards.length < vineCap; s++) {
          const [lonA, latA] = range.path[s]
          const [lonB, latB] = range.path[s + 1]
          for (let k = 0; k < 6 && vineCards.length < vineCap; k++) {
            const f = rng()
            const lon = lonA + (lonB - lonA) * f + (rng() - 0.5) * range.width * 0.4
            const lat = latA + (latB - latA) * f + (rng() - 0.5) * range.width * 0.35
            const sample = sampleKnownWorldTerrain(lat, lon)
            if (!sample.isLand || sample.ridgeFactor < 0.35) continue
            const xz = lonLatToXZ(lon, lat)
            if (!isClearFn(xz.x, xz.z, 'tree')) continue
            vineCards.push({
              x: xz.x,
              z: xz.z,
              yOff: 0.25 + rng() * 0.45,
              lat,
              lon,
              scale: 0.26 + rng() * 0.22,
              yaw: rng() * Math.PI * 2,
              tilt: (rng() - 0.5) * 0.2,
              color: '#3a5d2e',
              ao: 0.88,
            })
          }
        }
      }

      const defs = [
        { cell: 0, items: broadCards },
        { cell: 1, items: narrowCards },
        { cell: 2, items: fernCards },
        { cell: 3, items: vineCards },
      ]

      for (const def of defs) {
        if (def.items.length === 0) continue
        const geo = createCardCellGeometry(def.cell)
        disposables.push(geo)
        const mesh = new THREE.InstancedMesh(geo, cardMaterial, def.items.length)
        mesh.castShadow = false
        mesh.receiveShadow = true
        for (let i = 0; i < def.items.length; i++) {
          const it = def.items[i]
          col.set(it.color).multiplyScalar(it.ao * (0.9 + (i % 5) * 0.05))
          mesh.setColorAt(i, col)
        }
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
        worldGroup.add(mesh)
        cardLayers.push({ mesh, items: def.items })
        totalCards += def.items.length
      }
    }
  }

  if (realismContext?.stats) {
    realismContext.stats.cardCount = totalCards
  }

  const dummy = new THREE.Object3D()
  const speciesKeys = Object.keys(buckets)
  // Precompute normalized surface heights once (RS-S-03: eliminate FBM calls during zoom!)
  for (let sIdx = 0; sIdx < speciesKeys.length; sIdx++) {
    const items = buckets[speciesKeys[sIdx]]
    for (let i = 0; i < items.length; i++) {
      items[i].yNorm = sampleSurfaceY(items[i].lat, items[i].lon, 1.0)
    }
  }
  for (let lIdx = 0; lIdx < cardLayers.length; lIdx++) {
    const items = cardLayers[lIdx].items
    for (let i = 0; i < items.length; i++) {
      items[i].yNorm = sampleSurfaceY(items[i].lat, items[i].lon, 1.0)
    }
  }

  let lastLift = -1
  let lastDisp = -1
  let activeLodKey = 'lod2'
  let cardFadeAlpha = 0.0
  let lastTimeSec = 0

  function update(dispScale, easedEmergence, timeSec = 0, reducedMotion = false, camDistance = 100, sunPos = null) {
    const dt = Math.min(0.05, Math.max(0.001, lastTimeSec > 0 ? timeSec - lastTimeSec : 0.016))
    lastTimeSec = timeSec
    const forestLift = THREE.MathUtils.clamp((easedEmergence - 0.16) / 0.62, 0.001, 1)
    const needsRebuild = Math.abs(forestLift - lastLift) > 0.014 || Math.abs(dispScale - lastDisp) > 0.04

    // RS-02-05 & TR-01: 3-band LOD selection with 0.1-unit hysteresis around thresholds
    // Keep wide-view forests on lightweight lod2 until close approach so triangle count stays smooth
    // on integrated GPUs while full branching fractal trees appear at close range!
    if (useFractal) {
      const isIGpu = Boolean(realismContext?.isIntegratedGpu)
      const lod1Thresh = quality === 'ultra' && !isIGpu ? 120 : isIGpu ? 38 : 55
      const lod0Thresh = quality === 'ultra' && !isIGpu ? 60 : isIGpu ? 14 : 24
      const closeLod = quality === 'ultra' && !isIGpu ? 'lod0' : 'lod1'
      let nextLod = activeLodKey
      if (activeLodKey === closeLod) {
        if (camDistance > lod0Thresh + 0.1) nextLod = camDistance > lod1Thresh + 0.1 ? 'lod2' : 'lod1'
      } else if (activeLodKey === 'lod1') {
        if (camDistance < lod0Thresh - 0.1) nextLod = closeLod
        else if (camDistance > lod1Thresh + 0.1) nextLod = 'lod2'
      } else {
        if (camDistance < lod1Thresh - 0.1) nextLod = camDistance < lod0Thresh - 0.1 ? closeLod : 'lod1'
      }
      if (nextLod !== activeLodKey) {
        activeLodKey = nextLod
        for (let sIdx = 0; sIdx < speciesKeys.length; sIdx++) {
          const species = speciesKeys[sIdx]
          fractalMeshes.lod0[species].visible = nextLod === 'lod0'
          fractalMeshes.lod1[species].visible = nextLod === 'lod1'
          fractalMeshes.lod2[species].visible = nextLod === 'lod2'
        }
      }
    }

    if (needsRebuild) {
      lastLift = forestLift
      lastDisp = dispScale

      for (let sIdx = 0; sIdx < speciesKeys.length; sIdx++) {
        const key = speciesKeys[sIdx]
        const items = buckets[key]
        const mesh = meshes[key]
        for (let i = 0; i < items.length; i++) {
          const t = items[i]
          const y = (t.yNorm <= 0.051 ? 0.05 : t.yNorm * dispScale) - 0.04
          const s = t.scale * forestLift
          dummy.position.set(t.x, y, t.z)
          dummy.rotation.set(0, t.rot, 0)
          dummy.scale.set(s, s * 1.28, s)
          dummy.updateMatrix()
          mesh.setMatrixAt(i, dummy.matrix)
          if (useFractal) {
            fractalMeshes.lod0[key].setMatrixAt(i, dummy.matrix)
            fractalMeshes.lod1[key].setMatrixAt(i, dummy.matrix)
            fractalMeshes.lod2[key].setMatrixAt(i, dummy.matrix)
          }
        }
        mesh.instanceMatrix.needsUpdate = true
        if (useFractal) {
          fractalMeshes.lod0[key].instanceMatrix.needsUpdate = true
          fractalMeshes.lod1[key].instanceMatrix.needsUpdate = true
          fractalMeshes.lod2[key].instanceMatrix.needsUpdate = true
        }
      }

      if (!useFractal) {
        for (let i = 0; i < darkTrunkItems.length; i++) {
          const t = darkTrunkItems[i]
          const y = (t.yNorm <= 0.051 ? 0.05 : t.yNorm * dispScale) - 0.04
          const s = t.scale * forestLift
          dummy.position.set(t.x, y, t.z)
          dummy.rotation.set(0, t.rot, 0)
          dummy.scale.set(s, s * 1.15, s)
          dummy.updateMatrix()
          darkTrunkMesh.setMatrixAt(i, dummy.matrix)
        }
        darkTrunkMesh.instanceMatrix.needsUpdate = true

        for (let i = 0; i < buckets.weirwood.length; i++) {
          const t = buckets.weirwood[i]
          const y = (t.yNorm <= 0.051 ? 0.05 : t.yNorm * dispScale) - 0.04
          const s = t.scale * forestLift
          dummy.position.set(t.x, y, t.z)
          dummy.rotation.set(0, t.rot, 0)
          dummy.scale.set(s, s * 1.2, s)
          dummy.updateMatrix()
          paleTrunkMesh.setMatrixAt(i, dummy.matrix)
        }
        paleTrunkMesh.instanceMatrix.needsUpdate = true
      }

      // Position alpha-masked foliage cards on terminal branches, forest floor & cliffs
      for (let lIdx = 0; lIdx < cardLayers.length; lIdx++) {
        const layer = cardLayers[lIdx]
        for (let i = 0; i < layer.items.length; i++) {
          const it = layer.items[i]
          const y = (it.yNorm <= 0.051 ? 0.05 : it.yNorm * dispScale) + it.yOff * forestLift
          const s = it.scale * forestLift
          dummy.position.set(it.x, y, it.z)
          dummy.rotation.set(it.tilt, it.yaw, 0)
          dummy.scale.set(s, s, s)
          dummy.updateMatrix()
          layer.mesh.setMatrixAt(i, dummy.matrix)
        }
        layer.mesh.instanceMatrix.needsUpdate = true
      }
    }

    // TR-01: Smooth 0.4s dithered crossfade for alpha foliage cards with 0.1-unit hysteresis around 85
    const wantCards = cardFadeAlpha > 0.5 ? camDistance < 85.1 && forestLift > 0.2 : camDistance < 84.9 && forestLift > 0.2
    const targetFade = wantCards ? 1.0 : 0.0
    cardFadeAlpha += (targetFade - cardFadeAlpha) * (reducedMotion ? 1.0 : Math.min(1.0, dt / 0.4))
    const showCards = cardFadeAlpha > 0.01
    for (let lIdx = 0; lIdx < cardLayers.length; lIdx++) {
      cardLayers[lIdx].mesh.visible = showCards
    }
    if (cardMaterial?.userData?.windUniforms?.uCardFade) {
      cardMaterial.userData.windUniforms.uCardFade.value = cardFadeAlpha
    }

    // RS-03-04 & C-7: GPU wind sway stops cleanly under reducedMotion!
    if (cardMaterial?.userData?.windUniforms) {
      cardMaterial.userData.windUniforms.uWindAmp.value = reducedMotion ? 0.0 : 0.08
      if (!reducedMotion) {
        cardMaterial.userData.windUniforms.uWindTime.value = timeSec
      }
    }
    if (cardMaterial?.userData?.translucencyUniforms && sunPos) {
      cardMaterial.userData.translucencyUniforms.uTransSunDir.value.copy(sunPos).normalize()
    }

    if (!reducedMotion && forestLift > 0.25) {
      const sway = Math.sin(timeSec * 1.45) * 0.011
      meshes.pine.rotation.z = sway
      meshes.broadleaf.rotation.x = sway * 0.85
      meshes.cypress.rotation.z = sway * 1.2
      meshes.jungle.rotation.z = -sway * 0.7
    }
  }

  function dispose() {
    for (const layer of cardLayers) worldGroup.remove(layer.mesh)
    for (const d of disposables) d.dispose?.()
  }

  const totalTrees = Object.values(buckets).reduce((acc, arr) => acc + arr.length, 0)

  return {
    count: totalTrees,
    cardCount: totalCards,
    update,
    dispose,
  }
}
