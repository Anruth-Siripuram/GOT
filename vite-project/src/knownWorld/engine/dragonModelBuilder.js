// Cinema-Grade Procedural Multi-Species Articulated 3D Dragon Builder
// Shared by Historical Time Machine (dragonFlightController.js) AND Ambient Known World (creaturesAndEntities.js).
// Replaces flat cone/box placeholders with full reptilian anatomy:
// - Species-specific silhouettes, proportions, horn crowns, neck length & multi-tone scale palettes
//   (Balerion, Vhagar with dewlap, serpentine Caraxes with hind-leg fins, Drogon, Rhaegal, Viserion/Wight, Meleys, Sunfyre, Syrax)
// - Sculpted lofted anatomical torso with ventral belly scutes & curved dorsal spine blades
// - 2-segment sinuous articulated neck + sculpted reptilian skull, glowing eyes, nostrils, curved horns,
//   upper/lower fangs & hinged lower jaw (`jawPivot`) that opens wide during fire/ice breath
// - Four functional limbs: articulated clawed rear legs (tuck/extend during flight/dive/hover) + wing-wrist thumb talons
// - True bat-like 2-segment articulated wings with humerus/forearm spars, 4 curved radiating finger bones,
//   and 3D cambered, scalloped veined leather membranes (procedural scale & wing-vein PBR normal/albedo maps!)
// - 3-segment articulated whip-tail (`tailPivot` -> `tailMidPivot` -> `tailTipPivot`) with sculpted tail spade
// - Layered volumetric plasma + roaring outer flame breath rig

import * as THREE from 'three'
import { createTaperedTubeGeometry } from './architecture/vaesDothrakSculpture.js'

const _dragonTextureCache = new Map()

// Procedural overlapping reptilian dragon scales Albedo + Normal map (Node-safe!)
function getDragonScaleMaps(baseHex, bellyHex = '#3a2d24', isWight = false) {
  const key = `scale|${baseHex}|${bellyHex}|${isWight ? 1 : 0}`
  if (_dragonTextureCache.has(key)) return _dragonTextureCache.get(key)
  if (typeof document === 'undefined') return { map: null, normalMap: null }

  const size = 256
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d')

  const base = new THREE.Color(baseHex)
  const br = Math.round(base.r * 255)
  const bg = Math.round(base.g * 255)
  const bb = Math.round(base.b * 255)

  // Deep interstitial dark hide between overlapping armored scales
  ctx.fillStyle = `rgb(${Math.max(6, Math.round(br * 0.34))},${Math.max(6, Math.round(bg * 0.34))},${Math.max(6, Math.round(bb * 0.34))})`
  ctx.fillRect(0, 0, size, size)

  const hCanvas = document.createElement('canvas')
  hCanvas.width = size
  hCanvas.height = size
  const hCtx = hCanvas.getContext('2d')
  hCtx.fillStyle = '#202020'
  hCtx.fillRect(0, 0, size, size)

  const rows = 18
  const cols = 14
  const rowH = size / rows
  const colW = size / cols

  for (let r = -1; r <= rows; r++) {
    const xOff = (r % 2) * (colW * 0.5)
    for (let k = -1; k <= cols; k++) {
      const cx = k * colW + xOff + colW * 0.5
      const cy = r * rowH + rowH * 0.5
      const seed = Math.sin((r * 41 + k * 19) * 12.9898) * 43758.5453
      const frac = seed - Math.floor(seed)
      const shade = (frac - 0.5) * 34
      const sr = Math.max(8, Math.min(248, Math.round(br + shade)))
      const sg = Math.max(8, Math.min(248, Math.round(bg + shade)))
      const sb = Math.max(8, Math.min(248, Math.round(bb + shade)))

      // Overlapping pointed diamond/shield dragon scale
      ctx.beginPath()
      ctx.moveTo(cx, cy - rowH * 0.62)
      ctx.quadraticCurveTo(cx + colW * 0.54, cy - rowH * 0.1, cx + colW * 0.44, cy + rowH * 0.38)
      ctx.lineTo(cx, cy + rowH * 0.66)
      ctx.lineTo(cx - colW * 0.44, cy + rowH * 0.38)
      ctx.quadraticCurveTo(cx - colW * 0.54, cy - rowH * 0.1, cx, cy - rowH * 0.62)
      ctx.closePath()
      ctx.fillStyle = `rgb(${sr},${sg},${sb})`
      ctx.fill()
      ctx.strokeStyle = isWight ? 'rgba(130, 200, 240, 0.25)' : 'rgba(8, 6, 6, 0.55)'
      ctx.lineWidth = 1.4
      ctx.stroke()

      // Raised central keel highlight on each scale
      ctx.strokeStyle = `rgba(${Math.min(255, sr + 48)},${Math.min(255, sg + 45)},${Math.min(255, sb + 40)},0.32)`
      ctx.lineWidth = 1.1
      ctx.beginPath()
      ctx.moveTo(cx, cy - rowH * 0.38)
      ctx.lineTo(cx, cy + rowH * 0.48)
      ctx.stroke()

      // Height map for crisp scale bevel normal map
      const hGrad = hCtx.createRadialGradient(cx, cy - rowH * 0.1, 1, cx, cy, colW * 0.55)
      hGrad.addColorStop(0, '#f2f2f2')
      hGrad.addColorStop(0.65, '#9a9a9a')
      hGrad.addColorStop(1, '#222222')
      hCtx.fillStyle = hGrad
      hCtx.beginPath()
      hCtx.ellipse(cx, cy, colW * 0.44, rowH * 0.56, 0, 0, Math.PI * 2)
      hCtx.fill()
    }
  }

  // Convert height canvas -> directional tangent-space normal map
  const srcD = hCtx.getImageData(0, 0, size, size).data
  const nCanvas = document.createElement('canvas')
  nCanvas.width = size
  nCanvas.height = size
  const nCtx = nCanvas.getContext('2d')
  const nImg = nCtx.createImageData(size, size)
  const dst = nImg.data
  const lum = (x, y) => srcD[(((y + size) % size) * size + ((x + size) % size)) * 4] / 255
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (lum(x - 1, y) - lum(x + 1, y)) * 3.4
      const dy = (lum(x, y - 1) - lum(x, y + 1)) * 3.4
      const inv = 1 / Math.hypot(dx, dy, 1)
      const o = (y * size + x) * 4
      dst[o] = Math.round((dx * inv * 0.5 + 0.5) * 255)
      dst[o + 1] = Math.round((dy * inv * 0.5 + 0.5) * 255)
      dst[o + 2] = Math.round((inv * 0.5 + 0.5) * 255)
      dst[o + 3] = 255
    }
  }
  nCtx.putImageData(nImg, 0, 0)

  const map = new THREE.CanvasTexture(c)
  map.colorSpace = THREE.SRGBColorSpace
  map.wrapS = THREE.RepeatWrapping
  map.wrapT = THREE.RepeatWrapping
  map.repeat.set(3, 3)

  const normalMap = new THREE.CanvasTexture(nCanvas)
  normalMap.colorSpace = THREE.NoColorSpace
  normalMap.wrapS = THREE.RepeatWrapping
  normalMap.wrapT = THREE.RepeatWrapping
  normalMap.repeat.set(3, 3)

  const out = { map, normalMap }
  _dragonTextureCache.set(key, out)
  return out
}

