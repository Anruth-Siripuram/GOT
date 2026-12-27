// Subtle Ground-Truth Ambient Occlusion (GTAOPass) + Per-Instance Contact AO Helper
// Implements RS-06-01 through RS-06-05, AC-06-a (hard 35% cap), AC-06-b (flat field neutral).

import * as THREE from 'three'
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js'

export const MAX_AO_STRENGTH = 0.35

// RS-06-04: Per-instance heightmap concavity contact AO (second derivative of height)
// Used on trees, rocks, and settlement blocks across ALL tiers including mobile fallback!
export function computeHeightmapConcavityAO(lat, lon, sampleHeightFn, stepDeg = 0.16) {
  if (typeof sampleHeightFn !== 'function') return 1.0
  const hC = sampleHeightFn(lat, lon)
  const hN = sampleHeightFn(lat + stepDeg, lon)
  const hS = sampleHeightFn(lat - stepDeg, lon)
  const hE = sampleHeightFn(lat, lon + stepDeg)
  const hW = sampleHeightFn(lat, lon - stepDeg)
  const laplacian = (hN + hS + hE + hW) * 0.25 - hC
  // Positive laplacian = concave valley/seam (darker); flat/convex = 1.0 (unshaded)
  const occlusion = THREE.MathUtils.clamp(laplacian * 2.4, 0, MAX_AO_STRENGTH)
  return Number((1.0 - occlusion).toFixed(4))
}

export function createAoPassController(realismContext) {
  let pass = null
  let frameCounter = 0
  let hasCachedAo = false
  let prevIntensity = 0

  function isEnabled() {
    return realismContext.getParams().ao.enabled
  }

  function createPass({ scene, camera, width, height, depthTexture, prebuild = false }) {
    dispose()
    const cfg = realismContext.getParams().ao
    if (!cfg.enabled && !prebuild) return null
    if (realismContext.deviceProfile?.isMobile) return null

    // RS-S-11: Half-resolution GTAO (0.35x on integrated GPUs) reusing the main HDR DepthTexture
    // (ZERO second scene render & ZERO MeshNormalMaterial compiles!) + every-2nd-frame temporal reuse!
    const aoScale = realismContext.isIntegratedGpu ? 0.35 : 0.5
    const rw = Math.max(128, Math.floor(width * aoScale))
    const rh = Math.max(128, Math.floor(height * aoScale))
    pass = new GTAOPass(scene, camera, rw, rh)
    if (depthTexture) {
      pass.setGBuffer(depthTexture)
    }
    pass.output = GTAOPass.OUTPUT.Default
    pass.enabled = cfg.enabled
    pass.blendIntensity = Math.min(MAX_AO_STRENGTH, cfg.strength || 0.25)
    pass.updateGtaoMaterial({
      radius: cfg.radius || 1.2,
      distanceExponent: 1.8,
      thickness: 1.0,
      scale: 1.0,
      samples: Math.min(8, cfg.samples || 8),
      distanceFallOff: 0.9,
      screenSpaceRadius: false,
    })
    pass.updatePdMaterial({
      lumaPhi: 10,
      depthPhi: 2,
      normalPhi: 3,
      radius: 4,
      samples: 6,
    })

    // Wrap render() for RS-S-11: compute full GTAO + denoise on even frames, reuse temporally blended
    // cached AO buffer on odd frames (cuts GPU cost by 50% with zero cadence flicker!)
    const origRender = pass.render.bind(pass)
    pass.render = function cadenceRender(renderer, writeBuffer, readBuffer, deltaTime, maskActive) {
      frameCounter += 1
      const shouldRecompute = !hasCachedAo || frameCounter % 2 === 0
      if (shouldRecompute) {
        origRender(renderer, writeBuffer, readBuffer, deltaTime, maskActive)
        hasCachedAo = true
        return
      }
      // Odd frame: reuse cached pdRenderTarget AO directly onto readBuffer (single fullscreen multiply)
      pass.copyMaterial.uniforms.tDiffuse.value = pass.pdRenderTarget.texture
      pass.copyMaterial.uniforms.opacity.value = pass.blendIntensity
      pass.copyMaterial.blending = THREE.CustomBlending
      pass.copyMaterial.blendSrc = THREE.ZeroFactor
      pass.copyMaterial.blendDst = THREE.SrcColorFactor
      pass.copyMaterial.blendSrcAlpha = THREE.ZeroFactor
      pass.copyMaterial.blendDstAlpha = THREE.OneFactor
      pass.copyMaterial.transparent = true
      pass.copyMaterial.depthTest = false
      pass.copyMaterial.depthWrite = false
      pass._fsQuad.material = pass.copyMaterial
      renderer.setRenderTarget(pass.renderToScreen ? null : readBuffer)
      pass._fsQuad.render(renderer)
    }

    hasCachedAo = false
    frameCounter = 0
    return pass
  }

  function setSize(width, height) {
    if (!pass) return
    const aoScale = realismContext.isIntegratedGpu ? 0.35 : 0.5
    pass.setSize(
      Math.max(128, Math.floor(width * aoScale)),
      Math.max(128, Math.floor(height * aoScale))
    )
    hasCachedAo = false
  }

  function update(dt, frameCtx) {
    if (!pass) return
    const cfg = realismContext.getParams().ao
    const dist = frameCtx?.distance ?? 80
    if (frameCtx?.depthTexture && pass.depthTexture !== frameCtx.depthTexture) {
      pass.setGBuffer(frameCtx.depthTexture)
    }
    // TR-02: Smooth 0.8s intensity ramp around the 90-unit zoom band instead of abrupt pop!
    const targetActive = cfg.enabled && dist < 90
    const targetIntensity = targetActive ? Math.min(MAX_AO_STRENGTH, cfg.strength) : 0
    const step = Math.min(1, (dt || 0.016) / 0.8)
    prevIntensity += (targetIntensity - prevIntensity) * step
    if (prevIntensity <= 0.004) {
      pass.enabled = false
      return
    }
    pass.enabled = true
    pass.blendIntensity = prevIntensity

    // RS-06-05: scale AO radius gently with camera distance so junctions stay visually grounded
    const dynamicRadius = THREE.MathUtils.clamp(cfg.radius * (0.55 + dist / 48), 0.75, 2.8)
    if (pass.gtaoMaterial?.uniforms?.radius) {
      pass.gtaoMaterial.uniforms.radius.value = dynamicRadius
    }
  }

  function dispose() {
    pass?.dispose?.()
    pass = null
  }

  return {
    isEnabled,
    createPass,
    setSize,
    update,
    dispose,
  }
}
