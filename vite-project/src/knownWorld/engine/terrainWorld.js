// Flat 3D Geographical Relief Plane Composer
// Integrates Displaced Terrain, Multi-Tiered Mountain System, Multi-Species Wind-Swaying Forests,
// Animated Flowing 3D River Ribbons & Bridges, Typed 3D Road Ribbons, Countryside Settlements,
// and Quartermaester Historical/Political/Character Journey Overlays.

import * as THREE from 'three'
import {
  WORLD_WIDTH,
  WORLD_DEPTH,
  WORLD_REGIONS,
  lonLatToXZ,
} from '../data/knownWorldGeography'
import { KNOWN_WORLD_LOCATIONS } from '../data/knownWorldLocations'
import {
  TERRITORY_ZONES,
  OVERLAY_ARCS,
  DRAGON_HOTSPOTS,
  BATTLE_HOTSPOTS,
  CHARACTER_JOURNEYS,
} from '../data/historicalOverlays'
import {
  generatePlanarWorldTextures,
  sampleSurfaceY,
} from './heightmapGenerator'
import { createMountainSystem } from './mountainSystem'
import { createForestSystem } from './forestSystem'
import { createRiverSystem } from './riverSystem'
import { createRoadSystem } from './roadSystem'
import { createSettlementSystem } from './settlementSystem'
import { createEssosLandscapeSystem } from './essosLandscapeSystem'
import { createContinuousWallSystem, distanceToWallXZ } from './theWallSystem'
import { applyPcssToMaterial } from './realism/shadows/pcssChunk'
import { createLakeReflectorSystem } from './realism/water/lakeReflector'
import { createSmokeVolumesSystem } from './realism/particles/smokeVolumes'

// Strict castle/landmark clearance radii (world units) so NO instanced mountain peak,
// tree, or hamlet ever covers, clips, or obscures a rising 3D castle or its animation.
const CASTLE_CLEARANCE_ZONES = KNOWN_WORLD_LOCATIONS.filter((loc) => !loc.parentId).map((loc) => {
  const xz = lonLatToXZ(loc.lon, loc.lat)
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
    x: xz.x,
    z: xz.z,
    mountainClearRadius: loc.id === 'the-wall' ? 5.8 : isMetropolis ? 5.6 : isWide ? 4.6 : 3.5,
    treeClearRadius: loc.id === 'the-wall' ? 4.6 : isMetropolis ? 4.6 : isWide ? 3.8 : 2.8,
  }
})

function isClearOfCastles(x, z, type) {
  // Keep the entire continuous coast-to-coast Wall corridor (x: -97.6..-72.0, z: -52.5..-50.8)
  // completely clear of clipping Frostfangs peaks, foothills, and trees!
  if (z < -46 && z > -57 && x > -103 && x < -67) {
    const wallClear = type === 'mountain' ? 2.9 : 1.8
    if (distanceToWallXZ(x, z) < wallClear) return false
  }
  for (let i = 0; i < CASTLE_CLEARANCE_ZONES.length; i++) {
    const zone = CASTLE_CLEARANCE_ZONES[i]
    const r = type === 'mountain' ? zone.mountainClearRadius : zone.treeClearRadius
    const dx = x - zone.x
    const dz = z - zone.z
    if (dx * dx + dz * dz < r * r) return false
  }
  return true
}