// Procedural veined leathery bat-wing membrane texture + bump/normal relief
function getDragonWingMaps(wingHex, bodyHex, isWight = false) {
  const key = `wing|${wingHex}|${bodyHex}|${isWight ? 1 : 0}`
  if (_dragonTextureCache.has(key)) return _dragonTextureCache.get(key)
  if (typeof document === 'undefined') return { map: null }

  const size = 256
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d')

  const base = new THREE.Color(wingHex)
  const dark = new THREE.Color(bodyHex)
  const grad = ctx.createLinearGradient(0, 0, size, size)
  grad.addColorStop(0, `#${dark.getHexString()}`)
  grad.addColorStop(0.35, `#${base.getHexString()}`)
  grad.addColorStop(0.85, `#${base.clone().lerp(dark, 0.35).getHexString()}`)
  grad.addColorStop(1, `#${dark.clone().multiplyScalar(0.65).getHexString()}`)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  // Leathery skin creases & translucent membrane veins
  for (let i = 0; i < 42; i++) {
    const y0 = (i / 42) * size
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(18, 10, 10, 0.28)' : isWight ? 'rgba(140, 210, 255, 0.16)' : 'rgba(220, 120, 75, 0.14)'
    ctx.lineWidth = i % 4 === 0 ? 1.8 : 1.0
    ctx.beginPath()
    ctx.moveTo(0, y0)
    ctx.quadraticCurveTo(size * 0.48, y0 + Math.sin(i * 1.9) * 18, size, y0 + Math.cos(i * 1.3) * 14)
    ctx.stroke()
  }
  for (let i = 0; i < 120; i++) {
    const px = (Math.sin(i * 53.7) * 0.5 + 0.5) * size
    const py = (Math.cos(i * 37.1) * 0.5 + 0.5) * size
    ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.12)' : 'rgba(255,220,180,0.06)'
    ctx.fillRect(px, py, 5 + (i % 9), 2 + (i % 4))
  }

  const map = new THREE.CanvasTexture(c)
  map.colorSpace = THREE.SRGBColorSpace
  map.wrapS = THREE.RepeatWrapping
  map.wrapT = THREE.RepeatWrapping
  const out = { map }
  _dragonTextureCache.set(key, out)
  return out
}

