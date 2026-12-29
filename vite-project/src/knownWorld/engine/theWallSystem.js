// Continuous Terrain-Following 3D Glacial Ice System for The Wall (Westeros Northern Frontier)
// Renders ONE unbroken, naturally curved monumental ice barrier spanning coast-to-coast from
// the Bay of Ice / Gorge (-56.0, 52.75) past Shadow Tower, Nightfort, Castle Black & Eastwatch-by-the-Sea
// to the Bay of Seals (-33.2, 52.52) with zero segment gaps, full terrain-elevation conformity,
// glacial strata & crevices, snow crest, instanced ice buttresses & nocturnal watch-fire braziers,
// and deterministic Historical Time Machine construction/completion/breach lifecycle support.

import * as THREE from 'three'
import { THE_WALL_ROUTE, lonLatToXZ, xzToLonLat } from '../data/knownWorldGeography.js'
import { sampleSurfaceY } from './heightmapGenerator.js'
import { applyPcssToMaterial } from './realism/shadows/pcssChunk.js'

// Pure deterministic spine sampler shared by 3D mesh builder & automated geometry integrity tests
export function sampleWallSpine(segments = 96) {
  const controlPts = THE_WALL_ROUTE.path.map(([lon, lat]) => {
    const xz = lonLatToXZ(lon, lat)
    return new THREE.Vector3(xz.x, 0, xz.z)
  })
  const curve = new THREE.CatmullRomCurve3(controlPts, false, 'centripetal', 0.45)

  const samples = []
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const pt = curve.getPoint(t)
    const tangent = curve.getTangent(t).normalize()
    // Right-hand perpendicular pointing south (into The Gift / Castle Black)
    const normalSouth = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize()
    const geo = xzToLonLat(pt.x, pt.z)
    const rawYNorm = sampleSurfaceY(geo.lat, geo.lon, 1.0)
    samples.push({
      index: i,
      t,
      x: pt.x,
      z: pt.z,
      lat: geo.lat,
      lon: geo.lon,
      tx: tangent.x,
      tz: tangent.z,
      nx: normalSouth.x,
      nz: normalSouth.z,
      yNorm: Math.max(0.08, rawYNorm),
    })
  }

  // Smooth crest baseline gently across neighbors so the 700ft top crown glides naturally over hills
  // without sharp vertical jaggedness while the base skirt always anchors deep below local terrain.
  for (let i = 0; i < samples.length; i++) {
    let sum = 0
    let wSum = 0
    for (let k = -3; k <= 3; k++) {
      const idx = Math.max(0, Math.min(samples.length - 1, i + k))
      const w = 1 - Math.abs(k) / 4
      sum += samples[idx].yNorm * w
      wSum += w
    }
    samples[i].crestYNorm = Math.max(samples[i].yNorm, sum / wSum)
  }

  return samples
}

// Distance squared from any world (x, z) to The Wall centerline (used for terrain/forest clearance)
let _cachedClearanceSpine = null
export function distanceToWallXZ(x, z) {
  if (!_cachedClearanceSpine) {
    _cachedClearanceSpine = sampleWallSpine(48)
  }
  let minSq = Infinity
  for (let i = 0; i < _cachedClearanceSpine.length - 1; i++) {
    const a = _cachedClearanceSpine[i]
    const b = _cachedClearanceSpine[i + 1]
    const dx = b.x - a.x
    const dz = b.z - a.z
    const lenSq = dx * dx + dz * dz
    let u = lenSq > 0 ? ((x - a.x) * dx + (z - a.z) * dz) / lenSq : 0
    u = Math.max(0, Math.min(1, u))
    const cx = a.x + u * dx
    const cz = a.z + u * dz
    const dSq = (x - cx) * (x - cx) + (z - cz) * (z - cz)
    if (dSq < minSq) minSq = dSq
  }
  return Math.sqrt(minSq)
}

