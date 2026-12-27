// Procedural High-Detail PBR Architectural Material Library
// Generates weathered ashlar masonry, mossy northern granite, cracked volcanic obsidian,
// Dornish sandstone, pale marble, terracotta roof tiles, slate shingles, timber planking,
// bronze, glass, and lighting-reactive warm interior windows (brighten at Dusk & Night!).

import * as THREE from 'three'
import { getProceduralTextureSet } from './realism/materials/proceduralTextures'
import { upgradeMaterialWithClearcoatFlake } from './realism/materials/clearcoatFlake'
import { applyPcssToMaterial } from './realism/shadows/pcssChunk'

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
  }

  const materials = {
    granite: new THREE.MeshStandardMaterial({ map: textures.granite, bumpMap: textures.granite, bumpScale: 0.06, roughness: 0.9, metalness: 0.05 }),
    darkStone: new THREE.MeshStandardMaterial({ map: textures.darkStone, bumpMap: textures.darkStone, bumpScale: 0.065, roughness: 0.9, metalness: 0.08 }),
    redStone: new THREE.MeshStandardMaterial({ map: textures.redStone, bumpMap: textures.redStone, bumpScale: 0.055, roughness: 0.86, metalness: 0.04 }),
    paleMarble: new THREE.MeshStandardMaterial({ map: textures.paleMarble, bumpMap: textures.paleMarble, bumpScale: 0.04, roughness: 0.72, metalness: 0.06 }),
    sandstone: new THREE.MeshStandardMaterial({ map: textures.sandstone, bumpMap: textures.sandstone, bumpScale: 0.055, roughness: 0.9, metalness: 0.03 }),
    goldStone: new THREE.MeshStandardMaterial({ map: textures.sandstone, color: '#bfa05c', roughness: 0.72, metalness: 0.22 }),
    obsidian: new THREE.MeshStandardMaterial({ map: textures.obsidian, bumpMap: textures.obsidian, bumpScale: 0.065, roughness: 0.62, metalness: 0.18 }),
    brassGear: new THREE.MeshStandardMaterial({ color: '#9c7d3e', roughness: 0.44, metalness: 0.68 }),
    timber: new THREE.MeshStandardMaterial({ map: textures.timber, bumpMap: textures.timber, bumpScale: 0.045, roughness: 0.92, metalness: 0.03 }),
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
    bronze: new THREE.MeshStandardMaterial({ map: textures.agedBronze, bumpMap: textures.agedBronze, bumpScale: 0.045, color: '#cfa968', roughness: 0.44, metalness: 0.52 }),
    agedBronze: new THREE.MeshStandardMaterial({ map: textures.agedBronze, bumpMap: textures.agedBronze, bumpScale: 0.055, color: '#d4ae6c', roughness: 0.42, metalness: 0.56 }),
    patinaBronze: new THREE.MeshStandardMaterial({ map: textures.patinaBronze, bumpMap: textures.patinaBronze, bumpScale: 0.058, color: '#8db8a6', roughness: 0.52, metalness: 0.34 }),
    erodedGranite: new THREE.MeshStandardMaterial({ map: textures.granite, bumpMap: textures.granite, bumpScale: 0.075, color: '#9ca5ae', roughness: 0.86, metalness: 0.06 }),
    braavosStone: new THREE.MeshStandardMaterial({ map: textures.granite, bumpMap: textures.granite, bumpScale: 0.058, color: '#b6bec6', roughness: 0.84, metalness: 0.06 }),
    wovenGrass: new THREE.MeshStandardMaterial({ map: textures.wovenGrass, bumpMap: textures.wovenGrass, bumpScale: 0.045, roughness: 0.94, metalness: 0.02 }),
    steppeGrass: new THREE.MeshStandardMaterial({ map: textures.steppeGrass, roughness: 0.95, metalness: 0.01 }),
    steppeEarth: new THREE.MeshStandardMaterial({ color: '#947c54', roughness: 0.96, metalness: 0.02 }),
    braavosWater: new THREE.MeshStandardMaterial({ map: textures.water, color: '#1b5068', roughness: 0.24, metalness: 0.16 }),
    copperDome: new THREE.MeshStandardMaterial({ map: textures.patinaBronze, color: '#5c8c7b', roughness: 0.48, metalness: 0.52 }),
    emeraldBeacon: new THREE.MeshStandardMaterial({ color: '#45b884', emissive: '#38c987', emissiveIntensity: 0.75, roughness: 0.4 }),
    clothPurple: new THREE.MeshStandardMaterial({ color: '#6b2d7a', roughness: 0.84 }),
    roofSlate: new THREE.MeshStandardMaterial({ map: textures.slate, bumpMap: textures.slate, bumpScale: 0.035, roughness: 0.84, metalness: 0.1 }),
    terracotta: new THREE.MeshStandardMaterial({ map: textures.terracotta, bumpMap: textures.terracotta, bumpScale: 0.04, roughness: 0.86, metalness: 0.04 }),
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

  // RS-X2: Upgrade metallic bronze, copper & brass materials to clear-coat physical + flake sparkle
  if (rParams?.clearcoatFlake?.enabled) {
    const flakeKeys = ['bronze', 'agedBronze', 'patinaBronze', 'copperDome', 'brassGear']
    for (const fk of flakeKeys) {
      const oldMat = materials[fk]
      materials[fk] = upgradeMaterialWithClearcoatFlake(oldMat, {
        enableSparkle: rParams.clearcoatFlake.sparkle,
      })
      oldMat.dispose()
    }
  }

  // RS-05: Apply contact-hardening PCSS shadows to primary architectural stone & timber receivers
  if (rParams?.shadows?.enabled && rParams.shadows.pcssBlockerSamples > 0) {
    const pcssOpts = {
      blockerSamples: rParams.shadows.pcssBlockerSamples,
      pcfSamples: rParams.shadows.pcssPcfSamples,
    }
    for (const k of ['granite', 'darkStone', 'redStone', 'paleMarble', 'sandstone', 'timber', 'braavosStone']) {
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
