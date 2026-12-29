// Procedural High-Detail PBR Architectural Material Library
// Generates weathered ashlar masonry, mossy northern granite, cracked volcanic obsidian,
// Dornish sandstone, pale marble, terracotta roof tiles, slate shingles, timber planking,
// bronze, glass, and lighting-reactive warm interior windows (brighten at Dusk & Night!).

import * as THREE from 'three'
import { getProceduralTextureSet } from './realism/materials/proceduralTextures'
import { upgradeMaterialWithClearcoatFlake } from './realism/materials/clearcoatFlake'
import { applyPcssToMaterial } from './realism/shadows/pcssChunk'
import { applyPomToMaterial } from './realism/materials/pomInjector'
import { createCliffCrackBumpTexture } from './realism/materials/cliffCracks'

function makeMasonryTexture(baseHex, mortarHex, variance = 22, opts = {}) {
  const size = opts.size || 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  const base = new THREE.Color(baseHex)
  ctx.fillStyle = mortarHex
  ctx.fillRect(0, 0, size, size)

  const rows = opts.rows || 10
  const rowH = size / rows
  for (let r = 0; r < rows; r++) {
    const cols = (opts.cols || 5) + (r % 2)
    const colW = size / cols
    const offset = (r % 2) * (colW * 0.45)
    for (let c = -1; c <= cols; c++) {
      const seed = Math.sin((r * 37 + c * 17) * 12.9898) * 43758.5453
      const frac = seed - Math.floor(seed)
      const v = (frac - 0.5) * variance
      const cr = Math.max(0, Math.min(255, Math.round(base.r * 255 + v)))
      const cg = Math.max(0, Math.min(255, Math.round(base.g * 255 + v)))
      const cb = Math.max(0, Math.min(255, Math.round(base.b * 255 + v)))
      ctx.fillStyle = `rgb(${cr},${cg},${cb})`
      const bx = c * colW + offset + 1.5
      const by = r * rowH + 1.5
      ctx.fillRect(bx, by, colW - 3, rowH - 3)

      // Subtle bevel highlight on top stone edge
      ctx.fillStyle = 'rgba(255,255,255,0.07)'
      ctx.fillRect(bx, by, colW - 3, 2)

      // Weathering cracks
      if (opts.cracked && frac > 0.78) {
        ctx.strokeStyle = 'rgba(10, 8, 8, 0.55)'
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.moveTo(bx + colW * 0.3, by)
        ctx.lineTo(bx + colW * 0.55, by + rowH * 0.65)
        ctx.lineTo(bx + colW * 0.42, by + rowH)
        ctx.stroke()
      }

      // Moss & ivy creeping along stone courses
      if (opts.mossy && frac > 0.68) {
        ctx.fillStyle = 'rgba(38, 66, 32, 0.38)'
        ctx.fillRect(bx + 1, by + rowH * 0.52, colW - 5, rowH * 0.42)
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(2, 2)
  return tex
}

function makeRoofTileTexture(baseHex, shadowHex, size = 128) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = baseHex
  ctx.fillRect(0, 0, size, size)

  const rows = 12
  const rowH = size / rows
  for (let r = 0; r < rows; r++) {
    ctx.fillStyle = shadowHex
    ctx.fillRect(0, r * rowH, size, 2)
    for (let x = 0; x < size; x += 10) {
      ctx.fillStyle = (x + r * 5) % 20 === 0 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.12)'
      ctx.fillRect(x, r * rowH + 2, 8, rowH - 2)
    }
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(2, 2)
  return tex
}

function makeWaterRippleTexture(size = 128) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#163f59'
  ctx.fillRect(0, 0, size, size)

  for (let i = 0; i < 52; i++) {
    const x = (Math.sin(i * 19.1) * 0.5 + 0.5) * size
    const y = (i / 52) * size
    const w = 14 + (i % 5) * 6
    ctx.fillStyle = i % 3 === 0 ? 'rgba(148, 204, 234, 0.28)' : 'rgba(12, 30, 46, 0.34)'
    ctx.fillRect(x - w / 2, y, w, 2)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(6, 1)
  return tex
}

// Aged Monumental Bronze + Verdigris Patina + Engraved Relief Texture (Horse Gate & Titan of Braavos)
function makeAgedBronzeTexture(size = 256, patinaAmount = 0.35) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  const grad = ctx.createLinearGradient(0, 0, size, size)
  grad.addColorStop(0, '#9c763c')
  grad.addColorStop(0.5, '#7a5a2b')
  grad.addColorStop(1, '#ab8447')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  // Hammered bronze grain & warm metallic variation
  for (let i = 0; i < 240; i++) {
    const sx = (Math.sin(i * 43.17) * 0.5 + 0.5) * size
    const sy = (Math.cos(i * 29.31) * 0.5 + 0.5) * size
    const r = 3 + (i % 10)
    ctx.fillStyle = i % 3 === 0 ? 'rgba(204, 166, 94, 0.14)' : 'rgba(28, 19, 8, 0.18)'
    ctx.beginPath()
    ctx.arc(sx, sy, r, 0, Math.PI * 2)
    ctx.fill()
  }

  // Oxidized verdigris green-bronze patina streaks in crevices
  const patinaCount = Math.round(140 * patinaAmount)
  for (let i = 0; i < patinaCount; i++) {
    const px = (Math.sin(i * 71.7 + 1.2) * 0.5 + 0.5) * size
    const py = (Math.cos(i * 53.9 - 0.8) * 0.5 + 0.5) * size
    ctx.fillStyle = i % 2 === 0 ? 'rgba(66, 118, 98, 0.3)' : 'rgba(48, 96, 82, 0.24)'
    ctx.fillRect(px, py, 6 + (i % 14), 2 + (i % 7))
  }

  // Subtle engraved geometric bronze bands (Dothraki chevrons & Braavosi armor inlays)
  ctx.strokeStyle = 'rgba(218, 182, 112, 0.24)'
  ctx.lineWidth = 1.5
  for (let y = 24; y < size; y += 64) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(size, y)
    ctx.stroke()
    for (let x = 0; x < size; x += 16) {
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + 8, y - 6)
      ctx.lineTo(x + 16, y)
      ctx.stroke()
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(2, 2)
  return tex
}

// Wind-Swept Textured Snow (retains visible drift grain & cool micro-shadows so snow never blows out)
function makeSnowTexture(size = 128) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#c5d3de'
  ctx.fillRect(0, 0, size, size)

  for (let i = 0; i < 220; i++) {
    const x = (Math.sin(i * 37.3) * 0.5 + 0.5) * size
    const y = (Math.cos(i * 53.1) * 0.5 + 0.5) * size
    const w = 10 + (i % 16)
    const h = 2 + (i % 4)
    ctx.fillStyle = i % 3 === 0 ? 'rgba(222, 232, 240, 0.45)' : 'rgba(130, 152, 172, 0.28)'
    ctx.fillRect(x, y, w, h)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(2, 2)
  return tex
}

// Sculpted Glacial Ice Texture for The Wall (vertical ice strata, frozen fractures & deep blue-teal veins)
function makeGlacialIceTexture(size = 256) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const grad = ctx.createLinearGradient(0, 0, 0, size)
  grad.addColorStop(0, '#adcce0')
  grad.addColorStop(0.45, '#7daec8')
  grad.addColorStop(1, '#5889a6')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  for (let i = 0; i < 120; i++) {
    const x = (Math.sin(i * 29.7) * 0.5 + 0.5) * size
    const y = (Math.cos(i * 41.3) * 0.5 + 0.5) * size
    ctx.fillStyle = i % 3 === 0 ? 'rgba(216, 236, 248, 0.28)' : 'rgba(42, 82, 108, 0.26)'
    ctx.fillRect(x, y, 2 + (i % 4), 16 + (i % 28))
  }
  ctx.strokeStyle = 'rgba(34, 68, 92, 0.34)'
  ctx.lineWidth = 1.2
  for (let i = 0; i < 24; i++) {
    const sx = (i / 24) * size
    ctx.beginPath()
    ctx.moveTo(sx, 0)
    ctx.lineTo(sx + ((i % 2 === 0 ? 1 : -1) * 10), size * 0.5)
    ctx.lineTo(sx, size)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(3, 1)
  return tex
}

// Natural Timber Plank Grain Texture (visible wood grain, seams & organic variation)
function makeTimberTexture(size = 128) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#6c4d32'
  ctx.fillRect(0, 0, size, size)

  const planks = 8
  const plankH = size / planks
  for (let p = 0; p < planks; p++) {
    const shade = (p % 3 === 0 ? 10 : p % 2 === 0 ? -8 : 3)
    ctx.fillStyle = `rgb(${108 + shade}, ${77 + Math.round(shade * 0.7)}, ${50 + Math.round(shade * 0.5)})`
    ctx.fillRect(0, p * plankH + 1, size, plankH - 2)
    ctx.fillStyle = 'rgba(26, 16, 8, 0.45)'
    ctx.fillRect(0, p * plankH, size, 1.5)
    for (let g = 0; g < 16; g++) {
      const gx = ((p * 31 + g * 19) % size)
      ctx.fillStyle = g % 2 === 0 ? 'rgba(154, 114, 76, 0.16)' : 'rgba(38, 24, 12, 0.18)'
      ctx.fillRect(gx, p * plankH + 2 + (g % Math.max(2, Math.floor(plankH - 4))), 14 + (g % 10), 1.4)
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(2, 2)
  return tex
}

// Woven Steppe Grass & Braided Thatch Texture (Vaes Dothrak manses & markets)
function makeWovenGrassTexture(size = 128) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#9e8853'
  ctx.fillRect(0, 0, size, size)
  for (let y = 0; y < size; y += 6) {
    for (let x = 0; x < size; x += 12) {
      const off = (y % 12) === 0 ? 0 : 6
      ctx.fillStyle = ((x + y) % 18 === 0) ? '#b89f63' : '#7f6c3f'
      ctx.fillRect(x + off, y, 10, 4)
      ctx.fillStyle = 'rgba(42, 34, 16, 0.24)'
      ctx.fillRect(x + off, y + 4, 10, 1.5)
    }
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(2, 2)
  return tex
}

// Windswept Dothraki Sea Grassland & Earth Texture
function makeSteppeGrassTexture(size = 256) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#7c7b46'
  ctx.fillRect(0, 0, size, size)
  for (let i = 0; i < 420; i++) {
    const x = (Math.sin(i * 31.3) * 0.5 + 0.5) * size
    const y = (Math.cos(i * 47.9) * 0.5 + 0.5) * size
    ctx.fillStyle = i % 3 === 0 ? 'rgba(168, 152, 86, 0.34)' : i % 2 === 0 ? 'rgba(94, 108, 54, 0.32)' : 'rgba(116, 98, 62, 0.26)'
    ctx.fillRect(x, y, 14 + (i % 12), 2.5)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(3, 3)
  return tex
}

// Convert any grayscale/albedo canvas texture into a directional tangent-space Normal Map
// so carved masonry courses, roof tiles, bronze rivets & scratches catch real directional highlights!
function makeNormalMapFromTexture(srcTex, strength = 2.4) {
  if (!srcTex?.image || typeof document === 'undefined') return null
  const srcCanvas = srcTex.image
  const w = srcCanvas.width
  const h = srcCanvas.height
  if (!w || !h) return null
  const sCtx = srcCanvas.getContext('2d')
  if (!sCtx) return null
  const srcData = sCtx.getImageData(0, 0, w, h).data

  const outCanvas = document.createElement('canvas')
  outCanvas.width = w
  outCanvas.height = h
  const oCtx = outCanvas.getContext('2d')
  const outImg = oCtx.createImageData(w, h)
  const dst = outImg.data

  const lum = (x, y) => {
    const wx = (x + w) % w
    const wy = (y + h) % h
    const idx = (wy * w + wx) * 4
    return (srcData[idx] * 0.299 + srcData[idx + 1] * 0.587 + srcData[idx + 2] * 0.114) / 255
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const lL = lum(x - 1, y)
      const lR = lum(x + 1, y)
      const lU = lum(x, y - 1)
      const lD = lum(x, y + 1)
      const dx = (lL - lR) * strength
      const dy = (lU - lD) * strength
      const dz = 1.0
      const invLen = 1.0 / Math.hypot(dx, dy, dz)
      const idx = (y * w + x) * 4
      dst[idx + 0] = Math.round((dx * invLen * 0.5 + 0.5) * 255)
      dst[idx + 1] = Math.round((dy * invLen * 0.5 + 0.5) * 255)
      dst[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255)
      dst[idx + 3] = 255
    }
  }
  oCtx.putImageData(outImg, 0, 0)
  const normTex = new THREE.CanvasTexture(outCanvas)
  normTex.colorSpace = THREE.NoColorSpace
  normTex.wrapS = THREE.RepeatWrapping
  normTex.wrapT = THREE.RepeatWrapping
  normTex.repeat.copy(srcTex.repeat)
  return normTex
}

// Weathered Carved Marble & Monumental Stone Block Texture (for The Titan of Braavos)
// Combines large carved ashlar block joints, subtle organic marble veining, chiseled grain,
// weathered rain streaks, fine cracks, chipped edges, and darkened age crevices — ZERO metallic/plastic sheen!
function makeMonumentalMarbleTexture(baseHex, veinHex, jointHex, size = 256, opts = {}) {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  const base = new THREE.Color(baseHex)
  const br = Math.round(base.r * 255)
  const bg = Math.round(base.g * 255)
  const bb = Math.round(base.b * 255)

  // Mortar / carved stone block seam background
  ctx.fillStyle = jointHex
  ctx.fillRect(0, 0, size, size)

  // Large monumental carved stone blocks with subtle tonal & weathering variation per block
  const rows = opts.rows || 6
  const cols = opts.cols || 4
  const rowH = size / rows
  const colW = size / cols
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (colW * 0.42)
    for (let c = -1; c <= cols; c++) {
      const seed = Math.sin((r * 47 + c * 23 + (opts.seed || 1)) * 12.9898) * 43758.5453
      const frac = seed - Math.floor(seed)
      const delta = (frac - 0.5) * (opts.variance ?? 26)
      const cr = Math.max(12, Math.min(248, Math.round(br + delta)))
      const cg = Math.max(12, Math.min(248, Math.round(bg + delta)))
      const cb = Math.max(12, Math.min(248, Math.round(bb + delta)))
      const bx = c * colW + offset + 1.5
      const by = r * rowH + 1.5
      const bw = colW - 3
      const bh = rowH - 3

      ctx.fillStyle = `rgb(${cr},${cg},${cb})`
      ctx.fillRect(bx, by, bw, bh)

      // Subtle chiseled top/left bevel highlight & bottom/right darkened crevice shadow
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)'
      ctx.fillRect(bx, by, bw, 2)
      ctx.fillStyle = 'rgba(15, 18, 22, 0.16)'
      ctx.fillRect(bx, by + bh - 2.5, bw, 2.5)
    }
  }

  // Organic mineral marble veining (soft curving dark & pale calcite veins)
  const veinCount = opts.veins ?? 18
  for (let v = 0; v < veinCount; v++) {
    const startX = ((v * 53 + (opts.seed || 3) * 19) % size)
    const startY = ((v * 31) % size)
    ctx.strokeStyle = v % 3 === 0 ? 'rgba(235, 238, 240, 0.18)' : veinHex
    ctx.lineWidth = v % 4 === 0 ? 1.8 : 1.0
    ctx.beginPath()
    ctx.moveTo(startX, startY)
    ctx.bezierCurveTo(
      startX + Math.sin(v * 2.1) * 44,
      startY + 26,
      startX + Math.cos(v * 1.7) * 52,
      startY + 58,
      startX + Math.sin(v * 3.3) * 38,
      startY + 96
    )
    ctx.stroke()
  }

  // Chiseled stone micro-pitting, coastal salt erosion & vertical rain-wash weathering streaks
  for (let i = 0; i < 340; i++) {
    const px = (Math.sin(i * 41.3 + (opts.seed || 1)) * 0.5 + 0.5) * size
    const py = (Math.cos(i * 29.7 - (opts.seed || 1)) * 0.5 + 0.5) * size
    ctx.fillStyle = i % 3 === 0 ? 'rgba(240, 242, 245, 0.12)' : 'rgba(20, 24, 28, 0.14)'
    ctx.fillRect(px, py, 2 + (i % 5), 1.5 + (i % 4))
  }
  for (let w = 0; w < 22; w++) {
    const wx = ((w * 37 + 11) % size)
    const wy = ((w * 23) % size)
    ctx.fillStyle = 'rgba(24, 28, 32, 0.1)'
    ctx.fillRect(wx, wy, 3 + (w % 4), 22 + (w % 38))
  }

  // Fine weathered cracks & chipped stone fissures
  ctx.strokeStyle = 'rgba(18, 20, 24, 0.45)'
  ctx.lineWidth = 1.1
  for (let k = 0; k < (opts.cracks ?? 14); k++) {
    const sx = ((k * 67 + 17) % size)
    const sy = ((k * 43 + 9) % size)
    ctx.beginPath()
    ctx.moveTo(sx, sy)
    ctx.lineTo(sx + (k % 2 === 0 ? 11 : -11), sy + 14)
    ctx.lineTo(sx + (k % 2 === 0 ? 4 : -6), sy + 28)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(opts.repeatX || 2, opts.repeatY || 2)
  return tex
}

