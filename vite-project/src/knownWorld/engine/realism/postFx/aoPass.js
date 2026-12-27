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

  function isEnabled() {
    return realismContext.getParams().ao.enabled
  }

  function createPass({ scene, camera, width, height, prebuild = false }) {
    dispose()
    const cfg = realismContext.getParams().ao
    if (!cfg.enabled && !prebuild) return null
    if (realismContext.deviceProfile?.isMobile) return null

    const scale = cfg.resScale || 0.5
    const rw = Math.max(128, Math.floor(width * scale))
    const rh = Math.max(128, Math.floor(height * scale))
    pass = new GTAOPass(scene, camera, rw, rh)
    pass.output = GTAOPass.OUTPUT.Default
    pass.enabled = cfg.enabled
    // Hard cap at 35% maximum darkening per AC-06-a!
    pass.blendIntensity = Math.min(MAX_AO_STRENGTH, cfg.strength || 0.25)
    pass.updateGtaoMaterial({
      radius: cfg.radius || 1.2,
      distanceExponent: 1.8,
      thickness: 1.0,
      scale: 1.0,
      samples: cfg.samples || 8,
      distanceFallOff: 0.9,
      screenSpaceRadius: false,
    })
    pass.updatePdMaterial({
      lumaPhi: 10,
      depthPhi: 2,
      normalPhi: 3,
      radius: 4,
      samples: 8,
    })
    return pass
  }

  function setSize(width, height) {
    if (!pass) return
    const cfg = realismContext.getParams().ao
    const scale = cfg.resScale || 0.5
    pass.setSize(
      Math.max(128, Math.floor(width * scale)),
      Math.max(128, Math.floor(height * scale))
    )
  }

  function update(_dt, frameCtx) {
    if (!pass) return
    const cfg = realismContext.getParams().ao
    const dist = frameCtx?.distance ?? 80
    // Disable expensive GTAO when toggled off or at far world overview band (>= 90) per Section 6.5
    const bandActive = cfg.enabled && dist < 90
    pass.enabled = bandActive
    if (!bandActive) return

    // RS-06-05: scale AO radius gently with camera distance so junctions stay visually grounded
    const dynamicRadius = THREE.MathUtils.clamp(cfg.radius * (0.55 + dist / 48), 0.75, 2.8)
    pass.blendIntensity = Math.min(MAX_AO_STRENGTH, cfg.strength)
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