export function createPlanarTerrainWorld(
  scene,
  quality = 'high',
  budgets = null,
  realismContext = null,
  glowRegistry = null
) {
  const disposables = []
  const worldGroup = new THREE.Group()
  scene.add(worldGroup)

  // 1. High-Resolution Flat Displaced Relief Map Plane
  const { albedoMap, heightMap, roughnessMap } = generatePlanarWorldTextures(quality, budgets)
  disposables.push(albedoMap, heightMap, roughnessMap)

  const segX =
    budgets?.terrainSegmentsX ||
    (quality === 'ultra' ? 320 : quality === 'high' ? 240 : quality === 'medium' ? 180 : 128)
  const segZ = Math.round(segX * (WORLD_DEPTH / WORLD_WIDTH))

  const terrainGeo = new THREE.PlaneGeometry(WORLD_WIDTH, WORLD_DEPTH, segX, segZ)
  terrainGeo.rotateX(-Math.PI / 2)

  const terrainMat = new THREE.MeshStandardMaterial({
    map: albedoMap,
    displacementMap: heightMap,
    displacementScale: 0.75,
    bumpMap: heightMap,
    bumpScale: 0.45,
    roughnessMap,
    roughness: 0.9,
    metalness: 0.06,
  })

  // RS-05: Contact-hardening PCSS shadows on terrain receiver
  const rParams = realismContext?.getParams?.() || null
  if (rParams?.shadows?.enabled && rParams.shadows.pcssBlockerSamples > 0) {
    applyPcssToMaterial(terrainMat, {
      blockerSamples: rParams.shadows.pcssBlockerSamples,
      pcfSamples: rParams.shadows.pcssPcfSamples,
    })
  }

  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat)
  terrainMesh.receiveShadow = true
  terrainMesh.castShadow = false
  worldGroup.add(terrainMesh)
  disposables.push(terrainGeo, terrainMat)

  // 2. Modular Geographical Systems (Mountains, Fractal/Card Forests, Flow Rivers, Lakes, Smoke, Roads & Villages)
  const mountains = createMountainSystem(worldGroup, isClearOfCastles, quality, realismContext)
  const forests = createForestSystem(worldGroup, isClearOfCastles, quality, realismContext)
  const rivers = createRiverSystem(worldGroup, realismContext, glowRegistry)
  const roads = createRoadSystem(worldGroup)
  const settlements = createSettlementSystem(worldGroup, isClearOfCastles, quality)
  const essosLandscape = createEssosLandscapeSystem(worldGroup, isClearOfCastles, quality)
  const continuousWall = createContinuousWallSystem(worldGroup, quality, realismContext, glowRegistry)
  const lakeReflectors = realismContext
    ? createLakeReflectorSystem({
        worldGroup,
        realismContext,
        sampleLakeWaterY: (lake, dispScale = 1.0) =>
          Math.max(0.18, sampleSurfaceY(lake.lat, lake.lon, dispScale) + lake.depth * 0.42),
      })
    : null
  lakeReflectors?.buildLakes(1024, 768)

  const smokeVolumes = realismContext
    ? createSmokeVolumesSystem({
        worldGroup,
        realismContext,
        sampleSurfaceYFn: sampleSurfaceY,
      })
    : null
  smokeVolumes?.rebuild([], 1.0)

  // 3. Historical, Political, Battle, Dragon, Trade & Quartermaester Character Journey Overlays
  const overlayGroup = new THREE.Group()
  worldGroup.add(overlayGroup)
  let overlayDisposables = []
  let activeOverlayMode = 'physical'
  let activeEraId = 'five-kings'
  let activeChronologyStep = 5

  // 3b. Optional Google Earth-Style Regional Boundaries & Active Regional Focus Highlight Ring
  const regionBorderGroup = new THREE.Group()
  worldGroup.add(regionBorderGroup)
  let regionBorderDisposables = []
  let showRegionBorders = false
  let focusedRegionId = null

  function clearRegionBorders() {
    while (regionBorderGroup.children.length > 0) {
      regionBorderGroup.remove(regionBorderGroup.children[0])
    }
    for (const d of regionBorderDisposables) d.dispose?.()
    regionBorderDisposables = []
  }

  function rebuildRegionBorders() {
    clearRegionBorders()
    if (!showRegionBorders && !focusedRegionId) return
    const dispScale = terrainMat.displacementScale
    const regionsToDraw = showRegionBorders
      ? WORLD_REGIONS
      : WORLD_REGIONS.filter((r) => r.id === focusedRegionId)

    for (const reg of regionsToDraw) {
      const isFocused = reg.id === focusedRegionId
      const radiusLon = reg.distance ? Math.max(5.5, Math.min(18, reg.distance * 0.34)) : 9.0
      const radiusLat = radiusLon * 0.68
      const segments = 56
      const pts = []
      for (let i = 0; i <= segments; i++) {
        const a = (i / segments) * Math.PI * 2
        const wobble = 1 + Math.sin(a * 3 + reg.lat) * 0.08 + Math.cos(a * 5 + reg.lon) * 0.05
        const pLat = reg.lat + Math.sin(a) * radiusLat * wobble
        const pLon = reg.lon + Math.cos(a) * radiusLon * wobble
        const xz = lonLatToXZ(pLon, pLat)
        const y = sampleSurfaceY(pLat, pLon, dispScale) + 0.32
        pts.push(new THREE.Vector3(xz.x, y, xz.z))
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts)
      const mat = new THREE.LineBasicMaterial({
        color: isFocused ? '#f2cf74' : '#c9a84c',
        transparent: true,
        opacity: isFocused ? 0.78 : 0.34,
      })
      regionBorderGroup.add(new THREE.Line(geo, mat))
      regionBorderDisposables.push(geo, mat)
    }
  }

  function setRegionBorderOptions(visible, nextFocusedId = focusedRegionId) {
    showRegionBorders = Boolean(visible)
    focusedRegionId = nextFocusedId || null
    rebuildRegionBorders()
  }

  function clearOverlays() {
    while (overlayGroup.children.length > 0) {
      overlayGroup.remove(overlayGroup.children[0])
    }
    for (const d of overlayDisposables) d.dispose?.()
    overlayDisposables = []
  }

  function addPlanarArc(fromLatLon, toLatLon, colorHex, lift = 4.2, dispScale = 2.0) {
    const a = lonLatToXZ(fromLatLon[1], fromLatLon[0])
    const b = lonLatToXZ(toLatLon[1], toLatLon[0])
    const yA = sampleSurfaceY(fromLatLon[0], fromLatLon[1], dispScale) + 0.4
    const yB = sampleSurfaceY(toLatLon[0], toLatLon[1], dispScale) + 0.4
    const vA = new THREE.Vector3(a.x, yA, a.z)
    const vB = new THREE.Vector3(b.x, yB, b.z)
    const mid = vA.clone().add(vB).multiplyScalar(0.5)
    mid.y = Math.max(yA, yB) + Math.min(lift * 2.5, vA.distanceTo(vB) * 0.16)

    const curve = new THREE.QuadraticBezierCurve3(vA, mid, vB)
    const tubeGeo = new THREE.TubeGeometry(curve, 36, 0.14, 6, false)
    const tubeMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    })
    overlayGroup.add(new THREE.Mesh(tubeGeo, tubeMat))
    overlayDisposables.push(tubeGeo, tubeMat)
  }

  function addTerritoryBorder(lat, lon, radiusDeg, colorHex, dispScale) {
    const segments = 48
    const pts = []
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2
      const pLat = lat + Math.sin(a) * radiusDeg * 0.72
      const pLon = lon + Math.cos(a) * radiusDeg
      const xz = lonLatToXZ(pLon, pLat)
      const y = sampleSurfaceY(pLat, pLon, dispScale) + 0.25
      pts.push(new THREE.Vector3(xz.x, y, xz.z))
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts)
    const mat = new THREE.LineBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.56,
    })
    overlayGroup.add(new THREE.Line(geo, mat))
    overlayDisposables.push(geo, mat)
  }

  function addHotspotRing(lat, lon, colorHex, dispScale) {
    const xz = lonLatToXZ(lon, lat)
    const y = sampleSurfaceY(lat, lon, dispScale) + 0.3
    const ringGeo = new THREE.RingGeometry(0.65, 0.98, 24)
    ringGeo.rotateX(-Math.PI / 2)
    const ringMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.76,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    const ring = new THREE.Mesh(ringGeo, ringMat)
    ring.position.set(xz.x, y, xz.z)
    overlayGroup.add(ring)
    overlayDisposables.push(ringGeo, ringMat)
  }

  function addCharacterJourneys(maxStep, dispScale) {
    for (const j of CHARACTER_JOURNEYS) {
      const visiblePts = j.points.filter((p) => p.step <= maxStep)
      if (visiblePts.length < 2) continue
      const vecs = visiblePts.map((p) => {
        const xz = lonLatToXZ(p.lon, p.lat)
        const y = sampleSurfaceY(p.lat, p.lon, dispScale) + 0.55
        return new THREE.Vector3(xz.x, y, xz.z)
      })
      const curve = new THREE.CatmullRomCurve3(vecs)
      const tubeGeo = new THREE.TubeGeometry(curve, visiblePts.length * 14, 0.16, 6, false)
      const tubeMat = new THREE.MeshBasicMaterial({
        color: j.color,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
      overlayGroup.add(new THREE.Mesh(tubeGeo, tubeMat))
      overlayDisposables.push(tubeGeo, tubeMat)

      const last = vecs[vecs.length - 1]
      const dotGeo = new THREE.SphereGeometry(0.38, 10, 10)
      const dotMat = new THREE.MeshBasicMaterial({ color: j.color })
      const dot = new THREE.Mesh(dotGeo, dotMat)
      dot.position.copy(last)
      overlayGroup.add(dot)
      overlayDisposables.push(dotGeo, dotMat)
    }
  }

  function rebuildOverlays() {
    clearOverlays()
    const dispScale = terrainMat.displacementScale
    if (activeOverlayMode === 'physical' || activeOverlayMode === 'settlements') return

    if (activeOverlayMode === 'political' || activeOverlayMode === 'houses' || activeOverlayMode === 'kingdoms') {
      const zones = TERRITORY_ZONES.filter((z) => z.eras.includes(activeEraId))
      for (const z of zones) {
        addTerritoryBorder(z.lat, z.lon, z.radiusDeg, z.color, dispScale)
      }
      return
    }

    if (activeOverlayMode === 'journeys') {
      addCharacterJourneys(activeChronologyStep, dispScale)
      return
    }

    if (activeOverlayMode === 'trade') {
      for (const arc of OVERLAY_ARCS.filter((a) => a.type === 'trade')) {
        addPlanarArc(arc.from, arc.to, arc.color, 3.0, dispScale)
      }
      return
    }

    if (activeOverlayMode === 'dragons') {
      for (const arc of OVERLAY_ARCS.filter((a) => a.type === 'dragons')) {
        addPlanarArc(arc.from, arc.to, arc.color, 5.2, dispScale)
      }
      for (const spot of DRAGON_HOTSPOTS) {
        addHotspotRing(spot.lat, spot.lon, '#f59e0b', dispScale)
      }
      return
    }

    if (activeOverlayMode === 'battles') {
      for (const arc of OVERLAY_ARCS.filter((a) => a.type === 'battles')) {
        addPlanarArc(arc.from, arc.to, arc.color, 4.0, dispScale)
      }
      for (const spot of BATTLE_HOTSPOTS) {
        addHotspotRing(spot.lat, spot.lon, '#dc2626', dispScale)
      }
    }
  }

  function setOverlayMode(mode, eraId, chronologyStep) {
    activeOverlayMode = mode
    if (eraId) activeEraId = eraId
    if (typeof chronologyStep === 'number') activeChronologyStep = chronologyStep
    rebuildOverlays()
  }

  function setHighlightedRoad(roadId) {
    roads.setHighlightedRoad(roadId)
  }

  // Smooth Zoom-Based Elevation, Mountain, Forest, River, Road & Village Emergence
  let lastEmergence = -1
  let overlayBuiltDisp = 1.0
  let overlayRebuildPending = false
  let overlaySettleAccum = 0

  let showDecorativeFoliage = true
  let historicalEnvMask = null // null = Original Exploration Map!

  function setDecorativeVisibility(visible) {
    showDecorativeFoliage = Boolean(visible)
  }

  function setHistoricalWorldMask(mask) {
    historicalEnvMask = mask || null
    roads.setHistoricalRoadMask(historicalEnvMask ? historicalEnvMask.roadStates : null)
    essosLandscape.setHistoricalYear(
      historicalEnvMask && typeof historicalEnvMask.year === 'number' ? historicalEnvMask.year : null
    )
    continuousWall.setHistoricalWallState(
      historicalEnvMask?.structures?.['the-wall'] || null,
      historicalEnvMask?.structures?.eastwatch || null
    )
  }

  function updateEmergence(distance, dt = 0.016, timeSec = 0, reducedMotion = false, cameraCtx = null) {
    const raw = THREE.MathUtils.clamp((162 - distance) / 132, 0, 1)
    const eased = raw * raw * (3 - 2 * raw)
    // Deeper 3D geographical relief emergence as camera descends
    const dispScale = 0.65 + eased * 4.55

    terrainMat.displacementScale = dispScale
    terrainMat.bumpScale = 0.42 + eased * 0.88

    const histSettlementMul = historicalEnvMask ? historicalEnvMask.settlementDensity ?? 1 : 1
    const histForestMul = historicalEnvMask ? Math.min(1.15, historicalEnvMask.forestDensity ?? 1) : 1

    // Flowing water, fractal LODs, alpha cards & wind sway run every frame (zero geometry allocation!)
    rivers.update(dt, dispScale, eased, reducedMotion, cameraCtx)
    forests.update(
      dispScale,
      showDecorativeFoliage ? Math.min(1, eased * histForestMul) : 0,
      timeSec,
      reducedMotion,
      distance,
      cameraCtx?.sunPos || null
    )
    roads.update(dispScale, eased, dt)
    settlements.update(dispScale, (showDecorativeFoliage ? eased : eased * 0.25) * histSettlementMul)
    essosLandscape.update(dispScale, showDecorativeFoliage ? eased : eased * 0.35, timeSec, reducedMotion)
    continuousWall.update(dispScale, eased)
    const anyLakeVisible = lakeReflectors ? lakeReflectors.update(cameraCtx?.camera || null, distance, dispScale) : false
    if (smokeVolumes) {
      smokeVolumes.update(dt, cameraCtx?.camera || null, distance, reducedMotion)
    }

    if (Math.abs(eased - lastEmergence) > 0.014) {
      lastEmergence = eased
      mountains.update(dispScale, eased)
      if (activeOverlayMode !== 'physical' && activeOverlayMode !== 'settlements') {
        overlayGroup.scale.y = dispScale / Math.max(0.1, overlayBuiltDisp)
        overlayRebuildPending = true
        overlaySettleAccum = 0
      }
      if (showRegionBorders || focusedRegionId) {
        regionBorderGroup.scale.y = dispScale / Math.max(0.1, overlayBuiltDisp)
        overlayRebuildPending = true
        overlaySettleAccum = 0
      }
    } else if (overlayRebuildPending) {
      overlaySettleAccum += dt
      if (overlaySettleAccum >= 0.25) {
        overlayRebuildPending = false
        overlayGroup.scale.y = 1.0
        regionBorderGroup.scale.y = 1.0
        overlayBuiltDisp = dispScale
        rebuildOverlays()
        rebuildRegionBorders()
      }
    }

    return { dispScale, anyLakeVisible }
  }

  updateEmergence(180, 0, 0, true)

  function dispose() {
    clearOverlays()
    clearRegionBorders()
    lakeReflectors?.dispose?.()
    smokeVolumes?.dispose?.()
    mountains.dispose()
    forests.dispose()
    rivers.dispose()
    roads.dispose()
    settlements.dispose()
    essosLandscape.dispose()
    continuousWall.dispose()
    for (const d of disposables) d.dispose?.()
  }

  return {
    worldGroup,
    terrainMesh,
    heightMap,
    continuousWall,
    essosLandscape,
    lakeReflectors,
    smokeVolumes,
    getDisplacementScale: () => terrainMat.displacementScale,
    setOverlayMode,
    setRegionBorderOptions,
    setHighlightedRoad,
    setDecorativeVisibility,
    setHistoricalWorldMask,
    updateEmergence,
    dispose,
  }
}