// Canon Multi-Species Dragon Archetype Resolver — gives each named dragon unmistakable silhouette & color!
export function resolveDragonSpeciesProfile(cfg = {}) {
  const name = String(cfg.name || cfg.label || '').toLowerCase()
  const breathHex = String(cfg.breathColor || '#ff6b1a').toLowerCase()
  const isIceWight = /38bdf8|60a5fa|7dd3fc|0ea5e9|93c5fd|ice/i.test(breathHex)

  if (name.includes('balerion')) {
    return {
      species: 'balerion',
      sizeMul: 1.36,
      neckLen: 1.08,
      tailLen: 1.18,
      wingSpan: 1.24,
      torsoBulk: 1.24,
      hornStyle: 'ram-swept',
      hasDewlap: false,
      hasLegFins: false,
      bodyColor: cfg.bodyColor || '#151418',
      bellyColor: '#2c2220',
      wingColor: cfg.wingColor || '#381515',
      hornColor: '#1b191d',
      eyeColor: '#ff521a',
      isWight: false,
    }
  }
  if (name.includes('vhagar')) {
    return {
      species: 'vhagar',
      sizeMul: 1.32,
      neckLen: 1.04,
      tailLen: 1.12,
      wingSpan: 1.22,
      torsoBulk: 1.28,
      hornStyle: 'ancient-gnarled',
      hasDewlap: true, // Iconic hoary pendulous throat gullet!
      hasLegFins: false,
      bodyColor: cfg.bodyColor || '#48593c',
      bellyColor: '#6d694b',
      wingColor: cfg.wingColor || '#364632',
      hornColor: '#564d3c',
      eyeColor: '#e6b83a',
      isWight: false,
    }
  }
  if (name.includes('caraxes')) {
    return {
      species: 'caraxes',
      sizeMul: 1.06,
      neckLen: 1.48, // Unmistakable long serpentine Blood Wyrm neck!
      tailLen: 1.34,
      wingSpan: 1.1,
      torsoBulk: 0.86,
      hornStyle: 'swept-long',
      hasDewlap: false,
      hasLegFins: true, // Iconic Blood Wyrm hind-leg wing-fins!
      bodyColor: cfg.bodyColor || '#7d1717',
      bellyColor: '#4c1414',
      wingColor: cfg.wingColor || '#5e1114',
      hornColor: '#2a1212',
      eyeColor: '#ff8a1e',
      isWight: false,
    }
  }
  if (name.includes('drogon')) {
    return {
      species: 'drogon',
      sizeMul: 1.18,
      neckLen: 1.08,
      tailLen: 1.16,
      wingSpan: 1.16,
      torsoBulk: 1.08,
      hornStyle: 'predator-curved',
      hasDewlap: false,
      hasLegFins: false,
      bodyColor: cfg.bodyColor || '#1b181c',
      bellyColor: '#451818',
      wingColor: cfg.wingColor || '#6e1919',
      hornColor: '#1f1c20',
      eyeColor: '#ff661c',
      isWight: false,
    }
  }
  if (name.includes('viserion')) {
    return {
      species: isIceWight ? 'wight-viserion' : 'viserion',
      sizeMul: 1.05,
      neckLen: 1.1,
      tailLen: 1.12,
      wingSpan: 1.08,
      torsoBulk: 0.98,
      hornStyle: 'royal-crown',
      hasDewlap: false,
      hasLegFins: false,
      bodyColor: isIceWight ? '#7d92a6' : cfg.bodyColor || '#cfc2a2',
      bellyColor: isIceWight ? '#53687c' : '#a88c52',
      wingColor: isIceWight ? '#46617a' : cfg.wingColor || '#b89146',
      hornColor: isIceWight ? '#2c3d4f' : '#967638',
      eyeColor: isIceWight ? '#38d2ff' : '#ffaa2b',
      isWight: isIceWight,
    }
  }
  if (name.includes('rhaegal')) {
    return {
      species: 'rhaegal',
      sizeMul: 1.06,
      neckLen: 1.06,
      tailLen: 1.1,
      wingSpan: 1.08,
      torsoBulk: 1.04,
      hornStyle: 'predator-curved',
      hasDewlap: false,
      hasLegFins: false,
      bodyColor: cfg.bodyColor || '#264f33',
      bellyColor: '#8c6e38',
      wingColor: cfg.wingColor || '#6c5628',
      hornColor: '#4d3c22',
      eyeColor: '#f2a82e',
      isWight: false,
    }
  }
  if (name.includes('meleys')) {
    return {
      species: 'meleys',
      sizeMul: 1.12,
      neckLen: 1.12,
      tailLen: 1.16,
      wingSpan: 1.14,
      torsoBulk: 1.0,
      hornStyle: 'thorny-crown',
      hasDewlap: false,
      hasLegFins: false,
      bodyColor: cfg.bodyColor || '#8c1e22',
      bellyColor: '#9e6244',
      wingColor: cfg.wingColor || '#a8484c',
      hornColor: '#3a221c',
      eyeColor: '#ff9632',
      isWight: false,
    }
  }
  if (name.includes('sunfyre') || name.includes('syrax')) {
    return {
      species: name.includes('sunfyre') ? 'sunfyre' : 'syrax',
      sizeMul: 1.04,
      neckLen: 1.14,
      tailLen: 1.14,
      wingSpan: 1.08,
      torsoBulk: 0.96,
      hornStyle: 'royal-crown',
      hasDewlap: false,
      hasLegFins: false,
      bodyColor: cfg.bodyColor || '#cca03c',
      bellyColor: '#b87644',
      wingColor: cfg.wingColor || '#c98862',
      hornColor: '#755422',
      eyeColor: '#ffd24c',
      isWight: false,
    }
  }

  return {
    species: 'valyrian-dragon',
    sizeMul: 1.12,
    neckLen: 1.08,
    tailLen: 1.12,
    wingSpan: 1.12,
    torsoBulk: 1.05,
    hornStyle: 'predator-curved',
    hasDewlap: false,
    hasLegFins: false,
    bodyColor: cfg.bodyColor || '#232029',
    bellyColor: '#4d372a',
    wingColor: cfg.wingColor || '#6b221e',
    hornColor: '#2d2622',
    eyeColor: isIceWight ? '#38d2ff' : '#ff8a24',
    isWight: isIceWight,
  }
}

