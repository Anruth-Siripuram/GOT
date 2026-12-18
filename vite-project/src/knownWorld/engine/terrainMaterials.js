// Procedural PBR Architectural & Terrain Material Library
// Generates weathered masonry, northern granite, Dornish sandstone, Valyrian obsidian,
// terracotta roof tiles, slate shingles, aged timber & animated water textures with bump/roughness maps.

import * as THREE from 'three'

function makeMasonryTexture(baseHex, mortarHex, variance = 18, mossy = false, size = 128) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  const base = new THREE.Color(baseHex)
  ctx.fillStyle = mortarHex
  ctx.fillRect(0, 0, size, size)

  const rows = 8
  const rowH = size / rows
  for (let r = 0; r < rows; r++) {
    const cols = 4 + (r % 2)
    const colW = size / cols
    const offset = (r % 2) * (colW * 0.45)
    for (let c = -1; c <= cols; c++) {
      const seed = Math.sin((r * 37 + c * 17) * 12.9898) * 43758.5453
      const v = (seed - Math.floor(seed) - 0.5) * variance
      const cr = Math.max(0, Math.min(255, Math.round(base.r * 255 + v)))
      const cg = Math.max(0, Math.min(255, Math.round(base.g * 255 + v)))
      const cb = Math.max(0, Math.min(255, Math.round(base.b * 255 + v)))
      ctx.fillStyle = `rgb(${cr},${cg},${cb})`
      ctx.fillRect(c * colW + offset + 1, r * rowH + 1, colW - 2, rowH - 2)

      // Subtle weathering / moss patches
      if (mossy && seed - Math.floor(seed) > 0.72) {
        ctx.fillStyle = 'rgba(42, 68, 36, 0.35)'
        ctx.fillRect(c * colW + offset + 2, r * rowH + rowH * 0.5, colW - 4, rowH * 0.45)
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

function makeWaterRippleTexture(size = 128) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#18425d'
  ctx.fillRect(0, 0, size, size)

  for (let i = 0; i < 48; i++) {
    const x = (Math.sin(i * 19.1) * 0.5 + 0.5) * size
    const y = (i / 48) * size
    const w = 14 + (i % 5) * 6
    ctx.fillStyle = i % 3 === 0 ? 'rgba(138, 194, 224, 0.24)' : 'rgba(14, 34, 50, 0.32)'
    ctx.fillRect(x - w / 2, y, w, 2)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(6, 1)
  return tex
}

export function createArchitecturalMaterials() {
  const textures = {
    granite: makeMasonryTexture('#6d7378', '#2a2d30', 22, true),
    darkStone: makeMasonryTexture('#3b3f44', '#181a1d', 16, true),
    redStone: makeMasonryTexture('#945244', '#4d2820', 20, false),
    sandstone: makeMasonryTexture('#c29c68', '#7a5d38', 22, false),
    paleMarble: makeMasonryTexture('#ddd7ca', '#9e9788', 12, false),
    obsidian: makeMasonryTexture('#222026', '#0c0b0e', 14, false),
    terracotta: makeMasonryTexture('#964734', '#4f2217', 22, false),
    slate: makeMasonryTexture('#2f3a44', '#161c22', 14, false),
    timber: makeMasonryTexture('#5c422c', '#2c1e12', 18, false),
    water: makeWaterRippleTexture(),
  }

  const materials = {
    granite: new THREE.MeshStandardMaterial({ map: textures.granite, bumpMap: textures.granite, bumpScale: 0.04, roughness: 0.9, metalness: 0.06 }),
    darkStone: new THREE.MeshStandardMaterial({ map: textures.darkStone, bumpMap: textures.darkStone, bumpScale: 0.05, roughness: 0.92, metalness: 0.1 }),
    redStone: new THREE.MeshStandardMaterial({ map: textures.redStone, bumpMap: textures.redStone, bumpScale: 0.04, roughness: 0.85, metalness: 0.05 }),
    paleMarble: new THREE.MeshStandardMaterial({ map: textures.paleMarble, bumpMap: textures.paleMarble, bumpScale: 0.03, roughness: 0.68, metalness: 0.08 }),
    sandstone: new THREE.MeshStandardMaterial({ map: textures.sandstone, bumpMap: textures.sandstone, bumpScale: 0.04, roughness: 0.88, metalness: 0.04 }),
    goldStone: new THREE.MeshStandardMaterial({ map: textures.sandstone, color: '#d4b26a', roughness: 0.68, metalness: 0.28 }),
    obsidian: new THREE.MeshStandardMaterial({ map: textures.obsidian, bumpMap: textures.obsidian, bumpScale: 0.05, roughness: 0.5, metalness: 0.34 }),
    brassGear: new THREE.MeshStandardMaterial({ color: '#9c7d3e', roughness: 0.42, metalness: 0.74 }),
    timber: new THREE.MeshStandardMaterial({ map: textures.timber, roughness: 0.92, metalness: 0.04 }),
    ice: new THREE.MeshPhysicalMaterial({
      color: '#bfe4f8',
      roughness: 0.24,
      metalness: 0.05,
      transmission: 0.28,
      transparent: true,
      opacity: 0.93,
    }),
    snow: new THREE.MeshStandardMaterial({ color: '#e4edf2', roughness: 0.88, metalness: 0.02 }),
    bronze: new THREE.MeshStandardMaterial({ color: '#967844', roughness: 0.42, metalness: 0.72 }),
    roofSlate: new THREE.MeshStandardMaterial({ map: textures.slate, roughness: 0.8, metalness: 0.14 }),
    terracotta: new THREE.MeshStandardMaterial({ map: textures.terracotta, roughness: 0.82, metalness: 0.05 }),
    greenery: new THREE.MeshStandardMaterial({ color: '#3b6134', roughness: 0.94 }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#9ec5d6', roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.75 }),
    weirwoodBark: new THREE.MeshStandardMaterial({ color: '#dfdacf', roughness: 0.88 }),
    weirwoodLeaf: new THREE.MeshStandardMaterial({ color: '#961a1a', roughness: 0.78 }),
    lava: new THREE.MeshBasicMaterial({ color: '#f0621e' }),
    beacon: new THREE.MeshBasicMaterial({ color: '#ffd670' }),
    torch: new THREE.MeshBasicMaterial({ color: '#ffae42' }),
    shadowGlow: new THREE.MeshBasicMaterial({ color: '#842d3d' }),
    water: new THREE.MeshStandardMaterial({ map: textures.water, roughness: 0.22, metalness: 0.2 }),
    smoke: new THREE.MeshBasicMaterial({ color: '#d0d7db', transparent: true, opacity: 0.22, depthWrite: false }),
  }

  function dispose() {
    for (const t of Object.values(textures)) t.dispose()
    for (const m of Object.values(materials)) m.dispose()
  }

  return { materials, textures, dispose }
}
