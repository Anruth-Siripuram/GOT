// HDR UnrealBloomPass Wrapper (RS-11-01, RS-11-02, RS-11-06)
// Runs on the HDR buffer before OutputPass; supports quarter-res on lowest tier (C-8).

import * as THREE from 'three'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'

export function createBloomPassController(realismContext) {
  let pass = null
  let userBloomScale = 1.0
  let liveStrength = 0.0

  function isEnabled() {
    return realismContext.getParams().bloom.enabled
  }

  function createPass({ width, height, prebuild = false }) {
    dispose()
    const cfg = realismContext.getParams().bloom
    if (!cfg.enabled && !prebuild) return null

    const scale = cfg.resScale || 0.5
    const resW = Math.max(64, Math.floor(width * scale))
    const resH = Math.max(64, Math.floor(height * scale))
    pass = new UnrealBloomPass(
      new THREE.Vector2(resW, resH),
      (cfg.strength || 0.35) * userBloomScale,
      cfg.radius || 0.45,
      cfg.threshold || 0.92
    )
    // RS-S-12: Cap UnrealBloomPass to <= 4 mips to trim redundant blur passes on laptops/iGPUs
    pass.nMips = Math.min(4, pass.nMips || 4)
    if (pass.compositeMaterial?.uniforms?.bloomFactors?.value?.length >= 5) {
      pass.compositeMaterial.uniforms.bloomFactors.value[4] = 0.0
    }
    pass.enabled = cfg.enabled
    return pass
  }

  function setSize(width, height) {
    if (!pass) return
    const cfg = realismContext.getParams().bloom
    const scale = cfg.resScale || 0.5
    const resW = Math.max(64, Math.floor(width * scale))
    const resH = Math.max(64, Math.floor(height * scale))
    pass.setSize(resW, resH)
  }

  function setUserBloomScale(scale) {
    userBloomScale = THREE.MathUtils.clamp(Number(scale) || 0, 0, 1.5)
    if (pass) {
      const cfg = realismContext.getParams().bloom
      pass.strength = cfg.strength * userBloomScale
    }
  }

  function update(dt, frameCtx) {
    if (!pass) return
    const cfg = realismContext.getParams().bloom
    // TR-04 & TR-03: Smooth 0.4s uniform blend on preset/lighting toggles (zero abrupt pop!)
    const modeMul = frameCtx?.lightingMode === 'night' ? 1.12 : frameCtx?.lightingMode === 'dusk' ? 1.05 : 0.88
    const targetStrength = cfg.enabled && userBloomScale > 0.01 ? cfg.strength * userBloomScale * modeMul : 0
    const step = Math.min(1, (dt || 0.016) / 0.4)
    liveStrength += (targetStrength - liveStrength) * step
    if (liveStrength <= 0.004) {
      pass.enabled = false
      return
    }
    pass.enabled = true
    pass.threshold = cfg.threshold
    pass.radius = cfg.radius
    pass.strength = liveStrength
  }

  function dispose() {
    pass?.dispose?.()
    pass = null
  }

  return {
    isEnabled,
    createPass,
    setSize,
    setUserBloomScale,
    update,
    dispose,
  }
}