// Sculpted 3D Cambered, Scalloped Bat-Wing Membrane spanning between bone anchors (NOT flat 2D ShapeGeometry!)
// `bones`: array of 3D bone curves/rays [{ tip: [x,y,z], base: [x,y,z] }] ordered from leading edge to trailing edge
function createCamberedWingMembrane(fingerRays, camberHeight = 0.085, scallopDepth = 0.14) {
  const positions = []
  const uvs = []
  const indices = []
  const subSpan = 5 // chordwise subdivisions per finger bay
  const subChord = 4 // root-to-tip subdivisions

  let vOffset = 0
  for (let b = 0; b < fingerRays.length - 1; b++) {
    const rayA = fingerRays[b]
    const rayB = fingerRays[b + 1]

    for (let j = 0; j <= subChord; j++) {
      const v = j / subChord // 0 = wrist/root -> 1 = trailing scalloped edge
      for (let i = 0; i <= subSpan; i++) {
        const u = i / subSpan // 0 = finger A -> 1 = finger B
        // Interpolate along finger A and finger B
        const ax = THREE.MathUtils.lerp(rayA.base[0], rayA.tip[0], v)
        const ay = THREE.MathUtils.lerp(rayA.base[1], rayA.tip[1], v)
        const az = THREE.MathUtils.lerp(rayA.base[2], rayA.tip[2], v)

        const bx = THREE.MathUtils.lerp(rayB.base[0], rayB.tip[0], v)
        const by = THREE.MathUtils.lerp(rayB.base[1], rayB.tip[1], v)
        const bz = THREE.MathUtils.lerp(rayB.base[2], rayB.tip[2], v)

        let px = THREE.MathUtils.lerp(ax, bx, u)
        let py = THREE.MathUtils.lerp(ay, by, u)
        let pz = THREE.MathUtils.lerp(az, bz, u)

        // Concave bat-wing trailing scallop curving inward between adjacent finger tips!
        const scallopCurve = Math.sin(u * Math.PI) * Math.pow(v, 1.8) * scallopDepth
        const rootX = THREE.MathUtils.lerp(rayA.base[0], rayB.base[0], u)
        const rootZ = THREE.MathUtils.lerp(rayA.base[2], rayB.base[2], u)
        px = THREE.MathUtils.lerp(px, rootX, scallopCurve)
        pz = THREE.MathUtils.lerp(pz, rootZ, scallopCurve)

        // Aerodynamic upward wing camber (bills softly upward between finger spars!)
        const camber = Math.sin(u * Math.PI) * Math.sin(v * Math.PI * 0.85) * camberHeight
        py += camber

        positions.push(px, py, pz)
        uvs.push((b + u) / (fingerRays.length - 1), v)
      }
    }

    const stride = subSpan + 1
    for (let j = 0; j < subChord; j++) {
      for (let i = 0; i < subSpan; i++) {
        const a = vOffset + j * stride + i
        const b1 = a + 1
        const c = vOffset + (j + 1) * stride + i
        const d = c + 1
        indices.push(a, c, b1, b1, c, d)
      }
    }
    vOffset += (subChord + 1) * (subSpan + 1)
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

// Build one articulated half-wing (humerus + forearm + wrist thumb claw + 4 curved finger phalanges + 3D cambered membrane)
function buildArticulatedWingSide(sideSign, wingSpanMul, mats) {
  const s = sideSign // +1 = left (+X), -1 = right (-X)
  const innerLen = 0.88 * wingSpanMul
  const outerLen = 1.24 * wingSpanMul

  const innerPivot = new THREE.Group()
  // Sculpted muscular humerus & shoulder leading-edge wing spar
  const innerArmGeo = createTaperedTubeGeometry(
    [
      new THREE.Vector3(0, 0.02, 0.06),
      new THREE.Vector3(s * innerLen * 0.45, 0.07, 0.16),
      new THREE.Vector3(s * innerLen, 0.03, 0.08),
    ],
    (t) => 0.072 * (1 - t * 0.34),
    12,
    8
  )
  const innerArm = new THREE.Mesh(innerArmGeo, mats.body)
  innerArm.castShadow = true
  innerPivot.add(innerArm)

  // Inner patagium membrane (between body flank, elbow & wrist)
  const innerRays = [
    { base: [0, 0.02, 0.06], tip: [s * innerLen, 0.03, 0.08] },
    { base: [0, 0.0, -0.14], tip: [s * innerLen * 0.82, -0.02, -0.44] },
    { base: [0, -0.02, -0.46], tip: [s * innerLen * 0.34, -0.04, -0.58] },
  ]
  const innerMemMesh = new THREE.Mesh(createCamberedWingMembrane(innerRays, 0.075, 0.16), mats.wing)
  innerMemMesh.castShadow = true
  innerPivot.add(innerMemMesh)

  // Outer wing wrist pivot (lags behind inner wing during heavy downstroke & folds smoothly during dive!)
  const outerPivot = new THREE.Group()
  outerPivot.position.set(s * innerLen, 0.03, 0.08)
  innerPivot.add(outerPivot)

  // Curved hooked wing-wrist thumb talon!
  const thumbClawGeo = createTaperedTubeGeometry(
    [
      new THREE.Vector3(0, 0.02, 0.03),
      new THREE.Vector3(s * 0.05, 0.09, 0.14),
      new THREE.Vector3(s * 0.07, 0.05, 0.24),
    ],
    (t) => 0.028 * (1 - t * 0.82),
    8,
    6
  )
  outerPivot.add(new THREE.Mesh(thumbClawGeo, mats.horn))

  // 4 radiating curved bat-wing finger phalange bones fanning from wrist across the outer wing!
  const fingerSpecs = [
    [s * outerLen * 1.02, 0.04, 0.28], // Leading primary wingtip finger
    [s * outerLen * 0.86, -0.01, -0.22], // Second finger
    [s * outerLen * 0.56, -0.03, -0.62], // Third finger
    [s * outerLen * 0.18, -0.04, -0.78], // Trailing fourth finger
    [-s * innerLen * 0.18, -0.04, -0.52], // Anchoring trailing root edge
  ]
  const outerRays = fingerSpecs.map((tip) => ({ base: [0, 0.01, 0], tip }))

  for (let f = 0; f < 4; f++) {
    const tip = fingerSpecs[f]
    const mid = [tip[0] * 0.52, tip[1] * 0.5 + 0.05, tip[2] * 0.5 + 0.06]
    const boneGeo = createTaperedTubeGeometry(
      [new THREE.Vector3(0, 0.01, 0), new THREE.Vector3(mid[0], mid[1], mid[2]), new THREE.Vector3(tip[0], tip[1], tip[2])],
      (t) => (f === 0 ? 0.044 : 0.026) * (1 - t * 0.72),
      10,
      6
    )
    const boneMesh = new THREE.Mesh(boneGeo, mats.body)
    boneMesh.castShadow = true
    outerPivot.add(boneMesh)
  }

  // Sculpted 3D cambered, scalloped outer wing membrane spanning all 4 finger bays!
  const outerMemMesh = new THREE.Mesh(createCamberedWingMembrane(outerRays, 0.09, 0.2), mats.wing)
  outerMemMesh.castShadow = true
  outerPivot.add(outerMemMesh)

  return { innerPivot, outerPivot }
}

// Build one articulated muscular rear dragon leg (thigh -> knee -> shin -> ankle -> 3 spread talons)
function buildDragonRearLeg(sideSign, mats, hasLegFins = false) {
  const s = sideSign
  const legPivot = new THREE.Group()

  const legGeo = createTaperedTubeGeometry(
    [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(s * 0.08, -0.18, -0.06), // muscular thigh
      new THREE.Vector3(s * 0.06, -0.34, -0.18), // bent knee/hock
      new THREE.Vector3(s * 0.05, -0.48, -0.06), // shin/ankle
    ],
    (t) => (t < 0.35 ? 0.105 * (1 - t * 0.4) : 0.068 * (1 - (t - 0.35) * 0.65)),
    12,
    8
  )
  legPivot.add(new THREE.Mesh(legGeo, mats.body))

  // 3 spread curved reptilian claws at foot
  for (let c = -1; c <= 1; c++) {
    const claw = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.13, 5), mats.horn)
    claw.position.set(s * 0.05 + c * 0.042, -0.52, -0.01)
    claw.rotation.set(0.95, c * 0.32, 0)
    legPivot.add(claw)
  }

  // Caraxes's iconic Blood Wyrm hind-leg wing-fins!
  if (hasLegFins) {
    const finRays = [
      { base: [s * 0.05, -0.18, -0.06], tip: [s * 0.48, -0.26, -0.22] },
      { base: [s * 0.05, -0.44, -0.12], tip: [s * 0.32, -0.48, -0.44] },
    ]
    legPivot.add(new THREE.Mesh(createCamberedWingMembrane(finRays, 0.03, 0.14), mats.wing))
  }

  return legPivot
}

