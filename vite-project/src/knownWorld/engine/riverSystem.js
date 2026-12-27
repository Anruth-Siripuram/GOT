// Complete 3D Geographical River Network, Deltas, Waterfalls & Arched Stone Bridges System
// Renders variable-width flowing river ribbons with animated white-water rapids, estuary deltas,
// multi-pier medieval stone bridges with glowing lanterns, and scrolling animated waterfall cascades.

import * as THREE from 'three'
import { WORLD_RIVERS, WORLD_WATERFALLS, lonLatToXZ } from '../data/knownWorldGeography'
import { sampleKnownWorldTerrain, sampleSurfaceY } from './heightmapGenerator'
import { createFlowFieldTexture } from './realism/water/flowField'
import { createFlowWaterMaterial } from './realism/water/flowWaterMaterial'
import { createWaterfallMistSystem } from './realism/particles/mistSystem'
import { applyPcssToMaterial } from './realism/shadows/pcssChunk'

function createRiverWaterTexture() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 64
  const ctx = c.getContext('2d')
  const grad = ctx.createLinearGradient(0, 0, 0, 64)
  grad.addColorStop(0, '#0a2233')
  grad.addColorStop(0.2, '#174868')
  grad.addColorStop(0.5, '#2b6f94')
  grad.addColorStop(0.8, '#174868')
  grad.addColorStop(1, '#0a2233')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 64)

  // Animated bright river currents & white-water rapids streaks
  for (let i = 0; i < 64; i++) {
    const x = (i * 23) % 256
    const y = 7 + ((i * 17) % 50)
    const w = 14 + (i % 4) * 8
    ctx.fillStyle =
      i % 5 === 0
        ? 'rgba(225, 246, 255, 0.56)'
        : i % 2 === 0
          ? 'rgba(182, 228, 250, 0.36)'
          : 'rgba(128, 196, 232, 0.24)'
    ctx.fillRect(x, y, w, i % 5 === 0 ? 2.5 : 1.8)
  }

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  return tex
}

function createWaterfallTexture() {
  const c = document.createElement('canvas')
  c.width = 64
  c.height = 128
  const ctx = c.getContext('2d')
  const grad = ctx.createLinearGradient(0, 0, 0, 128)
  grad.addColorStop(0, '#eef8ff')
  grad.addColorStop(0.5, '#b6dff7')
  grad.addColorStop(1, '#ffffff')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 64, 128)
  for (let i = 0; i < 36; i++) {
    const x = (i * 11) % 64
    const y = (i * 19) % 128
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)'
    ctx.fillRect(x, y, 4, 24)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  return tex
}