function makeContinuousGlacialIceTexture(size = 256) {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  // Vertical ancient glacial ice layering (pale sunlit frost crest -> deep sapphire-blue ancient core)
  const grad = ctx.createLinearGradient(0, 0, 0, size)
  grad.addColorStop(0.0, '#cfe5f2')
  grad.addColorStop(0.28, '#9dc8df')
  grad.addColorStop(0.65, '#6da2c2')
  grad.addColorStop(1.0, '#447494')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  // Horizontal millennia freeze strata bands
  for (let r = 0; r < 18; r++) {
    const y = (r / 18) * size
    ctx.fillStyle = r % 2 === 0 ? 'rgba(224, 242, 252, 0.14)' : 'rgba(26, 58, 82, 0.16)'
    ctx.fillRect(0, y, size, 3 + (r % 4))
  }

  // Vertical glacial ribs, weeping ice streaks & carved fractures
  for (let i = 0; i < 140; i++) {
    const x = (Math.sin(i * 31.7) * 0.5 + 0.5) * size
    const y = (Math.cos(i * 47.3) * 0.5 + 0.5) * size
    ctx.fillStyle = i % 3 === 0 ? 'rgba(232, 246, 255, 0.28)' : 'rgba(30, 64, 92, 0.28)'
    ctx.fillRect(x, y, 2 + (i % 3), 18 + (i % 34))
  }

  ctx.strokeStyle = 'rgba(22, 52, 76, 0.42)'
  ctx.lineWidth = 1.4
  for (let i = 0; i < 28; i++) {
    const sx = (i / 28) * size
    ctx.beginPath()
    ctx.moveTo(sx, 0)
    ctx.lineTo(sx + (i % 2 === 0 ? 7 : -7), size * 0.45)
    ctx.lineTo(sx + (i % 2 === 0 ? -3 : 4), size)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(16, 1)
  return tex
}

function makeSnowCrestTexture(size = 128) {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#cfdde8'
  ctx.fillRect(0, 0, size, size)
  for (let i = 0; i < 180; i++) {
    const x = (Math.sin(i * 23.1) * 0.5 + 0.5) * size
    const y = (Math.cos(i * 41.7) * 0.5 + 0.5) * size
    ctx.fillStyle = i % 2 === 0 ? 'rgba(236, 244, 250, 0.42)' : 'rgba(130, 156, 178, 0.28)'
    ctx.fillRect(x, y, 8 + (i % 14), 2 + (i % 4))
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(18, 1)
  return tex
}

// Builds a single continuous multi-ring trapezoidal ice wall geometry + matching snow crest geometry.
// Every adjacent segment shares exact cross-section ring vertices -> 0.000 structural gap!
export function buildContinuousWallGeometries(samples, opts = {}) {
  const n = samples.length
  const baseHalfW = opts.baseHalfW ?? 0.36
  const topHalfW = opts.topHalfW ?? 0.21
  const wallH = opts.wallH ?? 1.24
  const skirtDepth = opts.skirtDepth ?? 0.65

  // 4 profile vertices per ring for the closed ice cross-section (South-Base, South-Top, North-Top, North-Base)
  // Using dedicated face vertices per strip gives crisp faceted glacial normals on north/south/top faces!
  const facesPerSeg = 3 // south face, north face, top ice shoulder (+ 2 end caps at i=0 & i=n-1)
  const segCount = n - 1
  const totalQuads = segCount * facesPerSeg + 2
  const positions = new Float32Array(totalQuads * 4 * 3)
  const uvs = new Float32Array(totalQuads * 4 * 2)
  const indices = new Uint32Array(totalQuads * 6)

  // Snow crest ribbon covering the top crown (segCount quads)
  const snowPos = new Float32Array(segCount * 4 * 3)
  const snowUv = new Float32Array(segCount * 4 * 2)
  const snowIdx = new Uint32Array(segCount * 6)

  // Metadata per ring so update() can deform Y smoothly in-place without reallocating buffers!
  const ringMeta = new Float32Array(n * 8) // [x, z, nx, nz, yNorm, crestYNorm, southRipple, northRipple]
  for (let i = 0; i < n; i++) {
    const s = samples[i]
    // Subtle natural glacial facade relief (crevices & ice bulges along the 300-mile face)
    const rSouth = Math.sin(s.t * Math.PI * 34) * 0.032 + Math.cos(s.t * Math.PI * 19) * 0.018
    const rNorth = Math.cos(s.t * Math.PI * 30) * 0.038 + Math.sin(s.t * Math.PI * 15) * 0.02
    ringMeta[i * 8 + 0] = s.x
    ringMeta[i * 8 + 1] = s.z
    ringMeta[i * 8 + 2] = s.nx
    ringMeta[i * 8 + 3] = s.nz
    ringMeta[i * 8 + 4] = s.yNorm
    ringMeta[i * 8 + 5] = s.crestYNorm
    ringMeta[i * 8 + 6] = rSouth
    ringMeta[i * 8 + 7] = rNorth
  }

  function writeQuadIdx(arr, qIdx, vStart) {
    const o = qIdx * 6
    arr[o + 0] = vStart + 0
    arr[o + 1] = vStart + 1
    arr[o + 2] = vStart + 2
    arr[o + 3] = vStart + 0
    arr[o + 4] = vStart + 2
    arr[o + 5] = vStart + 3
  }

  for (let i = 0; i < segCount; i++) {
    const u0 = i / segCount
    const u1 = (i + 1) / segCount
    // South face quad (q = i*3 + 0)
    const qS = i * 3 + 0
    writeQuadIdx(indices, qS, qS * 4)
    uvs.set([u0, 1, u1, 1, u1, 0, u0, 0], qS * 8)
    // North face quad (q = i*3 + 1)
    const qN = i * 3 + 1
    writeQuadIdx(indices, qN, qN * 4)
    uvs.set([u1, 1, u0, 1, u0, 0, u1, 0], qN * 8)
    // Top shoulder quad (q = i*3 + 2)
    const qT = i * 3 + 2
    writeQuadIdx(indices, qT, qT * 4)
    uvs.set([u0, 0, u1, 0, u1, 1, u0, 1], qT * 8)

    // Snow crest cap quad
    writeQuadIdx(snowIdx, i, i * 4)
    snowUv.set([u0, 0, u1, 0, u1, 1, u0, 1], i * 8)
  }

  // West & East coastal end caps
  const qWest = segCount * 3
  const qEast = segCount * 3 + 1
  writeQuadIdx(indices, qWest, qWest * 4)
  uvs.set([0, 1, 1, 1, 1, 0, 0, 0], qWest * 8)
  writeQuadIdx(indices, qEast, qEast * 4)
  uvs.set([0, 1, 1, 1, 1, 0, 0, 0], qEast * 8)

  const iceGeo = new THREE.BufferGeometry()
  iceGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  iceGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
  iceGeo.setIndex(new THREE.BufferAttribute(indices, 1))

  const snowGeo = new THREE.BufferGeometry()
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3))
  snowGeo.setAttribute('uv', new THREE.BufferAttribute(snowUv, 2))
  snowGeo.setIndex(new THREE.BufferAttribute(snowIdx, 1))

  // Deterministic in-place height/construction/breach updater (zero allocations!)
  function syncVertices(dispScale = 1.0, constructProgress = 1.0, eastwatchBreached = false, heightScale = 1.0) {
    const pos = iceGeo.attributes.position.array
    const sPos = snowGeo.attributes.position.array

    // Compute per-ring bottom & top Y heights cleanly
    const baseYs = new Float32Array(n)
    const topYs = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1)
      const yNorm = ringMeta[i * 8 + 4]
      const cNorm = ringMeta[i * 8 + 5]
      const groundY = Math.max(0.06, yNorm * dispScale)
      const crestBaseY = Math.max(groundY, cNorm * dispScale)

      // Progressive construction wave (spreads from central/western foundations across the full span)
      let localHScale = 1.0
      if (constructProgress < 0.999) {
        const wave = THREE.MathUtils.clamp((constructProgress * 1.35 - Math.abs(t - 0.45) * 0.65) / 0.55, 0, 1)
        localHScale = wave * wave * (3 - 2 * wave)
      }

      // TV Canon 304 AC breach localized specifically at Eastwatch-by-the-Sea (t in 0.87..0.98)
      if (eastwatchBreached && t >= 0.85 && t <= 0.99) {
        const breachCenter = 0.93
        const d = Math.abs(t - breachCenter) / 0.065
        if (d < 1.0) {
          // Jagged shattered ice crater at Eastwatch while the rest of the Wall stands continuous
          const shatter = Math.max(0.06, d * d * (0.72 + Math.sin(i * 4.7) * 0.16))
          localHScale *= shatter
        }
      }

      // Slight natural crown taper right at the coastal sea-cliffs so ends hug cliffs organically
      const coastTaper = t < 0.03 ? 0.84 + (t / 0.03) * 0.16 : t > 0.97 ? 0.84 + ((1 - t) / 0.03) * 0.16 : 1.0
      const crestRipple = Math.sin(t * Math.PI * 22) * 0.035 + Math.cos(t * Math.PI * 9) * 0.025
      const effWallH = (wallH * coastTaper + crestRipple) * localHScale * heightScale

      baseYs[i] = groundY - skirtDepth
      topYs[i] = localHScale <= 0.01 ? groundY - skirtDepth + 0.01 : crestBaseY + effWallH
    }

    const writeV = (arr, vIdx, x, y, z) => {
      arr[vIdx * 3 + 0] = x
      arr[vIdx * 3 + 1] = y
      arr[vIdx * 3 + 2] = z
    }

    for (let i = 0; i < segCount; i++) {
      const i0 = i
      const i1 = i + 1
      const x0 = ringMeta[i0 * 8 + 0], z0 = ringMeta[i0 * 8 + 1], nx0 = ringMeta[i0 * 8 + 2], nz0 = ringMeta[i0 * 8 + 3]
      const rs0 = ringMeta[i0 * 8 + 6], rn0 = ringMeta[i0 * 8 + 7]
      const x1 = ringMeta[i1 * 8 + 0], z1 = ringMeta[i1 * 8 + 1], nx1 = ringMeta[i1 * 8 + 2], nz1 = ringMeta[i1 * 8 + 3]
      const rs1 = ringMeta[i1 * 8 + 6], rn1 = ringMeta[i1 * 8 + 7]

      const b0 = baseYs[i0], t0 = topYs[i0]
      const b1 = baseYs[i1], t1 = topYs[i1]

      const sbW0 = baseHalfW + rs0, stW0 = topHalfW + rs0 * 0.55
      const nbW0 = baseHalfW + rn0, ntW0 = topHalfW + rn0 * 0.55
      const sbW1 = baseHalfW + rs1, stW1 = topHalfW + rs1 * 0.55
      const nbW1 = baseHalfW + rn1, ntW1 = topHalfW + rn1 * 0.55

      // South face (+normalSouth)
      const vs = (i * 3 + 0) * 4
      writeV(pos, vs + 0, x0 + nx0 * sbW0, b0, z0 + nz0 * sbW0)
      writeV(pos, vs + 1, x1 + nx1 * sbW1, b1, z1 + nz1 * sbW1)
      writeV(pos, vs + 2, x1 + nx1 * stW1, t1, z1 + nz1 * stW1)
      writeV(pos, vs + 3, x0 + nx0 * stW0, t0, z0 + nz0 * stW0)

      // North face (-normalSouth)
      const vn = (i * 3 + 1) * 4
      writeV(pos, vn + 0, x1 - nx1 * nbW1, b1, z1 - nz1 * nbW1)
      writeV(pos, vn + 1, x0 - nx0 * nbW0, b0, z0 - nz0 * nbW0)
      writeV(pos, vn + 2, x0 - nx0 * ntW0, t0, z0 - nz0 * ntW0)
      writeV(pos, vn + 3, x1 - nx1 * ntW1, t1, z1 - nz1 * ntW1)

      // Top ice shoulder
      const vt = (i * 3 + 2) * 4
      writeV(pos, vt + 0, x0 + nx0 * stW0, t0, z0 + nz0 * stW0)
      writeV(pos, vt + 1, x1 + nx1 * stW1, t1, z1 + nz1 * stW1)
      writeV(pos, vt + 2, x1 - nx1 * ntW1, t1, z1 - nz1 * ntW1)
      writeV(pos, vt + 3, x0 - nx0 * ntW0, t0, z0 - nz0 * ntW0)

      // Snow crest ribbon sitting cleanly 0.035u proud of top ice shoulder with soft snow overhang
      const vsn = i * 4
      const snS0 = stW0 * 1.09, snN0 = ntW0 * 1.09
      const snS1 = stW1 * 1.09, snN1 = ntW1 * 1.09
      writeV(sPos, vsn + 0, x0 + nx0 * snS0, t0 + 0.032, z0 + nz0 * snS0)
      writeV(sPos, vsn + 1, x1 + nx1 * snS1, t1 + 0.032, z1 + nz1 * snS1)
      writeV(sPos, vsn + 2, x1 - nx1 * snN1, t1 + 0.032, z1 - nz1 * snN1)
      writeV(sPos, vsn + 3, x0 - nx0 * snN0, t0 + 0.032, z0 - nz0 * snN0)
    }

    // West end cap (i = 0)
    const vw = (segCount * 3) * 4
    const wx = ringMeta[0], wz = ringMeta[1], wnx = ringMeta[2], wnz = ringMeta[3]
    writeV(pos, vw + 0, wx - wnx * baseHalfW, baseYs[0], wz - wnz * baseHalfW)
    writeV(pos, vw + 1, wx + wnx * baseHalfW, baseYs[0], wz + wnz * baseHalfW)
    writeV(pos, vw + 2, wx + wnx * topHalfW, topYs[0], wz + wnz * topHalfW)
    writeV(pos, vw + 3, wx - wnx * topHalfW, topYs[0], wz - wnz * topHalfW)

    // East end cap (i = n - 1)
    const e = n - 1
    const ve = (segCount * 3 + 1) * 4
    const ex = ringMeta[e * 8 + 0], ez = ringMeta[e * 8 + 1], enx = ringMeta[e * 8 + 2], enz = ringMeta[e * 8 + 3]
    writeV(pos, ve + 0, ex + enx * baseHalfW, baseYs[e], ez + enz * baseHalfW)
    writeV(pos, ve + 1, ex - enx * baseHalfW, baseYs[e], ez - enz * baseHalfW)
    writeV(pos, ve + 2, ex - enx * topHalfW, topYs[e], ez - enz * topHalfW)
    writeV(pos, ve + 3, ex + enx * topHalfW, topYs[e], ez + enz * topHalfW)

    iceGeo.attributes.position.needsUpdate = true
    iceGeo.computeVertexNormals()
    iceGeo.computeBoundingSphere()

    snowGeo.attributes.position.needsUpdate = true
    snowGeo.computeVertexNormals()
    snowGeo.computeBoundingSphere()

    return { baseYs, topYs }
  }

  syncVertices(1.0, 1.0, false)

  return { iceGeo, snowGeo, syncVertices }
}