// Main Cinema-Grade Articulated Multi-Species Dragon Builder!
export function buildAnatomicalDragonRig(cfg = {}) {
  const profile = resolveDragonSpeciesProfile(cfg)
  const root = new THREE.Group()
  const finalScale = (cfg.scale || 1.15) * 0.88 * profile.sizeMul
  root.scale.setScalar(finalScale)
  root.userData.dragonSpecies = profile.species

  const bodyGroup = new THREE.Group()
  root.add(bodyGroup)

  const scaleMaps = getDragonScaleMaps(profile.bodyColor, profile.bellyColor, profile.isWight)
  const wingMaps = getDragonWingMaps(profile.wingColor, profile.bodyColor, profile.isWight)

  const mats = {
    body: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: scaleMaps.map,
      normalMap: scaleMaps.normalMap,
      normalScale: new THREE.Vector2(1.05, 1.05),
      roughness: 0.56,
      metalness: 0.18,
    }),
    belly: new THREE.MeshStandardMaterial({
      color: profile.bellyColor,
      map: scaleMaps.map,
      normalMap: scaleMaps.normalMap,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughness: 0.64,
      metalness: 0.14,
    }),
    wing: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: wingMaps.map,
      roughness: 0.68,
      metalness: 0.06,
      side: THREE.DoubleSide,
    }),
    horn: new THREE.MeshStandardMaterial({
      color: profile.hornColor,
      roughness: 0.42,
      metalness: 0.24,
    }),
    tooth: new THREE.MeshStandardMaterial({
      color: '#dfd5be',
      roughness: 0.32,
      metalness: 0.08,
    }),
    eye: new THREE.MeshBasicMaterial({
      color: profile.eyeColor,
      toneMapped: false,
    }),
  }
  if (!scaleMaps.map) {
    mats.body.color.set(profile.bodyColor)
    mats.wing.color.set(profile.wingColor)
  }

  const bulk = profile.torsoBulk

  // 1. SCULPTED ANATOMICAL TORSO (muscular sternum/chest -> deep ribcage -> lean waist -> pelvis)
  const torsoGeo = createTaperedTubeGeometry(
    [
      new THREE.Vector3(0, -0.02, -0.74), // pelvis
      new THREE.Vector3(0, 0.01, -0.34), // lean waist
      new THREE.Vector3(0, 0.05, 0.06), // deep ribcage
      new THREE.Vector3(0, 0.04, 0.42), // broad pectoral shoulder girdle
      new THREE.Vector3(0, 0.07, 0.64), // neck root
    ],
    (t) => {
      if (t < 0.25) return (0.14 + t * 0.26) * bulk
      if (t < 0.72) return (0.21 + Math.sin(((t - 0.25) / 0.47) * Math.PI) * 0.095) * bulk
      return (0.24 - (t - 0.72) * 0.36) * bulk
    },
    18,
    12,
    0.88
  )
  const torsoMesh = new THREE.Mesh(torsoGeo, mats.body)
  torsoMesh.castShadow = true
  bodyGroup.add(torsoMesh)

  // Overlapping armored ventral belly scutes beneath chest & abdomen
  for (let s = 0; s < 6; s++) {
    const z = -0.42 + s * 0.17
    const r = (0.16 + Math.sin((s / 5) * Math.PI) * 0.08) * bulk
    const scute = new THREE.Mesh(new THREE.BoxGeometry(r * 1.15, 0.065, 0.14), mats.belly)
    scute.position.set(0, -r * 0.72, z)
    bodyGroup.add(scute)
  }

  // Row of swept curved dorsal spine blades along torso back
  for (let d = 0; d < 7; d++) {
    const frac = d / 6
    const z = -0.58 + frac * 1.12
    const spineH = (0.11 + Math.sin(frac * Math.PI) * 0.1) * bulk
    const spine = new THREE.Mesh(new THREE.ConeGeometry(0.032 * bulk, spineH, 4), mats.horn)
    spine.position.set(0, 0.22 * bulk + Math.sin(frac * Math.PI) * 0.06, z)
    spine.rotation.x = -0.52
    bodyGroup.add(spine)
  }

  // 2. TWO-SEGMENT ARTICULATED SINUOUS NECK (`neckPivot` -> `neckMidPivot` -> `headPivot`)
  const nLen = 0.86 * profile.neckLen
  const neckPivot = new THREE.Group()
  neckPivot.position.set(0, 0.08, 0.56)
  bodyGroup.add(neckPivot)

  const neckLowerGeo = createTaperedTubeGeometry(
    [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0.05, nLen * 0.26),
      new THREE.Vector3(0, 0.11, nLen * 0.52),
    ],
    (t) => (0.145 - t * 0.032) * Math.sqrt(bulk),
    12,
    10,
    0.86
  )
  neckPivot.add(new THREE.Mesh(neckLowerGeo, mats.body))

  // Vhagar's signature ancient pendulous throat dewlap / gullet
  if (profile.hasDewlap) {
    const dewlap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), mats.belly)
    dewlap.scale.set(0.75, 0.92, 1.85)
    dewlap.position.set(0, -0.05, nLen * 0.34)
    neckPivot.add(dewlap)
  }

  const neckMidPivot = new THREE.Group()
  neckMidPivot.position.set(0, 0.11, nLen * 0.5)
  neckPivot.add(neckMidPivot)

  const neckUpperGeo = createTaperedTubeGeometry(
    [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0.06, nLen * 0.25),
      new THREE.Vector3(0, 0.08, nLen * 0.5),
    ],
    (t) => (0.112 - t * 0.022) * Math.sqrt(bulk),
    12,
    10,
    0.84
  )
  neckMidPivot.add(new THREE.Mesh(neckUpperGeo, mats.body))

  // Cervical dorsal spines along upper neck
  for (let c = 0; c < 4; c++) {
    const cs = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.11, 4), mats.horn)
    cs.position.set(0, 0.14, (c + 0.5) * (nLen * 0.11))
    cs.rotation.x = -0.58
    neckMidPivot.add(cs)
  }

  // 3. SCULPTED REPTILIAN DRAGON SKULL, HORNS, EYES, FANGS & HINGED ARTICULATED LOWER JAW
  const headPivot = new THREE.Group()
  headPivot.position.set(0, 0.08, nLen * 0.5)
  neckMidPivot.add(headPivot)

  // Sculpted upper cranium & tapered ridged snout
  const skullGeo = createTaperedTubeGeometry(
    [
      new THREE.Vector3(0, 0.02, -0.06), // occipital skull base
      new THREE.Vector3(0, 0.055, 0.1), // cranial dome / brow
      new THREE.Vector3(0, 0.035, 0.32), // upper snout bridge
      new THREE.Vector3(0, 0.02, 0.48), // flared nostril tip
    ],
    (t) => {
      if (t < 0.35) return 0.135 * Math.sqrt(bulk)
      return Math.max(0.048, (0.135 - (t - 0.35) * 0.13) * Math.sqrt(bulk))
    },
    14,
    10,
    0.72
  )
  headPivot.add(new THREE.Mesh(skullGeo, mats.body))

  // Raised armored brow ridges, glowing slit reptilian eyes & nostril flares
  for (const s of [-1, 1]) {
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.034, 0.14), mats.horn)
    brow.position.set(s * 0.095, 0.09, 0.12)
    brow.rotation.set(0.12, s * 0.24, s * -0.25)
    headPivot.add(brow)

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), mats.eye)
    eye.position.set(s * 0.094, 0.062, 0.15)
    eye.scale.set(0.7, 0.82, 1.25)
    headPivot.add(eye)

    const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 5), mats.horn)
    nostril.position.set(s * 0.034, 0.046, 0.44)
    headPivot.add(nostril)

    // Upper fangs along snout edge
    for (let t = 0; t < 3; t++) {
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.052, 4), mats.tooth)
      fang.position.set(s * (0.056 - t * 0.011), -0.015, 0.24 + t * 0.085)
      fang.rotation.x = Math.PI
      headPivot.add(fang)
    }

    // Species-specific sweeping curved horns (`TubeGeometry` organic Bezier arcs!)
    const hornLen = profile.hornStyle === 'ram-swept' ? 0.52 : profile.hornStyle === 'swept-long' ? 0.46 : 0.38
    const hornCurve =
      profile.hornStyle === 'royal-crown'
        ? [
            new THREE.Vector3(s * 0.08, 0.09, 0.02),
            new THREE.Vector3(s * 0.14, 0.24, -0.14),
            new THREE.Vector3(s * 0.16, 0.34, -0.34),
          ]
        : [
            new THREE.Vector3(s * 0.085, 0.09, 0.02),
            new THREE.Vector3(s * 0.18, 0.17, -0.16),
            new THREE.Vector3(s * 0.21, 0.14, -hornLen),
          ]
    const hornGeo = createTaperedTubeGeometry(hornCurve, (t) => 0.036 * (1 - t * 0.82), 10, 7)
    headPivot.add(new THREE.Mesh(hornGeo, mats.horn))

    // Secondary cheek/jaw spikes (especially prominent on Balerion, Drogon & Meleys's thorny crown)
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.02, profile.hornStyle === 'thorny-crown' ? 0.24 : 0.16, 5), mats.horn)
    spike.position.set(s * 0.12, 0.01, -0.04)
    spike.rotation.set(-0.95, s * 0.45, s * -0.5)
    headPivot.add(spike)
  }

  // Hinged Articulated Lower Jaw (`jawPivot` opens wide when breathing fire/ice!)
  const jawPivot = new THREE.Group()
  jawPivot.position.set(0, -0.02, 0.04)
  headPivot.add(jawPivot)
  const jawGeo = createTaperedTubeGeometry(
    [
      new THREE.Vector3(0, -0.01, 0),
      new THREE.Vector3(0, -0.025, 0.2),
      new THREE.Vector3(0, -0.01, 0.39),
    ],
    (t) => Math.max(0.034, (0.092 - t * 0.056) * Math.sqrt(bulk)),
    10,
    8,
    0.6
  )
  jawPivot.add(new THREE.Mesh(jawGeo, mats.belly))
  for (const s of [-1, 1]) {
    const lFang = new THREE.Mesh(new THREE.ConeGeometry(0.01, 0.044, 4), mats.tooth)
    lFang.position.set(s * 0.038, 0.02, 0.3)
    jawPivot.add(lFang)
  }

  // 4. ARTICULATED CLAWED REAR LEGS (tuck smoothly in flight, extend during dive/hover/attack!)
  const leftLegPivot = buildDragonRearLeg(1, mats, profile.hasLegFins)
  leftLegPivot.position.set(0.18 * bulk, -0.08, -0.44)
  const rightLegPivot = buildDragonRearLeg(-1, mats, profile.hasLegFins)
  rightLegPivot.position.set(-0.18 * bulk, -0.08, -0.44)
  bodyGroup.add(leftLegPivot, rightLegPivot)

  // 5. TRUE BAT-LIKE 2-SEGMENT ARTICULATED WINGS (Finger Bones + 3D Cambered Veined Membranes!)
  const leftWing = buildArticulatedWingSide(1, profile.wingSpan, mats)
  leftWing.innerPivot.position.set(0.18 * bulk, 0.11 * bulk, 0.24)
  bodyGroup.add(leftWing.innerPivot)

  const rightWing = buildArticulatedWingSide(-1, profile.wingSpan, mats)
  rightWing.innerPivot.position.set(-0.18 * bulk, 0.11 * bulk, 0.24)
  bodyGroup.add(rightWing.innerPivot)

  // 6. THREE-SEGMENT ARTICULATED WHIP-TAIL (`tailPivot` -> `tailMidPivot` -> `tailTipPivot`)
  const tLen = 1.0 * profile.tailLen
  const tailPivot = new THREE.Group()
  tailPivot.position.set(0, -0.02, -0.72)
  bodyGroup.add(tailPivot)

  const tail1Geo = createTaperedTubeGeometry(
    [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.01, -tLen * 0.45), new THREE.Vector3(0, -0.02, -tLen * 0.9)],
    (t) => (0.135 - t * 0.05) * bulk,
    12,
    8
  )
  tailPivot.add(new THREE.Mesh(tail1Geo, mats.body))

  const tailMidPivot = new THREE.Group()
  tailMidPivot.position.set(0, -0.02, -tLen * 0.88)
  tailPivot.add(tailMidPivot)

  const tail2Geo = createTaperedTubeGeometry(
    [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -tLen * 0.42), new THREE.Vector3(0, 0, -tLen * 0.84)],
    (t) => (0.085 - t * 0.038) * bulk,
    10,
    7
  )
  tailMidPivot.add(new THREE.Mesh(tail2Geo, mats.body))

  const tailTipPivot = new THREE.Group()
  tailTipPivot.position.set(0, 0, -tLen * 0.82)
  tailMidPivot.add(tailTipPivot)

  const tail3Geo = createTaperedTubeGeometry(
    [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -tLen * 0.36), new THREE.Vector3(0, 0, -tLen * 0.72)],
    (t) => Math.max(0.012, (0.047 - t * 0.036) * bulk),
    10,
    6
  )
  tailTipPivot.add(new THREE.Mesh(tail3Geo, mats.body))

  // Sculpted armored diamond tail spade / rudder fin at tip
  const spade = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 4), mats.wing)
  spade.scale.set(1.25, 1.0, 0.22)
  spade.rotation.x = -Math.PI / 2
  spade.position.set(0, 0, -tLen * 0.68)
  tailTipPivot.add(spade)

  // 7. LAYERED VOLUMETRIC FIRE / ICE BREATH RIG (Inner Plasma Core + Outer Roaring Flame Tongue)
  let breathMesh = null
  let breathCore = null
  if (cfg.breathColor) {
    const outerGeo = new THREE.ConeGeometry(0.46, 3.2, 12, 1, true)
    outerGeo.rotateX(-Math.PI / 2)
    outerGeo.translate(0, 0, 1.65)
    const outerMat = new THREE.MeshBasicMaterial({
      color: cfg.breathColor,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    })
    breathMesh = new THREE.Mesh(outerGeo, outerMat)
    breathMesh.position.set(0, -0.01, 0.42)
    breathMesh.visible = false

    const coreGeo = new THREE.ConeGeometry(0.22, 2.35, 10, 1, true)
    coreGeo.rotateX(-Math.PI / 2)
    coreGeo.translate(0, 0, 1.2)
    const coreMat = new THREE.MeshBasicMaterial({
      color: profile.isWight ? '#e0f7ff' : '#fff2b2',
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    })
    breathCore = new THREE.Mesh(coreGeo, coreMat)
    breathMesh.add(breathCore)
    headPivot.add(breathMesh)
  }

  return {
    root,
    bodyGroup,
    neckPivot,
    neckMidPivot,
    headPivot,
    jawPivot,
    leftLegPivot,
    rightLegPivot,
    tailPivot,
    tailMidPivot,
    tailTipPivot,
    leftInnerPivot: leftWing.innerPivot,
    leftOuterPivot: leftWing.outerPivot,
    rightInnerPivot: rightWing.innerPivot,
    rightOuterPivot: rightWing.outerPivot,
    breathMesh,
    breathCore,
    breathColor: cfg.breathColor || '#ff6b1a',
    species: profile.species,
    materials: Object.values(mats),
  }
}
