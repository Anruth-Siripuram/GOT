// Alpha-Masked Foliage Card Atlas (Broad Leaf, Narrow Sprig, Fern Frond, Cliff Vine) + Instanced Wind Sway
// Implements RS-03-01 to RS-03-06, AC-03-a (clean alpha edges), AC-03-b (strict per-tier budgets), AC-03-c (reduced motion).

import * as THREE from 'three'
import { mulberry32 } from './proceduralTextures.js'
import { applyLeafTranslucency } from './leafTranslucency.js'

// RS-03-01: 512x512 procedural 2x2 alpha atlas (0: broad leaf, 1: narrow sprig, 2: fern frond, 3: hanging vine)
export function createFoliageAlphaAtlas(seed = 505) {
  if (typeof document === 'undefined') return null
  const size = 512
  const half = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, size, size)
  const rng = mulberry32(seed)

  // Cell 0 (top-left): Broadleaf oak cluster
  ctx.save()
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + (rng() - 0.5) * 0.35
    const r = 34 + rng() * 58
    const lx = half * 0.5 + Math.cos(a) * r * 0.72
    const ly = half * 0.54 + Math.sin(a) * r * 0.65
    ctx.save()
    ctx.translate(lx, ly)
    ctx.rotate(a + Math.PI * 0.5)
    ctx.fillStyle = `rgb(${155 + Math.round(rng() * 55)}, ${185 + Math.round(rng() * 55)}, ${120 + Math.round(rng() * 40)})`
    ctx.beginPath()
    ctx.ellipse(0, 0, 26 + rng() * 14, 42 + rng() * 16, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  ctx.restore()

  // Cell 1 (top-right): Narrow northern pine / needle bough sprig
  ctx.save()
  ctx.translate(half + half * 0.5, half * 0.9)
  ctx.strokeStyle = '#9aa88c'
  ctx.lineWidth = 7
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(0, -195)
  ctx.stroke()
  for (let i = 0; i < 28; i++) {
    const t = i / 28
    const y = -16 - t * 175
    const span = (1 - t * 0.72) * 84
    const side = i % 2 === 0 ? 1 : -1
    ctx.strokeStyle = `rgb(${135 + Math.round(rng() * 45)}, ${175 + Math.round(rng() * 50)}, ${125 + Math.round(rng() * 35)})`
    ctx.lineWidth = 8
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(side * span, y - 24)
    ctx.stroke()
  }
  ctx.restore()

  // Cell 2 (bottom-left): Forest floor fern frond
  ctx.save()
  ctx.translate(half * 0.5, size - 18)
  ctx.strokeStyle = '#a8c28a'
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.quadraticCurveTo(10, -110, 0, -215)
  ctx.stroke()
  for (let i = 0; i < 16; i++) {
    const t = i / 16
    const y = -26 - t * 175
    const w = Math.sin(t * Math.PI) * 86
    for (const s of [-1, 1]) {
      ctx.fillStyle = `rgb(${145 + Math.round(rng() * 45)}, ${195 + Math.round(rng() * 45)}, ${115 + Math.round(rng() * 35)})`
      ctx.beginPath()
      ctx.ellipse(s * w * 0.48, y, Math.max(8, w * 0.48), 11, s * -0.35, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.restore()

  // Cell 3 (bottom-right): Hanging cliff vine tendril
  ctx.save()
  ctx.translate(half + half * 0.5, half + 16)
  ctx.strokeStyle = '#8aa86e'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.moveTo(0, 0)
  for (let y = 10; y <= 215; y += 16) {
    ctx.lineTo(Math.sin(y * 0.055) * 28, y)
  }
  ctx.stroke()
  for (let i = 0; i < 18; i++) {
    const y = 20 + i * 11
    const x = Math.sin(y * 0.055) * 28 + (i % 2 === 0 ? 18 : -18)
    ctx.fillStyle = `rgb(${135 + Math.round(rng() * 45)}, ${185 + Math.round(rng() * 45)}, ${110 + Math.round(rng() * 30)})`
    ctx.beginPath()
    ctx.ellipse(x, y, 16, 11, (i % 2 === 0 ? 0.5 : -0.5), 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.generateMipmaps = true
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.needsUpdate = true
  return tex
}

// Unit PlaneGeometry with pivot at bottom base and UV remapped to atlas cell (0..3)
export function createCardCellGeometry(cellIndex = 0) {
  const geo = new THREE.PlaneGeometry(1, 1)
  geo.translate(0, 0.5, 0)
  const col = cellIndex % 2
  const row = Math.floor(cellIndex / 2)
  const u0 = col * 0.5
  const v0 = 1.0 - (row + 1) * 0.5
  const uv = geo.attributes.uv
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, u0 + uv.getX(i) * 0.5, v0 + uv.getY(i) * 0.5)
  }
  uv.needsUpdate = true
  return geo
}

// RS-03-02, RS-03-04, RS-X5 & TR-01: Alpha-masked foliage card material with GPU wind sway,
// leaf translucency & screen-door dithered LOD crossfade (0.4s smooth fade, zero pop!)
export function createAlphaCardMaterial(atlasTex, { msaaActive = false, enableTranslucency = true } = {}) {
  const windUniforms = {
    uWindTime: { value: 0 },
    uWindAmp: { value: 0.08 },
    uCardFade: { value: 1.0 },
  }

  const mat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    map: atlasTex,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
    roughness: 0.86,
    metalness: 0.02,
    alphaToCoverage: Boolean(msaaActive),
  })

  mat.userData = { windUniforms }
  mat.customProgramCacheKey = () => `alpha_card_wind_dither_${enableTranslucency ? 'tr' : 'no'}`
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, windUniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nuniform float uWindTime;\nuniform float uWindAmp;`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float cardTop = clamp(position.y, 0.0, 1.0);
        float phase = 0.0;
        #ifdef USE_INSTANCING
          phase = instanceMatrix[3].x * 0.45 + instanceMatrix[3].z * 0.38;
        #endif
        float sway = sin(uWindTime * 1.85 + phase) * uWindAmp * cardTop;
        transformed.x += sway;
        transformed.z += cos(uWindTime * 1.4 + phase) * uWindAmp * 0.5 * cardTop;`
      )
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float uCardFade;`)
      .replace(
        '#include <alphatest_fragment>',
        `#include <alphatest_fragment>
        if (uCardFade < 0.995) {
          float dither = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
          if (uCardFade < dither) discard;
        }`
      )
  }

  if (enableTranslucency) {
    applyLeafTranslucency(mat, { power: 3.2, strength: 0.42 })
  }
  mat.needsUpdate = true
  return mat
}