export function createContinuousWallSystem(worldGroup, quality = 'high', realismContext = null, glowRegistry = null) {
  const disposables = []
  const wallGroup = new THREE.Group()
  wallGroup.name = 'continuous-the-wall'
  worldGroup.add(wallGroup)

  const segments = quality === 'low' ? 64 : quality === 'medium' ? 80 : 96
  const samples = sampleWallSpine(segments)
  const { iceGeo, snowGeo, syncVertices } = buildContinuousWallGeometries(samples, {
    baseHalfW: 0.36,
    topHalfW: 0.21,
    wallH: 1.24,
    skirtDepth: 0.65,
  })
  disposables.push(iceGeo, snowGeo)

  const iceTex = makeContinuousGlacialIceTexture(quality === 'low' ? 128 : 256)
  const snowTex = makeSnowCrestTexture(128)
  if (iceTex) disposables.push(iceTex)
  if (snowTex) disposables.push(snowTex)

  const iceMat = new THREE.MeshPhysicalMaterial({
    map: iceTex,
    bumpMap: iceTex,
    bumpScale: 0.08,
    color: '#bcdced',
    roughness: 0.34,
    metalness: 0.05,
    clearcoat: 0.65,
    clearcoatRoughness: 0.18,
    transmission: 0.1,
    transparent: false,
  })

  const snowMat = new THREE.MeshStandardMaterial({
    map: snowTex,
    bumpMap: snowTex,
    bumpScale: 0.045,
    color: '#dce7ef',
    roughness: 0.9,
    metalness: 0.01,
  })

  const rParams = realismContext?.getParams?.() || null
  if (rParams?.shadows?.enabled && rParams.shadows.pcssBlockerSamples > 0) {
    const pcssOpts = {
      blockerSamples: rParams.shadows.pcssBlockerSamples,
      pcfSamples: rParams.shadows.pcssPcfSamples,
    }
    applyPcssToMaterial(iceMat, pcssOpts)
    applyPcssToMaterial(snowMat, pcssOpts)
  }
  disposables.push(iceMat, snowMat)

  const iceMesh = new THREE.Mesh(iceGeo, iceMat)
  iceMesh.castShadow = true
  iceMesh.receiveShadow = true
  // Never frustum-cull a single continuous continental monument so sections never pop in/out!
  iceMesh.frustumCulled = false

  const snowMesh = new THREE.Mesh(snowGeo, snowMat)
  snowMesh.castShadow = false
  snowMesh.receiveShadow = true
  snowMesh.frustumCulled = false

  wallGroup.add(iceMesh, snowMesh)

  // Instanced Glacial Ice Buttresses & Southern Watch Spur Bastions along the continuous Wall
  // Skip immediate castle courtyards (Nightfort t~0.474, Castle Black t~0.614, Eastwatch t~0.955)
  // so castle elevators, switchback stairs & courtyards meet the Wall face cleanly without overlap.
  const buttressIndices = []
  const buttressStep = Math.max(3, Math.floor(samples.length / 22))
  for (let i = 2; i < samples.length - 2; i += buttressStep) {
    const t = i / (samples.length - 1)
    if (Math.abs(t - 0.474) < 0.036 || Math.abs(t - 0.614) < 0.048 || Math.abs(t - 0.955) < 0.048) {
      continue
    }
    buttressIndices.push(i)
  }
  // Tapered faceted glacial ice ribs tucked flush into the southern ice wall face
  const buttressGeo = new THREE.CylinderGeometry(0.11, 0.24, 1.18, 5)
  const buttressMesh = new THREE.InstancedMesh(buttressGeo, iceMat, buttressIndices.length)
  buttressMesh.castShadow = quality !== 'low'
  buttressMesh.receiveShadow = true
  buttressMesh.frustumCulled = false
  wallGroup.add(buttressMesh)
  disposables.push(buttressGeo)

  // Instanced Nocturnal Watch-Fire Braziers along the 700ft top ice parapet (glow via HDR Bloom!)
  const brazierGeo = new THREE.SphereGeometry(0.055, 6, 5)
  const brazierMat = new THREE.MeshBasicMaterial({
    color: '#ff9d3b',
    toneMapped: false,
  })
  glowRegistry?.register?.('wall-parapet-braziers', brazierMat, {
    isLantern: true,
    peakIntensity: 2.8,
    dayFactor: 0.35,
  })
  const brazierMesh = new THREE.InstancedMesh(brazierGeo, brazierMat, buttressIndices.length)
  brazierMesh.frustumCulled = false
  wallGroup.add(brazierMesh)
  disposables.push(brazierGeo, brazierMat)

  // Dark arched ice tunnel gates at Castle Black (t ~ 0.61) & Eastwatch (t ~ 0.955)
  const gateIndices = [
    Math.round(0.614 * (samples.length - 1)),
    Math.round(0.955 * (samples.length - 1)),
  ]
  const gateGeo = new THREE.BoxGeometry(0.22, 0.28, 0.14)
  const gateMat = new THREE.MeshStandardMaterial({ color: '#141920', roughness: 0.72, metalness: 0.2 })
  const gateMesh = new THREE.InstancedMesh(gateGeo, gateMat, gateIndices.length)
  gateMesh.frustumCulled = false
  wallGroup.add(gateMesh)
  disposables.push(gateGeo, gateMat)

  const dummy = new THREE.Object3D()
  let lastDisp = -1
  let lastProgress = -1
  let lastHeightScale = -1
  let lastBreached = null
  let lastVisible = true
  let wallMaskState = null // null = Original Exploration Map (always continuous & intact!)

  function setHistoricalWallState(wallEntry = null, eastwatchEntry = null) {
    if (!wallEntry) {
      wallMaskState = null
      return
    }
    const visible = Boolean(wallEntry.visible)
    const progress = wallEntry.state === 'UNDER_CONSTRUCTION' || wallEntry.state === 'FOUNDATION'
      ? Math.max(0.08, wallEntry.constructionProgress ?? 0.5)
      : visible
        ? 1.0
        : 0.0
    const breached = Boolean(
      wallEntry.state === 'DAMAGED' ||
        wallEntry.state === 'DESTROYED' ||
        eastwatchEntry?.state === 'DESTROYED' ||
        eastwatchEntry?.state === 'RUINED'
    )
    wallMaskState = { visible, progress, breached }
  }

  function update(dispScale, easedEmergence = 1.0) {
    const visible = wallMaskState ? wallMaskState.visible : true
    wallGroup.visible = visible
    if (!visible) {
      lastVisible = false
      return
    }

    const progress = wallMaskState ? wallMaskState.progress : 1.0
    const breached = wallMaskState ? wallMaskState.breached : false
    // Ensure Wall stays visually monumental & 100% uniform coast-to-coast at all zoom levels
    const heightScale = 0.78 + 0.22 * easedEmergence

    const needsSync =
      !lastVisible ||
      Math.abs(dispScale - lastDisp) > 0.035 ||
      Math.abs(progress - lastProgress) > 0.012 ||
      Math.abs(heightScale - lastHeightScale) > 0.015 ||
      breached !== lastBreached

    if (!needsSync) return

    lastVisible = true
    lastDisp = dispScale
    lastProgress = progress
    lastHeightScale = heightScale
    lastBreached = breached

    const { baseYs, topYs } = syncVertices(dispScale, progress, breached, heightScale)

    for (let k = 0; k < buttressIndices.length; k++) {
      const idx = buttressIndices[k]
      const s = samples[idx]
      const bY = baseYs[idx]
      const tY = topYs[idx]
      const h = Math.max(0.02, tY - bY)
      const yaw = Math.atan2(-s.tz, s.tx)

      // Tapered glacial buttress anchored flush into southern ice face
      dummy.position.set(s.x + s.nx * 0.27, bY + h * 0.48, s.z + s.nz * 0.27)
      dummy.rotation.set(0, yaw, 0)
      dummy.scale.set(1, h / 1.22, 0.85)
      dummy.updateMatrix()
      buttressMesh.setMatrixAt(k, dummy.matrix)

      // Watch-fire brazier perched atop the snow crest (hidden if collapsed/unbuilt at this section)
      const intact = h > 0.48
      dummy.position.set(s.x + s.nx * 0.14, tY + 0.085, s.z + s.nz * 0.14)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.setScalar(intact ? 1 : 0.001)
      dummy.updateMatrix()
      brazierMesh.setMatrixAt(k, dummy.matrix)
    }
    buttressMesh.instanceMatrix.needsUpdate = true
    brazierMesh.instanceMatrix.needsUpdate = true

    for (let k = 0; k < gateIndices.length; k++) {
      const idx = gateIndices[k]
      const s = samples[idx]
      const groundY = Math.max(0.06, s.yNorm * dispScale)
      const h = Math.max(0.02, topYs[idx] - baseYs[idx])
      const yaw = Math.atan2(-s.tz, s.tx)
      const intact = h > 0.5
      dummy.position.set(s.x + s.nx * 0.36, groundY + 0.12, s.z + s.nz * 0.36)
      dummy.rotation.set(0, yaw, 0)
      dummy.scale.setScalar(intact ? 1 : 0.001)
      dummy.updateMatrix()
      gateMesh.setMatrixAt(k, dummy.matrix)
    }
    gateMesh.instanceMatrix.needsUpdate = true
  }

  update(1.0, 1.0)

  function dispose() {
    worldGroup.remove(wallGroup)
    for (const d of disposables) d.dispose?.()
  }

  return {
    wallGroup,
    samples,
    iceMesh,
    snowMesh,
    setHistoricalWallState,
    update,
    dispose,
  }
}