export function createArchitecturalMaterials(quality = 'high', realismContext = null, glowRegistry = null) {
  const texSize = quality === 'low' ? 128 : 256
  const rParams = realismContext?.getParams?.() || null
  const procSet = rParams?.procTextures?.enabled
    ? getProceduralTextureSet(rParams.procTextures.size, 1337)
    : null
  const textures = {
    granite: makeMasonryTexture('#868f96', '#3d444b', 24, { mossy: true, cracked: true, size: texSize }),
    darkStone: makeMasonryTexture('#687079', '#31373f', 20, { mossy: true, cracked: true, size: texSize }),
    redStone: makeMasonryTexture('#a25b4b', '#542d24', 22, { cracked: true, size: texSize }),
    sandstone: makeMasonryTexture('#c29b66', '#7a5c37', 22, { size: texSize }),
    paleMarble: makeMasonryTexture('#d4cdc0', '#968d7e', 14, { size: texSize }),
    obsidian: makeMasonryTexture('#5c5a6a', '#2e2c38', 18, { cracked: true, size: texSize }),
    terracotta: makeRoofTileTexture('#a2503b', '#5a271b', 128),
    slate: makeRoofTileTexture('#35414f', '#19212a', 128),
    timber: procSet?.wood || makeTimberTexture(128),
    snow: makeSnowTexture(128),
    ice: makeGlacialIceTexture(texSize),
    water: makeWaterRippleTexture(128),
    agedBronze: makeAgedBronzeTexture(texSize, 0.34),
    patinaBronze: makeAgedBronzeTexture(texSize, 0.85),
    wovenGrass: makeWovenGrassTexture(128),
    steppeGrass: makeSteppeGrassTexture(texSize),
    titanMarble: makeMonumentalMarbleTexture('#adb2b8', 'rgba(62, 68, 76, 0.28)', '#565c64', texSize, {
      rows: 6,
      cols: 4,
      variance: 24,
      veins: 22,
      cracks: 16,
      seed: 11,
    }),
    titanLimestone: makeMonumentalMarbleTexture('#c5c2b9', 'rgba(84, 82, 76, 0.24)', '#726f66', texSize, {
      rows: 7,
      cols: 5,
      variance: 20,
      veins: 16,
      cracks: 12,
      seed: 23,
    }),
    titanDarkStone: makeMonumentalMarbleTexture('#5c636b', 'rgba(26, 30, 35, 0.36)', '#2a2f36', texSize, {
      rows: 8,
      cols: 5,
      variance: 26,
      veins: 14,
      cracks: 20,
      seed: 37,
    }),
    titanCarvedBlade: makeMonumentalMarbleTexture('#78808a', 'rgba(34, 38, 44, 0.3)', '#3d434c', texSize, {
      rows: 4,
      cols: 2,
      variance: 18,
      veins: 10,
      cracks: 14,
      seed: 51,
      repeatX: 1,
      repeatY: 3,
    }),
    // Dedicated Essos Regional Masonry Textures (Meereen multicolored Ghiscari brick,
    // Yunkai warm yellow-ochre sandstone, Astapor deep red brick, Qarth carved pale ivory & black marble)
    ghiscariBrick: makeMasonryTexture('#bd9366', '#694b34', 34, { rows: 12, cols: 6, cracked: true, size: texSize }),
    ghiscariYellow: makeMasonryTexture('#cfa65b', '#876832', 26, { rows: 11, cols: 5, cracked: true, size: texSize }),
    ghiscariRedBrick: makeMasonryTexture('#9c4738', '#4c2019', 26, { rows: 13, cols: 6, cracked: true, size: texSize }),
    qarthIvory: makeMonumentalMarbleTexture('#dfd7c6', 'rgba(130, 122, 108, 0.2)', '#9a907d', texSize, {
      rows: 8,
      cols: 5,
      variance: 16,
      veins: 14,
      cracks: 8,
      seed: 73,
    }),
    qarthBlackMarble: makeMonumentalMarbleTexture('#474954', 'rgba(130, 134, 152, 0.18)', '#23242b', texSize, {
      rows: 7,
      cols: 4,
      variance: 20,
      veins: 18,
      cracks: 14,
      seed: 89,
    }),
  }

  // Generate crisp tangent-space Normal Maps from procedural masonry, tile & cast-bronze textures
  const normalMaps = {
    granite: makeNormalMapFromTexture(textures.granite, 2.8),
    darkStone: makeNormalMapFromTexture(textures.darkStone, 3.0),
    redStone: makeNormalMapFromTexture(textures.redStone, 2.6),
    sandstone: makeNormalMapFromTexture(textures.sandstone, 2.4),
    paleMarble: makeNormalMapFromTexture(textures.paleMarble, 1.8),
    obsidian: makeNormalMapFromTexture(textures.obsidian, 3.2),
    terracotta: makeNormalMapFromTexture(textures.terracotta, 2.5),
    slate: makeNormalMapFromTexture(textures.slate, 2.3),
    agedBronze: makeNormalMapFromTexture(textures.agedBronze, 3.1),
    patinaBronze: makeNormalMapFromTexture(textures.patinaBronze, 3.2),
    titanMarble: makeNormalMapFromTexture(textures.titanMarble, 3.2),
    titanLimestone: makeNormalMapFromTexture(textures.titanLimestone, 2.9),
    titanDarkStone: makeNormalMapFromTexture(textures.titanDarkStone, 3.5),
    titanCarvedBlade: makeNormalMapFromTexture(textures.titanCarvedBlade, 2.6),
    ghiscariBrick: makeNormalMapFromTexture(textures.ghiscariBrick, 2.8),
    ghiscariYellow: makeNormalMapFromTexture(textures.ghiscariYellow, 2.6),
    ghiscariRedBrick: makeNormalMapFromTexture(textures.ghiscariRedBrick, 2.9),
    qarthIvory: makeNormalMapFromTexture(textures.qarthIvory, 2.2),
    qarthBlackMarble: makeNormalMapFromTexture(textures.qarthBlackMarble, 3.0),
  }
  for (const [nk, nTex] of Object.entries(normalMaps)) {
    if (nTex) textures[`${nk}_normal`] = nTex
  }

  const materials = {
    granite: new THREE.MeshStandardMaterial({ map: textures.granite, normalMap: normalMaps.granite, normalScale: new THREE.Vector2(0.85, 0.85), roughness: 0.91, metalness: 0.04 }),
    darkStone: new THREE.MeshStandardMaterial({ map: textures.darkStone, normalMap: normalMaps.darkStone, normalScale: new THREE.Vector2(0.9, 0.9), roughness: 0.91, metalness: 0.07 }),
    redStone: new THREE.MeshStandardMaterial({ map: textures.redStone, normalMap: normalMaps.redStone, normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.87, metalness: 0.04 }),
    paleMarble: new THREE.MeshStandardMaterial({ map: textures.paleMarble, normalMap: normalMaps.paleMarble, normalScale: new THREE.Vector2(0.55, 0.55), roughness: 0.7, metalness: 0.05 }),
    sandstone: new THREE.MeshStandardMaterial({ map: textures.sandstone, normalMap: normalMaps.sandstone, normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.91, metalness: 0.03 }),
    goldStone: new THREE.MeshStandardMaterial({ map: textures.sandstone, normalMap: normalMaps.sandstone, normalScale: new THREE.Vector2(0.5, 0.5), color: '#c4a35a', roughness: 0.56, metalness: 0.34 }),
    obsidian: new THREE.MeshStandardMaterial({ map: textures.obsidian, normalMap: normalMaps.obsidian, normalScale: new THREE.Vector2(0.95, 0.95), roughness: 0.64, metalness: 0.16 }),
    iron: new THREE.MeshStandardMaterial({ map: textures.darkStone, normalMap: normalMaps.darkStone, normalScale: new THREE.Vector2(0.55, 0.55), color: '#383d44', roughness: 0.54, metalness: 0.72 }),
    brassGear: new THREE.MeshStandardMaterial({ map: textures.agedBronze, normalMap: normalMaps.agedBronze, normalScale: new THREE.Vector2(0.5, 0.5), color: '#a28240', roughness: 0.48, metalness: 0.66 }),
    timber: new THREE.MeshStandardMaterial({ map: textures.timber, bumpMap: textures.timber, bumpScale: 0.055, roughness: 0.92, metalness: 0.02 }),
    ice: new THREE.MeshPhysicalMaterial({
      map: textures.ice,
      bumpMap: textures.ice,
      bumpScale: 0.06,
      color: '#b4d6e8',
      roughness: 0.36,
      metalness: 0.04,
      transmission: 0.14,
      transparent: true,
      opacity: 0.94,
    }),
    snow: new THREE.MeshStandardMaterial({
      map: textures.snow,
      bumpMap: textures.snow,
      bumpScale: 0.045,
      color: '#dce5ec',
      roughness: 0.92,
      metalness: 0.01,
    }),
    // Weathered monumental cast bronze & oxidized verdigris patina (NO shiny plastic look!)
    bronze: new THREE.MeshStandardMaterial({ map: textures.agedBronze, normalMap: normalMaps.agedBronze, normalScale: new THREE.Vector2(0.95, 0.95), color: '#b58e52', roughness: 0.56, metalness: 0.62 }),
    agedBronze: new THREE.MeshStandardMaterial({ map: textures.agedBronze, normalMap: normalMaps.agedBronze, normalScale: new THREE.Vector2(1.05, 1.05), color: '#a8834b', roughness: 0.58, metalness: 0.64 }),
    patinaBronze: new THREE.MeshStandardMaterial({ map: textures.patinaBronze, normalMap: normalMaps.patinaBronze, normalScale: new THREE.Vector2(1.05, 1.05), color: '#6e9686', roughness: 0.66, metalness: 0.36 }),
    erodedGranite: new THREE.MeshStandardMaterial({ map: textures.granite, normalMap: normalMaps.granite, normalScale: new THREE.Vector2(1.0, 1.0), color: '#7c858e', roughness: 0.92, metalness: 0.05 }),
    braavosStone: new THREE.MeshStandardMaterial({ map: textures.granite, normalMap: normalMaps.granite, normalScale: new THREE.Vector2(0.82, 0.82), color: '#9fa8b0', roughness: 0.88, metalness: 0.05 }),
    // Dedicated Carved Stone & Weathered Grey Marble Materials for The Titan of Braavos (ZERO bronze/copper/plastic!)
    titanMarble: new THREE.MeshStandardMaterial({
      map: textures.titanMarble,
      normalMap: normalMaps.titanMarble,
      normalScale: new THREE.Vector2(1.05, 1.05),
      color: '#c4c8cc',
      roughness: 0.86,
      metalness: 0.03,
    }),
    titanLimestone: new THREE.MeshStandardMaterial({
      map: textures.titanLimestone,
      normalMap: normalMaps.titanLimestone,
      normalScale: new THREE.Vector2(0.95, 0.95),
      color: '#d4d0c7',
      roughness: 0.89,
      metalness: 0.02,
    }),
    titanDarkStone: new THREE.MeshStandardMaterial({
      map: textures.titanDarkStone,
      normalMap: normalMaps.titanDarkStone,
      normalScale: new THREE.Vector2(1.15, 1.15),
      color: '#88909a',
      roughness: 0.9,
      metalness: 0.04,
    }),
    titanCarvedBlade: new THREE.MeshStandardMaterial({
      map: textures.titanCarvedBlade,
      normalMap: normalMaps.titanCarvedBlade,
      normalScale: new THREE.Vector2(0.95, 0.95),
      color: '#b4bcc6',
      roughness: 0.62,
      metalness: 0.22,
    }),
    // Distinct Essos architectural materials (Ghiscari bricks, Yunkai ochre, Astapor red brick, Qarth ivory & obsidian)
    ghiscariBrick: new THREE.MeshStandardMaterial({
      map: textures.ghiscariBrick,
      normalMap: normalMaps.ghiscariBrick,
      normalScale: new THREE.Vector2(0.88, 0.88),
      color: '#c9a378',
      roughness: 0.9,
      metalness: 0.03,
    }),
    ghiscariYellow: new THREE.MeshStandardMaterial({
      map: textures.ghiscariYellow,
      normalMap: normalMaps.ghiscariYellow,
      normalScale: new THREE.Vector2(0.84, 0.84),
      color: '#dab364',
      roughness: 0.89,
      metalness: 0.03,
    }),
    ghiscariRedBrick: new THREE.MeshStandardMaterial({
      map: textures.ghiscariRedBrick,
      normalMap: normalMaps.ghiscariRedBrick,
      normalScale: new THREE.Vector2(0.92, 0.92),
      color: '#ac5240',
      roughness: 0.9,
      metalness: 0.04,
    }),
    qarthIvory: new THREE.MeshStandardMaterial({
      map: textures.qarthIvory,
      normalMap: normalMaps.qarthIvory,
      normalScale: new THREE.Vector2(0.72, 0.72),
      color: '#e5dfd0',
      roughness: 0.76,
      metalness: 0.04,
    }),
    qarthBlackMarble: new THREE.MeshStandardMaterial({
      map: textures.qarthBlackMarble,
      normalMap: normalMaps.qarthBlackMarble,
      normalScale: new THREE.Vector2(0.95, 0.95),
      color: '#636878',
      roughness: 0.72,
      metalness: 0.1,
    }),
    dothrakiFelt: new THREE.MeshStandardMaterial({
      map: textures.wovenGrass,
      bumpMap: textures.wovenGrass,
      bumpScale: 0.04,
      color: '#b0966c',
      roughness: 0.95,
      metalness: 0.01,
    }),
    shadeLeaf: new THREE.MeshStandardMaterial({
      color: '#2c528c',
      roughness: 0.84,
      metalness: 0.04,
    }),
    wovenGrass: new THREE.MeshStandardMaterial({ map: textures.wovenGrass, bumpMap: textures.wovenGrass, bumpScale: 0.045, roughness: 0.94, metalness: 0.02 }),
    steppeGrass: new THREE.MeshStandardMaterial({ map: textures.steppeGrass, roughness: 0.95, metalness: 0.01 }),
    steppeEarth: new THREE.MeshStandardMaterial({ color: '#947c54', roughness: 0.96, metalness: 0.02 }),
    braavosWater: new THREE.MeshStandardMaterial({ map: textures.water, color: '#1b5068', roughness: 0.24, metalness: 0.16 }),
    copperDome: new THREE.MeshStandardMaterial({ map: textures.patinaBronze, normalMap: normalMaps.patinaBronze, normalScale: new THREE.Vector2(0.75, 0.75), color: '#568575', roughness: 0.54, metalness: 0.46 }),
    emeraldBeacon: new THREE.MeshStandardMaterial({ color: '#45b884', emissive: '#38c987', emissiveIntensity: 0.75, roughness: 0.4 }),
    clothPurple: new THREE.MeshStandardMaterial({ color: '#6b2d7a', roughness: 0.88 }),
    roofSlate: new THREE.MeshStandardMaterial({ map: textures.slate, normalMap: normalMaps.slate, normalScale: new THREE.Vector2(0.7, 0.7), roughness: 0.86, metalness: 0.08 }),
    terracotta: new THREE.MeshStandardMaterial({ map: textures.terracotta, normalMap: normalMaps.terracotta, normalScale: new THREE.Vector2(0.75, 0.75), roughness: 0.88, metalness: 0.03 }),
    greenery: new THREE.MeshStandardMaterial({ color: '#396032', roughness: 0.94 }),
    moss: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: procSet?.moss || null,
      roughness: 0.95,
    }),
    clothBlue: new THREE.MeshStandardMaterial({ color: '#2b547e', roughness: 0.84 }),
    clothRed: new THREE.MeshStandardMaterial({ color: '#8f2424', roughness: 0.84 }),
    clothGold: new THREE.MeshStandardMaterial({ color: '#bd9236', roughness: 0.82 }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#8eb6c8', roughness: 0.24, metalness: 0.08, transparent: true, opacity: 0.76 }),
    weirwoodBark: new THREE.MeshStandardMaterial({
      color: '#e5dfd3',
      map: procSet?.weirwoodAlbedo || null,
      bumpMap: procSet?.weirwoodHeight || null,
      bumpScale: procSet ? 0.055 : 0,
      roughness: 0.88,
    }),
    weirwoodLeaf: new THREE.MeshStandardMaterial({ color: '#961e1e', roughness: 0.8 }),
    windowDark: new THREE.MeshStandardMaterial({ color: '#1a1816', roughness: 0.68, metalness: 0.14 }),
    windowLit: new THREE.MeshStandardMaterial({
      color: '#e8bd6a',
      emissive: '#e68c28',
      emissiveIntensity: 0.35,
      roughness: 0.42,
    }),
    lava: new THREE.MeshStandardMaterial({
      color: '#8c2b12',
      emissive: '#d94d14',
      emissiveIntensity: 0.95,
      roughness: 0.65,
    }),
    beacon: new THREE.MeshStandardMaterial({
      color: '#cfa44c',
      emissive: '#e8a838',
      emissiveIntensity: 0.65,
      roughness: 0.42,
    }),
    torch: new THREE.MeshStandardMaterial({
      color: '#cc7c2c',
      emissive: '#e88a28',
      emissiveIntensity: 0.6,
      roughness: 0.45,
    }),
    shadowGlow: new THREE.MeshStandardMaterial({
      color: '#5a1e2c',
      emissive: '#8f2a40',
      emissiveIntensity: 0.65,
      roughness: 0.52,
    }),
    water: new THREE.MeshStandardMaterial({ map: textures.water, roughness: 0.28, metalness: 0.14 }),
    smoke: new THREE.MeshBasicMaterial({ color: '#c4cdd2', transparent: true, opacity: 0.16, depthWrite: false }),
  }

  // RS-X2: Upgrade metallic bronze, copper, brass, gilded domes & ironwork to weathered physical + flake sparkle
  // Calibrated clearcoat so gilded domes gleam softly while weathered bronze/patina/iron retain authentic matte metal!
  if (rParams?.clearcoatFlake?.enabled) {
    const flakeSpecs = [
      ['bronze', 0.18, 0.44, 0.12],
      ['agedBronze', 0.16, 0.48, 0.1],
      ['patinaBronze', 0.1, 0.58, 0.07],
      ['copperDome', 0.22, 0.42, 0.11],
      ['brassGear', 0.42, 0.26, 0.16],
      ['goldStone', 0.52, 0.22, 0.2],
      ['iron', 0.14, 0.48, 0.08],
    ]
    for (const [fk, cc, ccr, sz] of flakeSpecs) {
      const oldMat = materials[fk]
      materials[fk] = upgradeMaterialWithClearcoatFlake(oldMat, {
        enableSparkle: rParams.clearcoatFlake.sparkle,
        density: fk === 'goldStone' ? 220.0 : 180.0,
        size: sz,
        clearcoat: cc,
        clearcoatRoughness: ccr,
      })
      oldMat.dispose()
    }
  }

  // RS-X4 & RS-01: Apply Parallax Occlusion Mapping (POM) + carved fissure relief to castle masonry & cliffs
  const masonryHeightTex = rParams?.pom?.enabled ? createCliffCrackBumpTexture(128, 4099) : null
  if (masonryHeightTex) {
    textures.masonryHeight = masonryHeightTex
    const pomSteps = Math.min(16, rParams.pom.steps || 8)
    for (const mk of ['granite', 'darkStone', 'redStone', 'sandstone', 'obsidian', 'braavosStone', 'erodedGranite', 'titanMarble', 'titanLimestone', 'titanDarkStone', 'ghiscariBrick', 'ghiscariYellow', 'ghiscariRedBrick', 'qarthIvory', 'qarthBlackMarble']) {
      applyPomToMaterial(materials[mk], masonryHeightTex, {
        steps: pomSteps,
        depthScale: 0.045,
        maxDistance: 58,
      })
    }
  }

  // RS-05: Apply contact-hardening PCSS shadows to primary architectural stone & timber receivers
  if (rParams?.shadows?.enabled && rParams.shadows.pcssBlockerSamples > 0) {
    const pcssOpts = {
      blockerSamples: rParams.shadows.pcssBlockerSamples,
      pcfSamples: rParams.shadows.pcssPcfSamples,
    }
    for (const k of ['granite', 'darkStone', 'redStone', 'paleMarble', 'sandstone', 'timber', 'braavosStone', 'obsidian', 'titanMarble', 'titanLimestone', 'titanDarkStone', 'ghiscariBrick', 'ghiscariYellow', 'ghiscariRedBrick', 'qarthIvory', 'qarthBlackMarble']) {
      applyPcssToMaterial(materials[k], pcssOpts)
    }
  }

  // RS-11-03 & RS-11-04: Register emissive architectural sources into central Glow Registry
  if (glowRegistry) {
    glowRegistry.register('arch-beacon', materials.beacon, { isLantern: true, peakIntensity: 2.9, dayFactor: 0.45 })
    glowRegistry.register('arch-torch', materials.torch, { isLantern: true, peakIntensity: 2.8, dayFactor: 0.42 })
    glowRegistry.register('arch-emerald-beacon', materials.emeraldBeacon, { isLantern: true, peakIntensity: 2.8, dayFactor: 0.5 })
    glowRegistry.register('arch-window-lit', materials.windowLit, { peakIntensity: 2.2, dayFactor: 0.2 })
    glowRegistry.register('arch-lava', materials.lava, { alwaysBright: true, peakIntensity: 3.0, dayFactor: 0.85 })
  }

  let lastMode = 'day'
  let lastBloomScale = 0.75

  function updateEmissives() {
    if (glowRegistry) {
      glowRegistry.setLightingMode(lastMode, lastBloomScale)
      return
    }
    const b = THREE.MathUtils.clamp(lastBloomScale, 0, 1.5)
    const glowFactor = 0.4 + b * 0.72
    if (lastMode === 'night') {
      materials.windowLit.emissiveIntensity = 1.25 * glowFactor
      materials.lava.emissiveIntensity = 1.35 * glowFactor
      materials.beacon.emissiveIntensity = 1.15 * glowFactor
      materials.torch.emissiveIntensity = 1.05 * glowFactor
      materials.emeraldBeacon.emissiveIntensity = 1.1 * glowFactor
      materials.shadowGlow.emissiveIntensity = 1.05 * glowFactor
    } else if (lastMode === 'dusk') {
      materials.windowLit.emissiveIntensity = 0.85 * glowFactor
      materials.lava.emissiveIntensity = 1.15 * glowFactor
      materials.beacon.emissiveIntensity = 0.9 * glowFactor
      materials.torch.emissiveIntensity = 0.85 * glowFactor
      materials.emeraldBeacon.emissiveIntensity = 0.9 * glowFactor
      materials.shadowGlow.emissiveIntensity = 0.85 * glowFactor
    } else {
      materials.windowLit.emissiveIntensity = 0.22 * glowFactor
      materials.lava.emissiveIntensity = 0.85 * glowFactor
      materials.beacon.emissiveIntensity = 0.52 * glowFactor
      materials.torch.emissiveIntensity = 0.48 * glowFactor
      materials.emeraldBeacon.emissiveIntensity = 0.55 * glowFactor
      materials.shadowGlow.emissiveIntensity = 0.5 * glowFactor
    }
  }

  function setLightingMode(mode, bloomScale) {
    if (mode) lastMode = mode
    if (typeof bloomScale === 'number') lastBloomScale = bloomScale
    updateEmissives()
  }

  function setBloomScale(bloomScale) {
    if (typeof bloomScale === 'number') {
      lastBloomScale = bloomScale
      updateEmissives()
    }
  }

  updateEmissives()

  function dispose() {
    for (const [k, t] of Object.entries(textures)) {
      if (k === 'timber' && procSet?.wood === t) continue
      t.dispose()
    }
    for (const m of Object.values(materials)) m.dispose()
  }

  return { materials, textures, setLightingMode, setBloomScale, dispose }
}