function buildRiverRibbonGeometry(river, dispScale = 1.0) {
  const ctrl = river.path.map(([lon, lat]) => {
    const xz = lonLatToXZ(lon, lat)
    const yNorm = sampleSurfaceY(lat, lon, 1.0)
    const y = Math.max(0.15, (yNorm <= 0.051 ? 0.05 : yNorm * dispScale) + 0.085)
    return new THREE.Vector3(xz.x, y, xz.z)
  })
  const ctrlNorm = river.path.map(([lon, lat]) => {
    const xz = lonLatToXZ(lon, lat)
    const yNorm = sampleSurfaceY(lat, lon, 1.0)
    return new THREE.Vector3(xz.x, yNorm, xz.z)
  })
  const curve = new THREE.CatmullRomCurve3(ctrl)
  const curveNorm = new THREE.CatmullRomCurve3(ctrlNorm)
  const steps = Math.max(30, river.path.length * 12)
  const pts = curve.getPoints(steps)
  const normPts = curveNorm.getPoints(steps)

  const positions = []
  const yNorms = []
  const uvs = []
  const indices = []

  const isDeltaRiver =
    river.id === 'rhoyne' || river.id === 'mander' || river.id === 'trident-green' || river.id === 'greenblood'

  for (let i = 0; i < pts.length; i++) {
    const t = i / (pts.length - 1)
    const p = pts[i]
    const yn = normPts[i].y
    const prev = pts[Math.max(0, i - 1)]
    const next = pts[Math.min(pts.length - 1, i + 1)]
    const tangent = next.clone().sub(prev).normalize()
    const right = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize()

    const deltaFlare = isDeltaRiver && t > 0.78 ? 1 + (t - 0.78) * 3.4 : 1
    const halfW = (river.width || 0.42) * (0.48 + t * 1.08) * deltaFlare * 0.5
    const leftPt = p.clone().addScaledVector(right, -halfW)
    const rightPt = p.clone().addScaledVector(right, halfW)

    positions.push(leftPt.x, leftPt.y, leftPt.z, rightPt.x, rightPt.y, rightPt.z)
    yNorms.push(yn, yn)
    uvs.push(t * 10, 0, t * 10, 1)

    if (i < pts.length - 1) {
      const base = i * 2
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  geo.userData.yNorms = new Float32Array(yNorms)
  return geo
}

export function createRiverSystem(worldGroup, realismContext = null, glowRegistry = null) {
  const group = new THREE.Group()
  worldGroup.add(group)

  const rParams = realismContext?.getParams?.() || null
  const waterTex = createRiverWaterTexture()
  const waterfallTex = createWaterfallTexture()

  // RS-08: Build world-space flow field texture + two-phase Valve flow water shader
  let flowFieldObj = null
  let riverMat = null
  if (rParams?.flowWater?.enabled) {
    flowFieldObj = createFlowFieldTexture(
      rParams.flowWater.width,
      rParams.flowWater.height,
      (lat, lon) => sampleKnownWorldTerrain(lat, lon).elevation || 0
    )
    riverMat = createFlowWaterMaterial(flowFieldObj.texture, waterTex, {
      foamOnly: rParams.flowWater.foamOnly,
    })
  } else {
    riverMat = new THREE.MeshPhysicalMaterial({
      map: waterTex,
      roughness: 0.26,
      metalness: 0.14,
      clearcoat: 0.34,
      clearcoatRoughness: 0.24,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    })
  }

  const bridgeMat = new THREE.MeshStandardMaterial({ color: '#7d776d', roughness: 0.88 })
  if (rParams?.shadows?.enabled && rParams.shadows.pcssBlockerSamples > 0) {
    applyPcssToMaterial(bridgeMat, {
      blockerSamples: rParams.shadows.pcssBlockerSamples,
      pcfSamples: rParams.shadows.pcssPcfSamples,
    })
  }

  // RS-11-04: Bridge lanterns emit HDR intensity >= 2.6 at dusk/night via Glow Registry!
  const bridgeLanternMat = new THREE.MeshStandardMaterial({
    color: '#e6a84c',
    emissive: '#ff9e2c',
    emissiveIntensity: 0.72,
    roughness: 0.35,
  })
  glowRegistry?.register('bridge-lanterns', bridgeLanternMat, {
    isLantern: true,
    peakIntensity: 3.1,
    dayFactor: 0.38,
  })

  // RS-09: GPU-animated waterfall spray & soft mist cloud system
  const mistSystem = realismContext
    ? createWaterfallMistSystem({
        worldGroup,
        realismContext,
        sampleSurfaceYFn: sampleSurfaceY,
      })
    : null
  const bridgeDeckGeo = new THREE.BoxGeometry(1.12, 0.16, 0.36)
  const bridgeParapetGeo = new THREE.BoxGeometry(1.12, 0.09, 0.055)
  const bridgePierGeo = new THREE.CylinderGeometry(0.08, 0.11, 0.34, 6)
  const bridgeLanternGeo = new THREE.SphereGeometry(0.036, 6, 5)

  const waterfallMat = new THREE.MeshBasicMaterial({
    map: waterfallTex,
    color: '#bdd9eb',
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    side: THREE.DoubleSide,
  })
  const foamMat = new THREE.MeshBasicMaterial({
    color: '#cce2ef',
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  })

  const riverRibbonsGroup = new THREE.Group()
  const riverGeos = []
  const bridgesGroup = new THREE.Group()
  const bridgeEntries = []
  const waterfallsGroup = new THREE.Group()
  const waterfallPlumes = []
  const waterfallEntries = []
  const waterfallGeos = []
  group.add(riverRibbonsGroup, bridgesGroup, waterfallsGroup)

  // RS-S-01, RS-S-02, RS-S-04: Build all river ribbons, bridges, waterfalls & mist ONCE at init.
  // Never dispose() or allocate geometry inside update()!
  const INITIAL_DISP = 1.0
  for (const river of WORLD_RIVERS) {
    const geo = buildRiverRibbonGeometry(river, INITIAL_DISP)
    riverGeos.push(geo)
    const mesh = new THREE.Mesh(geo, riverMat)
    mesh.receiveShadow = true
    riverRibbonsGroup.add(mesh)

    for (const [bLon, bLat] of river.bridges || []) {
      const xz = lonLatToXZ(bLon, bLat)
      const yNorm = sampleSurfaceY(bLat, bLon, 1.0)
      const y = Math.max(0.26, (yNorm <= 0.051 ? 0.05 : yNorm * INITIAL_DISP) + 0.2)
      const bg = new THREE.Group()
      bg.position.set(xz.x, y, xz.z)

      const deck = new THREE.Mesh(bridgeDeckGeo, bridgeMat)
      deck.castShadow = true
      deck.receiveShadow = true
      const p1 = new THREE.Mesh(bridgeParapetGeo, bridgeMat)
      p1.position.set(0, 0.11, 0.15)
      p1.castShadow = true
      p1.receiveShadow = true
      const p2 = new THREE.Mesh(bridgeParapetGeo, bridgeMat)
      p2.position.set(0, 0.11, -0.15)
      p2.castShadow = true
      p2.receiveShadow = true
      const pierL = new THREE.Mesh(bridgePierGeo, bridgeMat)
      pierL.position.set(-0.34, -0.16, 0)
      const pierR = new THREE.Mesh(bridgePierGeo, bridgeMat)
      pierR.position.set(0.34, -0.16, 0)
      const lantL = new THREE.Mesh(bridgeLanternGeo, bridgeLanternMat)
      lantL.position.set(-0.48, 0.18, 0.15)
      const lantR = new THREE.Mesh(bridgeLanternGeo, bridgeLanternMat)
      lantR.position.set(0.48, 0.18, -0.15)

      bg.add(deck, p1, p2, pierL, pierR, lantL, lantR)
      bridgesGroup.add(bg)
      bridgeEntries.push({ group: bg, yNorm })
    }
  }

  for (const wf of WORLD_WATERFALLS || []) {
    const xz = lonLatToXZ(wf.lon, wf.lat)
    const yNorm = sampleSurfaceY(wf.lat, wf.lon, 1.0)
    const baseY = yNorm <= 0.051 ? 0.05 : yNorm * INITIAL_DISP
    const ribbonGeo = new THREE.PlaneGeometry(0.24, wf.height * 0.85)
    const foamGeo = new THREE.SphereGeometry(0.28, 9, 7)
    waterfallGeos.push(ribbonGeo, foamGeo)

    const ribbonA = new THREE.Mesh(ribbonGeo, waterfallMat)
    ribbonA.position.set(xz.x, baseY + wf.height * 0.42, xz.z)
    const ribbonB = new THREE.Mesh(ribbonGeo, waterfallMat)
    ribbonB.position.set(xz.x, baseY + wf.height * 0.42, xz.z)
    ribbonB.rotation.y = Math.PI * 0.5

    const foam = new THREE.Mesh(foamGeo, foamMat)
    foam.scale.set(1.4, 0.5, 1.4)
    foam.position.set(xz.x, baseY + 0.14, xz.z)
    waterfallsGroup.add(ribbonA, ribbonB, foam)
    waterfallPlumes.push(foam)
    waterfallEntries.push({ ribbonA, ribbonB, foam, yNorm, height: wf.height })
  }

  // Build GPU waterfall mist emitters ONCE at init (never rebuild on zoom!)
  mistSystem?.rebuild(INITIAL_DISP)

  let syncedDisp = INITIAL_DISP
  let lastDisp = INITIAL_DISP
  let pendingSyncDisp = null
  let dispSettleAccum = 0
  let elapsed = 0

  function syncRibbonsInPlace(dispScale) {
    for (let gIdx = 0; gIdx < riverGeos.length; gIdx++) {
      const geo = riverGeos[gIdx]
      const posAttr = geo.attributes.position
      const arr = posAttr.array
      const yNorms = geo.userData.yNorms
      for (let i = 0; i < yNorms.length; i++) {
        const yn = yNorms[i]
        arr[i * 3 + 1] = Math.max(0.15, (yn <= 0.051 ? 0.05 : yn * dispScale) + 0.085)
      }
      posAttr.needsUpdate = true
    }
    riverRibbonsGroup.scale.y = 1.0
    syncedDisp = dispScale
    pendingSyncDisp = null
  }

  function update(dt, dispScale, easedEmergence, reducedMotion, cameraCtx = null) {
    elapsed += dt
    if (!reducedMotion) {
      waterTex.offset.x = (waterTex.offset.x - dt * 0.4) % 1
      waterfallTex.offset.y = (waterfallTex.offset.y + dt * 1.15) % 1
      if (riverMat.uniforms?.uTime) {
        riverMat.uniforms.uTime.value = elapsed
      }
      for (let i = 0; i < waterfallPlumes.length; i++) {
        const pulse = 0.86 + Math.sin(elapsed * 4.8 + i * 1.7) * 0.18
        waterfallPlumes[i].scale.set(1.4 * pulse, 0.5 * pulse, 1.4 * pulse)
      }
    }
    if (riverMat.uniforms?.uSunDir && cameraCtx?.sunPos) {
      riverMat.uniforms.uSunDir.value.copy(cameraCtx.sunPos).normalize()
    }
    if (riverMat.uniforms?.uSunColor && cameraCtx?.sunColor) {
      riverMat.uniforms.uSunColor.value.copy(cameraCtx.sunColor)
    }

    // RS-S-01 / RS-S-02: Smooth transform scaling during zoom; debounced in-place vertex sync 250ms after settle!
    if (Math.abs(dispScale - lastDisp) > 0.002) {
      lastDisp = dispScale
      dispSettleAccum = 0
      pendingSyncDisp = dispScale
      riverRibbonsGroup.scale.y = dispScale / Math.max(0.05, syncedDisp)

      for (let i = 0; i < bridgeEntries.length; i++) {
        const b = bridgeEntries[i]
        b.group.position.y = Math.max(0.26, (b.yNorm <= 0.051 ? 0.05 : b.yNorm * dispScale) + 0.2)
      }
      for (let i = 0; i < waterfallEntries.length; i++) {
        const w = waterfallEntries[i]
        const by = w.yNorm <= 0.051 ? 0.05 : w.yNorm * dispScale
        w.ribbonA.position.y = by + w.height * 0.42
        w.ribbonB.position.y = by + w.height * 0.42
        w.foam.position.y = by + 0.14
      }
    } else if (pendingSyncDisp !== null) {
      dispSettleAccum += dt
      if (dispSettleAccum >= 0.25) {
        syncRibbonsInPlace(pendingSyncDisp)
      }
    }

    if (mistSystem && cameraCtx) {
      mistSystem.update(
        dt,
        cameraCtx.focusX ?? 0,
        cameraCtx.focusZ ?? 0,
        cameraCtx.distance ?? 100,
        cameraCtx.dpr ?? 1,
        dispScale,
        reducedMotion
      )
    }
    bridgesGroup.visible = easedEmergence > 0.28
    waterfallsGroup.visible = easedEmergence > 0.36
  }

  function dispose() {
    mistSystem?.dispose?.()
    flowFieldObj?.texture?.dispose?.()
    for (const g of riverGeos) g.dispose()
    for (const g of waterfallGeos) g.dispose()
    waterTex.dispose()
    waterfallTex.dispose()
    riverMat.dispose()
    bridgeDeckGeo.dispose()
    bridgeParapetGeo.dispose()
    bridgePierGeo.dispose()
    bridgeLanternGeo.dispose()
    bridgeMat.dispose()
    bridgeLanternMat.dispose()
    waterfallMat.dispose()
    foamMat.dispose()
  }

  return {
    count: WORLD_RIVERS.length,
    update,
    dispose,
  }
}
